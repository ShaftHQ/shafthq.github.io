#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SITE_URL = 'https://docs.automatest.org';
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const HUB_H1 = '# Automatest Documentation (SHAFT, ChaosEngine, ChaosControl, ChaosTerminal, ChaosCut)';
export const BYTE_CAP_BYTES = 65536;
export const TOKEN_BUDGETS = Object.freeze({
  root: 4096,
  chaos: 16384,
  shaft: 16384,
});
export const CHECK_ARTIFACTS = Object.freeze([
  'llms.txt',
  'chaos/llms.txt',
  'shaft/llms.txt',
  'docs_map.md',
  'chaos/llms-full.txt',
  'shaft/llms-full.txt',
  'llms-full.txt',
]);

// Minimal exact hygiene allowlists verified against docs-chaos/, docs-shaft/, docs/maintainers/.
export const ALLOWED_EMAIL_DOMAINS = Object.freeze(new Set(['example.com', 'example.org', 'example.net', 'test.com']));
export const ALLOWED_EMAILS = Object.freeze(new Set(['test@shaft.io']));
export const ALLOWED_LOCAL_PATHS = Object.freeze(new Set(['/home/runner/work/data/file.txt']));

const EXCLUDED_SEGMENTS = new Set(['archive', 'superpowers', 'node_modules', '.git', '.docusaurus', 'build']);
const SECRET_PATTERNS = [
  ['github-token', /\bghp_[A-Za-z0-9]{20,}/g],
  ['github-pat', /\bgithub_pat_[A-Za-z0-9_]{20,}/g],
  ['api-sk-key', /\bsk-[A-Za-z0-9_-]{20,}/g],
  ['aws-access-key', /\bAKIA[0-9A-Z]{16}\b/g],
  ['private-key', /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/g],
];
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const LOCAL_PATH_RES = [
  /\/Users\/[^\s`'"),;|<>]*/g,
  /\/home\/[^\s`'"),;|<>]*/g,
  /C:\\Users\\[^\s`'"),;|<>]*/gi,
];

const CURATED_SHAFT_ROUTES = [
  '/shaft',
  '/shaft/start/quick-start',
  '/shaft/start/installation',
  '/shaft/agentic/overview',
  '/shaft/agentic/cli',
  '/shaft/agentic/mcp',
  '/shaft/guides/cached-ai-self-healing-and-aria-snapshots',
  '/shaft/guides/mobile-spatial-selectors-and-quiescence',
  '/shaft/testing/web',
  '/shaft/testing/api',
  '/shaft/testing/mobile',
  '/shaft/testing/database',
  '/shaft/testing/cli',
  '/shaft/reference/overview',
  '/shaft/reference/properties',
  '/shaft/reference/java-api',
  '/shaft/reference/mcp-tools',
  '/shaft/reference/reporting',
  '/shaft/troubleshooting',
];

const CURATED_CHAOS_ROUTES = [
  '/chaos',
  '/chaos/vr',
  '/chaos/vr/quickstart',
  '/chaos/vr/architecture',
  '/chaos/vr/kid-safety-and-copilot',
  '/chaos/install/quickstart',
  '/chaos/walkthroughs/first-5-minutes',
  '/chaos/agents/host-configs',
  '/chaos/agents/skill-authoring-and-sync',
  '/chaos/agents/adaptive-portfolio-evolution',
  '/chaos/agents/local-inference-compositor',
  '/chaos/agents/codegraph-hybrid-intelligence',
  '/chaos/agents/icm-filesystem-architecture',
  '/chaos/agents/mcpfs-living-wiki-projection',
  '/chaos/agents/cve-threat-intel-and-estate-watchtower',
  '/chaos/agents/forge-cli-undo-swarm-and-headless-governance',
  '/chaos/agents/contrastive-creative-qc',
  '/chaos/agents/nvme-kv-tiering-and-craq',
  '/chaos/agents/local-voice-dubbing-and-provenance',
  '/chaos/agents/omnivoice-persona-and-smartfit-dubbing',
  '/chaos/agents/readknit-knowledge-hydration',
  '/chaos/agents/motion-design-studio-and-creator-stack',
  '/chaos/agents/stateless-review-poc-security-and-reach',
  '/chaos/governance/model-weights-spdx',
  '/chaos/reference/installer-cli',
  '/chaos/reference/runtime-tool-cli',
  '/chaos/reference/hooks-and-lifecycle',
  '/chaos/reference/skills-catalog',
  '/chaos/reference/configuration-and-env',
  '/chaos/reference/open-source-ai-coding-stack-audit',
  '/chaos/guides/developers-and-architects',
  '/chaos/guides/testers-and-sdet',
  '/chaos/guides/opencode-v2-acp-and-hardening',
  '/chaos/guides/codex-gemini-cli-and-ci-triage',
  '/chaos/guides/chaosterminal-vt-and-escape-security',
  '/chaos/guides/local-models-and-subrecipes',
  '/chaos/guides/llm-gateway-episodic-dicl-and-eval-ci',
  '/chaos/guides/postgres-durable-agent-workflows',
  '/chaos/guides/pg16-agui-a2a-queues-diskann',
  '/chaos/guides/event-sourced-agents-and-stuck-detection',
  '/chaos/guides/multi-agent-state-lineage',
  '/chaos/guides/agent-memory-and-prompt-compilation',
  '/chaos/guides/docs-discovery-ephemeral-auth-and-triage',
  '/chaos/guides/daemonless-mcp-policy-and-code-intel',
  '/chaos/guides/daemonless-kernel-process-sandboxing',
  '/chaos/guides/agentic-harness-security-architecture',
  '/chaos/guides/browser-agent-security-and-axtree',
  '/chaos/guides/tool-middleware-and-egress-guards',
  '/chaos/guides/coding-agent-permissions-and-checkpoints',
  '/chaos/guides/policy-ast-bitemporal-memory',
  '/chaos/guides/oculix-webgl-3d-qc-and-shot-routing',
  '/chaos/guides/core-web-vitals-and-hybrid-e2e',
  '/chaos/guides/android-offscreen-virtualdisplay-architecture',
  '/chaos/guides/frame-exact-otio-and-ctc-alignment',
  '/chaos/guides/commercial-safe-vector-and-ml-pipeline',
  '/chaos/guides/programmatic-video-and-keyframe-engines',
  '/chaos/guides/mobile-mic-audio-postprod-pipeline',
  '/chaos/guides/sfx-sync-and-av-verification',
  '/chaos/guides/collage-explainer-and-plugin-firewall',
  '/chaos/guides/content-studio-cleanroom-architecture',
  '/chaos/troubleshooting',
];

const SHARED_SHAFT_ROUTES = ['/shaft/journeys/ci', '/shaft/features/whats-new'];

export const INTERACTIVE_PORTAL_PAGES = Object.freeze([
  Object.freeze({
    route: '/maturity-assessment',
    title: 'Human-to-Leviathan QA Maturity & ROI Diagnostic',
    description:
      'Client-side 5-dimension QA maturity assessment, transparent ROI capacity calculator, and downloadable executive action plan.',
    htmlUrl: `${SITE_URL}/maturity-assessment`,
    mdRel: 'maturity-assessment.md',
    mdUrl: `${SITE_URL}/md/maturity-assessment.md`,
    body: [
      'Client-side interactive assessment scoring engineering organizations across five dimensions:',
      '1. Test Architecture & Flake Resilience',
      '2. Surface Coverage',
      '3. Execution Velocity & CI Economics',
      '4. Agentic Autonomy',
      '5. Zero-Trust Governance & FinOps',
      '',
      'Computes stages from 1. Human through 5. Leviathan, illustrative capacity recovery, and a downloadable Markdown or print-ready action plan with zero server-side PII.',
    ].join('\n'),
    headings: [],
  }),
  Object.freeze({
    route: '/try',
    title: 'Try Automatest in 3 Minutes (Interactive Sandbox)',
    description:
      'OS and stack quickstart generator for Automatest Demo Shop, SHAFT Engine, ChaosEngine, and loopback ChaosHub evaluation compose.',
    htmlUrl: `${SITE_URL}/try`,
    mdRel: 'try.md',
    mdUrl: `${SITE_URL}/md/try.md`,
    body: [
      'Generates verified local evaluation commands across Linux/macOS, Windows PowerShell, and Docker/Codespaces for:',
      '- Automatest Demo Shop (Java 25 SUT) + headless SHAFT Maven execution',
      '- ChaosEngine 10-host portable SDLC harness installation and status check',
      '- ChaosHub loopback-only docker-compose.eval.yml evaluation sandbox (CHAOS_DEV_EVAL=1)',
    ].join('\n'),
    headings: [],
  }),
  Object.freeze({
    route: '/benchmarks',
    title: 'AutomatestBench Results & Schema Explorer',
    description:
      'Interactive explorer for automatest.bench.results/v1 schema, ABC-CBA trial matrix, and deterministic D1-D6 mutation profiles.',
    htmlUrl: `${SITE_URL}/benchmarks`,
    mdRel: 'benchmarks.md',
    mdUrl: `${SITE_URL}/md/benchmarks.md`,
    body: [
      'Interactive explorer grounded in benchmarks/automatest-bench/schema/benchmark-results-v1.json.',
      'Currently renders a synthetic schema preview with fail-closed status INCONCLUSIVE while live measured runs from AutomatestHQ/shaft#8511 are pending publication.',
    ].join('\n'),
    headings: [],
  }),
]);

function toLf(text) {
  return String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function normalizeUrl(url) {
  return String(url || '').replace(/\/+$/, '');
}

function stepFenceState(line, fence) {
  const m = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
  if (!m) return { fence, toggled: false };
  const marker = m[1];
  const rest = m[2];
  const ch = marker[0];
  const len = marker.length;
  if (!fence) {
    if (ch === '`' && rest.includes('`')) return { fence: null, toggled: false };
    return { fence: { ch, len }, toggled: true };
  }
  if (ch === fence.ch && len >= fence.len && /^\s*$/.test(rest)) {
    return { fence: null, toggled: true };
  }
  return { fence, toggled: false };
}

export function estimateTokenCount(text) {
  return Math.ceil(Buffer.byteLength(String(text || ''), 'utf8') / 3.5);
}

export function stripMdxImportsForMirror(rawMarkdown) {
  const withoutFrontmatter = toLf(rawMarkdown).replace(/^---\n[\s\S]*?\n---\n/, '');
  const lines = withoutFrontmatter.split('\n');
  const out = [];
  let fence = null;
  let skippingImport = false;
  for (const line of lines) {
    const step = stepFenceState(line, fence);
    fence = step.fence;
    if (step.toggled) {
      out.push(line);
      continue;
    }
    const t = line.trim();
    if (!fence) {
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
  let fence = null;
  for (const line of stripped.split('\n')) {
    const step = stepFenceState(line, fence);
    fence = step.fence;
    if (step.toggled) {
      out.push(line);
      continue;
    }
    const t = line.trim();
    if (!fence) {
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

function stripInlineMarkdown(text) {
  return String(text || '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/<\/?[A-Za-z][A-Za-z0-9-]*(?:\s+[^>]*)?\/?>/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/(?<!\w)__([^_]+)__(?!\w)/g, '$1')
    .replace(/(?<!\w)_([^_]+)_(?!\w)/g, '$1')
    .trim();
}

export function slugifyHeading(text) {
  return stripInlineMarkdown(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/ /g, '-');
}

export function extractHeadings(rawMarkdown) {
  const withoutFrontmatter = toLf(rawMarkdown).replace(/^---\n[\s\S]*?\n---\n/, '');
  const headings = [];
  const seen = new Map();
  let fence = null;
  for (const line of withoutFrontmatter.split('\n')) {
    const step = stepFenceState(line, fence);
    fence = step.fence;
    if (step.toggled || fence) continue;
    const hm = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/);
    if (!hm) continue;
    const level = hm[1].length;
    let rawText = hm[2].trim();
    let explicitId = '';
    const jsxId = rawText.match(/\s*\{\/\*\s*#([A-Za-z0-9_.:-]+)\s*\*\/\}\s*$/);
    const mdId = !jsxId ? rawText.match(/\s*\{#([A-Za-z0-9_.:-]+)\}\s*$/) : null;
    if (jsxId) {
      explicitId = jsxId[1];
      rawText = rawText.slice(0, jsxId.index).trim();
    } else if (mdId) {
      explicitId = mdId[1];
      rawText = rawText.slice(0, mdId.index).trim();
    }
    const text = stripInlineMarkdown(rawText);
    const baseSlug = explicitId || slugifyHeading(text);
    if (!text || !baseSlug) continue;
    let slug = baseSlug;
    if (seen.has(slug)) {
      let n = seen.get(baseSlug) || 0;
      do {
        n += 1;
        slug = `${baseSlug}-${n}`;
      } while (seen.has(slug));
      seen.set(baseSlug, n);
    }
    seen.set(slug, seen.get(slug) || 0);
    headings.push({ level, text, slug });
  }
  return headings;
}

function selectDocsByRoutes(docs, routes, seenUrls) {
  const byRoute = new Map(docs.map((doc) => [normalizeUrl(doc.route), doc]));
  const picked = [];
  for (const r of routes) {
    const doc = byRoute.get(normalizeUrl(r));
    if (!doc) continue;
    const key = normalizeUrl(doc.mdUrl);
    if (seenUrls.has(key)) continue;
    seenUrls.add(key);
    picked.push(doc);
  }
  return picked;
}

function formatHubBullet(doc) {
  return `- [${doc.title}](${doc.mdUrl})`;
}

export function generateHubLlmsTxt(corpora = {}) {
  const {
    chaosDocs = [],
    shaftDocs = [],
    maintainerDocs = [],
    controlDocs = [],
    terminalDocs = [],
    cutDocs = [],
    interactivePages = INTERACTIVE_PORTAL_PAGES,
  } = corpora;

  const lines = [
    HUB_H1,
    '',
    '> Open-source engineering documentation hub for Automatest products spanning SHAFT Engine (Java 25 and MCP/CLI E2E test automation), ChaosEngine (portable Python 3.14 SDLC agentic harness), ChaosControl, ChaosTerminal, and ChaosCut.',
    '',
    `- **ChaosEngine**: [Index](${SITE_URL}/chaos/llms.txt) · [Full corpus](${SITE_URL}/chaos/llms-full.txt)`,
    `- **SHAFT Engine**: [Index](${SITE_URL}/shaft/llms.txt) · [Full corpus](${SITE_URL}/shaft/llms-full.txt)`,
    `- **ChaosEngine Agent Contract**: [agents.md](${SITE_URL}/md/chaos/agents.md) — bootstrap, retrieval, and guardrails`,
    `- **SHAFT Engine Agent Contract**: [agents.md](${SITE_URL}/md/shaft/agents.md) — \`shaft-cli\` vs \`shaft-mcp\` v2 and locators`,
    `- **Full Heading Map**: [docs_map.md](${SITE_URL}/docs_map.md) — every published page with H2/H3 anchors`,
  ];

  const seenUrls = new Set([
    `${SITE_URL}/chaos/llms.txt`,
    `${SITE_URL}/chaos/llms-full.txt`,
    `${SITE_URL}/shaft/llms.txt`,
    `${SITE_URL}/shaft/llms-full.txt`,
    `${SITE_URL}/md/chaos/agents.md`,
    `${SITE_URL}/md/shaft/agents.md`,
    `${SITE_URL}/docs_map.md`,
  ].map(normalizeUrl));

  const shaftPick = selectDocsByRoutes(shaftDocs, CURATED_SHAFT_ROUTES, new Set(seenUrls));
  const chaosPick = selectDocsByRoutes(chaosDocs, CURATED_CHAOS_ROUTES, new Set(seenUrls));
  const sections = [
    ['SHAFT', shaftPick.length ? shaftPick : shaftDocs],
    ['ChaosEngine', chaosPick.length ? chaosPick : chaosDocs],
    ['ChaosControl', controlDocs],
    ['ChaosTerminal', terminalDocs],
    ['ChaosCut', cutDocs],
  ];

  for (const [heading, docs] of sections) {
    const unique = [];
    for (const doc of docs) {
      const key = normalizeUrl(doc.mdUrl);
      if (seenUrls.has(key)) continue;
      seenUrls.add(key);
      unique.push(doc);
    }
    if (!unique.length) continue;
    lines.push('', `## ${heading}`, '');
    for (const doc of unique) lines.push(formatHubBullet(doc));
  }

  const sharedCandidates = [
    ...selectDocsByRoutes(shaftDocs, SHARED_SHAFT_ROUTES, new Set(seenUrls)),
    ...maintainerDocs,
  ];
  const sharedDocs = [];
  for (const doc of sharedCandidates) {
    const key = normalizeUrl(doc.mdUrl);
    if (seenUrls.has(key)) continue;
    seenUrls.add(key);
    sharedDocs.push(doc);
  }
  if (sharedDocs.length) {
    lines.push('', '## Shared Guides, CI & Releases', '');
    for (const doc of sharedDocs) lines.push(formatHubBullet(doc));
  }

  const interactiveDocs = [];
  for (const page of interactivePages) {
    const key = normalizeUrl(page.mdUrl);
    if (seenUrls.has(key)) continue;
    seenUrls.add(key);
    interactiveDocs.push(page);
  }
  if (interactiveDocs.length) {
    lines.push('', '## Interactive Tools & Benchmarks', '');
    for (const page of interactiveDocs) lines.push(formatHubBullet(page));
  }

  return `${lines.join('\n')}\n`;
}

export function generateDocsMapMd(docs) {
  const lines = [
    '# Automatest Documentation Map',
    '',
    '> Complete heading index for every published page in `docs-chaos/` and `docs-shaft/`.',
    '',
  ];
  const sorted = [...docs].sort((a, b) => a.htmlUrl.localeCompare(b.htmlUrl));
  for (const doc of sorted) {
    lines.push(`- [${doc.title}](${doc.htmlUrl}) ([md](${doc.mdUrl}))`);
    for (const h of doc.headings || []) {
      const indent = h.level === 2 ? '  ' : '    ';
      lines.push(`${indent}- [${h.text}](${doc.htmlUrl}#${h.slug})`);
    }
  }
  lines.push('');
  return toLf(lines.join('\n'));
}

function parseFrontmatter(raw) {
  return toLf(raw).match(/^---\n([\s\S]*?)\n---/)?.[1] || '';
}

function parseFrontmatterField(fm, field) {
  const m = fm.match(new RegExp(`^${field}:\\s*(.+)$`, 'm'));
  if (!m) return '';
  return m[1].trim().replace(/^['"]|['"]$/g, '');
}

export function collectCorpusDocs(rootDir, docsDir, routePrefix, snippetsMap = new Map()) {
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
        const raw = toLf(fs.readFileSync(full, 'utf8'));
        const fm = parseFrontmatter(raw);
        if (/^\s*(?:draft|unlisted):\s*['"]?true['"]?\s*$/im.test(fm)) continue;
        const slug = parseFrontmatterField(fm, 'slug');
        const title = parseFrontmatterField(fm, 'title') || raw.match(/^#\s+(.+)$/m)?.[1] || item.name;
        const description = parseFrontmatterField(fm, 'description');
        const noExt = rel.replace(/\.(md|mdx)$/i, '');
        let route;
        if (slug) {
          route = slug === '/' ? routePrefix : `${routePrefix}${slug.startsWith('/') ? slug : `/${slug}`}`;
        } else {
          const trimmed = noExt.replace(/(?:^|\/)index$/, '');
          route = trimmed ? `${routePrefix}/${trimmed}` : routePrefix;
        }
        route = route.replace(/\/+$/, '') || '/';
        const normalizedRoute = route.replace(/^\/+|\/+$/g, '');
        const mdRel = `${normalizedRoute || 'index'}.md`;
        const aliasRel = /(?:^|\/)index$/i.test(noExt)
          ? `${routePrefix.replace(/^\//, '')}/${noExt}.md`
          : null;
        const cleanBody = expandMirrorMarkdown(raw, snippetsMap);
        entries.push({
          title,
          description,
          route,
          htmlUrl: `${SITE_URL}${route}`,
          mdPath: `/md/${mdRel}`,
          mdUrl: `${SITE_URL}/md/${mdRel}`,
          mdRel,
          aliasRel: aliasRel && aliasRel !== mdRel ? aliasRel : null,
          body: cleanBody,
          headings: extractHeadings(raw),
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
  return toLf(lines.join('\n'));
}

function renderLlmsFullTxt(title, summary, docs) {
  const parts = [`# ${title}`, '', `> ${summary}`, ''];
  for (const doc of docs) {
    parts.push('---', '', `# ${doc.title}`, '', `Canonical HTML: ${doc.htmlUrl}`, `Markdown: ${doc.mdUrl}`, '', doc.body.trim(), '');
  }
  return toLf(parts.join('\n'));
}

function extractMarkdownLinks(content) {
  const links = [];
  let fence = null;
  for (const line of toLf(content).split('\n')) {
    const step = stepFenceState(line, fence);
    fence = step.fence;
    if (step.toggled || fence) continue;
    for (const m of line.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      links.push(m[1]);
    }
  }
  return links;
}

export function validateBudget(name, content, maxTokens, pages = 0, maxBytes = BYTE_CAP_BYTES) {
  const bytes = Buffer.byteLength(String(content || ''), 'utf8');
  const estTokens = estimateTokenCount(content);
  if (bytes > maxBytes) {
    throw new Error(`Budget exceeded for ${name}: ${bytes} bytes > ${maxBytes} byte cap.`);
  }
  if (estTokens > maxTokens) {
    throw new Error(`Token budget exceeded for ${name}: ${estTokens} estTokens > ${maxTokens} limit.`);
  }
  return { name, bytes, estTokens, maxTokens, maxBytes, pages };
}

export function validateHubSchema(content) {
  const text = toLf(content);
  const lines = text.split('\n');
  if (lines[0] !== HUB_H1) {
    throw new Error(`Invalid hub H1: expected "${HUB_H1}", got "${lines[0] || ''}".`);
  }
  const h1Lines = lines.filter((l) => /^# /.test(l));
  if (h1Lines.length !== 1) {
    throw new Error(`Hub llms.txt must contain exactly 1 H1 line (got ${h1Lines.length}).`);
  }
  if (!/^> .+/.test(lines[2] || '')) {
    throw new Error('Hub llms.txt missing 1-sentence blockquote summary.');
  }
  const firstH2 = lines.findIndex((l) => /^## /.test(l));
  const orientation = firstH2 === -1 ? lines.slice(2) : lines.slice(2, firstH2);
  const bullets = orientation.filter((l) => /^- /.test(l));
  if (bullets.length === 0 || bullets.length > 6) {
    throw new Error(`Hub quick-orientation block must have 1..6 bullets (got ${bullets.length}).`);
  }
  for (const required of [
    '/chaos/llms.txt',
    '/shaft/llms.txt',
    '/chaos/llms-full.txt',
    '/shaft/llms-full.txt',
    '/md/chaos/agents.md',
    '/md/shaft/agents.md',
    '/docs_map.md',
  ]) {
    if (!text.includes(`${SITE_URL}${required}`)) {
      throw new Error(`Hub llms.txt missing required canonical link: ${SITE_URL}${required}`);
    }
  }
  const seen = new Set();
  for (const link of extractMarkdownLinks(text)) {
    if (/^http:\/\//i.test(link) || /localhost/i.test(link) || /^\.\.?\//.test(link) || !link.startsWith(`${SITE_URL}/`)) {
      throw new Error(`Non-canonical URL in hub llms.txt: ${link}`);
    }
    const norm = normalizeUrl(link);
    if (seen.has(norm)) {
      throw new Error(`Duplicate URL in hub llms.txt: ${link}`);
    }
    seen.add(norm);
  }
}

export function scanForSecretsAndLocalPaths(content, sourceLabel = '<input>') {
  const text = String(content || '');
  const findings = [];
  for (const [kind, re] of SECRET_PATTERNS) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      findings.push(`${sourceLabel}: secret (${kind}) ${m[0].slice(0, 8)}...`);
    }
  }
  EMAIL_RE.lastIndex = 0;
  for (const m of text.matchAll(EMAIL_RE)) {
    const email = m[0].toLowerCase();
    const domain = email.split('@')[1] || '';
    if (!ALLOWED_EMAILS.has(email) && !ALLOWED_EMAIL_DOMAINS.has(domain)) {
      findings.push(`${sourceLabel}: non-allowlisted email ${m[0]}`);
    }
  }
  for (const re of LOCAL_PATH_RES) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      if (!ALLOWED_LOCAL_PATHS.has(m[0])) {
        findings.push(`${sourceLabel}: local path ${m[0]}`);
      }
    }
  }
  if (findings.length) {
    throw new Error(`Hygiene check failed:\n- ${findings.join('\n- ')}`);
  }
}

export function validateUrlsAndAnchors(contentsByName, docs) {
  const validUrls = new Set([
    `${SITE_URL}/llms.txt`,
    `${SITE_URL}/llms-full.txt`,
    `${SITE_URL}/docs_map.md`,
    `${SITE_URL}/chaos/llms.txt`,
    `${SITE_URL}/chaos/llms-full.txt`,
    `${SITE_URL}/shaft/llms.txt`,
    `${SITE_URL}/shaft/llms-full.txt`,
    ...INTERACTIVE_PORTAL_PAGES.flatMap((page) => [page.htmlUrl, page.mdUrl]),
  ].map(normalizeUrl));
  const anchorsByHtmlUrl = new Map();
  for (const doc of docs) {
    const normHtml = normalizeUrl(doc.htmlUrl);
    validUrls.add(normHtml);
    validUrls.add(normalizeUrl(doc.mdUrl));
    if (doc.aliasRel) validUrls.add(normalizeUrl(`${SITE_URL}/md/${doc.aliasRel}`));
    anchorsByHtmlUrl.set(normHtml, new Set((doc.headings || []).map((h) => h.slug)));
  }
  for (const [name, content] of Object.entries(contentsByName)) {
    for (const link of extractMarkdownLinks(content)) {
      if (/^http:\/\//i.test(link) || /localhost/i.test(link) || /^\.\.?\//.test(link) || !link.startsWith(`${SITE_URL}/`)) {
        throw new Error(`Non-canonical URL in ${name}: ${link}`);
      }
      const hashIdx = link.indexOf('#');
      if (hashIdx === -1) {
        const norm = normalizeUrl(link);
        if (!validUrls.has(norm)) {
          throw new Error(`Dead route URL in ${name}: ${link}`);
        }
        continue;
      }
      const base = normalizeUrl(link.slice(0, hashIdx));
      const anchor = link.slice(hashIdx + 1);
      const slugSet = anchorsByHtmlUrl.get(base);
      if (!slugSet || !slugSet.has(anchor)) {
        throw new Error(`Dead anchor in ${name}: ${link}`);
      }
    }
  }
}

export function assertNonEmptyCorpora(chaosDocs, shaftDocs, maintainerDocs) {
  if (!chaosDocs.length || !shaftDocs.length || !maintainerDocs.length) {
    throw new Error(
      `Refusing to write empty llms.txt output (chaos=${chaosDocs.length}, shaft=${shaftDocs.length}, maintainers=${maintainerDocs.length}).`,
    );
  }
}

export function classifyCompanionDocs(chaosDocs) {
  const companion = { chaosEngine: [], control: [], terminal: [], cut: [] };
  for (const doc of chaosDocs) {
    const key = `${doc.route} ${doc.title}`.toLowerCase();
    if (key.includes('chaosterminal')) companion.terminal.push(doc);
    else if (key.includes('chaoscut')) companion.cut.push(doc);
    else if (
      key.includes('chaoscontrol') ||
      key.includes('chaos-control') ||
      key.includes('live-desktop') ||
      key.includes('desktop-architecture')
    ) {
      companion.control.push(doc);
    } else companion.chaosEngine.push(doc);
  }
  return companion;
}

export function buildArtifacts(rootDir = REPO_ROOT) {
  const snippetsMap = loadSnippetsExpansionMap(rootDir);
  const chaosDocs = collectCorpusDocs(rootDir, 'docs-chaos', '/chaos', snippetsMap);
  const shaftDocs = collectCorpusDocs(rootDir, 'docs-shaft', '/shaft', snippetsMap);
  const maintainerDocs = collectCorpusDocs(rootDir, 'docs/maintainers', '/docs/maintainers', snippetsMap);
  assertNonEmptyCorpora(chaosDocs, shaftDocs, maintainerDocs);

  const chaosSummary = 'Portable Python 3.14 SDLC agentic engineering harness across 10 AI hosts (8 hook-integrated + 2 instruction-only; AutomatestHQ/chaos-engine) plus Chaos Control, Chaos Terminal, Chaos Cut, and Chaos VR docs.';
  const shaftSummary = 'Unified Java 25 and agentic E2E test automation engine across Web, Mobile, API, Database, CLI, and Desktop (AutomatestHQ/shaft).';

  const allDocs = [...chaosDocs, ...shaftDocs, ...maintainerDocs];
  const mapDocs = [...chaosDocs, ...shaftDocs, ...INTERACTIVE_PORTAL_PAGES];
  const companions = classifyCompanionDocs(chaosDocs);

  const artifacts = {
    'llms.txt': toLf(
      generateHubLlmsTxt({
        chaosDocs: companions.chaosEngine,
        shaftDocs,
        maintainerDocs,
        controlDocs: companions.control,
        terminalDocs: companions.terminal,
        cutDocs: companions.cut,
        interactivePages: INTERACTIVE_PORTAL_PAGES,
      }),
    ),
    'chaos/llms.txt': renderProductLlmsTxt('ChaosEngine Documentation', chaosSummary, chaosDocs),
    'shaft/llms.txt': renderProductLlmsTxt('SHAFT Engine Documentation', shaftSummary, shaftDocs),
    'docs_map.md': generateDocsMapMd(mapDocs),
    'chaos/llms-full.txt': renderLlmsFullTxt('ChaosEngine Full Documentation', chaosSummary, chaosDocs),
    'shaft/llms-full.txt': renderLlmsFullTxt('SHAFT Engine Full Documentation', shaftSummary, shaftDocs),
    'llms-full.txt': renderLlmsFullTxt('Automatest Dual-Product Documentation', 'Complete ChaosEngine + SHAFT Engine + Maintainer corpus.', allDocs),
  };

  const mdMirrors = [];
  for (const doc of [...allDocs, ...INTERACTIVE_PORTAL_PAGES]) {
    const mirror = toLf([`# ${doc.title}`, '', doc.description, '', `Canonical HTML: ${doc.htmlUrl}`, `Hub Index: ${SITE_URL}/llms.txt`, '', doc.body.trim(), ''].join('\n'));
    mdMirrors.push({ rel: doc.mdRel, content: mirror });
    if (doc.aliasRel) mdMirrors.push({ rel: doc.aliasRel, content: mirror });
  }

  validateHubSchema(artifacts['llms.txt']);
  const budgets = [
    validateBudget('root', artifacts['llms.txt'], TOKEN_BUDGETS.root, allDocs.length),
    validateBudget('chaos', artifacts['chaos/llms.txt'], TOKEN_BUDGETS.chaos, chaosDocs.length),
    validateBudget('shaft', artifacts['shaft/llms.txt'], TOKEN_BUDGETS.shaft, shaftDocs.length),
  ];

  for (const [name, content] of Object.entries(artifacts)) {
    if (content.includes('\r')) throw new Error(`Non-LF line ending detected in ${name}`);
    scanForSecretsAndLocalPaths(content, name);
  }
  for (const mirror of mdMirrors) {
    if (mirror.content.includes('\r')) throw new Error(`Non-LF line ending detected in md/${mirror.rel}`);
    scanForSecretsAndLocalPaths(mirror.content, `md/${mirror.rel}`);
  }
  validateUrlsAndAnchors(
    {
      'llms.txt': artifacts['llms.txt'],
      'chaos/llms.txt': artifacts['chaos/llms.txt'],
      'shaft/llms.txt': artifacts['shaft/llms.txt'],
      'docs_map.md': artifacts['docs_map.md'],
    },
    allDocs,
  );

  return { artifacts, mdMirrors, budgets, chaosDocs, shaftDocs, maintainerDocs };
}

function formatBudgetLine(budgets) {
  return `llms-budget: ${budgets
    .map((b) => `${b.name} bytes=${b.bytes} estTokens=${b.estTokens} maxTokens=${b.maxTokens} maxBytes=${b.maxBytes} pages=${b.pages}`)
    .join('; ')}`;
}

export function verifyStaticArtifacts(staticDir, artifacts) {
  const drifts = [];
  for (const rel of CHECK_ARTIFACTS) {
    const filePath = path.join(staticDir, rel);
    if (!fs.existsSync(filePath)) {
      drifts.push(`missing: ${rel}`);
      continue;
    }
    const existing = fs.readFileSync(filePath);
    const expected = Buffer.from(artifacts[rel], 'utf8');
    if (existing.includes(13)) {
      drifts.push(`crlf: ${rel}`);
      continue;
    }
    if (!existing.equals(expected)) {
      drifts.push(`drift: ${rel} (existing=${existing.length}B expected=${expected.length}B)`);
    }
  }
  if (drifts.length) {
    throw new Error(`Artifact check failed:\n- ${drifts.join('\n- ')}`);
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  const checkMode = process.argv.includes('--check');
  const rootDir = REPO_ROOT;
  const staticDir = path.join(rootDir, 'static');
  const mdRoot = path.join(staticDir, 'md');
  const { artifacts, mdMirrors, budgets, chaosDocs, shaftDocs, maintainerDocs } = buildArtifacts(rootDir);

  if (checkMode) {
    verifyStaticArtifacts(staticDir, artifacts);
    console.log(formatBudgetLine(budgets));
    console.log(`llms.txt check passed (${chaosDocs.length} chaos, ${shaftDocs.length} shaft, ${maintainerDocs.length} maintainer pages).`);
    process.exit(0);
  }

  fs.rmSync(mdRoot, { recursive: true, force: true });
  fs.mkdirSync(path.join(staticDir, 'chaos'), { recursive: true });
  fs.mkdirSync(path.join(staticDir, 'shaft'), { recursive: true });

  fs.writeFileSync(path.join(staticDir, 'llms.txt'), artifacts['llms.txt'], 'utf8');
  fs.writeFileSync(path.join(staticDir, 'chaos', 'llms.txt'), artifacts['chaos/llms.txt'], 'utf8');
  fs.writeFileSync(path.join(staticDir, 'shaft', 'llms.txt'), artifacts['shaft/llms.txt'], 'utf8');
  fs.writeFileSync(path.join(staticDir, 'docs_map.md'), artifacts['docs_map.md'], 'utf8');
  fs.writeFileSync(path.join(staticDir, 'chaos', 'llms-full.txt'), artifacts['chaos/llms-full.txt'], 'utf8');
  fs.writeFileSync(path.join(staticDir, 'shaft', 'llms-full.txt'), artifacts['shaft/llms-full.txt'], 'utf8');
  fs.writeFileSync(path.join(staticDir, 'llms-full.txt'), artifacts['llms-full.txt'], 'utf8');

  for (const mirror of mdMirrors) {
    const dest = path.join(mdRoot, mirror.rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, mirror.content, 'utf8');
  }

  console.log(formatBudgetLine(budgets));
  console.log(`Wrote dual llms.txt suite (${chaosDocs.length} chaos, ${shaftDocs.length} shaft, ${maintainerDocs.length} maintainer pages).`);
}
