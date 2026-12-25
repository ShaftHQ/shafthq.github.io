#!/usr/bin/env node
/**
 * Emits static/.well-known/agent-skills/index.json (agentskills.io discovery/0.2.0)
 * and curated SKILL.md mirrors (< 1 MiB hard cap) so `npx skills add https://docs.automatest.org`
 * resolves official Automatest skills with SHA-256 artifact digests and skills-lock.json v2 hashes.
 */
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
export const OUT_BASE = join(ROOT, 'static', '.well-known', 'agent-skills');
export const DISCOVERY_SCHEMA_V2 = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json';
export const MAX_WELLKNOWN_INDEX_BYTES = 1024 * 1024;
export const SKILL_SLUG_RE = /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;

export function assertValidSkillSlug(name) {
  if (typeof name !== 'string' || !SKILL_SLUG_RE.test(name)) {
    throw new Error(`Invalid skill slug "${name}": must match ${SKILL_SLUG_RE}`);
  }
}

function assertNotSymlink(targetPath) {
  try {
    if (lstatSync(targetPath).isSymbolicLink()) {
      throw new Error(`Symlink rejected: ${targetPath}`);
    }
  } catch (err) {
    if (err && err.code === 'ENOENT') return;
    throw err;
  }
}

function assertContained(realBase, targetPath) {
  const realTarget = realpathSync(targetPath);
  if (realTarget !== realBase && !realTarget.startsWith(realBase + sep)) {
    throw new Error(`Path escapes output root: ${targetPath}`);
  }
}

export function computeSkillsLockV2FileHash(relPath, rawBuffer) {
  const normalizedPath = Buffer.from(relPath.split('\\').join('/').replace(/^\/+/, ''), 'utf8');
  const isBinary = rawBuffer.includes(0);
  const body = !isBinary && rawBuffer.includes(Buffer.from('\r\n'))
    ? Buffer.from(rawBuffer.toString('latin1').replaceAll('\r\n', '\n'), 'latin1')
    : rawBuffer;
  const h = createHash('sha256');
  h.update(normalizedPath);
  h.update('\0');
  h.update(String(body.length));
  h.update('\0');
  h.update(body);
  return h.digest('hex');
}

const OFFICIAL_SKILLS = [
  {
    name: 'shaft-developer',
    description: 'Use when any SHAFT testing task starts, to load exactly one specialist reference before the work.',
    body: [
      '---',
      'name: "shaft-developer"',
      'description: "Use when any SHAFT testing task starts, to load exactly one specialist reference before the work."',
      'license: "MIT"',
      '---',
      '',
      '# SHAFT Developer Router',
      '',
      'Canonical source: `https://github.com/AutomatestHQ/shaft` (`shaft-skills/shaft-developer/SKILL.md`).',
      'Install with the SHAFT installer (`--install-shaft-skills`), the Claude Code marketplace (`AutomatestHQ/shaft`), or `DO_NOT_TRACK=1 npx skills add https://docs.automatest.org --skill shaft-developer --copy`.',
      '',
    ].join('\n'),
  },
  {
    name: 'chaos-engine',
    description: 'Portable ChaosEngine SDLC, architecture, debugging, testing, and Skill Forge entry router.',
    body: [
      '---',
      'name: "chaos-engine"',
      'description: "Portable ChaosEngine SDLC, architecture, debugging, testing, and Skill Forge entry router."',
      'license: "MIT"',
      '---',
      '',
      '# ChaosEngine Router',
      '',
      'Canonical source: `https://github.com/AutomatestHQ/chaos-engine` (`harness/skills/chaos-engine/SKILL.md`).',
      'Discover capabilities offline with `+0 B` L1 overhead via `python3 .chaos-engine/tool.py skill find <query>` and verify `skills-lock.json` v2 pins via `python3 .chaos-engine/tool.py skill lock --verify`.',
      '',
    ].join('\n'),
  },
  {
    name: 'chaos-control',
    description: 'Canonical ChaosControl v4.1 multi-device execution contract enforcing ChaosEnvelope v3 and Two-Gate approval (MAX_APPROVALS = 1).',
    body: [
      '---',
      'name: "chaos-control"',
      'description: "Canonical ChaosControl v4.1 multi-device execution contract enforcing ChaosEnvelope v3 and Two-Gate approval (MAX_APPROVALS = 1)."',
      'license: "MIT"',
      '---',
      '',
      '# ChaosControl v4.1 Router',
      '',
      'Canonical source: `https://github.com/AutomatestHQ/chaos-control` (`skills/chaos-control/SKILL.md`).',
      'Enforces `MAX_APPROVALS = 1`, `ChaosEnvelope v3`, `core/verification_harness_guard.py`, and zero-telemetry pre-seal capability checks.',
      '',
    ].join('\n'),
  },
];

