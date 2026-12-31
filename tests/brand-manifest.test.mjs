import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  CALIBER_BANNED_HEX_LIST,
  CALIBER_RETIRED_RE,
  decodeCssEscapes,
  extractFontFaceBlocks,
  hasJetBrainsMonoToken,
  hasUnsafeSvg,
  SVG_UNSAFE_RE,
  verifyBrandManifest,
} from '../scripts/verify_brand_manifest.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');

test('brand-manifest.json passes verification on repository', () => {
  const res = verifyBrandManifest(REPO_ROOT);
  assert.equal(res.ok, true, res.errors.join('\n'));
  assert.ok(res.verifiedCount >= 28);
  const manifest = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'static', 'img', 'brand', 'brand-manifest.json'), 'utf8'),
  );
  assert.equal(manifest.brands.chaosengine.assets.favicon_dark.recommended_plate, '#FFFFFF');
  assert.equal(manifest.brands.chaosengine.assets.favicon_16_dark.recommended_plate, '#0F172A');
});

test('verifyBrandManifest rejects identical chaos/chaosterminal and portal/entity OG cards', () => {
  withFixture((tmp) => {
    const chaosOg = path.join(tmp, 'static', 'img', 'social', 'chaos-og-1200x630.png');
    const chaosTermOg = path.join(tmp, 'static', 'img', 'social', 'chaosterminal-og-1200x630.png');
    fs.copyFileSync(chaosOg, chaosTermOg);
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('must be distinct from chaos-og-1200x630.png')));
  });

  withFixture((tmp) => {
    const portalOg = path.join(tmp, 'static', 'img', 'social', 'portal-og-1200x630.png');
    const entityOg = path.join(tmp, 'static', 'img', 'social', 'entity-og-1200x630.png');
    fs.copyFileSync(portalOg, entityOg);
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('must be distinct from portal-og-1200x630.png')));
  });

  withFixture((tmp) => {
    const shaftOg = path.join(tmp, 'static', 'img', 'social', 'shaft-og-1200x630.png');
    const entityOg = path.join(tmp, 'static', 'img', 'social', 'entity-og-1200x630.png');
    fs.copyFileSync(shaftOg, entityOg);
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('must be distinct from shaft-og-1200x630.png')));
  });
});

test('verifyBrandManifest rejects full-bleed #00335C slabs and malformed XML in dark SVGs while allowing small logo marks', () => {
  const svgDoc = (body, rootAttrs = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" ${rootAttrs} viewBox="0 0 960 420">${body}</svg>`;
  const rejectCases = [
    ['rect-dark.svg', svgDoc('<rect width="960" height="420" fill="#00335C"/>')],
    ['polygon-dark.svg', svgDoc('<polygon points="0,0 960,0 960,420 0,420" fill="#00335c"/>')],
    ['css-dark.svg', svgDoc('<style>.bg{fill:#00335C}</style><rect class="bg" width="100%" height="100%"/>')],
    ['css-override-attr-dark.svg', svgDoc('<style>.bg{fill:#00335C}</style><rect class="bg" width="960" height="420" fill="#0F172A"/>')],
    ['css-group-inherit-dark.svg', svgDoc('<style>.bg{fill:#00335C}</style><g class="bg"><rect width="960" height="420"/></g>')],
    ['css-cdata-dark.svg', svgDoc('<style><![CDATA[.bg{fill:#00335C}]]></style><rect class="bg" width="960" height="420"/>')],
    ['important-style-dark.svg', svgDoc('<rect width="960" height="420" style="/*x*/fill:#00335C !important; fill:#0F172A"/>')],
    ['style-dims-dark.svg', svgDoc('<rect style="width:960px;height:420px;fill:#00335C"/>')],
    ['path-dark.svg', svgDoc('<path d="M0 0 H960 V420 H0 Z" fill="#00335C80"/>')],
    ['group-dark.svg', svgDoc('<g fill="#00335C"><rect width="960" height="420"/></g>')],
    ['scale-ws-dark.svg', svgDoc('<g transform="scale( 1 )"><rect width="960" height="420" fill="#00335C"/></g>')],
    ['scale-enlarge-dark.svg', svgDoc('<g transform="scale(2)"><rect width="480" height="210" fill="#00335C"/></g>')],
    ['defs-use-dark.svg', svgDoc('<defs><rect id="bg" width="960" height="420" fill="#00335C"/></defs><use xlink:href="#bg"/>', 'xmlns:xlink="http://www.w3.org/1999/xlink"')],
    ['ns-prefix-dark.svg', '<s:svg xmlns:s="http://www.w3.org/2000/svg" viewBox="0 0 960 420"><s:rect width="960" height="420" fill="#00335C"/></s:svg>'],
    ['data-theme-slab.svg', svgDoc('<rect width="960" height="420" fill="#00335C"/>', 'data-theme="dark"')],
    ['diagramDark.svg', svgDoc('<rect width="960" height="420" fill="#00335C"/>')],
    ['root-bg-dark.svg', svgDoc('', 'style="background:#00335C"')],
    ['rgb-dark.svg', svgDoc('<circle cx="480" cy="210" r="300" fill="rgb(0, 51, 92)"/>')],
    ['ellipse-hsl-dark.svg', svgDoc('<ellipse cx="480" cy="210" rx="480" ry="210" fill="hsl(207, 100%, 18%)"/>')],
    ['var-dark.svg', svgDoc('<style>:root{--n:#00335C}</style><rect width="960" height="420" fill="var(--n)"/>')],
    ['currentcolor-dark.svg', svgDoc('<rect width="960" height="420" fill="currentColor"/>', 'color="#00335C"')],
    [
      'gradient-dark.svg',
      svgDoc(
        '<defs><linearGradient id="g">' +
          '<stop offset="0" stop-color="#00335C"/>' +
          '</linearGradient></defs>' +
          '<rect width="960" height="420" fill="url(#g)"/>',
      ),
    ],
    ['arc-dark.svg', svgDoc('<path d="M0 210 A480 210 0 1 0 960 210 A480 210 0 1 0 0 210 Z" fill="#00335C"/>')],
    ['tiled-dark.svg', svgDoc('<rect x="0" width="320" height="420" fill="#00335C"/><rect x="320" width="320" height="420" fill="#00335C"/><rect x="640" width="320" height="420" fill="#00335C"/>')],
    ['specificity-dark.svg', svgDoc('<style>#bg{fill:#00335C} rect{fill:#0F172A}</style><rect id="bg" width="960" height="420"/>')],
    ['combinator-dark.svg', svgDoc('<style>.bg{fill:#00335C} .missing rect{fill:#0F172A}</style><rect class="bg" width="960" height="420"/>')],
    ['media-dark.svg', svgDoc('<style>@media screen{rect{fill:#00335C}}</style><rect width="960" height="420"/>')],
    ['not-pseudo-dark.svg', svgDoc('<style>.bg{fill:#00335C} rect:not(.bg){fill:#0F172A}</style><rect class="bg" width="960" height="420"/>')],
    ['css-geom-dark.svg', svgDoc('<style>.bg{width:960px;height:420px;fill:#00335C}</style><rect class="bg"/>')],
    ['root-rgb-bg-dark.svg', svgDoc('', 'style="background: rgb(0, 51, 92)"')],
    ['circle-pct-dark.svg', svgDoc('<circle cx="50%" cy="50%" r="50%" fill="#00335C"/>')],
    ['style-transform-dark.svg', svgDoc('<rect transform="scale(0.01)" style="transform:scale(1)" width="960" height="420" fill="#00335C"/>')],
    ['inherit-fill-dark.svg', svgDoc('<g fill="#00335C"><rect width="960" height="420" fill="inherit"/></g>')],
    ['nested-var-dark.svg', svgDoc('<rect width="960" height="420" fill="var(--a, var(--b, rgb(0, 51, 92)))"/>')],
    ['scoped-var-dark.svg', svgDoc('<g style="--n:#00335C"><rect width="960" height="420" fill="var(--n)"/></g>')],
    ['bang-space-dark.svg', svgDoc('<rect width="960" height="420" style="fill:#00335C ! important; fill:#0F172A"/>')],
    [
      'dup-id-dark.svg',
      svgDoc(
        '<defs><linearGradient id="g">' +
          '<stop offset="0" stop-color="#00335C"/>' +
          '</linearGradient><linearGradient id="g">' +
          '<stop offset="0" stop-color="#0F172A"/>' +
          '</linearGradient></defs>' +
          '<rect width="960" height="420" fill="url(#g)"/>',
      ),
    ],
    ['DARK.svg', svgDoc('<rect width="960" height="420" fill="#00335C"/>')],
  ];
  for (const [name, svg] of rejectCases) {
    withFixture((tmp) => {
      const dir = path.join(tmp, 'static', 'img', 'diagrams');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, name), svg);
      const res = verifyBrandManifest(tmp);
      assert.equal(res.ok, false, `expected failure for ${name}`);
      assert.ok(res.errors.some((e) => e.includes('dark-slab violation') && e.includes(name)), res.errors.join('\n'));
    });
  }

  withFixture((tmp) => {
    const dir = path.join(tmp, 'static', 'img', 'diagrams');
    fs.mkdirSync(dir, { recursive: true });
    let defs = '';
    for (let lvl = 0; lvl < 6; lvl += 1) {
      defs += `<g id="l${lvl}">`;
      for (let fan = 0; fan < 6; fan += 1) {
        defs += lvl === 0 ? '<rect width="1" height="1" fill="#0F172A"/>' : `<use href="#l${lvl - 1}"/>`;
      }
      defs += '</g>';
    }
    fs.writeFileSync(path.join(dir, 'bomb-dark.svg'), svgDoc(`<defs>${defs}</defs><use href="#l5"/>`));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('expansion limit') && e.includes('bomb-dark.svg')), res.errors.join('\n'));
  });

  withFixture((tmp) => {
    const dir = path.join(tmp, 'static', 'img', 'diagrams');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'broken-dark.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420"><rect width="960" height="420" fill="#0F172A"></svg>',
    );
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('failed to parse XML') && e.includes('broken-dark.svg')));
  });

  withFixture((tmp) => {
    const dir = path.join(tmp, 'static', 'img', 'diagrams');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'safe-dark.svg'),
      svgDoc(
        '<rect width="960" height="420" fill="#0F172A" stroke="#00335C"/>' +
          '<rect width="960" height="420" fill="#00335C00"/>' +
          '<rect width="960" height="420" fill="rgba(0, 51, 92, 0)"/>' +
          '<g transform="translate(24 24) scale(0.05)"><path fill="#00335C" d="M0 0 H960 V420 H0 Z"/></g>',
      ),
    );
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, true, res.errors.join('\n'));
  });
});

