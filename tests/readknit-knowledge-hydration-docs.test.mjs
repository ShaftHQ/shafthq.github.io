import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mdx = fs.readFileSync(path.join(root, 'docs-chaos/agents/readknit-knowledge-hydration.mdx'), 'utf8');
const svg = fs.readFileSync(path.join(root, 'static/img/chaos/readknit-knowledge-hydration.svg'), 'utf8');
const sb = fs.readFileSync(path.join(root, 'sidebarsChaos.js'), 'utf8');
const llms = fs.readFileSync(path.join(root, 'scripts/build-dual-llms-txt.mjs'), 'utf8');

const retiredRe = /#(?:06080d|10141c|161c28|f2f7ff|ff3b4d|2f7dff|61d4ff|1b5fd6|0a6fbf|0060a8|006ec0|0162ab|00e5ff|474747|484848|083344|06b6d4|0b1220|07111f|102a31|00263f|af0505|ffb547|ffc46b|7fd8c4|4cc2ff|8cc8ff|7cc4fa|f5fdff|dff5f4|0ea5e9|14b8a6)(?:[0-9a-f]{2})?(?![0-9a-f])/i;
const unsafeRe = /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:|data\s*:\s*text\/html|https?:\/\/(?!www\.w3\.org\/2000\/svg(?:["'\s]|$))/i;

test('mdx, sidebar, llms, and svg contract', () => {
  for (const k of ['ChaosEngine', 'SHAFT', 'ChaosControl', 'ChaosTerminal', 'ChaosCut', 'docs.automatest.org', 'Static HTTP', 'BiDi', 'Auth session', 'tdmrep.json', '--remote-debugging-pipe', '.js', 'SSRF', 'AGPL-3.0', 'trust: quarantined', '/img/chaos/readknit-knowledge-hydration.svg']) {
    assert.ok(mdx.includes(k), k);
  }
  const proseCleaned = mdx.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
  assert.equal(proseCleaned.includes('{') || proseCleaned.includes('}'), false, 'bare brace in MDX prose');
  assert.doesNotMatch(mdx, /\]\(\/docs\/(?!maintainers)/, 'stale /docs/ link');
  assert.ok(sb.includes("'agents/readknit-knowledge-hydration'"));
  assert.ok(llms.includes("'/chaos/agents/readknit-knowledge-hydration'"));
  assert.ok(Buffer.byteLength(svg, 'utf8') < 2900);
  for (const k of ['viewBox="0 0 780 272"', 'width="780" height="272"', 'color-scheme:light dark', 'light-dark(', 'prefers-reduced-motion:reduce', 'data-geometry="caliber-v1"']) {
    assert.ok(svg.includes(k), k);
  }
  assert.match(svg, /fill:#[0-9A-Fa-f]{6};fill:light-dark\(/, 'missing solid hex fill fallback before light-dark()');
  assert.match(svg, /stroke:#[0-9A-Fa-f]{6};stroke:light-dark\(/, 'missing solid hex stroke fallback before light-dark()');
  assert.doesNotMatch(svg, retiredRe, 'retired legacy hex in SVG');
  assert.doesNotMatch(svg, unsafeRe, 'unsafe SVG construct');
  assert.ok(!/#005596(?:[0-9a-f]{2})?(?![0-9a-f])/i.test(svg), 'SHAFT #005596 in Chaos SVG');
});
