import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_BUILD_DIR = path.join(ROOT, 'build');

export const PRIMARY_JS_LIMIT_BYTES = 195 * 1024;
export const PRIMARY_JS_MIN_HEADROOM_BYTES = 20 * 1024;
export const PRIMARY_JS_WARN_HEADROOM_BYTES = 4 * 1024;

export function escapeWorkflowCommandData(value) {
  return String(value).replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
}

export function createDefaultBudgets(buildDir = DEFAULT_BUILD_DIR) {
  return [
    {directory: path.join(buildDir, 'assets/css'), prefix: 'styles.', limit: 30 * 1024, label: 'site CSS'},
    {directory: path.join(buildDir, 'assets/css'), prefix: 'async-styles.', limit: 10 * 1024, label: 'async CSS'},
    {
      directory: path.join(buildDir, 'assets/js'),
      prefix: 'main.',
      limit: PRIMARY_JS_LIMIT_BYTES,
      minHeadroomBytes: PRIMARY_JS_MIN_HEADROOM_BYTES,
      warnHeadroomBytes: PRIMARY_JS_WARN_HEADROOM_BYTES,
      label: 'primary JavaScript',
    },
    {directory: path.join(buildDir, 'assets/js'), prefix: 'runtime~main.', limit: 16 * 1024, label: 'runtime JavaScript'},
    {directory: path.join(buildDir, 'assets/js'), prefix: 'tags-data.', limit: 32 * 1024, label: 'async tags data'},
  ];
}

export function checkWebBudgets({
  buildDir = DEFAULT_BUILD_DIR,
  budgets = createDefaultBudgets(buildDir),
  log = console.log,
  warn = console.warn,
  env = process.env,
} = {}) {
  const results = [];
  const warnings = [];

  for (const {directory, prefix, limit, minHeadroomBytes, warnHeadroomBytes, label} of budgets) {
    const matches = fs.readdirSync(directory).filter(file => file.startsWith(prefix));
    if (matches.length !== 1) {
      throw new Error(`Expected one ${label} asset (${prefix}*), found ${matches.length}: [${matches.join(', ')}].`);
    }
    const size = gzipSync(fs.readFileSync(path.join(directory, matches[0]))).byteLength;
    const headroom = limit - size;
    if (size > limit) throw new Error(`${label} is ${size} gzip bytes; budget is ${limit}.`);
    const floorBytes = Number.isFinite(minHeadroomBytes) ? minHeadroomBytes : 0;
    if (floorBytes > 0 && headroom < floorBytes) {
      throw new Error(
        `${label} gzip headroom regressed to ${headroom} B (< ${floorBytes} B floor; ${size}/${limit} B).`,
      );
    }
    log(`${label}: ${size}/${limit} gzip bytes (${headroom} B headroom)`);
    results.push({label, file: matches[0], size, limit, headroom, minHeadroomBytes: floorBytes});

    const slackToFloor = headroom - floorBytes;
    if (Number.isFinite(warnHeadroomBytes) && slackToFloor < warnHeadroomBytes) {
      const floorSuffix = floorBytes > 0 ? ` above ${floorBytes} B floor` : '';
      const message = `${label} gzip headroom${floorSuffix} is low: ${slackToFloor} B remaining (${size}/${limit} B; warn threshold < ${warnHeadroomBytes} B).`;
      warnings.push({label, size, limit, headroom: slackToFloor, warnHeadroomBytes, message});
      warn(`WARNING: ${message}`);
      if (env?.GITHUB_ACTIONS === 'true') {
        log(`::warning title=Web budget headroom low::${escapeWorkflowCommandData(message)}`);
      }
    }
  }

  // Verify root-relative /img/ URLs bypassed by css-loader url.filter exist in build/.
  const resolvedBuildDir = path.resolve(buildDir);
  const cssDir = path.join(resolvedBuildDir, 'assets/css');
  for (const file of fs.readdirSync(cssDir).filter(name => name.endsWith('.css'))) {
    const css = fs.readFileSync(path.join(cssDir, file), 'utf8');
    for (const match of css.matchAll(/url\((["']?)(\/img\/[^"')?#]+)(?:[?#][^"')]+)?\1\)/g)) {
      const assetPath = path.resolve(resolvedBuildDir, match[2].replace(/^\/+/, ''));
      if (!assetPath.startsWith(resolvedBuildDir + path.sep) || !fs.existsSync(assetPath)) {
        throw new Error(`CSS ${file} references missing built image asset: ${match[2]}`);
      }
    }
  }

  return {results, warnings};
}

