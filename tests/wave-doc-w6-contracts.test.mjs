import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker, {
  LLMS_LINK_HEADER,
  X_LLMS_TXT_HEADER,
  prefersMarkdownAccept,
  resolveMarkdownMirrorPath,
} from '../worker/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SHIPPED_SVGS = [
  {
    rel: 'static/img/chaos/dbp-postgres-durable-workflows-light.svg',
    url: '/img/chaos/dbp-postgres-durable-workflows-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/postgres-durable-agent-workflows.mdx',
  },
  {
    rel: 'static/img/chaos/dbp-postgres-durable-workflows-dark.svg',
    url: '/img/chaos/dbp-postgres-durable-workflows-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/postgres-durable-agent-workflows.mdx',
  },
  {
    rel: 'static/img/chaos/ohs-event-sourced-stuck-breakers-light.svg',
    url: '/img/chaos/ohs-event-sourced-stuck-breakers-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/event-sourced-agents-and-stuck-detection.mdx',
  },
  {
    rel: 'static/img/chaos/ohs-event-sourced-stuck-breakers-dark.svg',
    url: '/img/chaos/ohs-event-sourced-stuck-breakers-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/event-sourced-agents-and-stuck-detection.mdx',
  },
  {
    rel: 'static/img/chaos/mao-state-lineage-replay-light.svg',
    url: '/img/chaos/mao-state-lineage-replay-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/multi-agent-state-lineage.mdx',
  },
  {
    rel: 'static/img/chaos/mao-state-lineage-replay-dark.svg',
    url: '/img/chaos/mao-state-lineage-replay-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/multi-agent-state-lineage.mdx',
  },
  {
    rel: 'static/img/chaos/dml-memory-memfs-gepa-light.svg',
    url: '/img/chaos/dml-memory-memfs-gepa-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/agent-memory-and-prompt-compilation.mdx',
  },
  {
    rel: 'static/img/chaos/dml-memory-memfs-gepa-dark.svg',
    url: '/img/chaos/dml-memory-memfs-gepa-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/agent-memory-and-prompt-compilation.mdx',
  },
  {
    rel: 'static/img/chaos/gms-discovery-auth-triage-light.svg',
    url: '/img/chaos/gms-discovery-auth-triage-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/docs-discovery-ephemeral-auth-and-triage.mdx',
  },
  {
    rel: 'static/img/chaos/gms-discovery-auth-triage-dark.svg',
    url: '/img/chaos/gms-discovery-auth-triage-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/docs-discovery-ephemeral-auth-and-triage.mdx',
  },
  {
    rel: 'static/img/chaos/chq-single-store-pg16-light.svg',
    url: '/img/chaos/chq-single-store-pg16-light.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/pg16-agui-a2a-queues-diskann.mdx',
  },
  {
    rel: 'static/img/chaos/chq-single-store-pg16-dark.svg',
    url: '/img/chaos/chq-single-store-pg16-dark.svg',
    width: '960',
    height: '420',
    hostDoc: 'docs-chaos/guides/pg16-agui-a2a-queues-diskann.mdx',
  },
];

