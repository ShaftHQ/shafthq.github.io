import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {gzipSync} from 'node:zlib';
import {checkWebBudgets, createDefaultBudgets} from '../scripts/check-web-budgets.mjs';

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
        ? {...entry, limit: jsSize + 1306, warnHeadroomBytes: 4096}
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