export function verifySyntheticOverBudgetDetection({log = console.log} = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-budgets-synthetic-'));
  try {
    fs.mkdirSync(path.join(dir, 'assets/css'), {recursive: true});
    fs.mkdirSync(path.join(dir, 'assets/js'), {recursive: true});
    fs.writeFileSync(path.join(dir, 'assets/css/styles.syn.css'), 'body{color:#0F172A}');
    fs.writeFileSync(path.join(dir, 'assets/css/async-styles.syn.css'), '.a{display:block}');
    fs.writeFileSync(path.join(dir, 'assets/js/runtime~main.syn.js'), '(()=>1)();');
    fs.writeFileSync(path.join(dir, 'assets/js/tags-data.syn.js'), 'export default [];');

    const synthPayload = Buffer.alloc(4096);
    for (let i = 0; i < synthPayload.length; i += 1) {
      synthPayload[i] = (i * 131 + ((i * i) % 251)) & 0xff;
    }
    const jsPath = path.join(dir, 'assets/js/main.syn.js');
    fs.writeFileSync(jsPath, synthPayload);
    const gzSize = gzipSync(synthPayload).byteLength;

    let hardCapRejected = false;
    try {
      const overCapBudgets = createDefaultBudgets(dir).map(entry =>
        entry.label === 'primary JavaScript' ? {...entry, limit: gzSize - 1, minHeadroomBytes: 0} : entry,
      );
      checkWebBudgets({buildDir: dir, budgets: overCapBudgets, log: () => {}, warn: () => {}, env: {}});
    } catch (err) {
      if (/primary JavaScript is \d+ gzip bytes; budget is \d+\./.test(err.message)) {
        hardCapRejected = true;
      }
    }
    if (!hardCapRejected) {
      throw new Error('Synthetic over-budget check failed to reject primary JavaScript exceeding hard cap.');
    }

    let headroomFloorRejected = false;
    try {
      const regressedHeadroomBudgets = createDefaultBudgets(dir).map(entry =>
        entry.label === 'primary JavaScript'
          ? {...entry, limit: gzSize + PRIMARY_JS_MIN_HEADROOM_BYTES - 1, minHeadroomBytes: PRIMARY_JS_MIN_HEADROOM_BYTES}
          : entry,
      );
      checkWebBudgets({buildDir: dir, budgets: regressedHeadroomBudgets, log: () => {}, warn: () => {}, env: {}});
    } catch (err) {
      if (/primary JavaScript gzip headroom regressed to \d+ B/.test(err.message)) {
        headroomFloorRejected = true;
      }
    }
    if (!headroomFloorRejected) {
      throw new Error('Synthetic over-budget check failed to reject primary JavaScript headroom regression.');
    }

    log('Synthetic over-budget failure detection: OK (hard cap + headroom floor rejected deterministically)');
    return {ok: true, checked: ['hard-cap', 'headroom-floor']};
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
}

function parseCliArgs(argv) {
  let buildDir = DEFAULT_BUILD_DIR;
  let verifySyntheticFail = false;
  let asJson = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--verify-synthetic-fail') {
      verifySyntheticFail = true;
    } else if (arg === '--json') {
      asJson = true;
    } else if (arg === '--build-dir') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('--build-dir requires a directory path argument.');
      }
      buildDir = path.resolve(next);
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return {buildDir, verifySyntheticFail, asJson};
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const {buildDir, verifySyntheticFail, asJson} = parseCliArgs(process.argv.slice(2));
  const logs = [];
  const report = checkWebBudgets({
    buildDir,
    log: asJson ? line => logs.push(line) : console.log,
    warn: asJson ? line => logs.push(line) : console.warn,
  });
  let synthetic = null;
  if (verifySyntheticFail) {
    synthetic = verifySyntheticOverBudgetDetection({
      log: asJson ? line => logs.push(line) : console.log,
    });
  }
  if (asJson) {
    console.log(JSON.stringify({...report, synthetic}, null, 2));
  }
}
