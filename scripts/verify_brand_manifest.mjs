import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

const REQUIRED_BRANDS = ['shaft-engine', 'chaosengine', 'chaosterminal', 'automatest'];
const REQUIRED_CLIENTS = [
  'claude-code',
  'codex',
  'grok',
  'copilot-cli',
  'opencode',
  'antigravity',
  'cursor',
  'gemini-cli',
  'github',
  'osi-mit',
];
const PNG_SIG = Buffer.from('89504e470d0a1a0a', 'hex');
const SIMPLE_ICONS_CDN_RE = /(?:cdn\.)?simpleicons\.org|(?:raw\.githubusercontent\.com|cdn\.jsdelivr\.net\/npm|unpkg\.com)\/simple-icons/i;

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function validateSvg(label, rawBuf, entry, errors) {
  const text = rawBuf.toString('utf8');
  const trimmed = text.replace(/^\s*<\?xml[^>]*\?>\s*/i, '').trim();
  const rootMatch = trimmed.match(/^<svg\b([^>]*)>/i);
  if (!rootMatch || !/<\/svg>\s*$/i.test(trimmed)) {
    errors.push(`${label}: invalid SVG root/closing tag in ${entry.relative_path}`);
    return;
  }
  const vbMatch = rootMatch[1].match(/\bviewBox=["']([^"']+)["']/i);
  if (!vbMatch || vbMatch[1] !== entry.viewBox) {
    errors.push(`${label}: viewBox mismatch for ${entry.relative_path} (expected "${entry.viewBox}", got "${vbMatch?.[1] || ''}")`);
  }
  if (entry.data_geometry) {
    const expectedAttr = `data-geometry="${entry.data_geometry}"`;
    const expectedAttrSingle = `data-geometry='${entry.data_geometry}'`;
    if (!text.includes(expectedAttr) && !text.includes(expectedAttrSingle)) {
      errors.push(`${label}: missing ${expectedAttr} in ${entry.relative_path}`);
    }
  }
  if (SIMPLE_ICONS_CDN_RE.test(text)) {
    errors.push(`${label}: external Simple Icons CDN reference inside ${entry.relative_path}`);
  }
}

function validatePng(label, rawBuf, entry, errors) {
  if (rawBuf.length < 24 || !rawBuf.subarray(0, 8).equals(PNG_SIG)) {
    errors.push(`${label}: invalid PNG signature in ${entry.relative_path}`);
    return;
  }
  if (rawBuf.subarray(12, 16).toString('ascii') !== 'IHDR') {
    errors.push(`${label}: missing PNG IHDR chunk in ${entry.relative_path}`);
    return;
  }
  const width = rawBuf.readUInt32BE(16);
  const height = rawBuf.readUInt32BE(20);
  if (width !== entry.width || height !== entry.height) {
    errors.push(`${label}: PNG dimensions mismatch for ${entry.relative_path} (expected ${entry.width}x${entry.height}, got ${width}x${height})`);
  }
}

function validateEntry(label, entry, staticDir, errors) {
  if (!entry || typeof entry !== 'object') {
    errors.push(`${label}: entry must be an object`);
    return;
  }
  const rel = String(entry.relative_path || '').trim();
  if (!rel || path.isAbsolute(rel) || rel.split(/[\\/]/).includes('..')) {
    errors.push(`${label}: invalid relative_path "${rel}"`);
    return;
  }
  if (entry.stand_ins_allowed !== false) {
    errors.push(`${label}: stand_ins_allowed must be false`);
  }
  if (!entry.recommended_plate || !entry.min_clear_space) {
    errors.push(`${label}: missing recommended_plate or min_clear_space`);
  }
  const filePath = path.resolve(staticDir, rel);
  if (!filePath.startsWith(staticDir + path.sep)) {
    errors.push(`${label}: relative_path escapes static/: ${rel}`);
    return;
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    errors.push(`${label}: missing asset static/${rel}`);
    return;
  }
  const realStatic = fs.realpathSync(staticDir);
  const realFile = fs.realpathSync(filePath);
  if (!realFile.startsWith(realStatic + path.sep)) {
    errors.push(`${label}: symlink escapes static/: ${rel}`);
    return;
  }
  const raw = fs.readFileSync(filePath);
  const actualSha = crypto.createHash('sha256').update(raw).digest('hex');
  if (actualSha !== entry.sha256) {
    errors.push(`${label}: sha256 mismatch for static/${rel} (expected ${entry.sha256}, got ${actualSha})`);
  }
  if (entry.mime_type === 'image/svg+xml') {
    validateSvg(label, raw, entry, errors);
  } else if (entry.mime_type === 'image/png') {
    validatePng(label, raw, entry, errors);
  } else {
    errors.push(`${label}: unsupported mime_type "${entry.mime_type}"`);
  }
}

