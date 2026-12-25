import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SHIPPED_SVGS = [
  {
    rel: 'static/img/chaos/vxd-collage-plugin-firewall-light.svg',
    url: '/img/chaos/vxd-collage-plugin-firewall-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/collage-explainer-and-plugin-firewall.mdx',
  },
  {
    rel: 'static/img/chaos/vxd-collage-plugin-firewall-dark.svg',
    url: '/img/chaos/vxd-collage-plugin-firewall-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/collage-explainer-and-plugin-firewall.mdx',
  },
];

const SHIPPED_GUIDES = [
  'guides/sfx-sync-and-av-verification',
  'guides/collage-explainer-and-plugin-firewall',
];

function stripCodeFences(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let fence = null;
  for (const line of lines) {
    const m = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (m) {
      const ch = m[1][0];
      const len = m[1].length;
      if (!fence) {
        if (!(ch === '`' && m[2].includes('`'))) {
          fence = { ch, len };
          continue;
        }
      } else if (ch === fence.ch && len >= fence.len && /^\s*$/.test(m[2])) {
        fence = null;
        continue;
      }
    }
    if (!fence) out.push(line);
  }
  return out.join('\n');
}

test('ce-sfx-manifest-v1.schema.json is valid Draft 2020-12 and matches embedded MDX example', () => {
  const schemaPath = path.join(ROOT, 'static/schemas/ce-sfx-manifest-v1.schema.json');
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema');
  assert.equal(schema.$id, 'https://docs.automatest.org/schemas/ce-sfx-manifest-v1.schema.json');
  assert.equal(schema.title, 'ce-sfx-manifest/v1');
  assert.equal(schema.additionalProperties, false);

  const mdxPath = path.join(ROOT, 'docs-chaos/guides/sfx-sync-and-av-verification.mdx');
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  const jsonMatch = mdx.match(/```json\n([\s\S]*?)\n```/);
  assert.ok(jsonMatch, 'sfx-sync-and-av-verification.mdx must embed a JSON manifest example');
  const sample = JSON.parse(jsonMatch[1]);

  for (const req of schema.required) {
    assert.ok(Object.hasOwn(sample, req), `Sample missing required field "${req}"`);
  }
  assert.equal(sample.schema_version, schema.properties.schema_version.const);
  assert.match(sample.id, new RegExp(schema.properties.id.pattern));
  assert.match(sample.sha256, new RegExp(schema.properties.sha256.pattern));
  assert.ok(schema.properties.spdx_license.enum.includes(sample.spdx_license));
  assert.ok(schema.properties.sample_rate_hz.enum.includes(sample.sample_rate_hz));
  assert.ok(schema.properties.bit_depth.enum.includes(sample.bit_depth));
  assert.ok(sample.channels >= 1 && sample.channels <= 2);

  // Monotonic 5-point envelope
  const t = sample.timing;
  assert.ok(
    t.audible_start >= 0 &&
      t.audible_start <= t.onset &&
      t.onset <= t.peak &&
      t.peak <= t.body_end &&
      t.body_end <= t.audible_end,
    'Sample timing must be monotonic',
  );
  assert.ok(schema.properties.sync.properties.meets.enum.includes(sample.sync.meets));
  assert.ok(sample.sync.at >= 0);

  // Loudness & ducking bounds
  assert.ok(sample.loudness.short_150ms_max_lufs >= -32.0 && sample.loudness.short_150ms_max_lufs <= -17.0);
  assert.ok(sample.loudness.true_peak_dbtp <= -3.0);
  assert.ok(sample.loudness.stereo_correlation_min >= 0.0 && sample.loudness.stereo_correlation_min <= 1.0);
  assert.ok(sample.under_voiceover_db >= -8.0 && sample.under_voiceover_db <= -1.0);
  assert.equal(sample.low_band_guard.cutoff_hz, 110);
  assert.ok(sample.low_band_guard.max_energy_db <= -3.0);

  // No unknown top-level keys
  const allowedTop = new Set(Object.keys(schema.properties));
  for (const key of Object.keys(sample)) {
    assert.ok(allowedTop.has(key), `Unexpected top-level key "${key}"`);
  }
});

test('Wave DOC-W9 SVGs use Caliber v2.0 tokens, explicit dimensions, zero unsafe constructs, and are embedded', () => {
  const retiredRe = /#06080d|#10141c|#ff3b4d|quantum-mandate|quantum\s+mandate|shaft-monochrome/i;
  const unsafeRe = /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:|data\s*:\s*text\/html|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i;

  for (const item of SHIPPED_SVGS) {
    const svg = fs.readFileSync(path.join(ROOT, item.rel), 'utf8');
    assert.match(svg, new RegExp(`width="${item.width}"`), `${item.rel} missing width="${item.width}"`);
    assert.match(svg, new RegExp(`height="${item.height}"`), `${item.rel} missing height="${item.height}"`);
    assert.match(svg, new RegExp(`viewBox="0 0 ${item.width} ${item.height}"`), `${item.rel} missing viewBox`);
    assert.doesNotMatch(svg, unsafeRe, `${item.rel} contains unsafe or external SVG construct`);
    assert.doesNotMatch(svg, retiredRe, `${item.rel} contains retired token or theme identifier`);

    const host = fs.readFileSync(path.join(ROOT, item.hostDoc), 'utf8');
    assert.ok(host.includes(item.url), `${item.rel} is orphaned — not embedded in ${item.hostDoc}`);
  }
});

test('Wave DOC-W9 guides are wired in sidebarsChaos.js with zero MDX bare-brace leaks', () => {
  const sidebars = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  for (const id of SHIPPED_GUIDES) {
    assert.ok(sidebars.includes(`'${id}'`), `sidebarsChaos.js missing '${id}'`);
    const mdxPath = path.join(ROOT, 'docs-chaos', `${id}.mdx`);
    const prose = stripCodeFences(fs.readFileSync(mdxPath, 'utf8'));
    const cleaned = prose
      .replace(/`[^`]*`/g, '')
      .replace(/\b(?:width|height)=\{\d+\}/g, '')
      .replace(/\bstyle=\{\{[^}]+\}\}/g, '');
    assert.equal(cleaned.includes('{') || cleaned.includes('}'), false, `${id}.mdx has bare unescaped brace in prose`);
  }
});
