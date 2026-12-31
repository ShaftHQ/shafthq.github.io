import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {gzipSync} from 'node:zlib';
import {
  PRIMARY_JS_MIN_HEADROOM_BYTES,
  checkWebBudgets,
  createDefaultBudgets,
  escapeWorkflowCommandData,
  verifySyntheticOverBudgetDetection,
} from '../scripts/check-web-budgets.mjs';

function makeFixtureBuild({jsContent = 'console.log("ok");', cssContent = 'body{color:#fff}', images = []} = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-budgets-test-'));
  fs.mkdirSync(path.join(dir, 'assets/css'), {recursive: true});
  fs.mkdirSync(path.join(dir, 'assets/js'), {recursive: true});
  fs.writeFileSync(path.join(dir, 'assets/css/styles.abc.css'), cssContent);
  fs.writeFileSync(path.join(dir, 'assets/css/async-styles.abc.css'), '.a{display:block}');
  fs.writeFileSync(path.join(dir, 'assets/js/main.abc.js'), jsContent);
  fs.writeFileSync(path.join(dir, 'assets/js/runtime~main.abc.js'), '(()=>1)();');
  fs.writeFileSync(path.join(dir, 'assets/js/tags-data.abc.js'), 'export default [];');
  for (const rel of images) {
    const target = path.join(dir, rel);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, 'img');
  }
  return dir;
}

