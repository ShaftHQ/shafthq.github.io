import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { renderPromptAndToolSurfaceMdx, syncSnapshotFromPayload } from '../scripts/export-chaos-reference.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'export-chaos-reference.mjs');
const SNAPSHOT = path.join(ROOT, 'src', 'data', 'chaos-surface-snapshot.json');
const GENERATED = path.join(ROOT, 'docs-chaos', 'reference', 'prompt-and-tool-surface.mdx');

test('export-chaos-reference.mjs --check exits 0 on clean checkout', () => {
  const out = execFileSync(process.execPath, [SCRIPT, '--check'], { encoding: 'utf8' });
  assert.match(out, /ChaosEngine reference fresh/);
});

test('export-chaos-reference.mjs --check exits non-zero when generated MDX drifts', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chaos-ref-drift-'));
  try {
    const driftedOut = path.join(tmpDir, 'prompt-and-tool-surface.mdx');
    fs.writeFileSync(driftedOut, `${fs.readFileSync(GENERATED, 'utf8')}\n<!-- drift -->\n`, 'utf8');
    let failed = false;
    try {
      execFileSync(process.execPath, [SCRIPT, '--snapshot', SNAPSHOT, '--out', driftedOut, '--check'], {
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      failed = err.status === 1;
      assert.match(String(err.stderr || ''), /drift detected/i);
    }
    assert.equal(failed, true, 'expected --check to exit 1 on drifted MDX');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('export-chaos-reference.mjs --check exits non-zero when snapshot mutates', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chaos-ref-snap-'));
  try {
    const mutated = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
    mutated.source.version = '9.99999999.9';
    const snapPath = path.join(tmpDir, 'snapshot.json');
    fs.writeFileSync(snapPath, JSON.stringify(mutated, null, 2), 'utf8');
    let failed = false;
    try {
      execFileSync(process.execPath, [SCRIPT, '--snapshot', snapPath, '--out', GENERATED, '--check'], {
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      failed = err.status === 1;
    }
    assert.equal(failed, true, 'expected --check to exit 1 when snapshot diverges from generated MDX');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('rendered MDX contains zero raw hex colors, zero style tags, and complete lifecycle/matcher tables', () => {
  const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
  const mdx = renderPromptAndToolSurfaceMdx(snapshot);
  assert.doesNotMatch(mdx, /#[0-9a-fA-F]{3,8}\b/, 'generated MDX must contain zero raw hex colors');
  assert.doesNotMatch(mdx, /<style\b/i, 'generated MDX must contain zero inline style tags');
  for (const event of ['SessionStart', 'PreToolUse', 'PostToolUse', 'Stop', 'SubagentStop']) {
    assert.match(mdx, new RegExp(`\\|\\s*\`${event}\``), `missing lifecycle event ${event}`);
  }
  assert.match(mdx, /Preventive matcher entries \| 66/);
  assert.match(mdx, /Observational matcher entries \| 73/);
  assert.match(mdx, /Host hook coverage matrix/);
  assert.match(
    mdx,
    new RegExp(`\`${snapshot.source.repository}\` \`${snapshot.source.version.replaceAll('.', '\\.')}\``),
    'generated MDX must format upstream release tag without a leading v prefix',
  );
  assert.doesNotMatch(mdx, /`v\d+\.\d+\.\d+`/, 'generated MDX must not emit a bogus v-prefixed release tag');
});

test('parseArgs rejects missing flag values and flag-as-value (--out --check)', () => {
  for (const args of [['--out', '--check'], ['--snapshot'], ['--out'], ['--sync']]) {
    assert.throws(
      () => execFileSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', stdio: 'pipe' }),
      /Missing value for/,
      `expected missing value rejection for ${args.join(' ')}`,
    );
  }
});

test('syncSnapshotFromPayload handles mixed extra matchers, observational removals, empty entries, and invalid arrays', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chaos-ref-sync-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'manifests'), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, 'hooks'), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, 'VERSION'), '1.20261219.1\n', 'utf8');
    fs.writeFileSync(
      path.join(tmpDir, 'manifests', 'harness-index.json'),
      JSON.stringify({
        hosts: ['claude', 'codex'],
        hookHosts: ['claude'],
        entries: [
          { kind: 'portable', name: 'chaos-engine', path: 'skills/chaos-engine/SKILL.md' },
          { kind: 'portable', name: 'design-skills', path: 'addons/design-skills/SKILL.md' },
          { kind: 'vendor', name: 'caveman', path: 'vendor/caveman/SKILL.md' },
          { kind: 'role', name: 'reviewer', description: 'Read-only review.' },
        ],
      }),
      'utf8',
    );
    fs.writeFileSync(
      path.join(tmpDir, 'hooks', 'matchers.json'),
      JSON.stringify({
        preventive: ['Bash', 'Shell', 'run_workflow', 'BrandNewBoth', 'BrandNewPrevOnly'],
        observational: ['Bash', 'BrandNewBoth', 'BrandNewObsOnly'],
      }),
      'utf8',
    );
    const base = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
    const synced = syncSnapshotFromPayload(tmpDir, base);
    assert.equal(synced.source.version, '1.20261219.1');
    assert.deepEqual(synced.coreSkills, ['chaos-engine']);
    assert.deepEqual(synced.addons, ['design-skills']);
    assert.deepEqual(synced.vendorCompanions, ['caveman']);
    assert.deepEqual(synced.roles, [{ name: 'reviewer', responsibility: 'Read-only review' }]);
    const mdx = renderPromptAndToolSurfaceMdx(synced);
    assert.match(mdx, /Preventive matcher entries \| 5/);
    assert.match(mdx, /Observational matcher entries \| 3/);

    // Repeated --sync merges into existing Additional groups instead of duplicating category rows.
    fs.writeFileSync(
      path.join(tmpDir, 'hooks', 'matchers.json'),
      JSON.stringify({
        preventive: ['Bash', 'Shell', 'run_workflow', 'BrandNewBoth', 'BrandNewBoth2', 'BrandNewPrevOnly', 'BrandNewPrevOnly2'],
        observational: ['Bash', 'BrandNewBoth', 'BrandNewBoth2', 'BrandNewObsOnly', 'BrandNewObsOnly2'],
      }),
      'utf8',
    );
    const syncedTwice = syncSnapshotFromPayload(tmpDir, synced);
    const prevCats = syncedTwice.toolMatchers.preventive.map((g) => g.category);
    const obsCats = syncedTwice.toolMatchers.observationalOnly.map((g) => g.category);
    assert.equal(prevCats.length, new Set(prevCats).size, 'preventive categories must remain unique across repeated syncs');
    assert.equal(obsCats.length, new Set(obsCats).size, 'observational categories must remain unique across repeated syncs');

    // --sync --check must not mutate snapshotPath on drift.
    const snapCopy = path.join(tmpDir, 'snapshot.json');
    const origSnapText = fs.readFileSync(SNAPSHOT, 'utf8');
    fs.writeFileSync(snapCopy, origSnapText, 'utf8');
    assert.throws(() =>
      execFileSync(process.execPath, [SCRIPT, '--sync', tmpDir, '--snapshot', snapCopy, '--out', GENERATED, '--check'], {
        encoding: 'utf8',
        stdio: 'pipe',
      }),
    );
    assert.equal(fs.readFileSync(snapCopy, 'utf8'), origSnapText, '--sync --check must not write snapshot');

    // Empty entries must clear stale categories instead of retaining old snapshot items.
    fs.writeFileSync(
      path.join(tmpDir, 'manifests', 'harness-index.json'),
      JSON.stringify({ hosts: ['claude'], hookHosts: [], entries: [] }),
      'utf8',
    );
    const emptySynced = syncSnapshotFromPayload(tmpDir, base);
    assert.deepEqual(emptySynced.coreSkills, []);
    assert.deepEqual(emptySynced.addons, []);
    assert.deepEqual(emptySynced.vendorCompanions, []);
    assert.deepEqual(emptySynced.roles, []);

    // Non-array matchers must throw explicitly.
    fs.writeFileSync(path.join(tmpDir, 'hooks', 'matchers.json'), JSON.stringify({ preventive: null, observational: [] }), 'utf8');
    assert.throws(() => syncSnapshotFromPayload(tmpDir, base), /must contain array fields/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('skills-catalog.mdx and project-signals.json match chaos-surface-snapshot.json inventory', () => {
  const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
  const signals = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'project-signals.json'), 'utf8'));
  const catalog = fs.readFileSync(path.join(ROOT, 'docs-chaos', 'reference', 'skills-catalog.mdx'), 'utf8');
  assert.equal(signals.chaosSkills, snapshot.coreSkills.length, 'project-signals.json#chaosSkills must equal coreSkills count');
  assert.equal(signals.chaosVersion, snapshot.source.version, 'project-signals.json#chaosVersion must match snapshot version');
  assert.match(
    catalog,
    new RegExp(`^title: Core skills catalog \\(${snapshot.coreSkills.length} skills\\)$`, 'm'),
    'skills-catalog.mdx title count must match snapshot coreSkills count',
  );
  for (const name of [...snapshot.coreSkills, ...snapshot.addons, ...snapshot.vendorCompanions]) {
    assert.ok(catalog.includes(`\`${name}\``), `skills-catalog.mdx missing ${name}`);
  }
  const coreSection = catalog.match(/## Skill inventory by phase[^\n]*\n([\s\S]*?)\n## Optional add-on packs/);
  assert.ok(coreSection, 'skills-catalog.mdx missing core skill table section');
  const listedCore = [...coreSection[1].matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]);
  assert.deepEqual([...listedCore].sort(), [...snapshot.coreSkills].sort(), 'skills-catalog.mdx core table must match snapshot coreSkills 1:1');
  const retiredSkills = [
    'learn-from-external-harnesses',
    'codebase-onboarding',
    'requirements-intake',
    'opencode-delegate',
    'unit-and-component-testing',
    'api-integration-testing',
    'database-testing',
    'web-e2e-automation',
    'mobile-testing',
    'e2e-scenario-orchestration',
    'non-functional-testing',
  ];
  const walkDocs = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walkDocs(full) : /\.(md|mdx)$/.test(entry.name) ? [full] : [];
    });
  for (const file of walkDocs(path.join(ROOT, 'docs-chaos'))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const retired of retiredSkills) {
      assert.ok(!text.includes(retired), `${path.relative(ROOT, file)} must not reference retired skill ${retired}`);
    }
  }
  const chaosCore = fs.readFileSync(path.join(ROOT, 'shared', 'chaos-core.mjs'), 'utf8');
  assert.ok(
    chaosCore.includes(`${snapshot.coreSkills.length} core SDLC skills, and ${snapshot.addons.length} opt-in add-ons`),
    'shared/chaos-core.mjs system prompt must match snapshot coreSkills and addons counts',
  );
});

test('static/img/chaos architecture SVGs are zero-CSS, accessible, and explicitly sized', () => {
  for (const name of ['lifecycle-and-skills-loop.svg', 'multi-repo-context-map.svg']) {
    const svg = fs.readFileSync(path.join(ROOT, 'static', 'img', 'chaos', name), 'utf8');
    assert.match(svg, /\brole="img"/, `${name} must declare role="img"`);
    assert.match(svg, /<title\b[^>]*>[^<]+<\/title>/, `${name} must declare non-empty <title>`);
    assert.match(svg, /\bwidth="\d+"\s+height="\d+"/, `${name} must declare explicit width and height`);
    assert.match(svg, /<symbol\b/, `${name} should reuse <symbol> icon definitions`);
    assert.doesNotMatch(svg, /<style\b|@keyframes/i, `${name} must stay zero-CSS with no animations`);
  }
});
