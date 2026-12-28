import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');

const DEVICE_SCAN_DIRS = [
  'docs-chaos',
  'docs/maintainers',
  'static/img/chaos',
  'shared',
  'scripts',
];

const TEXT_EXTENSIONS = new Set([
  '.md',
  '.mdx',
  '.svg',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.tsx',
  '.py',
  '.sh',
  '.json',
  '.yml',
  '.yaml',
  '.txt',
]);

// Matches personal hardware identifiers (rog, ga401*, zephyrus, s25, sm-s9*) while avoiding
// false positives inside unrelated words such as "program", "rogue", or "progress".
const PERSONAL_DEVICE_RE =
  /(?:ga401[a-z0-9-]*|zephyrus|sm-s9[a-z0-9-]*|\bs25\b|(?:^|[^a-z0-9])rog(?:$|[^a-z0-9]))/i;

const DISALLOWED_LEGACY_PROVIDER_RE =
  /~\/\.gemini\/config\/skills\/chaos-engine-user|export_gemini_skills\.py/i;

function walkFiles(relDir) {
  const full = path.join(ROOT, relDir);
  if (!fs.existsSync(full)) return [];
  const results = [];
  const stack = [full];
  while (stack.length > 0) {
    const cur = stack.pop();
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const next = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        stack.push(next);
      } else if (entry.isFile() && TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        results.push(next);
      }
    }
  }
  return results.sort();
}

test('Chaos docs, maintainer docs, Chaos SVGs, shared code, and scripts contain zero personal device names', () => {
  const violations = [];
  let scanned = 0;

  for (const dir of DEVICE_SCAN_DIRS) {
    for (const file of walkFiles(dir)) {
      scanned += 1;
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        const match = line.match(PERSONAL_DEVICE_RE);
        if (match) {
          violations.push(`${path.relative(ROOT, file)}:${idx + 1}: "${match[0].trim()}"`);
        }
      });
    }
  }

  assert.ok(scanned > 50, `Expected to scan >50 files across ${DEVICE_SCAN_DIRS.join(', ')}, got ${scanned}`);
  assert.deepEqual(
    violations,
    [],
    `Personal device identifiers found:\n${violations.join('\n')}`,
  );
});

test('docs-chaos contains zero legacy Gemini-branded user-overlay or export script paths', () => {
  const violations = [];
  for (const file of walkFiles('docs-chaos')) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, idx) => {
      const match = line.match(DISALLOWED_LEGACY_PROVIDER_RE);
      if (match) {
        violations.push(`${path.relative(ROOT, file)}:${idx + 1}: "${match[0]}"`);
      }
    });
  }

  assert.deepEqual(
    violations,
    [],
    `Legacy provider-branded paths found in docs-chaos:\n${violations.join('\n')}`,
  );
});
