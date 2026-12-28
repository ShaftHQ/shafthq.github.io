import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');

const NEUTRALITY_SCAN_DIRS = [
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

// Case-insensitive personal hardware identifiers (rog, ga401*, zephyrus, s25/s25u/s25ultra,
// sm-s9*/sm_s9*, compound rog labels like rogbook/myrog/rog1) while avoiding English words
// such as "program", "progress", "interrogate", "surrogate", "hydrogen", or "rogue".
const PERSONAL_DEVICE_CI_RE =
  /(?:ga401[a-z0-9_-]*|zephyrus|sm[-_]?s9[a-z0-9_-]*|\bs25(?:u|ultra|\+)?\b|(?:^|[^a-z0-9])rog(?:$|[^a-z0-9])|(?:^|[^a-z])rog(?:book|laptop|workstation|gpu|vram|vm|host|pc|device|session|fan|runner|preflight|\d+)(?:$|[^a-z0-9])|(?:^|[^a-z0-9])(?:my|local|dev|host|workstation|asus)rog(?:$|[^a-z0-9]))/i;

// Case-sensitive camelCase / PascalCase compound `Rog` identifiers (e.g. myRog, rogGpu, rogBook).
const PERSONAL_DEVICE_CAMEL_RE =
  /(?:[a-z]Rog(?:$|[^a-z])|\brog[A-Z][a-zA-Z0-9]*)/;

const DISALLOWED_LEGACY_PROVIDER_RE =
  /~\/\.gemini\/config\/skills\/chaos-engine-user|export_gemini_skills\.py/i;

function matchPersonalDevice(line) {
  return line.match(PERSONAL_DEVICE_CI_RE) || line.match(PERSONAL_DEVICE_CAMEL_RE);
}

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

test('personal device regexes catch compound/camelCase hardware labels without English false positives', () => {
  for (const hit of [
    'ROG GPU',
    'rog_gpu_job.sh',
    'rogbook',
    'myrog',
    'myRog',
    'rogGpu',
    'rog1',
    's25',
    's25u',
    'S25Ultra',
    'SM-S938B',
    'sm_s938b',
    'GA401QM',
    'Zephyrus',
  ]) {
    assert.ok(matchPersonalDevice(hit), `Expected matchPersonalDevice() to reject "${hit}"`);
  }

  for (const clean of [
    'program',
    'progress',
    'interrogate',
    'surrogate',
    'hydrogen',
    'rogue',
    'dialog',
    'broken',
    'micrograph',
  ]) {
    assert.equal(matchPersonalDevice(clean), null, `Unexpected false positive on "${clean}"`);
  }
});

test('Chaos docs, maintainer docs, Chaos SVGs, shared code, and scripts contain zero personal device names', () => {
  const violations = [];
  let scanned = 0;

  for (const dir of NEUTRALITY_SCAN_DIRS) {
    for (const file of walkFiles(dir)) {
      scanned += 1;
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        const match = matchPersonalDevice(line);
        if (match) {
          violations.push(`${path.relative(ROOT, file)}:${idx + 1}: "${match[0].trim()}"`);
        }
      });
    }
  }

  assert.ok(scanned > 50, `Expected to scan >50 files across ${NEUTRALITY_SCAN_DIRS.join(', ')}, got ${scanned}`);
  assert.deepEqual(
    violations,
    [],
    `Personal device identifiers found:\n${violations.join('\n')}`,
  );
});

test('Neutrality scan dirs contain zero legacy Gemini-branded user-overlay or export script paths', () => {
  const violations = [];
  for (const dir of NEUTRALITY_SCAN_DIRS) {
    for (const file of walkFiles(dir)) {
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        const match = line.match(DISALLOWED_LEGACY_PROVIDER_RE);
        if (match) {
          violations.push(`${path.relative(ROOT, file)}:${idx + 1}: "${match[0]}"`);
        }
      });
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Legacy provider-branded paths found:\n${violations.join('\n')}`,
  );
});
