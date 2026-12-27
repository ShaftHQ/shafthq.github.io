import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_BUILD_DIR = path.join(ROOT, 'build');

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
      limit: 195 * 1024,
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

  for (const {directory, prefix, limit, warnHeadroomBytes, label} of budgets) {
    const matches = fs.readdirSync(directory).filter(file => file.startsWith(prefix));
    if (matches.length !== 1) {
      throw new Error(`Expected one ${label} asset (${prefix}*), found ${matches.length}: [${matches.join(', ')}].`);
    }
    const size = gzipSync(fs.readFileSync(path.join(directory, matches[0]))).byteLength;
    const headroom = limit - size;
    if (size > limit) throw new Error(`${label} is ${size} gzip bytes; budget is ${limit}.`);
    log(`${label}: ${size}/${limit} gzip bytes (${headroom} B headroom)`);
    results.push({label, file: matches[0], size, limit, headroom});

    if (Number.isFinite(warnHeadroomBytes) && headroom < warnHeadroomBytes) {
      const message = `${label} gzip headroom is low: ${headroom} B remaining (${size}/${limit} B; warn threshold < ${warnHeadroomBytes} B).`;
      warnings.push({label, size, limit, headroom, warnHeadroomBytes, message});
      warn(`WARNING: ${message}`);
      if (env?.GITHUB_ACTIONS === 'true') {
        log(`::warning title=Web budget headroom low::${escapeWorkflowCommandData(message)}`);
      }
    }
  }

  // Verify root-relative /img/ URLs bypassed by css-loader url.filter exist in build/.
  const cssDir = path.join(buildDir, 'assets/css');
  for (const file of fs.readdirSync(cssDir).filter(name => name.endsWith('.css'))) {
    const css = fs.readFileSync(path.join(cssDir, file), 'utf8');
    for (const match of css.matchAll(/url\((["']?)(\/img\/[^"')?#]+)(?:[?#][^"')]+)?\1\)/g)) {
      const assetPath = path.join(buildDir, match[2].replace(/^\/+/, ''));
      if (!fs.existsSync(assetPath)) {
        throw new Error(`CSS ${file} references missing built image asset: ${match[2]}`);
      }
    }
  }

  return {results, warnings};
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  checkWebBudgets();
}