function copyFixture(tmp) {
  fs.copyFileSync(path.join(REPO_ROOT, 'brand-palette.json'), path.join(tmp, 'brand-palette.json'));
  fs.mkdirSync(path.join(tmp, 'static'), { recursive: true });
  fs.copyFileSync(path.join(REPO_ROOT, 'static', 'brand-palette.json'), path.join(tmp, 'static', 'brand-palette.json'));
  fs.cpSync(path.join(REPO_ROOT, 'static', 'fonts', 'caliber-duo'), path.join(tmp, 'static', 'fonts', 'caliber-duo'), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, 'static', 'img', 'brand'), path.join(tmp, 'static', 'img', 'brand'), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, 'static', 'img', 'mcp-clients'), path.join(tmp, 'static', 'img', 'mcp-clients'), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, 'static', 'img', 'social'), path.join(tmp, 'static', 'img', 'social'), { recursive: true });
  for (const name of ['favicon.svg', 'apple-touch-icon.png', 'shaft-social-card.png', 'social-card.png']) {
    fs.copyFileSync(path.join(REPO_ROOT, 'static', 'img', name), path.join(tmp, 'static', 'img', name));
  }
  fs.mkdirSync(path.join(tmp, 'static', 'img', 'chaos'), { recursive: true });
  for (const name of ['chaoshub-web-mobile-companion-dark.svg', 'chaoshub-web-mobile-companion-light.svg']) {
    fs.copyFileSync(path.join(REPO_ROOT, 'static', 'img', 'chaos', name), path.join(tmp, 'static', 'img', 'chaos', name));
  }
}

function withFixture(fn) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-test-'));
  try {
    copyFixture(tmp);
    const baseline = verifyBrandManifest(tmp);
    assert.equal(baseline.ok, true, `fixture baseline failed: ${baseline.errors.join('\n')}`);
    fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

test('verifyBrandManifest rejects SHA-256 tamper', () => {
  withFixture((tmp) => {
    const opencode = path.join(tmp, 'static', 'img', 'mcp-clients', 'opencode.svg');
    fs.writeFileSync(opencode, fs.readFileSync(opencode, 'utf8') + '<!-- tampered -->');
    const tampered = verifyBrandManifest(tmp);
    assert.equal(tampered.ok, false);
    assert.ok(tampered.errors.some((e) => e.includes('sha256 mismatch')));
  });
});

test('verifyBrandManifest rejects manifest.files drift, symlink escape, and extension mismatch', () => {
  withFixture((tmp) => {
    const lockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-lockup-light.svg');
    fs.writeFileSync(lockup, fs.readFileSync(lockup, 'utf8') + '<!-- lockup tampered -->');
    const lockupTampered = verifyBrandManifest(tmp);
    assert.equal(lockupTampered.ok, false);
    assert.ok(lockupTampered.errors.some((e) => e.includes('files.chaos-lockup-light.svg') && e.includes('sha256 mismatch')));
  });

  withFixture((tmp) => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-outside-'));
    try {
      const outsideSvg = path.join(outside, 'evil.svg');
      fs.writeFileSync(outsideSvg, '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
      const manifestPath = path.join(tmp, 'static', 'img', 'brand', 'brand-manifest.json');
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const escapeLink = path.join(tmp, 'static', 'img', 'brand', 'escape.svg');
      fs.symlinkSync(outsideSvg, escapeLink);
      manifest.files['escape.svg'] = { path: 'static/img/brand/escape.svg', sha256: '0', bytes: 0 };

      const evilSvg = path.join(tmp, 'static', 'evil.svg');
      fs.writeFileSync(evilSvg, '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
      const aliasBin = path.join(tmp, 'static', 'img', 'brand', 'alias.bin');
      fs.symlinkSync(evilSvg, aliasBin);
      manifest.files['alias.bin'] = { path: 'static/img/brand/alias.bin', sha256: '0', bytes: 0 };
      manifest.files['non-string'] = { path: ['static/img/brand/chaos-lockup-light.svg'], sha256: '0', bytes: 0 };
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

      const res = verifyBrandManifest(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('files.escape.svg') && e.includes('symlink escapes static/')));
      assert.ok(res.errors.some((e) => e.includes('files.alias.bin') && e.includes('extension mismatch')));
      assert.ok(res.errors.some((e) => e.includes('files.alias.bin') && e.includes('unsafe SVG construct')));
      assert.ok(res.errors.some((e) => e.includes('files.non-string') && e.includes('path must be a string')));
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });
});

test('verifyBrandManifest rejects external Simple Icons URL', () => {
  withFixture((tmp) => {
    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'src', 'bad.tsx'), '<img src="https://cdn.simpleicons.org/openai" />');
    const cdn = verifyBrandManifest(tmp);
    assert.equal(cdn.ok, false);
    assert.ok(cdn.errors.some((e) => e.includes('External Simple Icons URL')));
  });
});

