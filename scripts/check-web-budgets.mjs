import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';

const budgets = [
  {directory: 'build/assets/css', prefix: 'styles.', limit: 30 * 1024, label: 'site CSS'},
  {directory: 'build/assets/css', prefix: 'async-styles.', limit: 10 * 1024, label: 'async CSS'},
  {directory: 'build/assets/js', prefix: 'main.', limit: 195 * 1024, label: 'primary JavaScript'},
  {directory: 'build/assets/js', prefix: 'runtime~main.', limit: 16 * 1024, label: 'runtime JavaScript'},
  {directory: 'build/assets/js', prefix: 'tags-data.', limit: 32 * 1024, label: 'async tags data'},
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
for (const file of fs.readdirSync('build/assets/css').filter(name => name.endsWith('.css'))) {
  const css = fs.readFileSync(path.join('build/assets/css', file), 'utf8');
  for (const match of css.matchAll(/url\((["']?)(\/img\/[^"')?#]+)(?:[?#][^"')]+)?\1\)/g)) {
    const assetPath = path.join('build', match[2].replace(/^\/+/, ''));
    if (!fs.existsSync(assetPath)) {
      throw new Error(`CSS ${file} references missing built image asset: ${match[2]}`);
    }
  }
}
