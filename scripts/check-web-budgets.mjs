import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD_DIR = path.join(ROOT, 'build');

const budgets = [
  {directory: path.join(BUILD_DIR, 'assets/css'), prefix: 'styles.', limit: 30 * 1024, label: 'site CSS'},
  {directory: path.join(BUILD_DIR, 'assets/css'), prefix: 'async-styles.', limit: 10 * 1024, label: 'async CSS'},
  {directory: path.join(BUILD_DIR, 'assets/js'), prefix: 'main.', limit: 195 * 1024, label: 'primary JavaScript'},
  {directory: path.join(BUILD_DIR, 'assets/js'), prefix: 'runtime~main.', limit: 16 * 1024, label: 'runtime JavaScript'},
  {directory: path.join(BUILD_DIR, 'assets/js'), prefix: 'tags-data.', limit: 32 * 1024, label: 'async tags data'},
];

for (const {directory, prefix, limit, label} of budgets) {
  const matches = fs.readdirSync(directory).filter(file => file.startsWith(prefix));
  if (matches.length !== 1) {
    throw new Error(`Expected one ${label} asset (${prefix}*), found ${matches.length}: [${matches.join(', ')}].`);
  }
  const size = gzipSync(fs.readFileSync(path.join(directory, matches[0]))).byteLength;
  if (size > limit) throw new Error(`${label} is ${size} gzip bytes; budget is ${limit}.`);
  console.log(`${label}: ${size}/${limit} gzip bytes`);
}

// Verify root-relative /img/ URLs bypassed by css-loader url.filter exist in build/.
const cssDir = path.join(BUILD_DIR, 'assets/css');
for (const file of fs.readdirSync(cssDir).filter(name => name.endsWith('.css'))) {
  const css = fs.readFileSync(path.join(cssDir, file), 'utf8');
  for (const match of css.matchAll(/url\((["']?)(\/img\/[^"')?#]+)(?:[?#][^"')]+)?\1\)/g)) {
    const assetPath = path.join(BUILD_DIR, match[2].replace(/^\/+/, ''));
    if (!fs.existsSync(assetPath)) {
      throw new Error(`CSS ${file} references missing built image asset: ${match[2]}`);
    }
  }
}