test('verifyBrandManifest rejects legacy hex, symlink escape, broken symlink, and directory in src/data/properties-catalog.json', () => {
  withFixture((tmp) => {
    fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'src', 'data', 'properties-catalog.json'), '[{"defaultValue":"#0060a8"}]');
    const legacyHex = verifyBrandManifest(tmp);
    assert.equal(legacyHex.ok, false);
    assert.ok(legacyHex.errors.some((e) => e.includes('src/data/properties-catalog.json') && e.includes('#0060A8')));
  });

  withFixture((tmp) => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-outside-'));
    try {
      fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
      const catalogPath = path.join(tmp, 'src', 'data', 'properties-catalog.json');
      const outsideFile = path.join(outside, 'secret.json');
      fs.writeFileSync(outsideFile, '[]');
      fs.symlinkSync(outsideFile, catalogPath);
      const escaped = verifyBrandManifest(tmp);
      assert.equal(escaped.ok, false);
      assert.ok(escaped.errors.some((e) => e.includes('Symlink escapes repository root: src/data/properties-catalog.json')));
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  withFixture((tmp) => {
    fs.mkdirSync(path.join(tmp, 'src', 'data'), { recursive: true });
    const catalogPath = path.join(tmp, 'src', 'data', 'properties-catalog.json');
    fs.symlinkSync(path.join(tmp, 'src', 'data', 'missing.json'), catalogPath);
    const broken = verifyBrandManifest(tmp);
    assert.equal(broken.ok, false);
    assert.ok(broken.errors.some((e) => e.includes('Broken symlink src/data/properties-catalog.json')));
  });

  withFixture((tmp) => {
    fs.mkdirSync(path.join(tmp, 'src', 'data', 'properties-catalog.json'), { recursive: true });
    const dirRes = verifyBrandManifest(tmp);
    assert.equal(dirRes.ok, false);
    assert.ok(dirRes.errors.some((e) => e.includes('Expected regular file for Caliber scan: src/data/properties-catalog.json')));
  });
});

test('SVG_UNSAFE_RE, hasUnsafeSvg, and CALIBER_RETIRED_RE enforce safety and token rules without namespace false positives', () => {
  assert.equal(SVG_UNSAFE_RE.test('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"></svg>'), false);
  assert.equal(SVG_UNSAFE_RE.test('<svg xmlns=http://www.w3.org/2000/svg><text>onboard=1</text></svg>'), false);
  for (const bad of [
    '<script>alert(1)</script>',
    '<s:script>alert(1)</s:script>',
    '<_s:script>alert(1)</_s:script>',
    '<a.b:script>alert(1)</a.b:script>',
    '<foreignObject/>',
    '<svg:foreignObject/>',
    '<iframe src="x"/>',
    '<embed src="x"/>',
    '<object data="x"/>',
    '<rect onload="alert(1)"/>',
    '<rect/onload="alert(1)"/>',
    'javascript:alert(1)',
    '&#x6a;avascript:alert(1)',
    '&#x006a;avascript:alert(1)',
    '&#0106;avascript:alert(1)',
    'data:text/html,<svg/>',
    'data:image/svg+xml,<svg/>',
    'data:application/xhtml+xml,<svg/>',
    '<a href="//evil.example/x.svg"/>',
    'url(//evil.example/x.png)',
    'https://evil.example/x.png',
    'https://www.w3.org/2000/svg/evil',
    'http://www.w3.org/1999/xlink/anything',
    'http://www.w3.org/2000/svg.evil.example',
  ]) {
    assert.equal(SVG_UNSAFE_RE.test(bad), true, `expected SVG_UNSAFE_RE to reject: ${bad}`);
  }
  for (const sneaky of [
    'j&#x61;vascript:alert(1)',
    'java&#x09;script:alert(1)',
    '<a href="javascript&colon;alert(1)">x</a>',
    '<a href="java&Tab;script:alert(1)">x</a>',
    'style="background:url(https://evil.example/x.png)"',
    'style="fill:url(&quot;https://evil.example/p.svg#g&quot;)"',
    'style="background:url(&apos;//evil.example/p.png&apos;)"',
    'style="background:url(/*c*/https://evil.example/x.png)"',
    '<image><set attributeName="href" to="https://evil.example/track.png"/></image>',
    '<use><animate attributeName="xlink:href" values="#a;//evil.example/x.svg#a"/></use>',
    '<a xlink:href="https://evil.example/x"/>',
    '@import "https://evil.example/a.css";',
    '<a href=https://evil.example>',
    '<s:script>alert(1)</s:script>',
    '<_s:script>alert(1)</_s:script>',
    '<a.b:script>alert(1)</a.b:script>',
  ]) {
    assert.equal(hasUnsafeSvg(sneaky), true, `expected hasUnsafeSvg to reject: ${sneaky}`);
  }
  assert.equal(hasUnsafeSvg('@import '.repeat(20000)), false);
  assert.equal(hasUnsafeSvg('<svg xmlns="http://www.w3.org/2000/svg"><text>https://docs.automatest.org/</text></svg>'), false);
  assert.equal(hasUnsafeSvg('<svg xmlns="http://www.w3.org/2000/svg"><text>Browser.navigateToURL("https://docs.automatest.org/")</text></svg>'), false);
  for (const retired of ['#0060a8', '#E11D48', '#e11d48', 'quantum-mandate', 'Quantum Mandate', 'shaft-monochrome']) {
    assert.equal(CALIBER_RETIRED_RE.test(retired), true, `expected CALIBER_RETIRED_RE to reject: ${retired}`);
  }
});