export function verifyBrandManifest(rootDir = DEFAULT_ROOT) {
  const staticDir = path.join(rootDir, 'static');
  const manifestPath = path.join(staticDir, 'img', 'brand', 'brand-manifest.json');
  const errors = [];

  if (!fs.existsSync(manifestPath)) {
    return { ok: false, errors: ['Missing static/img/brand/brand-manifest.json'], verifiedCount: 0 };
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    return { ok: false, errors: [`Invalid JSON in brand-manifest.json: ${err.message}`], verifiedCount: 0 };
  }

  const brands = manifest?.brands || {};
  for (const brandId of REQUIRED_BRANDS) {
    if (!brands[brandId]) errors.push(`Missing required first-party brand "${brandId}"`);
  }
  const auto = brands.automatest;
  if (auto) {
    if (auto.required_plate !== '#FFFFFF' || auto.min_clear_space !== '1h' || auto.raw_on_dark_forbidden !== true) {
      errors.push('automatest brand contract must require #FFFFFF plate, 1h clear space, and raw_on_dark_forbidden: true');
    }
  }

  const clients = manifest?.clients || {};
  for (const clientId of REQUIRED_CLIENTS) {
    if (!clients[clientId]) errors.push(`Missing required client mark "${clientId}"`);
  }

  let verifiedCount = 0;
  for (const [brandId, brand] of Object.entries(brands)) {
    const assets = brand?.assets || {};
    for (const [assetKey, entry] of Object.entries(assets)) {
      validateEntry(`brands.${brandId}.${assetKey}`, entry, staticDir, errors);
      verifiedCount += 1;
    }
  }

  for (const [clientId, entry] of Object.entries(clients)) {
    if (entry?.id !== clientId) {
      errors.push(`clients.${clientId}: id "${entry?.id}" must match key "${clientId}"`);
    }
    if (!entry?.display_name) {
      errors.push(`clients.${clientId}: missing display_name`);
    }
    validateEntry(`clients.${clientId}`, entry, staticDir, errors);
    verifiedCount += 1;
  }

  const scanTargets = [
    path.join(rootDir, 'src'),
    path.join(rootDir, 'docs'),
    path.join(rootDir, 'docs-chaos'),
    path.join(rootDir, 'docs-shaft'),
    path.join(rootDir, 'blog'),
    path.join(rootDir, 'shared'),
    path.join(rootDir, 'worker'),
    path.join(rootDir, 'static', 'img', 'brand'),
    path.join(rootDir, 'static', 'img', 'mcp-clients'),
  ];
  const configPath = path.join(rootDir, 'docusaurus.config.js');
  const filesToScan = scanTargets.flatMap((dir) => walkFiles(dir));
  if (fs.existsSync(configPath)) filesToScan.push(configPath);

  for (const file of filesToScan) {
    if (!/\.(?:js|jsx|ts|tsx|md|mdx|json|svg)$/i.test(file)) continue;
    const content = fs.readFileSync(file, 'utf8');
    if (SIMPLE_ICONS_CDN_RE.test(content)) {
      errors.push(`External Simple Icons URL found in ${path.relative(rootDir, file)}`);
    }
  }

  return { ok: errors.length === 0, errors, verifiedCount };
}

if (path.resolve(process.argv[1] || '') === __filename) {
  const result = verifyBrandManifest(DEFAULT_ROOT);
  if (!result.ok) {
    console.error(`verify_brand_manifest.mjs FAILED (${result.errors.length} error(s)):`);
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`verify_brand_manifest.mjs: OK (${result.verifiedCount} assets verified, 0 mismatches, 0 external CDN icon references)`);
}
