import test from 'node:test';
import assert from 'node:assert/strict';
import { extractThemeStorageKeys, parseSitemapUrls } from '../scripts/a11y-sitewide.mjs';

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