test('verifyBrandManifest scans static/ root text files while skipping generated indices and binaries', () => {
  withFixture((tmp) => {
    fs.writeFileSync(path.join(tmp, 'static', 'brand-palette.json'), '{"bad":"#0060a8"}');
    fs.writeFileSync(path.join(tmp, 'static', 'icon-ref.txt'), 'https://cdn.simpleicons.org/openai');
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('static/brand-palette.json') && e.includes('#0060A8')));
    assert.ok(res.errors.some((e) => e.includes('External Simple Icons URL found in static/icon-ref.txt')));
  });

  withFixture((tmp) => {
    fs.writeFileSync(
      path.join(tmp, 'static', 'root-dark.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420"><rect width="960" height="420" fill="#00335C"/><script>alert(1)</script></svg>',
    );
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('Unsafe SVG construct in static/root-dark.svg')));
    assert.ok(res.errors.some((e) => e.includes('dark-slab violation') && e.includes('static/root-dark.svg')));
  });

  withFixture((tmp) => {
    fs.writeFileSync(path.join(tmp, 'static', 'llms-full.txt'), 'docs example #00263F');
    fs.writeFileSync(path.join(tmp, 'static', 'autobot-index.json'), '{"body":"#0060A8"}');
    fs.writeFileSync(path.join(tmp, 'static', 'sample.png'), Buffer.from('not-text #0060A8'));
    fs.writeFileSync(path.join(tmp, 'static', 'blob'), Buffer.concat([Buffer.from([0x00, 0x01]), Buffer.from('#0060A8')]));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, true, res.errors.join('\n'));
  });

  withFixture((tmp) => {
    fs.writeFileSync(
      path.join(tmp, 'static', 'payload.png'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420"><rect width="960" height="420" fill="#00335C"/><script>alert(1)</script></svg>',
    );
    fs.symlinkSync(path.join(tmp, 'static', 'payload.png'), path.join(tmp, 'static', 'alias-dark.svg'));
    fs.mkdirSync(path.join(tmp, 'static', 'img', 'diagrams'), { recursive: true });
    fs.writeFileSync(
      path.join(tmp, 'static', 'img', 'diagrams', 'base.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420"><rect width="960" height="420" fill="#00335C"/></svg>',
    );
    fs.symlinkSync(path.join(tmp, 'static', 'img', 'diagrams', 'base.svg'), path.join(tmp, 'static', 'aliased-dark.svg'));
    fs.writeFileSync(path.join(tmp, 'static', 'evil.txt'), '#0060A8');
    fs.symlinkSync(path.join(tmp, 'static', 'evil.txt'), path.join(tmp, 'static', 'llms-full.txt'));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('Extension mismatch for symlink static/alias-dark.svg')));
    assert.ok(res.errors.some((e) => e.includes('Unsafe SVG construct in static/alias-dark.svg')));
    assert.ok(res.errors.some((e) => e.includes('dark-slab violation') && e.includes('static/alias-dark.svg')));
    assert.ok(res.errors.some((e) => e.includes('dark-slab violation') && e.includes('static/aliased-dark.svg')));
    assert.ok(res.errors.some((e) => e.includes('static/llms-full.txt') && e.includes('#0060A8')));
  });

  withFixture((tmp) => {
    const svgSrc = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420"><rect width="960" height="420" fill="#00335C"/><script>alert(1)</script></svg>';
    fs.writeFileSync(
      path.join(tmp, 'static', 'utf16-dark.svg'),
      Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(svgSrc, 'utf16le')]),
    );
    fs.writeFileSync(
      path.join(tmp, 'static', 'theme-root.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" data-theme="dark" viewBox="0 0 960 420"><rect width="960" height="420" fill="#00335C"/></svg>',
    );
    fs.writeFileSync(path.join(tmp, 'static', 'evil.svg'), '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    fs.symlinkSync(path.join(tmp, 'static', 'evil.svg'), path.join(tmp, 'static', 'alias.png'));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('Unsafe SVG construct in static/utf16-dark.svg')));
    assert.ok(res.errors.some((e) => e.includes('dark-slab violation') && e.includes('static/utf16-dark.svg')));
    assert.ok(res.errors.some((e) => e.includes('dark-slab violation') && e.includes('static/theme-root.svg')));
    assert.ok(res.errors.some((e) => e.includes('Extension mismatch for symlink static/alias.png')));
    assert.ok(res.errors.some((e) => e.includes('Unsafe SVG construct in static/alias.png')));
  });

  withFixture((tmp) => {
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-outside-'));
    try {
      const secret = path.join(outside, 'secret.txt');
      fs.writeFileSync(secret, 'ok');
      fs.symlinkSync(secret, path.join(tmp, 'static', 'escape.txt'));
      fs.symlinkSync(secret, path.join(tmp, 'static', 'llms-full.txt'));
      fs.symlinkSync(path.join(tmp, 'static', 'missing.txt'), path.join(tmp, 'static', 'broken.txt'));
      const res = verifyBrandManifest(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('Symlink escapes static/: static/escape.txt')));
      assert.ok(res.errors.some((e) => e.includes('Symlink escapes static/: static/llms-full.txt')));
      assert.ok(res.errors.some((e) => e.includes('Broken symlink static/broken.txt')));
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  const brokenStaticTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-manifest-static-'));
  try {
    fs.symlinkSync(path.join(brokenStaticTmp, 'missing-static'), path.join(brokenStaticTmp, 'static'));
    assert.equal(verifyBrandManifest(brokenStaticTmp).ok, false);
  } finally {
    fs.rmSync(brokenStaticTmp, { recursive: true, force: true });
  }
});

