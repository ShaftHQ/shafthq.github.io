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
      '- **Cloud-VM Drive Queue Bus / Release Compatibility:** Keep `# X-ChaosControl-Managed: v4` with `0600` `gdrive-queue.env`, pair `CHAOS_EXPECTED_OWNER_HASH` with `CHAOS_OWNER_PBKDF2_SALT_B64`, sync `files["registry.json"]` in place on the 12-key sealer vault (vs. 1-file `export-vault-bundle`), and verify Linux `gi` AT-SPI2 availability.',
      '',
    ].join('\n'),
  },
  {
    name: 'video-producer',
    description: 'Run commercial-safe Chaos Cut video production, post-mux echo gating, and Remotion or FFmpeg render pipelines. Do not use for non-media software tasks.',
    body: [
      '---',
      'name: video-producer',
      'description: Run commercial-safe Chaos Cut video production, post-mux echo gating, and Remotion or FFmpeg render pipelines. Do not use for non-media software tasks.',
      'license: Apache-2.0',
      'metadata:',
      '  author: AutomatestHQ',
      '  tags: [chaos-cut, video-producer, remotion, ffmpeg, audio-qc]',
      '---',
      '',
      '# Chaos Cut Video Producer Router',
      '',
      'Canonical source: `https://github.com/AutomatestHQ/chaos-cut` (`skills/video-producer/SKILL.md`).',
      'Enforces commercial-safe SPDX licensing, `shared/scripts/postmux_echo_gate.py` (`pause_tail_rms_dbfs <= -44.0 dBFS`, `early_to_late_drop_db >= 18.0 dB`, `TP <= -1.5 dBTP`), and flat leaf subskill discovery.',
      '',
    ].join('\n'),
  },
  {
    name: 'chaos-terminal',
    description: 'Operate Chaos Terminal VT/escape-safe Pocket HUDs, mTLS streams, and isolated .grok/.claude co-installs. Do not use for browser or VR tasks.',
    body: [
      '---',
      'name: chaos-terminal',
      'description: Operate Chaos Terminal VT/escape-safe Pocket HUDs, mTLS streams, and isolated .grok/.claude co-installs. Do not use for browser or VR tasks.',
      'license: MIT',
      'metadata:',
      '  author: AutomatestHQ',
      '  tags: [chaos-terminal, pocket-hud, vt-safety, mtls]',
      '---',
      '',
      '# Chaos Terminal Router',
      '',
      'Canonical source: `https://github.com/AutomatestHQ/chaos-terminal` (`skills/chaos-terminal/SKILL.md`).',
      'Enforces `?1049h`-safe Caliber v2.1 Pocket HUD framing (`<= 16,384 B`), BiDi sanitization preserving `U+200D`, and `[compat.claude] = false` `.grok` co-install isolation.',
      '',
    ].join('\n'),
  },
  {
    name: 'chaos-vr',
    description: 'Build and verify Chaos VR Quest 3 comfort envelopes (72/90/120 Hz), vergence depth bounds, and COPPA zero-egress gates. Do not use for 2D web tasks.',
    body: [
      '---',
      'name: chaos-vr',
      'description: Build and verify Chaos VR Quest 3 comfort envelopes (72/90/120 Hz), vergence depth bounds, and COPPA zero-egress gates. Do not use for 2D web tasks.',
      'license: MIT',
      'metadata:',
      '  author: AutomatestHQ',
      '  tags: [chaos-vr, quest-3, coppa, comfort-envelope, spatial]',
      '---',
      '',
      '# Chaos VR Router',
      '',
      'Canonical source: `https://github.com/AutomatestHQ/chaos-vr` (`skills/chaos-vr/SKILL.md`).',
      'Enforces Quest 3 `72/90/120 Hz` comfort envelopes (`[0.45m, 2.50m]`), COPPA zero-egress isolation, KU100 HRTF 7.1 spatial audio, and Caliber v2.1 Voxel Emerald tokens (`#3C8527` / `#4ADE32`).',
      '',
    ].join('\n'),
  },
  {
    name: 'automatest-docs',
    description: 'Maintain AutomatestHQ/docs Caliber v2.1 guides, zero-CLS dual-theme SVGs, llms.txt token budgets, and well-known discovery. Do not use for product runtime code.',
    body: [
      '---',
      'name: automatest-docs',
      'description: Maintain AutomatestHQ/docs Caliber v2.1 guides, zero-CLS dual-theme SVGs, llms.txt token budgets, and well-known discovery. Do not use for product runtime code.',
      'license: MIT',
      'metadata:',
      '  author: AutomatestHQ',
      '  tags: [automatest-docs, docusaurus, caliber-v21, llms-txt, well-known]',
      '---',
      '',
      '# Automatest Docs Portal Router',
      '',
      'Canonical source: `https://github.com/AutomatestHQ/docs` (`https://docs.automatest.org`).',
      'Enforces `tokens.css < 3,072 B`, zero-CLS paired `caliber-v1` SVGs (`< 3,584 B`, WCAG 2.2 AA `>= 4.5:1`, SC 1.4.11 `>= 3.0:1`), `llms.txt <= 4,096` estTokens, and `--merge` on `main`.',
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
  if (existing.$schema !== DISCOVERY_SCHEMA_V2 || !Array.isArray(existing.skills) || existing.skills.length < 7) {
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
