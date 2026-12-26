import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const Ajv2020 = require('ajv/dist/2020');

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
  {
    rel: 'static/img/chaos/cct-cleanroom-pipeline-light.svg',
    url: '/img/chaos/cct-cleanroom-pipeline-light.svg',
    width: '960',
    height: '280',
    hostDoc: 'docs-chaos/guides/content-studio-cleanroom-architecture.mdx',
  },
  {
    rel: 'static/img/chaos/cct-cleanroom-pipeline-dark.svg',
    url: '/img/chaos/cct-cleanroom-pipeline-dark.svg',
    width: '960',
    height: '280',
    hostDoc: 'docs-chaos/guides/content-studio-cleanroom-architecture.mdx',
  },
];

const SHIPPED_GUIDES = [
  'guides/sfx-sync-and-av-verification',
  'guides/collage-explainer-and-plugin-firewall',
  'guides/content-studio-cleanroom-architecture',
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

// assert-justified: replaced manual field checks with strict Ajv Draft 2020-12 schema compilation validating both singleAsset and timelineCueList shapes plus negative rejections
test('ce-sfx-manifest-v1.schema.json compiles under strict Ajv 2020-12 and validates both MDX shapes plus negative cases', () => {
  const schemaPath = path.join(ROOT, 'static/schemas/ce-sfx-manifest-v1.schema.json');
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema');
  assert.equal(schema.$id, 'https://docs.automatest.org/schemas/ce-sfx-manifest-v1.schema.json');
  assert.equal(schema.title, 'ce-sfx-manifest/v1');
  assert.equal(schema.$defs.singleAsset.additionalProperties, false);
  assert.equal(schema.$defs.timelineCueList.additionalProperties, false);
  assert.equal(schema.$defs.timelineCueList.properties.cues.items.additionalProperties, false);

  const ajv = new Ajv2020({ strict: true, allErrors: true });
  const validate = ajv.compile(schema);

  const mdxPath = path.join(ROOT, 'docs-chaos/guides/sfx-sync-and-av-verification.mdx');
  const mdx = fs.readFileSync(mdxPath, 'utf8');
  const jsonBlocks = [...mdx.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => JSON.parse(m[1]));
  assert.equal(jsonBlocks.length, 2, 'sfx-sync-and-av-verification.mdx must embed single-asset and timeline cue-list JSON examples');

  const [singleAsset, timelineCueList] = jsonBlocks;
  assert.equal(singleAsset.schema_version, 'ce-sfx-manifest/v1');
  assert.equal(timelineCueList.schema, 'ce-sfx-manifest/v1');
  assert.ok(Array.isArray(timelineCueList.cues) && timelineCueList.cues.length >= 1);

  assert.equal(validate(singleAsset), true, `Single-asset example failed Ajv: ${JSON.stringify(validate.errors)}`);
  assert.equal(validate(timelineCueList), true, `Timeline cue-list example failed Ajv: ${JSON.stringify(validate.errors)}`);

  // Monotonic 5-point envelope invariant on both embedded examples
  for (const timing of [singleAsset.timing, ...timelineCueList.cues.map((c) => c.timing)]) {
    assert.ok(
      timing.audible_start >= 0 &&
        timing.audible_start <= timing.onset &&
        timing.onset <= timing.peak &&
        timing.peak <= timing.body_end &&
        timing.body_end <= timing.audible_end,
      'Sample timing must be monotonic',
    );
  }

  // Negative schema assertions
  assert.equal(validate({ ...singleAsset, unexpected_field: true }), false, 'Must reject unknown top-level key');
  assert.equal(validate({ ...singleAsset, spdx_license: 'CC-BY-NC-4.0' }), false, 'Must reject non-CC0-1.0 spdx_license');
  assert.equal(validate({ ...singleAsset, tuning: { pitch_semitones_range: [] } }), false, 'Must reject empty pitch_semitones_range');
  assert.equal(validate({ ...singleAsset, tuning: { pitch_semitones_range: [-2] } }), false, 'Must reject 1-element pitch_semitones_range');
  assert.equal(validate({ ...singleAsset, tuning: { pitch_semitones_range: [-2, 2] } }), true, 'Must accept 2-tuple pitch_semitones_range');
  assert.equal(validate({ ...singleAsset, under_voiceover_db: -10.0 }), false, 'Must reject out-of-range singleAsset under_voiceover_db');
  assert.equal(
    validate({ schema: 'ce-sfx-manifest/v1', cues: [{ ...timelineCueList.cues[0], under_voiceover_db: -15.0 }] }),
    false,
    'Must reject out-of-range timelineCueList under_voiceover_db',
  );
  assert.equal(
    validate({ ...singleAsset, loudness: { ...singleAsset.loudness, true_peak_dbtp: -150.0 } }),
    false,
    'Must reject true_peak_dbtp < -120.0',
  );
  assert.equal(
    validate({ ...singleAsset, low_band_guard: { ...singleAsset.low_band_guard, max_energy_db: -150.0 } }),
    false,
    'Must reject low_band_guard.max_energy_db < -120.0',
  );
});

test('Wave DOC-W9 SVGs use Caliber v2.0 tokens, explicit dimensions, zero unsafe constructs, and are embedded', () => {
  const retiredRe = /#(?:06080d|10141c|161c28|f2f7ff|ff3b4d|2f7dff|61d4ff|1b5fd6|0a6fbf|0060a8|006ec0|0162ab|00e5ff|474747|484848|083344|06b6d4|0b1220|07111f|102a31|00263f|af0505|ffb547|ffc46b|7fd8c4|4cc2ff|8cc8ff|7cc4fa|f5fdff|dff5f4|0ea5e9|14b8a6)(?:[0-9a-f]{2})?(?![0-9a-f])|quantum-mandate|quantum\s+mandate|shaft-monochrome/i;
  const unsafeRe = /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:|data\s*:\s*text\/html|https?:\/\/(?!www\.w3\.org\/2000\/svg(?:["'\s]|$))/i;

  for (const item of SHIPPED_SVGS) {
    const svg = fs.readFileSync(path.join(ROOT, item.rel), 'utf8');
    assert.match(svg, new RegExp(`width="${item.width}"`), `${item.rel} missing width="${item.width}"`);
    assert.match(svg, new RegExp(`height="${item.height}"`), `${item.rel} missing height="${item.height}"`);
    assert.match(svg, new RegExp(`viewBox="0 0 ${item.width} ${item.height}"`), `${item.rel} missing viewBox`);
    assert.match(svg, /data-geometry="caliber-v1"/, `${item.rel} missing data-geometry="caliber-v1"`);
    assert.match(svg, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, `${item.rel} missing prefers-reduced-motion rule`);
    assert.ok(!/#005596(?:[0-9a-f]{2})?(?![0-9a-f])/i.test(svg), `${item.rel} must not contain SHAFT #005596`);
    assert.doesNotMatch(svg, unsafeRe, `${item.rel} contains unsafe or external SVG construct`);
    assert.doesNotMatch(svg, retiredRe, `${item.rel} contains retired token or theme identifier`);

    const host = fs.readFileSync(path.join(ROOT, item.hostDoc), 'utf8');
    assert.ok(host.includes(item.url), `${item.rel} is orphaned — not embedded in ${item.hostDoc}`);

    if (item.rel.includes('cct-cleanroom-pipeline-')) {
      const cards = [];
      for (const m of svg.matchAll(/<rect\s+class="card[^"]*"\s+x="(\d+)"\s+y="(\d+)"\s+width="(\d+)"\s+height="(\d+)"/g)) {
        cards.push({ x: Number(m[1]), y: Number(m[2]), w: Number(m[3]), h: Number(m[4]) });
      }
      assert.equal(cards.length, 4, `${item.rel} expected 4 card rects`);
      for (const m of svg.matchAll(/<text\s+class="(tag|h|b)"\s+x="(\d+)"\s+y="(\d+)">([^<]+)<\/text>/g)) {
        const cls = m[1];
        const tx = Number(m[2]);
        const ty = Number(m[3]);
        const text = m[4].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
        const card = cards.find((c) => tx >= c.x && tx <= c.x + c.w && ty >= c.y && ty <= c.y + c.h);
        assert.ok(card, `${item.rel}: "${text}" outside card`);
        const charPx = cls === 'h' ? 7.6 : cls === 'b' ? 6.4 : 6.1;
        assert.ok(tx + text.length * charPx <= card.x + card.w - 6, `${item.rel}: "${text}" risks clipping card edge`);
      }
    }
  }
});

test('Wave DOC-W9 guides are wired in sidebarsChaos.js and build-dual-llms-txt.mjs with zero MDX bare-brace or /docs/ leaks', () => {
  const sidebars = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llmsScript = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  for (const id of SHIPPED_GUIDES) {
    assert.ok(sidebars.includes(`'${id}'`), `sidebarsChaos.js missing '${id}'`);
    if (id === 'guides/content-studio-cleanroom-architecture') {
      assert.ok(llmsScript.includes(`'/chaos/${id}'`), `build-dual-llms-txt.mjs missing '/chaos/${id}'`);
    }
    const mdxPath = path.join(ROOT, 'docs-chaos', `${id}.mdx`);
    const prose = stripCodeFences(fs.readFileSync(mdxPath, 'utf8'));
    const cleaned = prose
      .replace(/`[^`]*`/g, '')
      .replace(/\b(?:width|height)=\{\d+\}/g, '')
      .replace(/\bstyle=\{\{[^}]+\}\}/g, '');
    assert.equal(cleaned.includes('{') || cleaned.includes('}'), false, `${id}.mdx has bare unescaped brace in prose`);
    assert.doesNotMatch(prose, /\]\(\/docs\/(?!maintainers)/, `${id}.mdx uses stale /docs/ prefix instead of /shaft/`);
  }
});