test('verifyBrandManifest enforces Caliber Duo v1.0.0 WOFF2 integrity, pendingUpstream omission, lockup casing, and color partition', () => {
  withFixture((tmp) => {
    const semiBold = path.join(tmp, 'static', 'fonts', 'caliber-duo', 'CaliberDisplay-SemiBold.woff2');
    fs.writeFileSync(semiBold, Buffer.concat([fs.readFileSync(semiBold), Buffer.from([0x00])]));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('CaliberDisplay-SemiBold.woff2') && e.includes('sha256 mismatch')));
  });

  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const fmanifestPath = path.join(fontDir, 'caliber-duo-font-manifest.json');
    const base = JSON.parse(fs.readFileSync(fmanifestPath, 'utf8'));
    assert.equal(base.pendingUpstream, undefined);
    const cssPath = path.join(fontDir, 'caliber-duo.css');
    const baseCss = fs.readFileSync(cssPath, 'utf8');
    assert.ok(baseCss.includes("url('./CaliberDisplay-Bold.woff2')"));
    assert.ok(baseCss.includes("'JetBrains Mono'"));

    const boldTtf = path.join(fontDir, 'CaliberDisplay-Bold.ttf');
    fs.writeFileSync(boldTtf, Buffer.from('BAD!'));
    const badMagic = verifyBrandManifest(tmp);
    assert.equal(badMagic.ok, false);
    assert.ok(badMagic.errors.some((e) => e.includes('CaliberDisplay-Bold.ttf') && e.includes('invalid TrueType magic')));

    // Adv R1 regressions: omitted ttf, malformed pendingUpstream/missingTtfMasters, non-.ttf, internal symlink, comment-only mono
    const noTtf = structuredClone(base);
    for (const f of noTtf.fonts) delete f.ttf;
    fs.writeFileSync(fmanifestPath, JSON.stringify(noTtf, null, 2));
    const rNoTtf = verifyBrandManifest(tmp);
    assert.ok(rNoTtf.errors.some((e) => e.includes('missing ttf object')));

    const badPend = structuredClone(base);
    badPend.pendingUpstream = { missingTtfMasters: ['Unknown.ttf', 123] };
    fs.writeFileSync(fmanifestPath, JSON.stringify(badPend, null, 2));
    const rBadPend = verifyBrandManifest(tmp);
    assert.ok(rBadPend.errors.some((e) => e.includes('invalid pendingUpstream.missingTtfMasters entry')));
    assert.ok(rBadPend.errors.some((e) => e.includes('references unknown ttf "Unknown.ttf"')));

    const nonTtf = structuredClone(base);
    nonTtf.fonts[0].ttf.file = 'foo.bin';
    fs.writeFileSync(fmanifestPath, JSON.stringify(nonTtf, null, 2));
    assert.ok(verifyBrandManifest(tmp).errors.some((e) => e.includes('invalid ttf.file "foo.bin"')));

    fs.writeFileSync(fmanifestPath, JSON.stringify(base, null, 2));
    fs.rmSync(boldTtf);
    fs.symlinkSync(path.join(fontDir, 'CaliberDisplay-SemiBold.ttf'), boldTtf);
    assert.ok(verifyBrandManifest(tmp).errors.some((e) => e.includes('symlink forbidden static/fonts/caliber-duo/CaliberDisplay-Bold.ttf')));

    fs.writeFileSync(cssPath, "/* 'JetBrains Mono' */\n" + baseCss.replace("'JetBrains Mono'", "'IBM Plex Mono'"));
    assert.ok(verifyBrandManifest(tmp).errors.some((e) => e.includes("--caliber-font-mono must preserve 'JetBrains Mono'")));

    // Adv R2 regressions: internal dir symlink, renamed canonical file, leading-dot basename
    fs.rmSync(fontDir, { recursive: true, force: true });
    const otherFonts = path.join(tmp, 'static', 'other-fonts');
    fs.mkdirSync(otherFonts, { recursive: true });
    fs.symlinkSync(otherFonts, fontDir);
    assert.ok(verifyBrandManifest(tmp).errors.some((e) => e.includes('Symlink directory forbidden: static/fonts/caliber-duo')));
  });

  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const fmanifestPath = path.join(fontDir, 'caliber-duo-font-manifest.json');
    const fmanifest = JSON.parse(fs.readFileSync(fmanifestPath, 'utf8'));
    fmanifest.pendingUpstream = { corruptWoff2: [{ file: 'CaliberDisplay-Bold.woff2' }] };
    fs.writeFileSync(fmanifestPath, JSON.stringify(fmanifest, null, 2));
    fs.writeFileSync(path.join(fontDir, 'CaliberDisplay-Bold.woff2'), Buffer.from('corrupt'));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('corrupt pendingUpstream WOFF2 must be omitted')));
    assert.ok(res.errors.some((e) => e.includes('must omit @font-face for corrupt pendingUpstream font')));
  });

  withFixture((tmp) => {
    const chaosLockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-engine-lockup-light.svg');
    fs.writeFileSync(chaosLockup, fs.readFileSync(chaosLockup, 'utf8').replace('Chaos Engine', 'ChaosEngine').replace('#526378', '#005596'));
    const shaftLockup = path.join(tmp, 'static', 'img', 'brand', 'shaft-lockup-light.svg');
    fs.writeFileSync(shaftLockup, fs.readFileSync(shaftLockup, 'utf8').replace('#005596', '#C4162A'));
    const autoLockup = path.join(tmp, 'static', 'img', 'brand', 'automatest-lockup-light.svg');
    fs.writeFileSync(autoLockup, fs.readFileSync(autoLockup, 'utf8').replace('#005596', '#526378'));
    const omgLockup = path.join(tmp, 'static', 'img', 'brand', 'omg-lockup-light.svg');
    fs.writeFileSync(omgLockup, fs.readFileSync(omgLockup, 'utf8').replace('#38BDF8', '#005596'));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('chaos-engine-lockup-light.svg') && e.includes('aria-label mismatch')));
    assert.ok(res.errors.some((e) => e.includes('chaos-engine-lockup-light.svg') && e.includes('#005596 Sapphire')));
    assert.ok(res.errors.some((e) => e.includes('shaft-lockup-light.svg') && e.includes('#C4162A Garnet')));
    assert.ok(res.errors.some((e) => e.includes('automatest-lockup-light.svg') && e.includes('#526378 Titanium')));
    assert.ok(res.errors.some((e) => e.includes('omg-lockup-light.svg') && e.includes('#005596 Sapphire')));
  });

  withFixture((tmp) => {
    const manifestPath = path.join(tmp, 'static', 'img', 'brand', 'brand-manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.files['shaft-lockup-light.svg'].aria_label = 'Wrong Label';
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('files.shaft-lockup-light.svg') && e.includes('missing aria-label="Wrong Label"')));
  });

  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const fmanifestPath = path.join(fontDir, 'caliber-duo-font-manifest.json');
    const fmanifest = JSON.parse(fs.readFileSync(fmanifestPath, 'utf8'));
    fmanifest.pendingUpstream = { corruptWoff2: [{ file: 'CaliberDisplay-Bold.woff2' }] };
    fs.writeFileSync(fmanifestPath, JSON.stringify(fmanifest, null, 2));
    fs.rmSync(path.join(fontDir, 'CaliberDisplay-Bold.woff2'));
    fs.symlinkSync(path.join(fontDir, 'missing.woff2'), path.join(fontDir, 'CaliberDisplay-Bold.woff2'));
    fs.writeFileSync(path.join(fontDir, 'extra.woff2'), Buffer.from('wOF2'));
    fs.writeFileSync(path.join(fontDir, 'extra.ttf'), Buffer.from('ttf'));
    const cssPath = path.join(fontDir, 'caliber-duo.css');
    fs.writeFileSync(cssPath, fs.readFileSync(cssPath, 'utf8').replace('./CaliberText-Regular.woff2', './CaliberText-Regular.woff2?v=1') + '\n/*x*/ .a{src:url(data:font/woff2;base64,AA==);} .b{\\66 ont:1;}');
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('corrupt pendingUpstream WOFF2 must be omitted')));
    assert.ok(res.errors.some((e) => e.includes('unregistered extra WOFF2 file')));
    assert.ok(res.errors.some((e) => e.includes('unregistered extra TTF file')));
    assert.ok(res.errors.some((e) => e.includes('disallowed @font-face url')));
    assert.ok(res.errors.some((e) => e.includes('external and data: URLs are forbidden')));
    assert.ok(res.errors.some((e) => e.includes('CSS escape sequences are forbidden')));
  });

  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const fmanifestPath = path.join(fontDir, 'caliber-duo-font-manifest.json');
    const fmanifest = JSON.parse(fs.readFileSync(fmanifestPath, 'utf8'));
    fmanifest.pendingUpstream = { corruptWoff2: fmanifest.fonts.map((f) => ({ file: f.woff2.file })) };
    fs.writeFileSync(fmanifestPath, JSON.stringify(fmanifest, null, 2));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('cannot omit all fonts')));
  });

  withFixture((tmp) => {
    const chaosLockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-engine-lockup-light.svg');
    fs.writeFileSync(chaosLockup, fs.readFileSync(chaosLockup, 'utf8').replace('#526378', 'rgb(0, 85, 150)').replace('#00335C', '&#x23;005596').replace('viewBox="0 0 1042.8 240"', 'viewBox="0 0 999 200"'));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('invalid wide-header viewBox')));
    assert.ok(res.errors.some((e) => e.includes('rgb(0, 85, 150)')));
    assert.ok(res.errors.some((e) => e.includes('#005596 Sapphire')));
  });

  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const semiBold = path.join(fontDir, 'CaliberDisplay-SemiBold.woff2');
    const buf = Buffer.from(fs.readFileSync(semiBold));
    buf.writeUInt32BE(buf.length + 1, 8);
    fs.writeFileSync(semiBold, buf);
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('WOFF2 header length mismatch')));
  });

  withFixture((tmp) => {
    const brandLink = path.join(tmp, 'static', 'img', 'brand', 'chaos-engine-lockup-light.svg');
    const outsideImg = path.join(tmp, 'static', 'img', 'favicon.svg');
    fs.rmSync(brandLink);
    fs.symlinkSync(outsideImg, brandLink);
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('symlink escapes static/img/brand/')));
  });

  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const fmanifestPath = path.join(fontDir, 'caliber-duo-font-manifest.json');
    const fmanifest = JSON.parse(fs.readFileSync(fmanifestPath, 'utf8'));
    fmanifest.fonts.push(structuredClone(fmanifest.fonts[1]));
    fs.writeFileSync(fmanifestPath, JSON.stringify(fmanifest, null, 2));
    fs.mkdirSync(path.join(fontDir, 'sub'));
    fs.writeFileSync(path.join(fontDir, 'sub', 'extra.woff2'), Buffer.from('wOF2'));
    const cssPath = path.join(fontDir, 'caliber-duo.css');
    fs.writeFileSync(
      cssPath,
      fs.readFileSync(cssPath, 'utf8')
        .replace('./CaliberText-Regular.woff2', './CaliberText-Regular.woff2/*x*/')
        + "\n@font-face { src: url('./Ghost.woff2') format('woff2'); }\n",
    );
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('duplicate woff2.file entry')));
    assert.ok(res.errors.some((e) => e.includes('sub/extra.woff2') && e.includes('unregistered extra WOFF2 file')));
    assert.ok(res.errors.some((e) => e.includes('disallowed @font-face url("./CaliberText-Regular.woff2/*x*/")')));
    assert.ok(res.errors.some((e) => e.includes('dangling @font-face url("./Ghost.woff2")')));
  });

  withFixture((tmp) => {
    const chaosLockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-engine-lockup-light.svg');
    const svg = fs.readFileSync(chaosLockup, 'utf8')
      .replace('width="1042.8" height="240" viewBox="0 0 1042.8 240"', 'width="1e309" height="240" viewBox="0 0 1e309 240"')
      .replace('#526378', '\\23 005596')
      .replace('</svg>', '<s:text>bad</s:text></svg>');
    fs.writeFileSync(chaosLockup, svg);
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('invalid wide-header viewBox')));
    assert.ok(res.errors.some((e) => e.includes('un-outlined <text> element forbidden')));
    assert.ok(res.errors.some((e) => e.includes('#005596 Sapphire')));
    assert.ok(res.errors.some((e) => e.includes('files.chaos-engine-lockup-light.svg') && e.includes('#005596 Sapphire')));
  });

  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const fmanifestPath = path.join(fontDir, 'caliber-duo-font-manifest.json');
    const fmanifest = JSON.parse(fs.readFileSync(fmanifestPath, 'utf8'));
    const caseDup = structuredClone(fmanifest.fonts[1]);
    caseDup.woff2.file = caseDup.woff2.file.toLowerCase();
    fmanifest.fonts.push(caseDup);
    fmanifest.pendingUpstream = { corruptWoff2: [{ file: 'CaliberDisplay-Bold.woff2' }] };
    fs.writeFileSync(fmanifestPath, JSON.stringify(fmanifest, null, 2));
    fs.symlinkSync(path.join(fontDir, 'CaliberText-Regular.woff2'), path.join(fontDir, 'alias.bin'));
    fs.symlinkSync(path.join(tmp, 'static', 'img', 'favicon.svg'), path.join(fontDir, 'escape.woff2'));
    const cssPath = path.join(fontDir, 'caliber-duo.css');
    fs.writeFileSync(
      cssPath,
      fs.readFileSync(cssPath, 'utf8')
        + "\n.a{content:\"foo\n/* @font-face { src: url('./Never.woff2'); } */\"}\n"
        + "@font-face { src: url(./CaliberText-Regular.woff2/*x*/) format('woff2'); }\n"
        + "@font-face { src: url(./CaliberText-/*y*/Regular.woff2) format('woff2'); }\n"
        + "@font-face { src: url( /*z*/ ./CaliberText-Regular.woff2 /*z*/ ) format('woff2'); }\n"
        + "@font-face { src: url(\"./GhostQuoted.woff2\" /*q*/) format('woff2'); }\n"
        + "@font-face { src: url('./CaliberDisplay-Bold.woff2' /*p*/) format('woff2'); }\n",
    );
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('duplicate woff2.file entry')));
    assert.ok(res.errors.some((e) => e.includes('alias.bin') && e.includes('unregistered extra WOFF2 file')));
    assert.ok(res.errors.some((e) => e.includes('escape.woff2') && e.includes('symlink escapes static/fonts/caliber-duo/')));
    assert.ok(!res.errors.some((e) => e.includes('./Never.woff2')));
    assert.ok(res.errors.some((e) => e.includes('disallowed @font-face url("./CaliberText-Regular.woff2/*x*/")')));
    assert.ok(res.errors.some((e) => e.includes('disallowed @font-face url("./CaliberText-/*y*/Regular.woff2")')));
    assert.ok(res.errors.some((e) => e.includes('disallowed @font-face url("/*z*/ ./CaliberText-Regular.woff2 /*z*/")')));
    assert.ok(res.errors.some((e) => e.includes('dangling @font-face url("./GhostQuoted.woff2")')));
    assert.ok(res.errors.some((e) => e.includes('must omit @font-face for corrupt pendingUpstream font CaliberDisplay-Bold.woff2')));
  });

  withFixture((tmp) => {
    const chaosLockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-engine-lockup-light.svg');
    const payload = [
      '<!-- /* -->',
      '<desc>/*</desc>',
      '<style>.p{fill:rgb(/* */0,85,150)}.q{fill:rgb(0/* */85/* */150)}.r{fill:hsl(206/* */100%/* */29.4%)}</style>',
      '<rect fill="#0060A8"/>',
      '<rect fill="\\23 005596"/>',
      '<rect fill="#00559600"/>',
      '<rect fill="&#x2f;&#x2a;"/>',
      '<é:text>bad</é:text>',
      '</svg>',
    ].join('\n');
    const svg = fs.readFileSync(chaosLockup, 'utf8').replace('</svg>', payload);
    fs.writeFileSync(chaosLockup, svg);
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('files.chaos-engine-lockup-light.svg') && e.includes('#0060A8')));
    assert.ok(res.errors.some((e) => e.includes('caliber-duo.lockups.chaos-engine-lockup-light.svg') && e.includes('#0060A8')));
    assert.ok(res.errors.some((e) => e.includes('files.chaos-engine-lockup-light.svg') && e.includes('#005596 Sapphire (#005596)')));
    assert.ok(res.errors.some((e) => e.includes('files.chaos-engine-lockup-light.svg') && e.includes('#005596 Sapphire (#00559600)')));
    assert.ok(res.errors.some((e) => e.includes('files.chaos-engine-lockup-light.svg') && e.includes('rgb( 0,85,150)')));
    assert.ok(res.errors.some((e) => e.includes('files.chaos-engine-lockup-light.svg') && e.includes('rgb(0 85 150)')));
    assert.ok(res.errors.some((e) => e.includes('files.chaos-engine-lockup-light.svg') && e.includes('hsl(206 100% 29.4%)')));
    assert.ok(res.errors.some((e) => e.includes('un-outlined <text> element forbidden')));
  });

  withFixture((tmp) => {
    const chaosLockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-engine-lockup-light.svg');
    const payload = [
      '&#x2f;&#x2a;',
      '<style>.s{fill:rgb(/* */0,85,150)}</style>',
      '</svg>',
    ].join('\n');
    fs.writeFileSync(chaosLockup, fs.readFileSync(chaosLockup, 'utf8').replace('</svg>', payload));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('files.chaos-engine-lockup-light.svg') && e.includes('rgb( 0,85,150)')));
  });
});

