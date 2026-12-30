#!/usr/bin/env node
/**
 * Automated ecosystem documentation integrity validator (#1518):
 * 1. Sidebar resolution across sidebarsChaos.js and sidebarsShaft.js.
 * 2. Internal doc asset (/img/...) resolution and Zero-CLS width/height on <img> tags.
 * 3. Snippet & version badge integrity (snippets.json, project-signals.json, releases.json).
 * 4. Chaos VR Green Lantern SVG integrity (strict XML, #3C8527/#4ADE32, 0% #005596).
 * 5. Brand UX Consultant Decision Record display-name parity in public docs prose
 *    (Chaos Engine, Chaos Control, Chaos Terminal, Chaos Cut, Chaos Hub, Chaos VR)
 *    while preserving literal CLI/repo slugs in code blocks, inline code, and URLs.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const sax = require('sax');

const CONCAT_BRAND_RE = /\b(?:ChaosEngine|ChaosTerminal|ChaosCut|ChaosHub|ChaosControl|ChaosVR)\b/g;
const PROTECTED_INLINE_RE = /(``[^`\n]+``|`[^`\n]+`|https?:\/\/[^\s)\]>"]+|\]\([^)]+\)|<[^>]+>)/g;
const GENERATED_DOC_EXCLUSIONS = new Set([
  'docs-chaos/reference/prompt-and-tool-surface.mdx',
]);

function collectSidebarDocIds(node, out = []) {
  if (!node) return out;
  if (typeof node === 'string') {
    out.push(node);
    return out;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectSidebarDocIds(item, out);
    return out;
  }
  if (typeof node === 'object') {
    if (node.type === 'doc' && typeof node.id === 'string') {
      out.push(node.id);
    }
    if (node.link && node.link.type === 'doc' && typeof node.link.id === 'string') {
      out.push(node.link.id);
    }
    if (Array.isArray(node.items)) {
      collectSidebarDocIds(node.items, out);
    }
  }
  return out;
}

function docExists(docsDir, docId) {
  const base = path.join(docsDir, docId);
  return (
    fs.existsSync(`${base}.mdx`) ||
    fs.existsSync(`${base}.md`) ||
    fs.existsSync(path.join(base, 'index.mdx')) ||
    fs.existsSync(path.join(base, 'index.md'))
  );
}

function walkDocs(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDocs(full, out);
    } else if (entry.isFile() && /\.(?:md|mdx)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out.sort();
}

export function stripFrontmatterAndFences(rawText) {
  const lines = String(rawText || '').split(/\r?\n/);
  const kept = [];
  let inFrontmatter = false;
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    if (i === 0 && trimmed === '---') {
      inFrontmatter = true;
      kept.push('');
      continue;
    }
    if (inFrontmatter) {
      if (trimmed === '---') inFrontmatter = false;
      kept.push('');
      continue;
    }
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const ch = fenceMatch[1][0];
      const len = fenceMatch[1].length;
      if (!inFence) {
        inFence = true;
        fenceChar = ch;
        fenceLen = len;
        kept.push('');
        continue;
      }
      if (ch === fenceChar && len >= fenceLen && trimmed === ch.repeat(trimmed.length)) {
        inFence = false;
        kept.push('');
        continue;
      }
    }
    kept.push(inFence ? '' : line);
  }
  return kept;
}

export function findConcatenatedBrandNamesInProse(rawText) {
  const findings = [];
  const lines = stripFrontmatterAndFences(rawText);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) continue;
    const ltrim = line.trimStart();
    if (ltrim.startsWith('import ') || ltrim.startsWith('export ')) continue;

    const parts = line.split(PROTECTED_INLINE_RE);
    for (let idx = 0; idx < parts.length; idx += 2) {
      const prose = parts[idx];
      CONCAT_BRAND_RE.lastIndex = 0;
      let m;
      while ((m = CONCAT_BRAND_RE.exec(prose)) !== null) {
        findings.push({ line: i + 1, match: m[0] });
      }
    }
  }
  return findings;
}

function assertStrictXml(xml, label, errors) {
  const parser = sax.parser(true);
  parser.onerror = (err) => {
    errors.push(`${label}: invalid XML (${err.message})`);
    parser.error = null;
  };
  parser.write(xml).close();
}

export function validateEcosystemDocIntegrity(rootDir) {
  const errors = [];
  let checkedSidebarIds = 0;
  let checkedDocs = 0;
  let checkedImages = 0;

  // 1. Sidebar resolution across Chaos and SHAFT
  for (const [sidebarRel, docsRel] of [
    ['sidebarsChaos.js', 'docs-chaos'],
    ['sidebarsShaft.js', 'docs-shaft'],
  ]) {
    const sidebarPath = path.join(rootDir, sidebarRel);
    const docsDir = path.join(rootDir, docsRel);
    if (!fs.existsSync(sidebarPath)) {
      errors.push(`Missing sidebar file: ${sidebarRel}`);
      continue;
    }
    // Bypass Node require cache for isolated temp-dir unit tests
    delete require.cache[require.resolve(sidebarPath)];
    const sidebars = require(sidebarPath);
    for (const [sidebarName, items] of Object.entries(sidebars)) {
      const ids = collectSidebarDocIds(items);
      for (const id of ids) {
        checkedSidebarIds += 1;
        if (!docExists(docsDir, id)) {
          errors.push(`${sidebarRel} (${sidebarName}): missing doc for sidebar id "${id}"`);
        }
      }
    }
  }

  // 2. Doc asset resolution, Zero-CLS <img> width/height, and spaced Chaos display names
  const docRoots = ['docs-chaos', 'docs-shaft', 'blog', 'docs/maintainers'];
  for (const dirRel of docRoots) {
    for (const filePath of walkDocs(path.join(rootDir, dirRel))) {
      checkedDocs += 1;
      const rel = path.relative(rootDir, filePath).split(path.sep).join('/');
      const raw = fs.readFileSync(filePath, 'utf8');

      // Reuse stateful fence stripper before checking <img> tags and /img/ references
      const noFences = stripFrontmatterAndFences(raw).join('\n');
      const noInlineCode = noFences.replace(/``[^`\n]+``|`[^`\n]+`/g, '');

      for (const imgMatch of noInlineCode.matchAll(/<img\b(?:[^>"'{}]|"[^"]*"|'[^']*'|\{[^{}]*\})*>/gs)) {
        const tag = imgMatch[0];
        if (!/\bsrc\s*=/.test(tag)) continue;
        const hasPosWidth = /\bwidth\s*=\s*(?:["'][1-9]\d*(?:px)?["']|\{\s*[1-9]\d*\s*\})/.test(tag);
        const hasPosHeight = /\bheight\s*=\s*(?:["'][1-9]\d*(?:px)?["']|\{\s*[1-9]\d*\s*\})/.test(tag);
        if (!hasPosWidth || !hasPosHeight) {
          errors.push(`${rel}: <img> tag missing explicit positive width/height for Zero-CLS: ${tag.slice(0, 100)}`);
        }
      }

      const staticRoot = path.resolve(rootDir, 'static');
      for (const srcMatch of noInlineCode.matchAll(/(?:src|href)=\s*\{?\s*["'](\/img\/[^"'?#]+)["']\s*\}?|!\[[^\]]*\]\((\/img\/[^)?#\s]+)\)/g)) {
        const imgUrl = srcMatch[1] || srcMatch[2];
        if (!imgUrl) continue;
        checkedImages += 1;
        const assetPath = path.resolve(staticRoot, imgUrl.replace(/^\/+/, ''));
        if (assetPath !== staticRoot && !assetPath.startsWith(staticRoot + path.sep)) {
          errors.push(`${rel}: static image path escapes static/: "${imgUrl}"`);
          continue;
        }
        if (!fs.existsSync(assetPath)) {
          errors.push(`${rel}: missing static image asset "${imgUrl}"`);
        }
      }

      if (!GENERATED_DOC_EXCLUSIONS.has(rel)) {
        for (const hit of findConcatenatedBrandNamesInProse(raw)) {
          errors.push(`${rel}:${hit.line}: concatenated Chaos display name "${hit.match}" in prose (use spaced form)`);
        }
      }
    }
  }

  // 3. Snippets and version badge data integrity
  const snippetsPath = path.join(rootDir, 'src/data/snippets.json');
  const signalsPath = path.join(rootDir, 'src/data/project-signals.json');
  const releasesPath = path.join(rootDir, 'src/data/releases.json');
  if (fs.existsSync(snippetsPath) && fs.existsSync(signalsPath) && fs.existsSync(releasesPath)) {
    const snippets = JSON.parse(fs.readFileSync(snippetsPath, 'utf8'));
    const signals = JSON.parse(fs.readFileSync(signalsPath, 'utf8'));
    const releases = JSON.parse(fs.readFileSync(releasesPath, 'utf8'));
    if (!signals.engineVersion || !signals.javaVersion) {
      errors.push('src/data/project-signals.json: missing engineVersion or javaVersion');
    }
    if (!releases.engineVersion || !releases.javaVersion || !releases.mavenVersion) {
      errors.push('src/data/releases.json: missing engineVersion, javaVersion, or mavenVersion');
    }
    if (!snippets.chaosEngineInstall || !snippets.firstRunCommand) {
      errors.push('src/data/snippets.json: missing canonical chaosEngineInstall or firstRunCommand snippet');
    }
  } else {
    errors.push('Missing one or more canonical data files (snippets.json, project-signals.json, releases.json)');
  }

  // 4. Chaos VR Green Lantern SVG integrity
  for (const relSvg of [
    'static/img/brand/chaosvr-symbol-primary.svg',
    'static/img/brand/chaosvr-lockup-light.svg',
    'static/img/brand/chaosvr-lockup-dark.svg',
  ]) {
    const svgPath = path.join(rootDir, relSvg);
    if (!fs.existsSync(svgPath)) {
      errors.push(`Missing Chaos VR Green Lantern asset: ${relSvg}`);
      continue;
    }
    const xml = fs.readFileSync(svgPath, 'utf8');
    assertStrictXml(xml, relSvg, errors);
    if (/#005596/i.test(xml)) {
      errors.push(`${relSvg}: forbidden #005596 legacy blue detected`);
    }
    if (!/#3C8527/i.test(xml) || !/#4ADE32/i.test(xml)) {
      errors.push(`${relSvg}: missing Voxel Emerald tokens (#3C8527 / #4ADE32)`);
    }
  }

  return {
    checkedSidebarIds,
    checkedDocs,
    checkedImages,
    errors,
  };
}

function main() {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const res = validateEcosystemDocIntegrity(rootDir);
  if (res.errors.length > 0) {
    for (const err of res.errors) {
      console.error(`ERROR: ${err}`);
    }
    console.error(
      `Ecosystem doc integrity check FAILED: ${res.errors.length} error(s) across ${res.checkedDocs} docs, ${res.checkedSidebarIds} sidebar items, ${res.checkedImages} image refs.`,
    );
    process.exit(1);
  }
  console.log(
    `Ecosystem doc integrity check passed: 0 errors across ${res.checkedDocs} docs, ${res.checkedSidebarIds} sidebar items, ${res.checkedImages} image refs.`,
  );
}

function isDirectEntry() {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;
  } catch {
    return import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
  }
}

if (isDirectEntry()) {
  main();
}
