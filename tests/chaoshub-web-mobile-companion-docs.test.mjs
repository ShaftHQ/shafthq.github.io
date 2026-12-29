import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CALIBER_RETIRED_RE, SVG_UNSAFE_RE } from '../scripts/verify_brand_manifest.mjs';

const require = createRequire(import.meta.url);
const sax = require('sax');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MDX = path.join(ROOT, 'docs-chaos/guides/chaoshub-web-and-mobile-companion.mdx');
const DARK = path.join(ROOT, 'static/img/chaos/chaoshub-web-mobile-companion-dark.svg');
const LIGHT = path.join(ROOT, 'static/img/chaos/chaoshub-web-mobile-companion-light.svg');
const SHOWCASE_COMPONENT = path.join(ROOT, 'src/components/Chaos/RedactedVideoShowcase.tsx');
const MANIFEST = path.join(ROOT, 'static/img/brand/brand-manifest.json');

function assertValidXml(raw, label) {
  const parser = sax.parser(true);
  parser.onerror = (err) => { throw new Error(`${label} invalid XML: ${err.message}`); };
  parser.write(raw).close();
}

function assertRelatedLinksResolve(mdx) {
  const section = mdx.split(/^##\s+Related\b/m)[1] ?? '';
  const links = [...section.matchAll(/\]\((\/(?:chaos|shaft)\/[^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 2, 'Expected at least two portal links in ## Related');
  for (const href of links) {
    const [base, rel] = href.startsWith('/shaft/')
      ? ['docs-shaft', href.replace(/^\/shaft\//, '')]
      : ['docs-chaos', href.replace(/^\/chaos\//, '')];
    assert.ok(
      fs.existsSync(path.join(ROOT, base, `${rel}.mdx`)) || fs.existsSync(path.join(ROOT, base, `${rel}.md`)),
      `Broken Related link: ${href}`,
    );
  }
}

test('Chaos Hub companion SVGs satisfy 3584 B budget, XML/safety, zero-CLS, 0% #005596, and brand-manifest parity', () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  for (const [p, bg] of [[DARK, '#0F172A'], [LIGHT, '#FFFFFF']]) {
    const buf = fs.readFileSync(p);
    const raw = buf.toString('utf8');
    const name = path.basename(p);
    assert.ok(buf.byteLength <= 3584, `${name} too large: ${buf.byteLength}`);
    assertValidXml(raw, name);
    assert.equal(SVG_UNSAFE_RE.test(raw), false, `${name} contains unsafe SVG construct`);
    assert.equal(CALIBER_RETIRED_RE.test(raw), false, `${name} contains retired Caliber token`);
    assert.equal(raw.toUpperCase().includes('#005596'), false, `${name} contains banned #005596`);
    assert.match(raw, /data-geometry="caliber-v1"/);
    assert.match(raw, /viewBox="0 0 840 310"\s+width="840"\s+height="310"/);
    assert.match(raw, /prefers-reduced-motion:\s*reduce/);
    assert.match(raw, new RegExp(`\\.bg\\{[^}]*fill:${bg}\\b`, 'i'));
    const entry = manifest.files?.[name];
    assert.ok(entry, `${name} must be registered in brand-manifest.json files`);
    assert.equal(entry.path, `static/img/chaos/${name}`);
    assert.equal(entry.bytes, buf.byteLength);
    assert.equal(entry.sha256, crypto.createHash('sha256').update(buf).digest('hex'));
  }
});

test('Chaos Hub companion guide is public-safe, avoids private/store links, covers key contracts, and resolves links', () => {
  const mdx = fs.readFileSync(MDX, 'utf8');
  assert.equal(/MohabMohie\/chaos-hub/i.test(mdx), false, 'Must not reference private MohabMohie/chaos-hub repo');
  assert.equal(/apps\.apple\.com|play\.google\.com/i.test(mdx), false, 'Must not invent public app store links');
  assert.equal(/\b(?:chp|chci)_[A-Za-z0-9_-]+/i.test(mdx), false, 'Must not contain token-like strings');
  assert.equal(/WEB-GOVERNANCE-CONSOLE-GUIDE|MOBILE-COMPANION-AND-SEALED-PAIRING-GUIDE/i.test(mdx), false, 'Must never link or excerpt private ops/sealing guides');
  assert.equal(/Jv2bl1OWyLs/i.test(mdx), false, 'Must not embed unredacted video ID prior to owner frame-by-frame sign-off');
  for (const term of ['chaoshub://pair', 'INV-03', 'MAX_APPROVALS = 1', 'ES256', 'SPKI', 'TLS 1.3', 'API 35', 'iOS 17+', 'CalVer', '1.<YYYYMMDD>.<INDEX>', '#005596', '<RedactedVideoShowcase']) {
    assert.ok(mdx.includes(term), `Missing required contract term: ${term}`);
  }
  assert.match(mdx, /redactionStatus="pending-owner-signoff"/);
  assert.match(mdx, /<figure className="caliber-lockup-frame">/);
  assert.match(mdx, /className="caliber-only-dark"[^>]*src="\/img\/chaos\/chaoshub-web-mobile-companion-dark\.svg"/);
  assert.match(mdx, /className="caliber-only-light"[^>]*src="\/img\/chaos\/chaoshub-web-mobile-companion-light\.svg"/);
  assert.match(mdx, /width="840" height="310"/);
  assertRelatedLinksResolve(mdx);
});

test('RedactedVideoShowcase enforces privacy-enhanced youtube-nocookie.com, sandbox, Zero-CLS 16:9, and Caliber v2.1 tokens', () => {
  const tsx = fs.readFileSync(SHOWCASE_COMPONENT, 'utf8');
  assert.match(tsx, /https:\/\/www\.youtube-nocookie\.com/, 'Must restrict embeds strictly to youtube-nocookie.com');
  assert.doesNotMatch(tsx, /youtube\.com\/embed/i, 'Must never use standard youtube.com embed domain');
  assert.match(tsx, /sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"/, 'Iframe must enforce least-privilege sandbox attribute');
  assert.match(tsx, /static\/_headers/, 'Must document static/_headers frame-src CSP gate prior to enabling embed');
  assert.match(tsx, /aspectRatio:\s*'16 \/ 9'/, 'Must enforce Zero-CLS 16:9 container');
  assert.equal(CALIBER_RETIRED_RE.test(tsx), false, 'Showcase component must contain 0% banned Caliber hexes');
  assert.doesNotMatch(tsx, /\bconsole\.(?:log|info|warn|error|debug)\(/, 'Showcase component must not log to console');
  assert.match(tsx, /YOUTUBE_VIDEO_ID_RE\s*=\s*\/\^\[A-Za-z0-9_-\]\{11\}\$\//, 'Video ID validation must strictly enforce 11-char YouTube IDs');
  assert.match(tsx, /return `\$\{NOCOOKIE_ORIGIN\}\/embed\/\$\{videoId\}\?rel=0&modestbranding=1`/, 'Embed URL builder must target youtube-nocookie.com with rel=0');
  assert.match(tsx, /redactionStatus === 'approved'/, 'Iframe playback must remain gated until redactionStatus === approved');
});
