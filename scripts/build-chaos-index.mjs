#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { loadSnippetsExpansionMap } from './build-dual-llms-txt.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXCLUDED_SEGMENTS = new Set(['archive', 'superpowers', 'node_modules', '.git', '.docusaurus', 'build']);

export const DEFAULT_SCAN_TARGETS = [
  { dir: 'docs-chaos', defaultProduct: 'chaosengine', routePrefix: '/chaos' },
  { dir: 'docs-shaft', defaultProduct: 'shaft_engine', routePrefix: '/shaft' },
  { dir: 'docs/maintainers', defaultProduct: 'ecosystem_shared', routePrefix: '/docs/maintainers' },
];

export function shouldExcludeDocPath(relativePath) {
  const segments = String(relativePath || '').replace(/\\/g, '/').split('/').filter(Boolean);
  return segments.some((s) => EXCLUDED_SEGMENTS.has(s.toLowerCase()) || (s.startsWith('_') && s.endsWith('.mdx')));
}

export function stripMdxAndExpandSnippets(raw, snippetsMap = new Map()) {
  const withoutFm = String(raw || '').replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
  const lines = withoutFm.split('\n');
  const out = [];
  let inFence = false;
  let skippingEsm = false;
  for (const line of lines) {
    const t = line.trim();
    if (/^(`{3,}|~{3,})/.test(t)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (!inFence) {
      if (skippingEsm) {
        if (/from\s+['"][^'"]+['"];?\s*$/.test(t) || t.endsWith(';')) skippingEsm = false;
        continue;
      }
      if (/^(?:import|export)\s+/.test(t)) {
        if (!/['"][^'"]+['"];?\s*$/.test(t) && !t.endsWith(';')) skippingEsm = true;
        continue;
      }
      const comp = t.match(/^<([A-Z][A-Za-z0-9_]*)\b[^>]*\/>$/);
      if (comp) {
        if (snippetsMap.has(comp[1])) out.push(snippetsMap.get(comp[1]));
        continue;
      }
    }
    out.push(line);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function chunkMarkdownDocument(cleanBody, meta) {
  const sections = [];
  let currentHeading = meta.title;
  let currentAnchor = '';
  let buf = [];
  let inFence = false;

  const flush = () => {
    const text = buf.join('\n').trim();
    if (!text) return;
    const hash = crypto.createHash('sha256').update(`${meta.route}#${currentAnchor}:${text.slice(0, 96)}`).digest('hex').slice(0, 12);
    const codeTokens = (text.match(/`([^`\n]{2,48})`/g) || []).map((s) => s.slice(1, -1));
    sections.push({
      id: `${meta.product}-${hash}`,
      product: meta.product,
      surface: meta.surface || 'documentation',
      status: meta.status || 'current',
      title: meta.title,
      heading: currentHeading,
      route: meta.route,
      anchor: currentAnchor,
      mdUrl: meta.mdUrl || `/md${meta.route}.md`,
      keywords: Array.from(new Set([...(meta.keywords || []), ...codeTokens])).slice(0, 24),
      text,
    });
    buf = [];
  };

  for (const line of cleanBody.split('\n')) {
    const t = line.trim();
    if (/^(`{3,}|~{3,})/.test(t)) {
      inFence = !inFence;
      buf.push(line);
      continue;
    }
    if (!inFence) {
      const hm = t.match(/^(#{1,4})\s+(.+?)\s*$/);
      if (hm) {
        if (buf.join('\n').length >= 600) flush();
        const rawH = hm[2].replace(/\s*\{\/\*\s*#([\w-]+)\s*\*\/\}\s*$/, '').replace(/\s*\{#([\w-]+)\}\s*$/, '').trim();
        const idMatch = hm[2].match(/#([\w-]+)/);
        currentHeading = rawH;
        currentAnchor = hm[1].length === 1 ? '' : (idMatch ? idMatch[1] : rawH.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-'));
      }
      if (buf.join('\n').length >= 1500) flush();
    }
    buf.push(line);
  }
  flush();
  return sections;
}

export function assertNonEmptyChaosIndex(chunks, targets = DEFAULT_SCAN_TARGETS) {
  for (const target of targets) {
    const count = chunks.filter((c) => c.product === target.defaultProduct).length;
    if (count === 0) {
      throw new Error(`Refusing to write partial Chaos index (0 chunks found for product "${target.defaultProduct}").`);
    }
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  const rootDir = REPO_ROOT;
  const snippetsMap = loadSnippetsExpansionMap(rootDir);
  const chunks = [];
  const walk = (baseDir, target) => {
    if (!fs.existsSync(baseDir)) return;
    for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
      const full = path.join(baseDir, entry.name);
      const rel = path.relative(rootDir, full).replace(/\\/g, '/');
      if (shouldExcludeDocPath(rel)) continue;
      if (entry.isDirectory()) walk(full, target);
      else if (/\.(md|mdx)$/i.test(entry.name)) {
        const raw = fs.readFileSync(full, 'utf8');
        if (/^---[\s\S]*?\bunlisted:\s*true\b[\s\S]*?---/i.test(raw)) continue;
        const titleMatch = raw.match(/^title:\s*['"]?(.+?)['"]?\s*$/m) || raw.match(/^#\s+(.+)$/m);
        const slugMatch = raw.match(/^---\s*\n[\s\S]*?\bslug:\s*['"]?([^\s'"#\n]+)['"]?/);
        const slug = slugMatch ? slugMatch[1].trim() : '';
        const relNoExt = path.relative(path.join(rootDir, target.dir), full).replace(/\\/g, '/').replace(/\.(md|mdx)$/i, '');
        let route;
        if (slug) {
          route = slug === '/' ? target.routePrefix : `${target.routePrefix}${slug.startsWith('/') ? slug : `/${slug}`}`;
        } else {
          const relTarget = relNoExt.replace(/(?:^|\/)index$/, '');
          route = relTarget ? `${target.routePrefix}/${relTarget}` : target.routePrefix;
        }
        const normalizedRoute = route.replace(/^\/+|\/+$/g, '');
        const mdUrl = `/md/${normalizedRoute || 'index'}.md`;
        const clean = stripMdxAndExpandSnippets(raw, snippetsMap);
        if (clean) {
          chunks.push(
            ...chunkMarkdownDocument(clean, {
              product: target.defaultProduct,
              title: titleMatch ? titleMatch[1].trim() : entry.name,
              route,
              mdUrl,
            }),
          );
        }
      }
    }
  };
  for (const t of DEFAULT_SCAN_TARGETS) walk(path.join(rootDir, t.dir), t);
  assertNonEmptyChaosIndex(chunks, DEFAULT_SCAN_TARGETS);
  const payload = JSON.stringify({ schemaVersion: '2.0.0', assistant: 'Chaos', totalChunks: chunks.length, chunks }, null, 2) + '\n';
  fs.mkdirSync(path.join(rootDir, 'static'), { recursive: true });
  fs.writeFileSync(path.join(rootDir, 'static/chaos-index.json'), payload, 'utf8');
  fs.writeFileSync(path.join(rootDir, 'static/autobot-index.json'), payload, 'utf8');

  // Emit backward-compatible shaft-mcp GuideService index (search-index-docs-default-current.json)
  const mcpDocuments = [];
  const invertedMap = new Map();
  const addPostings = (docId, field, rawText) => {
    const tokens = String(rawText || '').toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 1);
    for (const tok of new Set(tokens)) {
      if (!invertedMap.has(tok)) invertedMap.set(tok, {});
      const entry = invertedMap.get(tok);
      if (!entry[field]) entry[field] = {};
      entry[field][docId] = 1;
    }
  };
  chunks.forEach((ch, idx) => {
    if (ch.product !== 'shaft_engine' && ch.product !== 'chaosengine') return;
    const docId = String(idx + 1);
    const sectionRoute = ch.anchor ? `${ch.route}#${ch.anchor}` : ch.route;
    mcpDocuments.push({
      id: docId,
      pageTitle: ch.title,
      sectionTitle: ch.heading || ch.title,
      sectionRoute,
      canonicalRoute: ch.anchor ? `${ch.route}#${ch.anchor}` : ch.route,
    });
    addPostings(docId, 'title', `${ch.title} ${ch.heading || ''}`);
    addPostings(docId, 'tags', (ch.keywords || []).join(' '));
    addPostings(docId, 'content', ch.text);
  });
  const invertedIndex = Array.from(invertedMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  fs.writeFileSync(
    path.join(rootDir, 'static/search-index-docs-default-current.json'),
    JSON.stringify({ documents: mcpDocuments, index: { invertedIndex } }) + '\n',
    'utf8',
  );
  console.log(`Wrote ${chunks.length} chunks to static/chaos-index.json and static/autobot-index.json.`);
}
