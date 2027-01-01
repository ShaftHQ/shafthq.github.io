import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALIBER_RETIRED_RE, hasUnsafeSvg } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SVG_PATH = path.join(ROOT, 'static/img/chaos/skill-curator-sentinel-verifier-architecture.svg');
const SVG_LIGHT_PATH = path.join(ROOT, 'static/img/chaos/skill-curator-sentinel-verifier-architecture-light.svg');
const SVG_DARK_PATH = path.join(ROOT, 'static/img/chaos/skill-curator-sentinel-verifier-architecture-dark.svg');
const MDX_PATH = path.join(ROOT, 'docs-chaos/agents/skill-curation-sentinel-and-conversational-capsules.mdx');
const SIDEBAR_PATH = path.join(ROOT, 'sidebarsChaos.js');

function assertValidXml(xmlText) {
  const parser = sax.parser(true, { trim: false, normalize: false });
  const errors = [];
  parser.onerror = (err) => errors.push(err.message);
  parser.write(xmlText).close();
  assert.equal(errors.length, 0, `SVG XML invalid: ${errors.join('; ')}`);
}

test('SVG complies with caliber-v1 size, XML, geometry, dual-theme, contrast, safety, and banned-hex rules', () => {
  const variants = [
    { name: 'base', filePath: SVG_PATH, mode: 'base' },
    { name: 'light', filePath: SVG_LIGHT_PATH, mode: 'light' },
    { name: 'dark', filePath: SVG_DARK_PATH, mode: 'dark' },
  ];
  const geometries = [];

  for (const { name, filePath, mode } of variants) {
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.byteLength <= 3584, `${name} SVG exceeds 3584 bytes: ${buf.byteLength}`);
    const svg = buf.toString('utf8');
    assertValidXml(svg);
    assert.ok(svg.includes('data-geometry="caliber-v1"'), `${name} SVG missing data-geometry="caliber-v1"`);
    assert.ok(svg.includes('width="840" height="310" viewBox="0 0 840 310"'), `${name} SVG wrong dimensions/viewBox`);
    assert.ok(svg.includes("'Caliber Display'"), `${name} SVG missing Caliber Display`);
    assert.ok(
      svg.includes('@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'),
      `${name} SVG missing prefers-reduced-motion rule`,
    );
    assert.equal(svg.includes("[data-theme='light']"), false, `${name} SVG must not contain dead [data-theme='light'] selectors`);
    if (mode === 'base') {
      assert.ok(svg.includes('@media (prefers-color-scheme: light)'), 'base SVG must keep prefers-color-scheme fallback');
      assert.ok(svg.includes('#0F172A') && svg.includes('#162033') && svg.includes('#64748B'));
      assert.ok(svg.includes('#F2F7FC') && svg.includes('#FFFFFF') && svg.includes('#181D27') && svg.includes('#C4162A'));
      const mediaLightMatch = svg.match(/@media\s*\(prefers-color-scheme:\s*light\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/i);
      assert.ok(mediaLightMatch, 'Missing @media (prefers-color-scheme: light) block');
      assert.match(mediaLightMatch[1], /\.c\s*\{[^}]*stroke\s*:\s*#526378/i);
    } else if (mode === 'light') {
      assert.equal(/@media\s*\(\s*prefers-color-scheme\s*:/i.test(svg), false, 'light SVG must not include prefers-color-scheme');
      assert.ok(svg.includes('#F2F7FC') && svg.includes('#FFFFFF') && svg.includes('#526378') && svg.includes('#C4162A') && svg.includes('#181D27') && svg.includes('#334155'));
      assert.match(svg, /\.c\s*\{[^}]*stroke\s*:\s*#526378/i);
    } else {
      assert.equal(/@media\s*\(\s*prefers-color-scheme\s*:/i.test(svg), false, 'dark SVG must not include prefers-color-scheme');
      assert.ok(svg.includes('#0F172A') && svg.includes('#162033') && svg.includes('#64748B') && svg.includes('#F8FAFC') && svg.includes('#CBD5E1'));
      assert.match(svg, /\.c\s*\{[^}]*stroke\s*:\s*#64748B/i);
      assert.match(svg, /\.k\s*\{[^}]*fill\s*:\s*#64748B/i);
    }
    assert.doesNotMatch(svg, /stroke\s*[:=]\s*["']?#cbd5e1/i, `${name} SVG .c stroke must not use #CBD5E1`);
    assert.equal((svg.match(/width="175" height="88"/g) || []).length, 4, `${name} SVG top 4 stage cards must share equal width="175"`);
    assert.equal((svg.match(/<path class="e"/g) || []).length, 3, `${name} SVG expected 3 directed arrow paths between top cards`);
    assert.equal(svg.toLowerCase().includes('#005596'), false, `${name} SVG forbidden Sapphire hex #005596 found`);
    assert.doesNotMatch(svg.toUpperCase(), /#E11D48/, `${name} SVG must not contain banned #E11D48`);
    assert.doesNotMatch(svg, CALIBER_RETIRED_RE, `${name} SVG retired Caliber hex or token found`);
    assert.equal(hasUnsafeSvg(svg), false, `${name} SVG contains unsafe constructs`);
    assert.equal(svg.includes('\u2014'), false, `${name} SVG must not contain U+2014 em-dash`);
    geometries.push(svg.slice(svg.indexOf('<defs>')));
  }
  assert.equal(geometries[0], geometries[1], 'light SVG geometry drifted from base SVG');
  assert.equal(geometries[0], geometries[2], 'dark SVG geometry drifted from base SVG');
});

test('MDX includes valid JSON, existing Related links, accurate contracts, sidebar entry, and no stale 28-skill count', () => {
  const mdx = fs.readFileSync(MDX_PATH, 'utf8');
  assert.match(mdx, /^---\nid: skill-curation-sentinel-and-conversational-capsules\ntitle:/);
  assert.match(mdx, /^# Skill Curation, Sentinel Outbound Governance & Conversational Paste Capsules$/m);
  assert.doesNotMatch(mdx, /@theme\/ThemedImage|<ThemedImage/, 'MDX must use zero-CLS pure-CSS dual-theme <img> pairs, not ThemedImage');
  assert.ok(mdx.includes('className="caliber-lockup-frame"'), 'MDX must wrap dual-theme SVGs in caliber-lockup-frame');
  assert.ok(mdx.includes('className="caliber-only-dark"'), 'MDX must include caliber-only-dark class');
  assert.ok(mdx.includes('className="caliber-only-light"'), 'MDX must include caliber-only-light class');
  assert.ok(mdx.includes('/img/chaos/skill-curator-sentinel-verifier-architecture-light.svg'), 'MDX must use light SVG');
  assert.ok(mdx.includes('/img/chaos/skill-curator-sentinel-verifier-architecture-dark.svg'), 'MDX must use dark SVG');
  assert.doesNotMatch(mdx, /!\[[^\]]*\]\([^)]*\.svg\)/, 'MDX must not use a bare markdown SVG embed');
  for (const token of [
    'UNDETERMINED_ORIGIN_IMPORT_BLOCKED',
    'AFFILIATE_REFERRAL_FUNNEL_BLOCKED',
    'AUTO_APPROVE_BYPASS_FORBIDDEN',
    'AWAITING_OWNER_APPROVAL',
    'AMBIGUOUS_TARGET_REFERENCE',
    'PATCH_ACTIVE_SKILL',
    'PATCH_UMBRELLA_SKILL',
    'PATCH_REFERENCE_DOC',
    'CREATE_NEW_SKILL',
    'DESTRUCTIVE_RM',
    'BASE64_EXEC',
    'PROMPT_INJECTION',
    'author_id != verifier_id',
    '## Related',
  ]) {
    assert.ok(mdx.includes(token), `Missing token in MDX: ${token}`);
  }
  assert.match(mdx, /#8717.*Merged \(PR `#8721`, `0913357880`\)/);
  assert.ok(mdx.includes('0913357880d6e0e4469dde289a897a39827d0bf1'), 'MDX must record full merged SHA for shaft#8721');
  assert.equal(mdx.includes('Open in review'), false, 'MDX must not retain stale Open in review status for shaft#8721');
  assert.equal(mdx.toLowerCase().includes('#005596'), false, 'Forbidden Sapphire hex #005596 found');
  assert.doesNotMatch(mdx, CALIBER_RETIRED_RE, 'Retired Caliber hex or token found');
  assert.equal(mdx.includes('\u2014'), false, 'MDX must not contain U+2014 em-dash');

  const jsonMatch = mdx.match(/```json\n([\s\S]*?)\n```/);
  assert.ok(jsonMatch, 'MDX must include a fenced JSON block');
  const parsed = JSON.parse(jsonMatch[1]);
  assert.equal(parsed.wave, 'MSK');
  assert.equal(parsed.copiedUpstreamLines, 0);
  assert.equal(parsed.l1BudgetGrowthBytes, 0);
  assert.deepEqual(parsed.connectorScopeLadder, ['DISABLED', 'READ_ONLY', 'DRAFT_ONLY', 'SEND_OR_MUTATE']);
  assert.deepEqual(parsed.coexistenceActions, [
    'PATCH_ACTIVE_SKILL',
    'PATCH_UMBRELLA_SKILL',
    'PATCH_REFERENCE_DOC',
    'CREATE_NEW_SKILL',
  ]);
  assert.equal(parsed.maxApprovals, 1);
  assert.deepEqual(parsed.curatorPolicy, {
    staleDays: 14,
    archiveDays: 30,
    deletedCount: 0,
    selfVerifyAllowed: false,
  });
  assert.deepEqual(parsed.pasteCapsule, { minLines: 80, maxLines: 150, sections: 5 });
  assert.deepEqual(parsed.firewalls, [
    'UNDETERMINED_ORIGIN_IMPORT_BLOCKED',
    'AFFILIATE_REFERRAL_FUNNEL_BLOCKED',
    'AUTO_APPROVE_BYPASS_FORBIDDEN',
    'AWAITING_OWNER_APPROVAL',
    'AMBIGUOUS_TARGET_REFERENCE',
  ]);

  const relatedSection = mdx.slice(mdx.indexOf('## Related'));
  const links = [...relatedSection.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 1, 'MDX ## Related must contain internal /chaos/ links');
  for (const href of links) {
    const rel = href.replace(/^\/chaos\//, '');
    const mdxFile = path.join(ROOT, 'docs-chaos', `${rel}.mdx`);
    const mdFile = path.join(ROOT, 'docs-chaos', `${rel}.md`);
    assert.ok(fs.existsSync(mdxFile) || fs.existsSync(mdFile), `Broken Related link: ${href}`);
  }

  const sidebar = fs.readFileSync(SIDEBAR_PATH, 'utf8');
  assert.ok(sidebar.includes("'agents/skill-curation-sentinel-and-conversational-capsules'"));

  const walkTargets = (dir, exts) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walkTargets(full, exts) : exts.test(entry.name) ? [full] : [];
    });
  const staleFiles = [
    ...walkTargets(path.join(ROOT, 'docs-chaos'), /\.(md|mdx)$/),
    ...walkTargets(path.join(ROOT, 'static/img/chaos'), /\.svg$/),
    ...walkTargets(path.join(ROOT, 'src/data'), /\.(json|ts|js)$/),
    ...walkTargets(path.join(ROOT, 'shared'), /\.(mjs|js)$/),
  ];
  for (const file of staleFiles) {
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(
      text,
      /`?28`?[ -](?:core|skill)|35 total portable|learn-from-external-harnesses|4 companions|ultracave/,
      `Stale ChaosEngine count/companion reference in ${path.relative(ROOT, file)}`,
    );
  }
  for (const file of walkTargets(path.join(ROOT, 'shared'), /\.(mjs|js)$/)) {
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(
      text,
      CALIBER_RETIRED_RE,
      `Retired Caliber hex or token found in ${path.relative(ROOT, file)}`,
    );
    assert.doesNotMatch(
      text,
      /atlantic\s+evidence/i,
      `Legacy theme label found in ${path.relative(ROOT, file)}`,
    );
  }
});