const SHIPPED_GUIDES = [
  'guides/postgres-durable-agent-workflows',
  'guides/pg16-agui-a2a-queues-diskann',
  'guides/event-sourced-agents-and-stuck-detection',
  'guides/multi-agent-state-lineage',
  'guides/agent-memory-and-prompt-compilation',
  'guides/docs-discovery-ephemeral-auth-and-triage',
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

test('prefersMarkdownAccept and resolveMarkdownMirrorPath enforce RFC 9110 q-values and safe routes', () => {
  assert.equal(prefersMarkdownAccept('text/markdown'), true);
  assert.equal(prefersMarkdownAccept('text/markdown, text/html;q=0.5'), true);
  assert.equal(prefersMarkdownAccept('text/markdown;q=1.0, */*;q=0.8'), true);
  assert.equal(prefersMarkdownAccept('text/html, text/markdown;q=0.9'), false);
  assert.equal(prefersMarkdownAccept('text/html, application/xhtml+xml, */*;q=0.8'), false);
  assert.equal(prefersMarkdownAccept('text/markdown;q=0'), false);
  assert.equal(prefersMarkdownAccept('text/markdown;q=-1'), false);
  assert.equal(prefersMarkdownAccept('text/markdown;q=NaN'), false);
  assert.equal(prefersMarkdownAccept('text/markdown;q=1.5'), false);
  assert.equal(prefersMarkdownAccept('text/markdown;q=invalid'), false);
  assert.equal(prefersMarkdownAccept('text/markdown;q=0.1, */*;q=1.0'), false);
  assert.equal(prefersMarkdownAccept('text/*;q=1.0, text/markdown;q=0.5'), false);
  assert.equal(prefersMarkdownAccept(`text/markdown, ${'a/b,'.repeat(1200)}`), false);
  assert.equal(prefersMarkdownAccept(''), false);

  assert.equal(resolveMarkdownMirrorPath('/chaos'), '/md/chaos.md');
  assert.equal(resolveMarkdownMirrorPath('/chaos/guides/postgres-durable-agent-workflows/'), '/md/chaos/guides/postgres-durable-agent-workflows.md');
  assert.equal(resolveMarkdownMirrorPath('/shaft/agentic/doctor'), '/md/shaft/agentic/doctor.md');
  assert.equal(resolveMarkdownMirrorPath('/docs/maintainers/ci'), '/md/docs/maintainers/ci.md');
  assert.equal(resolveMarkdownMirrorPath('/assets/css/styles.css'), null);
  assert.equal(resolveMarkdownMirrorPath('/chaos/../etc/passwd'), null);
  assert.equal(resolveMarkdownMirrorPath('/chaos/llms.txt'), null);
  assert.equal(resolveMarkdownMirrorPath('/'), null);
});

test('worker attaches Link/X-Llms-Txt/Vary headers on HTML and negotiates Accept: text/markdown to /md/*', async () => {
  const seenPaths = [];
  const env = {
    ASSETS: {
      async fetch(req) {
        const p = new URL(req.url).pathname;
        seenPaths.push(p);
        if (p === '/md/chaos/guides/postgres-durable-agent-workflows.md') {
          if (req.headers.get('If-None-Match') === '"etag-w6"') {
            return new Response(null, { status: 304, headers: { ETag: '"etag-w6"' } });
          }
          return new Response('# PG16 Durable Workflows\n', {
            status: 200,
            headers: { 'Content-Type': 'text/plain' },
          });
        }
        if (p === '/md/shaft/spa-fallback.md') {
          return new Response('<!doctype html><html><body>fallback</body></html>', {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }
        if (p === '/md/shaft/missing-mirror.md') {
          return new Response('Not Found', { status: 404 });
        }
        return new Response('<!doctype html><html><body>ok</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      },
    },
  };

  const htmlRes = await worker.fetch(
    new Request('https://docs.automatest.org/chaos/guides/postgres-durable-agent-workflows', {
      headers: { Accept: 'text/html, */*;q=0.8' },
    }),
    env,
  );
  assert.equal(htmlRes.status, 200);
  assert.equal(htmlRes.headers.get('Link'), LLMS_LINK_HEADER);
  assert.equal(htmlRes.headers.get('X-Llms-Txt'), X_LLMS_TXT_HEADER);
  assert.match(htmlRes.headers.get('Vary') || '', /\bAccept\b/);
  assert.match(htmlRes.headers.get('Content-Type') || '', /text\/html/i);

  const mdRes = await worker.fetch(
    new Request('https://docs.automatest.org/chaos/guides/postgres-durable-agent-workflows', {
      headers: { Accept: 'text/markdown' },
    }),
    env,
  );
  assert.equal(mdRes.status, 200);
  assert.equal(mdRes.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
  assert.equal(mdRes.headers.get('Link'), LLMS_LINK_HEADER);
  assert.equal(mdRes.headers.get('X-Llms-Txt'), X_LLMS_TXT_HEADER);
  assert.match(mdRes.headers.get('Vary') || '', /\bAccept\b/);
  assert.equal(await mdRes.text(), '# PG16 Durable Workflows\n');
  assert.ok(seenPaths.includes('/md/chaos/guides/postgres-durable-agent-workflows.md'));

  // 304 Not Modified on /md/* is preserved with discovery headers
  const notModifiedRes = await worker.fetch(
    new Request('https://docs.automatest.org/chaos/guides/postgres-durable-agent-workflows', {
      headers: { Accept: 'text/markdown', 'If-None-Match': '"etag-w6"' },
    }),
    env,
  );
  assert.equal(notModifiedRes.status, 304);
  assert.equal(notModifiedRes.headers.get('ETag'), '"etag-w6"');
  assert.equal(notModifiedRes.headers.get('Link'), LLMS_LINK_HEADER);
  assert.equal(notModifiedRes.headers.get('X-Llms-Txt'), X_LLMS_TXT_HEADER);
  assert.match(notModifiedRes.headers.get('Vary') || '', /\bAccept\b/);

  // 200 text/html SPA fallback from /md/* must never be relabeled as text/markdown
  const spaFallbackRes = await worker.fetch(
    new Request('https://docs.automatest.org/shaft/spa-fallback', {
      headers: { Accept: 'text/markdown' },
    }),
    env,
  );
  assert.equal(spaFallbackRes.status, 200);
  assert.match(spaFallbackRes.headers.get('Content-Type') || '', /text\/html/i);
  assert.equal(spaFallbackRes.headers.get('X-Llms-Txt'), X_LLMS_TXT_HEADER);

  // Missing mirror falls back cleanly to HTML with discovery headers
  const fallbackRes = await worker.fetch(
    new Request('https://docs.automatest.org/shaft/missing-mirror', {
      headers: { Accept: 'text/markdown' },
    }),
    env,
  );
  assert.equal(fallbackRes.status, 200);
  assert.match(fallbackRes.headers.get('Content-Type') || '', /text\/html/i);
  assert.equal(fallbackRes.headers.get('X-Llms-Txt'), X_LLMS_TXT_HEADER);
});

test('wrangler.toml run_worker_first covers exact roots and subpaths for /chaos, /shaft, and /docs/maintainers', () => {
  const wrangler = fs.readFileSync(path.join(ROOT, 'wrangler.toml'), 'utf8');
  const match = wrangler.match(/^run_worker_first\s*=\s*(\[[^\]]+\])/m);
  assert.ok(match, 'wrangler.toml missing run_worker_first array');
  const routes = JSON.parse(match[1]);
  assert.deepEqual(routes, [
    '/api/*',
    '/chaos',
    '/chaos/*',
    '/shaft',
    '/shaft/*',
    '/docs/maintainers',
    '/docs/maintainers/*',
  ]);
});

test('static/_headers emits Link, X-Llms-Txt, and Vary: Accept alongside security headers', () => {
  const raw = fs.readFileSync(path.join(ROOT, 'static/_headers'), 'utf8');
  assert.ok(raw.includes(`Link: ${LLMS_LINK_HEADER}`));
  assert.ok(raw.includes(`X-Llms-Txt: ${X_LLMS_TXT_HEADER}`));
  assert.ok(raw.includes('Vary: Accept'));
});

test('Wave DOC-W6 SVGs use Caliber v2.0 tokens, explicit dimensions, zero unsafe constructs, and are embedded', () => {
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
  }
});

test('Wave DOC-W6 guides are wired in sidebarsChaos.js and build-dual-llms-txt.mjs with zero MDX bare-brace or /docs/ leaks', () => {
  const sidebars = fs.readFileSync(path.join(ROOT, 'sidebarsChaos.js'), 'utf8');
  const llmsScript = fs.readFileSync(path.join(ROOT, 'scripts/build-dual-llms-txt.mjs'), 'utf8');
  for (const id of SHIPPED_GUIDES) {
    assert.ok(sidebars.includes(`'${id}'`), `sidebarsChaos.js missing '${id}'`);
    assert.ok(llmsScript.includes(`'/chaos/${id}'`), `build-dual-llms-txt.mjs missing '/chaos/${id}'`);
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
