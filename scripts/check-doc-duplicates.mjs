import { readFileSync, readdirSync } from 'fs';
import { extname, join, relative } from 'path';
import { fileURLToPath } from 'url';

const targets = [
  { root: fileURLToPath(new URL('../docs-shaft/', import.meta.url)), dirs: new Set(['start', 'testing', 'agentic', 'features', 'integrations', 'walkthroughs', 'install', 'guides', 'troubleshooting']), label: 'docs-shaft' },
  { root: fileURLToPath(new URL('../docs-chaos/', import.meta.url)), dirs: new Set(['walkthroughs', 'install', 'guides', 'reference', 'agents', 'troubleshooting']), label: 'docs-chaos' },
  { root: fileURLToPath(new URL('../docs/maintainers/', import.meta.url)), dirs: null, label: 'docs/maintainers' },
];
const blocks = new Map();

function visit(root, canonicalDirs, label, directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      visit(root, canonicalDirs, label, fullPath);
      continue;
    }
    if (!entry.isFile() || !['.md', '.mdx'].includes(extname(entry.name))) continue;

    const relativePath = relative(root, fullPath).replaceAll('\\', '/');
    if (canonicalDirs && !canonicalDirs.has(relativePath.split('/')[0])) continue;

    const content = readFileSync(fullPath, 'utf8')
      .replace(/^---[\s\S]*?---\s*/u, '')
      .replace(/^import .*$/gmu, '');

    for (const rawBlock of content.split(/\n\s*\n/u)) {
      const normalized = rawBlock.replace(/\s+/gu, ' ').trim().toLowerCase();
      if (normalized.length < 700) continue;
      const paths = blocks.get(normalized) ?? [];
      paths.push(`${label}/${relativePath}`);
      blocks.set(normalized, paths);
    }
  }
}

for (const { root, dirs, label } of targets) {
  visit(root, dirs, label, root);
}
const duplicates = [...blocks.values()].filter((paths) => new Set(paths).size > 1);
if (duplicates.length) {
  console.error('Duplicated long-form documentation blocks found:');
  for (const paths of duplicates) console.error(`- ${[...new Set(paths)].join(', ')}`);
  process.exit(1);
}

console.log('No duplicated long-form canonical documentation blocks found.');
