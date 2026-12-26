import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SHIPPED_SVGS = [
  {
    rel: 'static/img/chaos/ths-daemonless-mcp-code-intel-light.svg',
    url: '/img/chaos/ths-daemonless-mcp-code-intel-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/daemonless-mcp-policy-and-code-intel.mdx',
  },
  {
    rel: 'static/img/chaos/ths-daemonless-mcp-code-intel-dark.svg',
    url: '/img/chaos/ths-daemonless-mcp-code-intel-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/daemonless-mcp-policy-and-code-intel.mdx',
  },
  {
    rel: 'static/img/chaos/sns-kernel-bwrap-seccomp-light.svg',
    url: '/img/chaos/sns-kernel-bwrap-seccomp-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/daemonless-kernel-process-sandboxing.mdx',
  },
  {
    rel: 'static/img/chaos/sns-kernel-bwrap-seccomp-dark.svg',
    url: '/img/chaos/sns-kernel-bwrap-seccomp-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/daemonless-kernel-process-sandboxing.mdx',
  },
  {
    rel: 'static/img/chaos/crc-harness-security-architecture-light.svg',
    url: '/img/chaos/crc-harness-security-architecture-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/agentic-harness-security-architecture.mdx',
  },
  {
    rel: 'static/img/chaos/crc-harness-security-architecture-dark.svg',
    url: '/img/chaos/crc-harness-security-architecture-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/agentic-harness-security-architecture.mdx',
  },
  {
    rel: 'static/img/chaos/caz-lease-matrix-shadow-git-light.svg',
    url: '/img/chaos/caz-lease-matrix-shadow-git-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/coding-agent-permissions-and-checkpoints.mdx',
  },
  {
    rel: 'static/img/chaos/caz-lease-matrix-shadow-git-dark.svg',
    url: '/img/chaos/caz-lease-matrix-shadow-git-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/coding-agent-permissions-and-checkpoints.mdx',
  },
  {
    rel: 'static/img/chaos/ceg-bitemporal-policy-light.svg',
    url: '/img/chaos/ceg-bitemporal-policy-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/policy-ast-bitemporal-memory.mdx',
  },
  {
    rel: 'static/img/chaos/ceg-bitemporal-policy-dark.svg',
    url: '/img/chaos/ceg-bitemporal-policy-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/policy-ast-bitemporal-memory.mdx',
  },
];

const SHIPPED_GUIDES = [
  'guides/daemonless-mcp-policy-and-code-intel',
  'guides/daemonless-kernel-process-sandboxing',
  'guides/agentic-harness-security-architecture',
  'guides/browser-agent-security-and-axtree',
  'guides/tool-middleware-and-egress-guards',
  'guides/coding-agent-permissions-and-checkpoints',
  'guides/policy-ast-bitemporal-memory',
];

const OMITTED_SLUGS = [
  'bru-browser-security-axtree',
  'sec-tool-middleware-egress',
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

function decodeXmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

test('Wave DOC-W5 SVGs enforce Caliber v2.0 tokens, explicit dimensions, zero unsafe constructs, and non-clipping card labels', () => {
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

    // Parse card rects (excluding outer canvas width=958) and verify monospace text labels stay inside card right edge.
    const cards = [];
    for (const m of svg.matchAll(/<rect\s+x="(\d+)"\s+y="(\d+)"\s+width="(\d+)"\s+height="(\d+)"/g)) {
      const x = Number(m[1]);
      const y = Number(m[2]);
      const w = Number(m[3]);
      const h = Number(m[4]);
      if (w < 900) cards.push({ x, y, w, h });
    }
    assert.ok(cards.length >= 5, `${item.rel} expected at least 5 card rects`);

    for (const m of svg.matchAll(/<text\s+x="(\d+)"\s+y="(\d+)"\s+class="(lbl|meta|badge|pass|warn)">([^<]+)<\/text>/g)) {
      const tx = Number(m[1]);
      const ty = Number(m[2]);
      const cls = m[3];
      const text = decodeXmlEntities(m[4]);
      const card = cards.find((c) => tx >= c.x && tx <= c.x + c.w && ty >= c.y && ty <= c.y + c.h);
      assert.ok(card, `${item.rel}: text "${text}" at (${tx},${ty}) not inside a card`);
      const charPx = cls === 'lbl' ? 7.5 : cls === 'meta' ? 6.6 : 6.1;
      const estimatedRight = tx + text.length * charPx;
      assert.ok(
        estimatedRight <= card.x + card.w - 8,
        `${item.rel}: label "${text}" (${text.length}ch, est right ${estimatedRight.toFixed(1)}) risks clipping card right border ${card.x + card.w}`,
      );
    }
  }
});

test('Wave DOC-W5 guides are wired in sidebarsChaos.js and build-dual-llms-txt.mjs with zero MDX brace leaks or dead omitted refs', () => {
  const sidebars = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llmsScript = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');

  for (const id of SHIPPED_GUIDES) {
    assert.ok(sidebars.includes(`'${id}'`), `sidebarsChaos.js missing '${id}'`);
    assert.ok(llmsScript.includes(`'/chaos/${id}'`), `build-dual-llms-txt.mjs missing '/chaos/${id}'`);

    const mdxPath = path.join(ROOT, 'docs-chaos', `${id}.mdx`);
    const raw = fs.readFileSync(mdxPath, 'utf8');
    for (const omitted of OMITTED_SLUGS) {
      assert.equal(raw.includes(omitted), false, `${id}.mdx references omitted slice '${omitted}'`);
    }
    const prose = stripCodeFences(raw);
    const cleaned = prose
      .replace(/`[^`]*`/g, '')
      .replace(/\b(?:width|height)=\{\d+\}/g, '')
      .replace(/\bstyle=\{\{[^}]+\}\}/g, '');
    assert.equal(cleaned.includes('{') || cleaned.includes('}'), false, `${id}.mdx has bare unescaped brace in prose`);
    assert.doesNotMatch(prose, /\]\(\/docs\/(?!maintainers)/, `${id}.mdx uses stale /docs/ prefix instead of /shaft/`);
  }

  for (const omitted of OMITTED_SLUGS) {
    assert.equal(sidebars.includes(omitted), false, `sidebarsChaos.js references omitted slice '${omitted}'`);
    assert.equal(llmsScript.includes(omitted), false, `build-dual-llms-txt.mjs references omitted slice '${omitted}'`);
  }
});
