// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CALIBER_RETIRED_RE, SVG_UNSAFE_RE } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CSS = path.join(ROOT, 'src/css/caliber-v21-docs-kit.css');
const MDX = path.join(ROOT, 'docs-chaos/guides/caliber-v2-1-motion-and-components.mdx');
const SIDEBAR = path.join(ROOT, 'sidebarsChaos.js');
const SYM = path.join(ROOT, 'static/img/brand/chaosvr-symbol-primary.svg');
const LOCK_LIGHT = path.join(ROOT, 'static/img/brand/chaosvr-lockup-light.svg');
const LOCK_DARK = path.join(ROOT, 'static/img/brand/chaosvr-lockup-dark.svg');
const PRIVATE_REF_RE = /AutomatestHQ|MohabMohie\//i;
const BANNED_TUNER_RE = /dialkit|__caliber_tuner__|impeccable\.style/i;

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => { throw new Error(`${label} invalid XML: ${err.message}`); };
  parser.write(raw).close();
}

test('Caliber v2.1 docs kit CSS enforces @layer caliber-base, <= 64 KiB, 100svh, reduced motion, and zero legacy/slop rules', () => {
  const buf = fs.readFileSync(CSS);
  const css = buf.toString('utf8');
  assert.ok(buf.byteLength <= 64 * 1024, `CSS exceeds 64 KiB: ${buf.byteLength}`);
  assert.match(css, /@layer\s+caliber-base\s*\{/);
  assert.doesNotMatch(css, /#(?:F2F7FC|FFB547|005596)\b/i, 'CSS must contain 0% legacy #F2F7FC/#FFB547/#005596');
  assert.doesNotMatch(css, /100vh\b/i, 'CSS must use 100svh, not bare 100vh');
  assert.doesNotMatch(css, /scale\(\s*0\s*\)/i, 'CSS must not use scale(0) pops');
  assert.doesNotMatch(css, BANNED_TUNER_RE, 'CSS must not leak dev-only tuner symbols');
  assert.doesNotMatch(css, /\u2014/, 'CSS must not contain em-dashes');
  assert.match(css, /100svh/);
  assert.match(css, /tabular-nums\s+slashed-zero/);
  assert.match(css, /max-inline-size:\s*65ch/);
  assert.match(css, /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  const hoverLines = css.split(/\r?\n/).filter((line) => line.includes(':hover') && !line.includes('@media'));
  assert.equal(hoverLines.length, 1, 'Expected single guarded :hover rule inside hover media query');
  assert.ok(css.indexOf('@media (hover: hover) and (pointer: fine)') < css.indexOf(':hover'));
  assert.match(css, /transition-duration:\s*0ms/);
});

test('Chaos VR Green Lantern + Voxel Emerald SVGs satisfy XML, safety, polarity, and 0% #005596 invariants', () => {
  for (const [label, filePath, w, h, forbidNavy] of [
    ['symbol', SYM, 1024, 1024, false],
    ['lockup-light', LOCK_LIGHT, 858, 240, false],
    ['lockup-dark', LOCK_DARK, 858, 240, true],
  ]) {
    const buf = fs.readFileSync(filePath);
    const svg = buf.toString('utf8');
    assert.ok(buf.byteLength <= 3584, `${label} exceeds 3584 B: ${buf.byteLength}`);
    assertValidXml(svg, label);
    assert.equal(SVG_UNSAFE_RE.test(svg), false, `${label} unsafe SVG construct`);
    assert.equal(CALIBER_RETIRED_RE.test(svg), false, `${label} retired Caliber token`);
    assert.doesNotMatch(svg, /#005596/i, `${label} must contain 0% #005596`);
    assert.doesNotMatch(svg, /#(?:F2F7FC|FFB547)/i, `${label} must avoid legacy #F2F7FC/#FFB547`);
    assert.doesNotMatch(svg, PRIVATE_REF_RE, `${label} must not leak private refs`);
    assert.match(svg, /data-geometry="caliber-v1"/);
    assert.match(svg, /data-product="chaos-vr"/);
    assert.match(svg, new RegExp(`viewBox="0 0 ${w} ${h}"`));
    assert.match(svg, new RegExp(`width="${w}"`));
    assert.match(svg, new RegExp(`height="${h}"`));
    assert.match(svg, /#3C8527/i);
    assert.match(svg, /#4ADE32/i);
    if (forbidNavy) {
      assert.doesNotMatch(svg, /#00335C/i, `${label} dark SVG must avoid #00335C`);
    }
  }
});

test('Caliber v2.1 reference guide MDX covers 12 components, 8 states, UX laws, paired lockups, and resolves Related links', () => {
  const mdx = fs.readFileSync(MDX, 'utf8');
  const sb = fs.readFileSync(SIDEBAR, 'utf8');
  assert.doesNotMatch(mdx, /@theme\/ThemedImage|<picture>/);
  assert.doesNotMatch(mdx, PRIVATE_REF_RE);
  assert.doesNotMatch(mdx, BANNED_TUNER_RE);
  assert.doesNotMatch(mdx, /#(?:F2F7FC|FFB547)\b/i);
  assert.match(sb, /'guides\/caliber-v2-1-motion-and-components'/);
  for (const name of [
    'CaliberSquircleBadge', 'CaliberActionButton', 'CaliberCalmPill', 'CaliberCardSurface',
    'CaliberSharedModalSheet', 'CaliberSegmentedSwitch', 'CaliberStatusIndicator', 'CaliberDisclosurePanel',
    'CaliberToastBanner', 'CaliberSearchCommandBar', 'CaliberMetricTile', 'CaliberEmptyErrorState',
    'ConfirmPulse', 'SharedElementMorph', 'OpticalIconSwap', 'RubberBandBoundary',
    'MaskedDirectionalReveal', 'StagedFocusScrim', 'FrequencyZeroGate', 'FittsHitTargetGuard',
    'HicksProgressiveDisclosure', 'DohertyFlowBudget', 'CaliberUiMotionAndUxLawOracle',
  ]) {
    assert.ok(mdx.includes(name), `Missing symbol: ${name}`);
  }
  const imgTags = mdx.match(/<img\b[\s\S]*?\/>/g) ?? [];
  assert.equal(imgTags.length, 2);
  for (const tag of imgTags) {
    assert.match(tag, /width="858"/);
    assert.match(tag, /height="240"/);
    assert.match(tag, /loading="eager"/);
  }
  const json = JSON.parse(mdx.match(/```json\r?\n([\s\S]*?)\r?\n```/)?.[1] ?? '');
  assert.equal(json.components, 12);
  assert.equal(json.states.length, 8);
  assert.equal(json.maxPrimaryCtasPerSurface, 1);
  assert.equal(json.clsMax, 0.0);

  const relSection = mdx.split(/^##\s+Related\b/m)[1] ?? '';
  const links = [...relSection.matchAll(/\]\((\/chaos\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 2);
  for (const href of links) {
    const rel = href.replace(/^\/chaos\//, '');
    assert.ok(
      fs.existsSync(path.join(ROOT, 'docs-chaos', `${rel}.mdx`)) || fs.existsSync(path.join(ROOT, 'docs-chaos', `${rel}.md`)),
      `Broken Related link: ${href}`,
    );
  }
});

test('Chaos VR /chaos/vr/ Diataxis docs and dual-theme architecture SVGs satisfy Caliber v2.1, Voxel Emerald, and zero-leak contracts (#1532)', () => {
  const sb = fs.readFileSync(SIDEBAR, 'utf8');
  for (const docId of ['vr/index', 'vr/quickstart', 'vr/architecture', 'vr/kid-safety-and-copilot']) {
    assert.ok(sb.includes(`'${docId}'`), `sidebarsChaos.js missing ${docId}`);
    const mdx = fs.readFileSync(path.join(ROOT, 'docs-chaos', `${docId}.mdx`), 'utf8');
    assert.doesNotMatch(mdx, /\u2014/, `${docId}.mdx must contain zero em-dashes`);
    assert.doesNotMatch(mdx, /MohabMohie\//i, `${docId}.mdx must not reference private repo slugs`);
    assert.equal(CALIBER_RETIRED_RE.test(mdx), false, `${docId}.mdx must not contain retired Caliber hex`);
    assert.match(mdx, /^## Related\b/m, `${docId}.mdx must have ## Related`);

    const relSection = mdx.split(/^##\s+Related\b/m)[1] ?? '';
    const relLinks = [...relSection.matchAll(/\]\((\/chaos\/[^)#]*)\)/g)].map((m) => m[1]);
    assert.ok(relLinks.length >= 2, `${docId}.mdx must have >= 2 internal Related links`);
    for (const href of relLinks) {
      const stripped = href.replace(/^\/chaos\/?/, '').replace(/\/$/, '');
      const candidates = stripped
        ? [
            path.join(ROOT, 'docs-chaos', `${stripped}.mdx`),
            path.join(ROOT, 'docs-chaos', `${stripped}.md`),
            path.join(ROOT, 'docs-chaos', stripped, 'index.mdx'),
            path.join(ROOT, 'docs-chaos', stripped, 'index.md'),
          ]
        : [path.join(ROOT, 'docs-chaos', 'index.mdx'), path.join(ROOT, 'docs-chaos', 'index.md')];
      assert.ok(candidates.some((p) => fs.existsSync(p)), `${docId}.mdx broken Related link: ${href}`);
    }
  }

  for (const [theme, forbidNavy] of [['light', false], ['dark', true]]) {
    const svgPath = path.join(ROOT, `static/img/chaos/chaos-vr-architecture-${theme}.svg`);
    const svg = fs.readFileSync(svgPath, 'utf8');
    assertValidXml(svg, `chaos-vr-architecture-${theme}.svg`);
    assert.equal(SVG_UNSAFE_RE.test(svg), false, `unsafe SVG construct in ${theme}`);
    assert.equal(CALIBER_RETIRED_RE.test(svg), false, `retired Caliber hex in ${theme}`);
    assert.doesNotMatch(svg, /#005596/i, `${theme} Chaos VR SVG must have 0% #005596`);
    assert.doesNotMatch(svg, /\u2014/, `${theme} Chaos VR SVG must have zero em-dashes`);
    assert.match(svg, /data-geometry="caliber-v1"/);
    assert.match(svg, /data-product="chaos-vr"/);
    assert.match(svg, /width="840"/);
    assert.match(svg, /height="320"/);
    assert.match(svg, /viewBox="0 0 840 320"/);
    assert.match(svg, /#3C8527/i);
    if (forbidNavy) {
      assert.doesNotMatch(svg, /#00335C/i, 'dark Chaos VR SVG must avoid #00335C');
      assert.match(svg, /#4ADE32/i, 'dark Chaos VR SVG must include luminous Voxel Emerald');
    }
  }
});

test('Disney 12 Motion Physics doc and MotionPhysicsPreview include CaliberAsyncAction 4-phase contract (#1540)', () => {
  const dmpMdx = fs.readFileSync(path.join(ROOT, 'docs-chaos/agents/disney-12-motion-principles-and-ui-physics.mdx'), 'utf8');
  const previewTsx = fs.readFileSync(path.join(ROOT, 'src/components/Chaos/MotionPhysicsPreview.tsx'), 'utf8');
  for (const token of ['CaliberAsyncAction', 'OpticalIconSwap', 'ConfirmPulse', 'REJECT', 'K03', 'tabular-nums', 'Doze', 'SwipeRefreshLayout', 'PullToRefreshBox', '.refreshable']) {
    assert.ok(dmpMdx.includes(token), `disney-12-motion-principles-and-ui-physics.mdx missing ${token}`);
  }
  const json = JSON.parse(dmpMdx.match(/```json\r?\n([\s\S]*?)\r?\n```/)?.[1] ?? '');
  assert.equal(json.asyncActionContract.primitive, 'CaliberAsyncAction');
  assert.equal(json.asyncActionContract.pressScale, 0.97);
  assert.equal(json.asyncActionContract.opticalIconSwapMs, 180);
  assert.equal(json.asyncActionContract.confirmPulseMs, 220);
  assert.equal(json.asyncActionContract.autoResetMs, 1200);
  assert.equal(json.asyncActionContract.reducedMotionMs, 0);
  assert.ok(previewTsx.includes('4-Phase Refresh') && previewTsx.includes('async-refresh-btn') && previewTsx.includes('async-retry-btn'));
});
