#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://docs.automatest.org';
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXCLUDED_SEGMENTS = new Set(['archive', 'superpowers', 'node_modules', '.git', '.docusaurus', 'build']);

export function stripMdxImportsForMirror(rawMarkdown) {
  const withoutFrontmatter = String(rawMarkdown || '')
    .replace(/\r\n/g, '\n')
    .replace(/^---\n[\s\S]*?\n---\n/, '');
  const lines = withoutFrontmatter.split('\n');
  const out = [];
  let inFence = false;
  let skippingImport = false;
  for (const line of lines) {
    const t = line.trim();
    if (/^(`{3,}|~{3,})/.test(t)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (!inFence) {
      if (skippingImport) {
        if (/from\s+['"][^'"]+['"];?\s*$/.test(t) || t.endsWith(';')) skippingImport = false;
        continue;
      }
      if (/^(?:import|export)\s+/.test(t)) {
        if (!/['"][^'"]+['"];?\s*$/.test(t) && !t.endsWith(';')) skippingImport = true;
        continue;
      }
    }
    out.push(line);
  }
  return out.join('\n').trim() + '\n';
}

export function loadSnippetsExpansionMap(rootDir = REPO_ROOT) {
  const map = new Map();
  const snippetsPath = path.join(rootDir, 'src', 'data', 'snippets.json');
  const releasesPath = path.join(rootDir, 'src', 'data', 'releases.json');
  const signalsPath = path.join(rootDir, 'src', 'data', 'project-signals.json');
  if (!fs.existsSync(snippetsPath)) return map;
  const snippets = JSON.parse(fs.readFileSync(snippetsPath, 'utf8'));
  let releases;
  if (fs.existsSync(releasesPath)) {
    releases = JSON.parse(fs.readFileSync(releasesPath, 'utf8'));
  } else {
    const signals = fs.existsSync(signalsPath) ? JSON.parse(fs.readFileSync(signalsPath, 'utf8')) : null;
    releases = {
      engineVersion: signals?.engineVersion || '10.4.20261217',
      javaVersion: signals?.javaVersion || '25',
      mavenVersion: '3.9',
    };
  }

  if (snippets.chaosEngineInstall) {
    map.set(
      'ChaosInstallCommands',
      `\`\`\`bash\n${snippets.chaosEngineInstall.posix}\n\`\`\`\n\n\`\`\`powershell\n${snippets.chaosEngineInstall.windows}\n\`\`\``,
    );
  }
  if (snippets.chaosEngineOperatorCommands) {
    map.set(
      'ChaosEngineOperatorCommands',
      `\`\`\`powershell\n${snippets.chaosEngineOperatorCommands.windows}\n\`\`\`\n\n\`\`\`bash\n${snippets.chaosEngineOperatorCommands.posix}\n\`\`\``,
    );
  }
  if (snippets.skillsInstaller) {
    map.set(
      'SkillsInstallerCommands',
      `\`\`\`powershell\n${snippets.skillsInstaller.windows}\n\`\`\`\n\n\`\`\`bash\n${snippets.skillsInstaller.posix}\n\`\`\``,
    );
  }
  if (snippets.mcpInstaller) {
    const lines = snippets.mcpInstaller.applications.flatMap((app) =>
      ['windows', 'macos', 'linux']
        .filter((os) => app.platforms.includes(os))
        .map(
          (os) =>
            `- ${app.name} (${os}): \`${snippets.mcpInstaller.commandTemplates[os]
              .replace('{agentFlag}', app.flag)
              .replace('{client}', app.id)}\``,
        ),
    );
    map.set('McpApplications', lines.join('\n'));
  }
  map.set(
    'EngineDependencies',
    `\`\`\`xml\n<dependencyManagement>\n  <dependencies>\n    <dependency>\n      <groupId>io.github.shafthq</groupId>\n      <artifactId>shaft-bom</artifactId>\n      <version>${releases.engineVersion}</version>\n      <type>pom</type>\n      <scope>import</scope>\n    </dependency>\n  </dependencies>\n</dependencyManagement>\n\`\`\``,
  );
  if (snippets.doctor) map.set('DoctorCommand', `\`${snippets.doctor}\``);
  if (snippets.heal) map.set('HealCommand', `\`\`\`bash\n${snippets.heal}\n\`\`\``);
  if (snippets.firstRunCommand) map.set('FirstRunCommand', `\`\`\`bash\n${snippets.firstRunCommand}\n\`\`\``);
  if (snippets.firstRunNoOpenCommand) map.set('FirstRunNoOpenCommand', `\`\`\`bash\n${snippets.firstRunNoOpenCommand}\n\`\`\``);
  if (snippets.sourceCodeAttachmentCommand) map.set('SourceCodeAttachmentCommand', `\`\`\`bash\n${snippets.sourceCodeAttachmentCommand}\n\`\`\``);
  if (snippets.browserSelectionProperties) map.set('BrowserSelectionProperties', `\`\`\`properties\n${snippets.browserSelectionProperties}\n\`\`\``);
  if (snippets.lighthouseSetupCommands) map.set('LighthouseSetupCommands', `\`\`\`bash\n${snippets.lighthouseSetupCommands}\n\`\`\``);
  if (snippets.androidSetupCommands) map.set('AndroidSetupCommands', `\`\`\`bash\n${snippets.androidSetupCommands}\n\`\`\``);
  if (snippets.playwrightSetupCommands) map.set('PlaywrightSetupCommands', `\`\`\`bash\n${snippets.playwrightSetupCommands}\n\`\`\``);
  if (snippets.managedLocalAiSetupCommands) map.set('ManagedLocalAiSetupCommands', `\`\`\`bash\n${snippets.managedLocalAiSetupCommands}\n\`\`\``);
  if (snippets.allureReportPath) map.set('AllureReportPath', `\`${snippets.allureReportPath}\``);
  if (snippets.reflectionReceiptCommand) map.set('ReflectionReceiptCommand', `\`\`\`bash\n${snippets.reflectionReceiptCommand}\n\`\`\``);
  map.set('ReleaseFacts', `- SHAFT Engine: \`${releases.engineVersion}\`\n- Java: \`${releases.javaVersion}\`\n- Maven: \`${releases.mavenVersion}+\``);
  return map;
}

export function expandMirrorMarkdown(rawMarkdown, snippetsMap = new Map()) {
  const stripped = stripMdxImportsForMirror(rawMarkdown);
  const out = [];
  let inFence = false;
  for (const line of stripped.split('\n')) {
    const t = line.trim();
    if (/^(`{3,}|~{3,})/.test(t)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (!inFence) {
      const comp = t.match(/^<([A-Z][A-Za-z0-9_]*)\b[^>]*\/>$/);
      if (comp) {
        if (snippetsMap.has(comp[1])) out.push(snippetsMap.get(comp[1]));
        continue;
      }
      if (/^<PropertiesGenerator\b/.test(t)) {
        out.push('Use the interactive Properties Generator in the web docs at `/shaft/reference/properties/`.');
        continue;
      }
    }
    out.push(line);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

export function generateHubLlmsTxt() {
  return `# Automatest Open-Source Engineering Hub (${SITE_URL})

> Dual-product documentation hub for ChaosEngine (portable Python 3.14 SDLC agentic harness across 10 AI hosts: 8 hook-integrated + 2 instruction-only) and SHAFT Engine (unified Java 25 & MCP/CLI E2E test automation engine across Web, Mobile, API, Database, CLI, and Desktop).

## Product Indexes for AI Agents
- [ChaosEngine Agent Index](${SITE_URL}/chaos/llms.txt): Concise task & CLI/skill index for ChaosEngine (AutomatestHQ/chaos-engine).
- [ChaosEngine Full Corpus](${SITE_URL}/chaos/llms-full.txt): Complete single-file Markdown corpus for ChaosEngine.
- [SHAFT Engine Agent Index](${SITE_URL}/shaft/llms.txt): Concise Java 25 API, Properties, shaft-cli v2 & shaft-mcp v2 index for SHAFT Engine (AutomatestHQ/shaft).
- [SHAFT Engine Full Corpus](${SITE_URL}/shaft/llms-full.txt): Complete single-file Markdown corpus for SHAFT Engine.

## Canonical Single-Page Agent Contracts
- [ChaosEngine Operating Contract](${SITE_URL}/md/chaos/agents.md): 1-line rootless bootstrap, 5 pillars, tool.py retrieve, and safety guardrails.
- [SHAFT Engine Operating Contract](${SITE_URL}/md/shaft/agents.md): shaft-cli (--stateless in-process, --session daemon, dashboard) vs shaft-mcp v2, 3-tier ARIA locators, and anti-hallucination rules.
`;
}

function parseFrontmatterField(raw, field) {
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] || '';
  const m = fm.match(new RegExp(`^${field}:\\s*(.+)$`, 'm'));
  if (!m) return '';
  return m[1].trim().replace(/^['"]|['"]$/g, '');
}

function collectCorpusDocs(rootDir, docsDir, routePrefix, snippetsMap) {
  const baseDir = path.join(rootDir, docsDir);
  if (!fs.existsSync(baseDir)) return [];
  const entries = [];
  const walk = (dir) => {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, item.name);
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      if (rel.split('/').some((seg) => EXCLUDED_SEGMENTS.has(seg.toLowerCase()) || seg.startsWith('_'))) continue;
      if (item.isDirectory()) {
        walk(full);
      } else if (/\.(md|mdx)$/i.test(item.name)) {
        const raw = fs.readFileSync(full, 'utf8');
        if (/^---[\s\S]*?\bunlisted:\s*true\b[\s\S]*?---/i.test(raw)) continue;
        const slug = parseFrontmatterField(raw, 'slug');
        const title = parseFrontmatterField(raw, 'title') || raw.match(/^#\s+(.+)$/m)?.[1] || item.name;
        const description = parseFrontmatterField(raw, 'description');
        const noExt = rel.replace(/\.(md|mdx)$/i, '');
        let route;
        if (slug) {
          route = slug === '/' ? routePrefix : `${routePrefix}${slug.startsWith('/') ? slug : `/${slug}`}`;
        } else {
          const trimmed = noExt.replace(/(?:^|\/)index$/, '');
          route = trimmed ? `${routePrefix}/${trimmed}` : routePrefix;
        }
        const normalizedRoute = route.replace(/^\/+|\/+$/g, '');
        const mdRel = `${normalizedRoute || 'index'}.md`;
        const aliasRel = /(?:^|\/)index$/i.test(noExt)
          ? `${routePrefix.replace(/^\//, '')}/${noExt}.md`
          : null;
        const cleanBody = expandMirrorMarkdown(raw, snippetsMap);
        entries.push({
          title,
          description,
          route: route.endsWith('/') ? route : `${route}/`,
          htmlUrl: `${SITE_URL}${route}`,
          mdPath: `/md/${mdRel}`,
          mdUrl: `${SITE_URL}/md/${mdRel}`,
          mdRel,
          aliasRel: aliasRel && aliasRel !== mdRel ? aliasRel : null,
          body: cleanBody,
        });
      }
    }
  };
  walk(baseDir);
  return entries.sort((a, b) => a.route.localeCompare(b.route));
}

function renderProductLlmsTxt(title, summary, docs) {
  const lines = [`# ${title}`, '', `> ${summary}`, '', '## Pages', ''];
  for (const doc of docs) {
    const desc = doc.description ? `: ${doc.description}` : '';
    lines.push(`- [${doc.title}](${doc.mdUrl})${desc}`);
  }
  lines.push('');
  return lines.join('\n');
}

function renderLlmsFullTxt(title, summary, docs) {
  const parts = [`# ${title}`, '', `> ${summary}`, ''];
  for (const doc of docs) {
    parts.push('---', '', `# ${doc.title}`, '', `Canonical HTML: ${doc.htmlUrl}`, `Markdown: ${doc.mdUrl}`, '', doc.body.trim(), '');
  }
  return parts.join('\n');
}

export function assertNonEmptyCorpora(chaosDocs, shaftDocs, maintainerDocs) {
  if (!chaosDocs.length || !shaftDocs.length || !maintainerDocs.length) {
    throw new Error(
      `Refusing to write empty llms.txt output (chaos=${chaosDocs.length}, shaft=${shaftDocs.length}, maintainers=${maintainerDocs.length}).`,
    );
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  const rootDir = REPO_ROOT;
  const staticDir = path.join(rootDir, 'static');
  const mdRoot = path.join(staticDir, 'md');
  const snippetsMap = loadSnippetsExpansionMap(rootDir);

  const chaosDocs = collectCorpusDocs(rootDir, 'docs-chaos', '/chaos', snippetsMap);
  const shaftDocs = collectCorpusDocs(rootDir, 'docs-shaft', '/shaft', snippetsMap);
  const maintainerDocs = collectCorpusDocs(rootDir, 'docs/maintainers', '/docs/maintainers', snippetsMap);
  assertNonEmptyCorpora(chaosDocs, shaftDocs, maintainerDocs);

  fs.rmSync(mdRoot, { recursive: true, force: true });

  fs.mkdirSync(path.join(staticDir, 'chaos'), { recursive: true });
  fs.mkdirSync(path.join(staticDir, 'shaft'), { recursive: true });
  fs.writeFileSync(path.join(staticDir, 'llms.txt'), generateHubLlmsTxt(), 'utf8');

  const chaosSummary = 'Portable Python 3.14 SDLC agentic engineering harness across 10 AI hosts (8 hook-integrated + 2 instruction-only; AutomatestHQ/chaos-engine).';
  const shaftSummary = 'Unified Java 25 and agentic E2E test automation engine across Web, Mobile, API, Database, CLI, and Desktop (AutomatestHQ/shaft).';

  fs.writeFileSync(path.join(staticDir, 'chaos', 'llms.txt'), renderProductLlmsTxt('ChaosEngine Documentation', chaosSummary, chaosDocs), 'utf8');
  fs.writeFileSync(path.join(staticDir, 'chaos', 'llms-full.txt'), renderLlmsFullTxt('ChaosEngine Full Documentation', chaosSummary, chaosDocs), 'utf8');

  fs.writeFileSync(path.join(staticDir, 'shaft', 'llms.txt'), renderProductLlmsTxt('SHAFT Engine Documentation', shaftSummary, shaftDocs), 'utf8');
  fs.writeFileSync(path.join(staticDir, 'shaft', 'llms-full.txt'), renderLlmsFullTxt('SHAFT Engine Full Documentation', shaftSummary, shaftDocs), 'utf8');

  const allDocs = [...chaosDocs, ...shaftDocs, ...maintainerDocs];
  fs.writeFileSync(
    path.join(staticDir, 'llms-full.txt'),
    renderLlmsFullTxt('ShaftHQ Dual-Product Documentation', 'Complete ChaosEngine + SHAFT Engine + Maintainer corpus.', allDocs),
    'utf8',
  );

  for (const doc of allDocs) {
    const dest = path.join(mdRoot, doc.mdRel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const mirror = [`# ${doc.title}`, '', doc.description, '', `Canonical HTML: ${doc.htmlUrl}`, `Hub Index: ${SITE_URL}/llms.txt`, '', doc.body.trim(), ''].join('\n');
    fs.writeFileSync(dest, mirror, 'utf8');
    if (doc.aliasRel) {
      const aliasDest = path.join(mdRoot, doc.aliasRel);
      fs.mkdirSync(path.dirname(aliasDest), { recursive: true });
      fs.writeFileSync(aliasDest, mirror, 'utf8');
    }
  }

  console.log(`Wrote dual llms.txt suite (${chaosDocs.length} chaos, ${shaftDocs.length} shaft, ${maintainerDocs.length} maintainer pages).`);
}