test('decodeCssEscapes, extractFontFaceBlocks, and hasJetBrainsMonoToken close #1474 parser edge cases', () => {
  // #1474 item 2: trailing lone backslash at EOF becomes U+FFFD, escaped newline vanishes
  assert.equal(decodeCssEscapes('abc\\'), 'abc\uFFFD');
  assert.equal(decodeCssEscapes('\\'), '\uFFFD');
  assert.equal(decodeCssEscapes('abc\\\ndef'), 'abcdef');
  assert.equal(decodeCssEscapes('\\23 005596'), '#005596');

  // #1474 item 1: @font-face scanner does not terminate on '}' inside string literals
  const ffCss = [
    '.note { content: "@font-face { src: url(\'./Ignored.woff2\'); }"; }',
    "@font-face { font-family: 'X}'; src: url('./GhostBrace.woff2') format('woff2'); }",
    ":root { --caliber-font-mono: 'JetBrains Mono', monospace; }",
  ].join('\n');
  const parsed = extractFontFaceBlocks(ffCss);
  assert.equal(parsed.unclosed, 0);
  assert.equal(parsed.bodies.length, 1);
  assert.ok(parsed.bodies[0].includes('./GhostBrace.woff2'));
  assert.equal(parsed.stripped.includes('GhostBrace'), false);
  assert.equal(parsed.stripped.includes('./Ignored.woff2'), true);

  // #1474 mono declaration parser: reject quoted string spoofs, EOF/unclosed paren overrides, non-:root spoofs, comments, and empty fallback
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono', monospace; }"), true);
  assert.equal(hasJetBrainsMonoToken('.root { --caliber-font-mono: "JetBrains Mono"; }'), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: \"JetBrains Mono\"; }"), true);
  assert.equal(hasJetBrainsMonoToken(".spoof { content: \"; --caliber-font-mono: 'JetBrains Mono'\"; }"), false);
  assert.equal(hasJetBrainsMonoToken(".spoof { content: \"}\"; --caliber-font-mono: 'IBM Plex Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; --caliber-font-mono: 'IBM Plex Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; --caliber-font-mono: 'IBM Plex Mono'"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'IBM Plex Mono'; } .dead { --caliber-font-mono: 'JetBrains Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'IBM Plex Mono'; } html { --caliber-font-mono: 'JetBrains Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken("@keyframes x { from { --caliber-font-mono: 'JetBrains Mono'; } }"), false);
  assert.equal(hasJetBrainsMonoToken("@media (max-width: 0px) { :root { --caliber-font-mono: 'JetBrains Mono'; } }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; } @media (min-width: 0px) { :root { --caliber-font-mono: 'IBM Plex Mono'; } }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; x: (; --caliber-font-mono: 'IBM Plex Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; /* ' */ --caliber-font-mono: 'IBM Plex Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono', ; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono', ''; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono', 'mono; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; } :root[data-theme='dark'] { --caliber-font-mono: 'IBM Plex Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; } html:root { --caliber-font-mono: 'IBM Plex Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; } :is(:root) { --caliber-font-mono: 'IBM Plex Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; & { --caliber-font-mono: 'IBM Plex Mono'; } }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; } @container (min-width: 0px) { :root { --caliber-font-mono: 'IBM Plex Mono'; } }"), false);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono'; background: url(a/* ' */b); --caliber-font-mono: 'IBM Plex Mono'; }"), false);
  assert.equal(hasJetBrainsMonoToken("@media all { :root { --caliber-font-mono: 'IBM Plex Mono'; } } :root { --caliber-font-mono: 'JetBrains Mono' !important; }"), true);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono' !important; --caliber-font-mono: 'IBM Plex Mono'; }"), true);
  assert.equal(hasJetBrainsMonoToken(":root { --caliber-font-mono: 'JetBrains Mono\"; }"), false);
  assert.equal(hasJetBrainsMonoToken("--caliber-font-mono: 'JetBrains Mono';"), false);
  assert.equal(extractFontFaceBlocks("/* ' */ @font-face { src: url('./Ghost.woff2'); }").bodies.length, 1);
});

