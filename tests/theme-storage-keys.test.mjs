import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  OPPOSITE_THEME_COLORS,
  SETTLED_THEME_COLORS,
  extractThemeStorageKeys,
  parseSitemapUrls,
} from '../scripts/a11y-sitewide.mjs';

function hexToRgbString(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = Number.parseInt(full, 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

test('a11y-sitewide settled theme colors stay synced with Caliber v2.0 tokens.css (#1415)', () => {
  const tokensCss = fs.readFileSync(fileURLToPath(new URL('../src/css/tokens.css', import.meta.url)), 'utf8');
  const chaosLightFg = tokensCss.match(/plugin-id-chaos:not\(\[data-theme='dark'\]\)[^}]*--b-fg:(#[0-9a-fA-F]{3,6})/)?.[1];
  const shaftLightFg = tokensCss.match(/plugin-id-shaft:not\(\[data-theme='dark'\]\)[^}]*--b-fg:(#[0-9a-fA-F]{3,6})/)?.[1];
  const chaosDarkFg = tokensCss.match(/plugin-id-chaos\[data-theme='dark'\][^}]*--b-fg:(#[0-9a-fA-F]{3,6})/)?.[1];
  const chaosDarkMuted = tokensCss.match(/plugin-id-chaos\[data-theme='dark'\][^}]*--b-muted:(#[0-9a-fA-F]{3,6})/)?.[1];
  const shaftDarkFg = tokensCss.match(/plugin-id-shaft\[data-theme='dark'\][^}]*--b-fg:(#[0-9a-fA-F]{3,6})/)?.[1];

  assert.ok(chaosLightFg && shaftLightFg && chaosDarkFg && chaosDarkMuted && shaftDarkFg);
  assert.ok(SETTLED_THEME_COLORS.light.includes(hexToRgbString(chaosLightFg)), 'light settled colors must include ChaosEngine --b-fg');
  assert.ok(SETTLED_THEME_COLORS.light.includes(hexToRgbString(shaftLightFg)), 'light settled colors must include SHAFT --b-fg');
  assert.ok(SETTLED_THEME_COLORS.dark.includes(hexToRgbString(chaosDarkFg)), 'dark settled colors must include ChaosEngine --b-fg');
  assert.ok(SETTLED_THEME_COLORS.dark.includes(hexToRgbString(shaftDarkFg)), 'dark settled colors must include SHAFT --b-fg');
  assert.ok(OPPOSITE_THEME_COLORS.light.includes(hexToRgbString(chaosDarkMuted)), 'light opposite colors must include dark ChaosEngine --b-muted');
  assert.ok(OPPOSITE_THEME_COLORS.dark.includes(hexToRgbString(chaosLightFg)), 'dark opposite colors must include light ChaosEngine --b-fg');
});

test('extracts minified direct localStorage.getItem theme keys', () => {
  assert.deepEqual(extractThemeStorageKeys('var e=localStorage.getItem("theme-4f8c2a1");'), ['theme-4f8c2a1']);
  assert.deepEqual(extractThemeStorageKeys("var e=localStorage.getItem('theme-9b7d1e0');"), ['theme-9b7d1e0']);
});

test('extracts Docusaurus 3.10 unminified window bracket localStorage access (#1206)', () => {
  const single = "var storedTheme = window['localStorage'].getItem('theme-shafthq');";
  const double = 'const storedTheme = window["localStorage"].getItem("theme-7c3e91a");';
  assert.deepEqual(extractThemeStorageKeys(single), ['theme-shafthq']);
  assert.deepEqual(extractThemeStorageKeys(double), ['theme-7c3e91a']);
});

test('extracts globalThis, optional chaining, and aliased receiver bindings', () => {
  const src = `
    const a = globalThis.localStorage.getItem('theme-global');
    const b = window?.['localStorage']?.getItem('theme-opt');
    const store = window['localStorage'];
    const c = store.getItem('theme-aliased');
  `;
  assert.deepEqual(extractThemeStorageKeys(src), ['theme-global', 'theme-opt', 'theme-aliased']);
});

test('ignores sessionStorage and non-theme keys and excludes /SHAFT_ENGINE/ JavaDocs', () => {
  assert.deepEqual(extractThemeStorageKeys("window['sessionStorage'].getItem('theme-bad');"), []);
  const xml = '<urlset><url><loc>https://shafthq.github.io/chaos/</loc></url><url><loc>https://shafthq.github.io/SHAFT_ENGINE/index.html</loc></url></urlset>';
  assert.deepEqual(parseSitemapUrls(xml, 'http://127.0.0.1:3000'), ['http://127.0.0.1:3000/chaos/']);
});

test('OS-default theme parity, dual theme-color meta tags, and Caliber v2.0 component contrast (#1425)', async () => {
  const { default: loadConfig } = await import('../docusaurus.config.js');
  const resolved = typeof loadConfig === 'function' ? await loadConfig() : loadConfig;
  assert.equal(resolved.themeConfig?.colorMode?.respectPrefersColorScheme, true);
  assert.equal(resolved.themeConfig?.colorMode?.defaultMode, 'dark');
  const themeMetas = (resolved.headTags || []).filter(
    (tag) => tag.tagName === 'meta' && tag.attributes?.name === 'theme-color',
  );
  assert.ok(
    themeMetas.some(
      (tag) => tag.attributes.media === '(prefers-color-scheme: light)' && tag.attributes.content === '#FFFFFF',
    ),
    'missing light theme-color meta tag (#FFFFFF)',
  );
  assert.ok(
    themeMetas.some(
      (tag) => tag.attributes.media === '(prefers-color-scheme: dark)' && tag.attributes.content === '#0F172A',
    ),
    'missing dark theme-color meta tag (#0F172A)',
  );

  const installerTsx = fs.readFileSync(
    fileURLToPath(new URL('../src/components/ChaosInstallerGrid/index.tsx', import.meta.url)),
    'utf8',
  );
  assert.ok(installerTsx.includes('https://docs.automatest.org/install'));
  assert.match(installerTsx, /data-product="chaos"/);
  assert.doesNotMatch(installerTsx, /raw\.githubusercontent\.com\/AutomatestHQ\/chaos-engine\/main\/install\.(sh|ps1)/);

  const installerCss = fs.readFileSync(
    fileURLToPath(new URL('../src/components/ChaosInstallerGrid/styles.module.css', import.meta.url)),
    'utf8',
  );
  assert.doesNotMatch(installerCss, /--site-color-primary-rgb/, 'ChaosInstallerGrid must not leak Sapphire primary-rgb');
  assert.doesNotMatch(installerCss, /#07111f/i, 'ChaosInstallerGrid must not fall back to SHAFT Deep Abyss');
  assert.match(installerCss, /\.osActive\s*\{[^}]*color:\s*var\(--b-on-accent,\s*#ffffff\)/);
  assert.match(installerCss, /\.copyBtn\s*\{[^}]*color:\s*var\(--b-on-accent,\s*#ffffff\)/);
  assert.match(installerCss, /--b-muted/);

  const propsCss = fs.readFileSync(
    fileURLToPath(new URL('../src/components/PropertiesGenerator/styles.module.css', import.meta.url)),
    'utf8',
  );
  for (const [label, re] of [
    ['.categoryActive', /\.categoryActive\s*\{[^}]*color:\s*var\(--b-on-accent,\s*var\(--ifm-color-white\)\)/],
    ['.categoryActive span', /\.categoryActive\s+span\s*\{[^}]*color:\s*var\(--b-on-accent,\s*var\(--ifm-color-white\)\)/],
    ['.addIcon hover/focus', /\.propertyRow:hover\s+\.addIcon,\s*\.propertyRow:focus-visible\s+\.addIcon\s*\{[^}]*color:\s*var\(--b-on-accent,\s*var\(--ifm-color-white\)\)/],
    ['.fileButtons button', /\.fileButtons\s+button\s*\{[^}]*color:\s*var\(--b-on-accent,\s*var\(--ifm-color-white\)\)/],
    ['.jumpOutput', /\.jumpOutput\s*\{[^}]*color:\s*var\(--b-on-accent,\s*var\(--ifm-color-white\)\)/],
  ]) {
    assert.match(propsCss, re, `PropertiesGenerator ${label} must use --b-on-accent base foreground`);
  }
});