export function renderWellKnownPayload(skillList = OFFICIAL_SKILLS) {
  const files = [];
  const skills = [];
  for (const item of skillList) {
    assertValidSkillSlug(item.name);
    const buf = Buffer.from(item.body, 'utf8');
    const sha256 = createHash('sha256').update(buf).digest('hex');
    files.push({ rel: join(item.name, 'SKILL.md'), buf, name: item.name, sha256 });
    skills.push({
      name: item.name,
      type: 'skill-md',
      description: item.description,
      url: `/.well-known/agent-skills/${item.name}/SKILL.md`,
      digest: `sha256:${sha256}`,
    });
  }
  const indexDoc = {
    $schema: DISCOVERY_SCHEMA_V2,
    skills,
  };
  const indexJson = JSON.stringify(indexDoc, null, 2) + '\n';
  const indexBytes = Buffer.byteLength(indexJson, 'utf8');
  if (indexBytes > MAX_WELLKNOWN_INDEX_BYTES) {
    throw new Error(`index.json (${indexBytes} B) exceeds 1 MiB discovery cap`);
  }
  return { files, indexDoc, indexJson, indexBytes };
}

export function buildWellKnownSkills(outBase = OUT_BASE) {
  const { files, indexDoc, indexJson } = renderWellKnownPayload();
  assertNotSymlink(outBase);
  mkdirSync(outBase, { recursive: true });
  assertNotSymlink(outBase);
  const realBase = realpathSync(outBase);
  for (const file of files) {
    const skillDir = join(outBase, file.name);
    assertNotSymlink(skillDir);
    mkdirSync(skillDir, { recursive: true });
    assertNotSymlink(skillDir);
    assertContained(realBase, skillDir);
    const skillMdPath = join(skillDir, 'SKILL.md');
    assertNotSymlink(skillMdPath);
    writeFileSync(skillMdPath, file.buf);
    assertNotSymlink(skillMdPath);
    assertContained(realBase, skillMdPath);
  }
  const indexPath = join(outBase, 'index.json');
  assertNotSymlink(indexPath);
  writeFileSync(indexPath, indexJson, 'utf8');
  assertNotSymlink(indexPath);
  assertContained(realBase, indexPath);
  return { indexPath, bytes: statSync(indexPath).size, count: indexDoc.skills.length, indexDoc };
}

export function verifyWellKnownSkills(outBase = OUT_BASE) {
  const { files, indexJson } = renderWellKnownPayload();
  assertNotSymlink(outBase);
  if (!existsSync(outBase)) {
    throw new Error(`Missing ${outBase}`);
  }
  const realBase = realpathSync(outBase);
  const indexPath = join(outBase, 'index.json');
  assertNotSymlink(indexPath);
  if (!existsSync(indexPath)) {
    throw new Error(`Missing ${indexPath}`);
  }
  assertContained(realBase, indexPath);
  const rawIndex = readFileSync(indexPath, 'utf8');
  if (Buffer.byteLength(rawIndex, 'utf8') > MAX_WELLKNOWN_INDEX_BYTES) {
    throw new Error(`${indexPath} exceeds 1 MiB discovery cap`);
  }
  const existing = JSON.parse(rawIndex);
  if (existing.$schema !== DISCOVERY_SCHEMA_V2 || !Array.isArray(existing.skills) || existing.skills.length < 3) {
    throw new Error(`Invalid discovery/0.2.0 schema or skill count in ${indexPath}`);
  }
  if (rawIndex !== indexJson) {
    throw new Error(`Drift detected in ${indexPath}; re-run node scripts/build-wellknown-skills.mjs`);
  }
  for (const file of files) {
    const skillDir = join(outBase, file.name);
    assertNotSymlink(skillDir);
    if (!existsSync(skillDir)) {
      throw new Error(`Missing skill dir ${skillDir}`);
    }
    assertContained(realBase, skillDir);
    const diskPath = join(outBase, file.rel);
    assertNotSymlink(diskPath);
    if (!existsSync(diskPath)) {
      throw new Error(`Missing mirror ${diskPath}`);
    }
    assertContained(realBase, diskPath);
    const diskBuf = readFileSync(diskPath);
    const actualSha = createHash('sha256').update(diskBuf).digest('hex');
    if (actualSha !== file.sha256) {
      throw new Error(`Digest mismatch for ${diskPath}: expected sha256:${file.sha256}, got sha256:${actualSha}`);
    }
  }
  return { ok: true, count: existing.skills.length, bytes: Buffer.byteLength(rawIndex, 'utf8') };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const checkOnly = process.argv.includes('--check');
  if (checkOnly) {
    const res = verifyWellKnownSkills(OUT_BASE);
    console.log(`wellknown-skills: OK (${res.count} skills, ${res.bytes} B < 1 MiB).`);
  } else {
    const res = buildWellKnownSkills(OUT_BASE);
    console.log(`wellknown-skills: wrote ${res.count} skills (${res.bytes} B) to ${res.indexPath}.`);
  }
}
