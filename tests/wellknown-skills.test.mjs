import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import {
  DISCOVERY_SCHEMA_V2,
  MAX_WELLKNOWN_INDEX_BYTES,
  OUT_BASE,
  buildWellKnownSkills,
  computeSkillsLockV2FileHash,
  verifyWellKnownSkills,
} from '../scripts/build-wellknown-skills.mjs';

test('computeSkillsLockV2FileHash matches skills-lock.json v2 SKILL.md reference vector', () => {
  assert.equal(
    computeSkillsLockV2FileHash('SKILL.md', Buffer.from('# hi\r\n', 'utf8')),
    '93c36952d8843b33e68ae970ebabcc03e1687c9bb0dd1ecaf357060318952f55'
  );
});

test('buildWellKnownSkills emits valid discovery/0.2.0 index under 1 MiB cap and verify catches drift', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'vsk-docs-'));
  try {
    const res = buildWellKnownSkills(tmp);
    assert.ok(res.bytes > 0 && res.bytes < MAX_WELLKNOWN_INDEX_BYTES);
    assert.equal(res.indexDoc.$schema, DISCOVERY_SCHEMA_V2);
    assert.equal(res.count, 3);
    for (const entry of res.indexDoc.skills) {
      assert.equal(entry.type, 'skill-md');
      assert.match(entry.digest, /^sha256:[0-9a-f]{64}$/);
      const disk = readFileSync(join(tmp, entry.name, 'SKILL.md'));
      assert.ok(disk.length > 40);
    }
    assert.equal(verifyWellKnownSkills(tmp).ok, true);

    writeFileSync(join(tmp, 'shaft-developer', 'SKILL.md'), '# tampered\n', 'utf8');
    assert.throws(() => verifyWellKnownSkills(tmp), /Digest mismatch/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('checked-in static/.well-known/agent-skills matches deterministic generator', () => {
  const res = verifyWellKnownSkills(OUT_BASE);
  assert.equal(res.ok, true);
  assert.equal(res.count, 3);
  assert.ok(res.bytes < MAX_WELLKNOWN_INDEX_BYTES);
});
