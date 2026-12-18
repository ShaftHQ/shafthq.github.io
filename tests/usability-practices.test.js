import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const note = readFileSync(path.join(root, 'docs', 'maintainers', 'usability-practices.md'), 'utf8');
const generator = readFileSync(path.join(root, 'scripts', 'build-dual-llms-txt.mjs'), 'utf8');
const orientation = readFileSync(path.join(root, 'src', 'theme', 'DocItem', 'Content', 'index.tsx'), 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function section(title) {
  const start = note.indexOf(title);
  assert(start >= 0, `missing ${title}`);
  const rest = note.slice(start + title.length);
  const next = rest.search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next);
}

for (const heading of ['## Human practices', '## Agent practices']) {
  const body = section(heading);
  const items = [...body.matchAll(/^\d+\. \*\*[^*]+\*\*/gm)];
  assert(items.length === 10, `${heading} has ${items.length} practices`);
  const links = [...body.matchAll(/Source: \[[^\]]+\]\((https?:\/\/[^\s)]+)\)/g)].map((match) => match[1]);
  const uniqueLinks = new Set(links);
  assert(links.length >= 10, `${heading} has ${links.length} source URLs`);
  const minUnique = heading === '## Human practices' ? 10 : 5;
  assert(uniqueLinks.size >= minUnique, `${heading} has ${uniqueLinks.size} unique source URLs`);
}

assert(generator.includes("path.join(staticDir, 'llms.txt')"), 'generator writes llms.txt');
assert(generator.includes("path.join(staticDir, 'chaos', 'llms.txt')") && generator.includes('/chaos/llms.txt'), 'generator writes and links /chaos/llms.txt');
assert(generator.includes("path.join(staticDir, 'shaft', 'llms.txt')") && generator.includes('/shaft/llms.txt'), 'generator writes and links /shaft/llms.txt');
assert(generator.includes('doc.mdUrl') && generator.includes('/md/'), 'generator links Markdown pages');
assert(generator.includes('Canonical HTML:') && generator.includes('Hub Index:'), 'generator emits Canonical HTML and Hub Index headers');
assert(
  orientation.includes("'/chaos/llms.txt'")
    && orientation.includes("'/shaft/llms.txt'")
    && orientation.includes("'/llms.txt'"),
  'pages point at product and hub llms.txt indexes',
);
assert(orientation.includes('doc-orientation') && orientation.includes('audienceLine'), 'pages state who the guide is for');
assert(
  readFileSync(path.join(root, 'docs-shaft', 'reference', 'reporting.mdx'), 'utf8').includes('className="fact-list"'),
  'reporting properties are a definition list',
);

const runDoc = readFileSync(path.join(root, 'docs-shaft', 'start', 'upgrade', 'run.mdx'), 'utf8').replace(/\r\n/g, '\n');
const troubleshootingHeading = '### Missing-provider troubleshooting';
const troubleshootingStart = runDoc.indexOf(troubleshootingHeading);
assert(troubleshootingStart >= 0, 'missing troubleshooting section');
const troubleshootingRest = runDoc.slice(troubleshootingStart + troubleshootingHeading.length);
const nextHeading = troubleshootingRest.search(/\n#{2,3} /);
const troubleshootingBody = nextHeading === -1 ? troubleshootingRest : troubleshootingRest.slice(0, nextHeading);
assert(!/^\|/m.test(troubleshootingBody), 'troubleshooting section must not contain a pipe table');
assert(troubleshootingBody.includes('className="fact-list"'), 'troubleshooting uses a definition list');

console.log('usability-practices.test.js passed');