test('verifyBrandManifest enforces #1474 items 1, 3, 4, 5, 6, and CSS mono spoof rejection', () => {
  // Items 1 & mono spoof
  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const cssPath = path.join(fontDir, 'caliber-duo.css');
    const baseCss = fs.readFileSync(cssPath, 'utf8');
    fs.writeFileSync(
      cssPath,
      baseCss.replace("'JetBrains Mono'", "'IBM Plex Mono'")
        + "\n.spoof { content: \"; --caliber-font-mono: 'JetBrains Mono'\"; }\n"
        + "@font-face { font-family: '}'; src: url('./GhostBrace.woff2') format('woff2'); }\n",
    );
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes("--caliber-font-mono must preserve 'JetBrains Mono'")), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('dangling @font-face url("./GhostBrace.woff2")')), res.errors.join('\n'));
  });

  // Item 3: XML NCName edge cases (combining mark, middle-dot, ZWNJ, Nl, Po) via sax + no comment false positive
  withFixture((tmp) => {
    const lockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-engine-lockup-light.svg');
    fs.writeFileSync(lockup, fs.readFileSync(lockup, 'utf8').replace('</svg>', '<a\u0301·b:text>bad</a\u0301·b:text></svg>'));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('un-outlined <text> element forbidden')), res.errors.join('\n'));
  });
  withFixture((tmp) => {
    const lockup = path.join(tmp, 'static', 'img', 'brand', 'chaos-engine-lockup-light.svg');
    fs.writeFileSync(lockup, fs.readFileSync(lockup, 'utf8').replace('</svg>', '<a\u200cb:text>bad</a\u200cb:text></svg>'));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('un-outlined <text> element forbidden')), res.errors.join('\n'));
  });

  // Item 4: case-folding parity on pendingUpstream vs manifest font names
  withFixture((tmp) => {
    const fontDir = path.join(tmp, 'static', 'fonts', 'caliber-duo');
    const fmanifestPath = path.join(fontDir, 'caliber-duo-font-manifest.json');
    const fmanifest = JSON.parse(fs.readFileSync(fmanifestPath, 'utf8'));
    fmanifest.pendingUpstream = {
      corruptWoff2: [{ file: 'caliberdisplay-bold.woff2' }],
      missingTtfMasters: ['caliberdisplay-bold.ttf'],
    };
    fs.writeFileSync(fmanifestPath, JSON.stringify(fmanifest, null, 2));
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('pendingUpstream.corruptWoff2 case mismatch')), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('pendingUpstream.missingTtfMasters case mismatch')), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('corrupt pendingUpstream WOFF2 must be omitted')), res.errors.join('\n'));
  });

  // Item 5: scanCaliberColors() reuses checkSvgCaliberColors() on non-manifest Chaos*, uppercase, symlinked, UTF-16, and static/ root SVGs
  withFixture((tmp) => {
    const chaosDir = path.join(tmp, 'static', 'img', 'chaos');
    const diagramsDir = path.join(tmp, 'static', 'img', 'diagrams');
    fs.mkdirSync(chaosDir, { recursive: true });
    fs.mkdirSync(diagramsDir, { recursive: true });
    fs.writeFileSync(
      path.join(chaosDir, 'non-manifest.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>.x{fill:rgb(/* */0,85,150)}</style><rect fill="\\23 0060a8"/></svg>',
    );
    fs.writeFileSync(
      path.join(chaosDir, 'UPPER.SVG'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="#005596"/></svg>',
    );
    const sharedSvg = path.join(diagramsDir, 'shared.svg');
    fs.writeFileSync(sharedSvg, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="#005596"/></svg>');
    fs.symlinkSync(sharedSvg, path.join(chaosDir, 'alias-shared.svg'));
    fs.symlinkSync(path.join(tmp, 'static', 'img'), path.join(chaosDir, 'loop'));
    const utf16Svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="#005596"/></svg>';
    fs.writeFileSync(
      path.join(chaosDir, 'utf16.svg'),
      Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(utf16Svg, 'utf16le')]),
    );
    fs.writeFileSync(
      path.join(tmp, 'static', 'root-encoded.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="\\23 0060a8"/></svg>',
    );
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('Caliber scan') && e.includes('non-manifest.svg') && e.includes('rgb( 0,85,150)')), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('Caliber scan') && e.includes('non-manifest.svg') && e.includes('#0060A8')), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('UPPER.SVG') && e.includes('#005596')), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('alias-shared.svg') && e.includes('#005596')), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('utf16.svg') && e.includes('#005596')), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('Caliber scan') && e.includes('root-encoded.svg') && e.includes('#0060A8')), res.errors.join('\n'));
  });

  // Item 7: Banned #E11D48 hex (raw and CSS-escaped) injected into src/css/** or static/img/** fails closed (#1515)
  withFixture((tmp) => {
    const cssDir = path.join(tmp, 'src', 'css');
    const chaosDir = path.join(tmp, 'static', 'img', 'chaos');
    fs.mkdirSync(cssDir, { recursive: true });
    fs.mkdirSync(chaosDir, { recursive: true });
    fs.writeFileSync(path.join(cssDir, 'regression.css'), '.bad { color: #E11D48; }\n', 'utf8');
    fs.writeFileSync(path.join(cssDir, 'escaped.css'), '.sneaky { color: \\23 E11D48; }\n', 'utf8');
    fs.writeFileSync(
      path.join(chaosDir, 'regression.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="#E11D48"/></svg>',
      'utf8',
    );
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(
      res.errors.some((e) => e.includes('src/css/regression.css') && e.includes('#E11D48')),
      res.errors.join('\n'),
    );
    assert.ok(
      res.errors.some((e) => e.includes('src/css/escaped.css') && e.includes('#E11D48')),
      res.errors.join('\n'),
    );
    assert.ok(
      res.errors.some((e) => e.includes('regression.svg') && e.includes('#E11D48')),
      res.errors.join('\n'),
    );
  });

  // Item 8: brand-palette.json & static/brand-palette.json 33-hex parity + rgb() banned check (#1534)
  assert.equal(CALIBER_BANNED_HEX_LIST.length, 33);
  assert.ok(CALIBER_BANNED_HEX_LIST.includes('#E11D48'));
  withFixture((tmp) => {
    const palettePath = path.join(tmp, 'brand-palette.json');
    const palette = JSON.parse(fs.readFileSync(palettePath, 'utf8'));
    palette.bannedHexBlocklist = palette.bannedHexBlocklist.filter((h) => h !== '#E11D48');
    palette.tokens.cyberGarnet = '#E11D48';
    fs.writeFileSync(palettePath, JSON.stringify(palette, null, 2), 'utf8');
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('missing Caliber v2.1 hex(es): #E11D48')), res.errors.join('\n'));
    assert.ok(res.errors.some((e) => e.includes('tokens/brands contain banned Caliber v2.1 hex(es): #E11D48')), res.errors.join('\n'));
  });
  withFixture((tmp) => {
    const staticPalettePath = path.join(tmp, 'static', 'brand-palette.json');
    fs.rmSync(staticPalettePath);
    const missingRes = verifyBrandManifest(tmp);
    assert.equal(missingRes.ok, false);
    assert.ok(missingRes.errors.some((e) => e.includes('Missing or unresolvable static/brand-palette.json')), missingRes.errors.join('\n'));

    fs.symlinkSync(path.join(tmp, 'static', 'missing.json'), staticPalettePath);
    const brokenRes = verifyBrandManifest(tmp);
    assert.equal(brokenRes.ok, false);
    assert.ok(brokenRes.errors.some((e) => e.includes('Broken symlink static/brand-palette.json')), brokenRes.errors.join('\n'));

    fs.rmSync(staticPalettePath);
    fs.mkdirSync(staticPalettePath);
    const dirRes = verifyBrandManifest(tmp);
    assert.equal(dirRes.ok, false);
    assert.ok(dirRes.errors.some((e) => e.includes('Expected regular file: static/brand-palette.json')), dirRes.errors.join('\n'));
  });
  withFixture((tmp) => {
    const cssDir = path.join(tmp, 'src', 'css');
    fs.mkdirSync(cssDir, { recursive: true });
    fs.writeFileSync(path.join(cssDir, 'rgb-ban.css'), '.bad { color: rgb(225, 29, 72); }\n', 'utf8');
    const res = verifyBrandManifest(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('src/css/rgb-ban.css') && e.includes('rgb(225, 29, 72)')), res.errors.join('\n'));
  });

  // Item 6: unreadable subdirectory error path in scanFontDir()
  if (process.platform !== 'win32' && (typeof process.getuid !== 'function' || process.getuid() !== 0)) {
    withFixture((tmp) => {
      const sub = path.join(tmp, 'static', 'fonts', 'caliber-duo', 'locked-sub');
      fs.mkdirSync(sub);
      fs.chmodSync(sub, 0o000);
      try {
        const res = verifyBrandManifest(tmp);
        assert.equal(res.ok, false);
        assert.ok(res.errors.some((e) => e.includes('unreadable directory static/fonts/caliber-duo/locked-sub')), res.errors.join('\n'));
      } finally {
        fs.chmodSync(sub, 0o700);
      }
    });
  }
});