test('checkWebBudgets passes quietly when headroom is above warning threshold', () => {
  const dir = makeFixtureBuild({cssContent: 'body{background:url("/img/ok.svg")}', images: ['img/ok.svg']});
  try {
    const logs = [];
    const warns = [];
    const {results, warnings} = checkWebBudgets({
      buildDir: dir,
      log: line => logs.push(line),
      warn: line => warns.push(line),
      env: {},
    });
    assert.equal(results.length, 5);
    assert.equal(warnings.length, 0);
    assert.equal(warns.length, 0);
    assert.ok(logs.some(line => /primary JavaScript: \d+\/199680 gzip bytes \(\d+ B headroom\)/.test(line)));
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

test('checkWebBudgets emits headroom warning and GHA annotation when primary JS slack is tight', () => {
  const dir = makeFixtureBuild({jsContent: randomBytes(1024)});
  try {
    const jsSize = gzipSync(fs.readFileSync(path.join(dir, 'assets/js/main.abc.js'))).byteLength;
    const budgets = createDefaultBudgets(dir).map(entry =>
      entry.label === 'primary JavaScript'
        ? {...entry, limit: jsSize + 1306, minHeadroomBytes: 0, warnHeadroomBytes: 4096}
        : entry,
    );
    const logs = [];
    const warns = [];
    const {warnings} = checkWebBudgets({
      buildDir: dir,
      budgets,
      log: line => logs.push(line),
      warn: line => warns.push(line),
      env: {GITHUB_ACTIONS: 'true'},
    });
    assert.equal(warnings.length, 1);
    assert.equal(warnings[0].headroom, 1306);
    assert.equal(warns.length, 1);
    assert.match(warns[0], /1306 B remaining/);
    assert.ok(logs.some(line => line.startsWith('::warning title=Web budget headroom low::')));
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

test('checkWebBudgets throws when an asset exceeds its gzip cap', () => {
  const dir = makeFixtureBuild({jsContent: randomBytes(2048)});
  try {
    const budgets = createDefaultBudgets(dir).map(entry =>
      entry.label === 'primary JavaScript' ? {...entry, limit: 100} : entry,
    );
    assert.throws(
      () => checkWebBudgets({buildDir: dir, budgets, log: () => {}, warn: () => {}, env: {}}),
      /primary JavaScript is \d+ gzip bytes; budget is 100\./,
    );
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

test('checkWebBudgets throws when CSS references a missing /img/ asset', () => {
  const dir = makeFixtureBuild({cssContent: 'body{background:url("/img/missing.png")}'});
  try {
    assert.throws(
      () => checkWebBudgets({buildDir: dir, log: () => {}, warn: () => {}, env: {}}),
      /missing built image asset: \/img\/missing\.png/,
    );
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

test('checkWebBudgets does not warn at exact headroom boundary and suppresses GHA annotation when GITHUB_ACTIONS is unset', () => {
  const dir = makeFixtureBuild({jsContent: randomBytes(1024)});
  try {
    const jsSize = gzipSync(fs.readFileSync(path.join(dir, 'assets/js/main.abc.js'))).byteLength;
    const exactBoundaryBudgets = createDefaultBudgets(dir).map(entry =>
      entry.label === 'primary JavaScript'
        ? {...entry, limit: jsSize + 4096, minHeadroomBytes: 0, warnHeadroomBytes: 4096}
        : entry,
    );
    const boundaryWarns = [];
    const boundaryRes = checkWebBudgets({
      buildDir: dir,
      budgets: exactBoundaryBudgets,
      log: () => {},
      warn: line => boundaryWarns.push(line),
      env: {GITHUB_ACTIONS: 'true'},
    });
    assert.equal(boundaryRes.warnings.length, 0);
    assert.equal(boundaryWarns.length, 0);

    const tightBudgets = createDefaultBudgets(dir).map(entry =>
      entry.label === 'primary JavaScript'
        ? {...entry, limit: jsSize + 4095, minHeadroomBytes: 0, warnHeadroomBytes: 4096}
        : entry,
    );
    const logs = [];
    const warns = [];
    const tightRes = checkWebBudgets({
      buildDir: dir,
      budgets: tightBudgets,
      log: line => logs.push(line),
      warn: line => warns.push(line),
      env: {},
    });
    assert.equal(tightRes.warnings.length, 1);
    assert.equal(warns.length, 1);
    assert.equal(logs.some(line => line.startsWith('::warning')), false);
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

test('checkWebBudgets escapes %, CR, and LF in GHA warning commands and rejects unexpected asset counts', () => {
  assert.equal(escapeWorkflowCommandData('100%\r\n::error::injected'), '100%25%0D%0A::error::injected');

  const dir = makeFixtureBuild({jsContent: randomBytes(1024)});
  try {
    const jsSize = gzipSync(fs.readFileSync(path.join(dir, 'assets/js/main.abc.js'))).byteLength;
    const injectedBudgets = createDefaultBudgets(dir).map(entry =>
      entry.label === 'primary JavaScript'
        ? {...entry, label: 'primary JS 100%\r\n::error::spoof', limit: jsSize + 512, minHeadroomBytes: 0, warnHeadroomBytes: 4096}
        : entry,
    );
    const logs = [];
    checkWebBudgets({
      buildDir: dir,
      budgets: injectedBudgets,
      log: line => logs.push(line),
      warn: () => {},
      env: {GITHUB_ACTIONS: 'true'},
    });
    const annotation = logs.find(line => line.startsWith('::warning title=Web budget headroom low::'));
    assert.ok(annotation);
    assert.equal(annotation.includes('\n'), false);
    assert.equal(annotation.includes('\r'), false);
    assert.ok(annotation.includes('100%25%0D%0A::error::spoof'));

    fs.writeFileSync(path.join(dir, 'assets/js/main.dup.js'), 'duplicate');
    assert.throws(
      () => checkWebBudgets({buildDir: dir, log: () => {}, warn: () => {}, env: {}}),
      /Expected one primary JavaScript asset \(main\.\*\), found 2/,
    );
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

test('prism language loading is deferred out of main.*.js via alias and route-level ensurePrismLanguages (#1484)', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const configText = fs.readFileSync(path.join(root, 'docusaurus.config.js'), 'utf8');
  const helperText = fs.readFileSync(path.join(root, 'src/lib/ensurePrismLanguages.ts'), 'utf8');
  const codeBlockText = fs.readFileSync(path.join(root, 'src/theme/CodeBlock/Content/index.tsx'), 'utf8');
  const homeText = fs.readFileSync(path.join(root, 'src/pages/index.tsx'), 'utf8');

  assert.match(configText, /src\/lib\/prism-noop\.js/);
  assert.match(configText, /@docusaurus\/theme-classic\/lib\/prism-include-languages/);
  assert.match(configText, /replace\(\/\\\.js\$\/,\s*''\)/);
  assert.ok(fs.existsSync(path.join(root, 'src/lib/prism-noop.js')));
  assert.match(helperText, /if\s*\(registered\)\s*return;/);
  assert.match(helperText, /prismIncludeLanguages\(Prism\);/);
  assert.match(codeBlockText, /ensurePrismLanguages\(\)/);
  assert.match(homeText, /ensurePrismLanguages\(\)/);

  const builtJsDir = path.join(root, 'build/assets/js');
  if (fs.existsSync(builtJsDir)) {
    const mainFile = fs.readdirSync(builtJsDir).find(file => file.startsWith('main.'));
    if (mainFile) {
      const mainSource = fs.readFileSync(path.join(builtJsDir, mainFile), 'utf8');
      assert.equal(mainSource.includes('BASH_ALIASES'), false, 'main.*.js must not eagerly bundle prism-bash');
      assert.equal(mainSource.includes('prism-include-languages'), false, 'main.*.js must not eagerly bundle prism-include-languages');
    }
  }
});

test('checkWebBudgets enforces primary JS headroom regression floor and synthetic over-budget detection (#1535)', () => {
  const dir = makeFixtureBuild({jsContent: randomBytes(2048)});
  try {
    const jsSize = gzipSync(fs.readFileSync(path.join(dir, 'assets/js/main.abc.js'))).byteLength;
    const regressedBudgets = createDefaultBudgets(dir).map(entry =>
      entry.label === 'primary JavaScript'
        ? {...entry, limit: jsSize + PRIMARY_JS_MIN_HEADROOM_BYTES - 1, minHeadroomBytes: PRIMARY_JS_MIN_HEADROOM_BYTES}
        : entry,
    );
    assert.throws(
      () => checkWebBudgets({buildDir: dir, budgets: regressedBudgets, log: () => {}, warn: () => {}, env: {}}),
      /primary JavaScript gzip headroom regressed to \d+ B/,
    );
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }

  const synthLogs = [];
  const synth = verifySyntheticOverBudgetDetection({log: line => synthLogs.push(line)});
  assert.equal(synth.ok, true);
  assert.deepEqual(synth.checked, ['hard-cap', 'headroom-floor']);
  assert.ok(synthLogs.some(line => /Synthetic over-budget failure detection: OK/.test(line)));
});
