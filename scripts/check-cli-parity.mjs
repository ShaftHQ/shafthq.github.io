#!/usr/bin/env node
/**
 * Executable contract linter for `shaft-cli` v2 snippets, SVGs, and archived repo links (#1278).
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const STATELESS_SUBCOMMANDS = new Set([
  'api',
  'db',
  'file',
  'terminal',
  'properties',
  'visual',
  'tools',
  'project',
]);

export const VALID_SUBCOMMANDS = new Set([
  ...STATELESS_SUBCOMMANDS,
  'call',
  'session',
  'browser',
  'element',
  'mobile',
  'desktop',
  'capture',
  'guide',
  'doctor',
  'healer',
  'heal',
  'triage',
  'dashboard',
  'setup',
]);

export const VALID_DOCTOR_ACTIONS = new Set([
  'env',
  'analyze',
  'analyze-allure',
  'analyze-trace',
  'suggest',
  'local-ai-status',
  'cause-label',
]);

const ROOT_FLAGS = new Set(['-h', '--help', '-V', '--version']);
const PROSE_AFTER_CLI = new Set([
  'v2',
  'command',
  'commands',
  'locates',
  'is',
  'and',
  'or',
  'to',
  'with',
  'for',
  'from',
  'in',
  'on',
  'via',
  'runtime',
  'installation',
  'setup',
  'triage',
  'doctor',
  'call',
  'tools',
  'dashboard',
]);

const ARCHIVED_REPO_RE = /\b(?:ShaftHQ\/)?(?:testng-archetype|using_SHAFT_Engine)\b/i;

function tokenizeCli(cmd) {
  const tokens = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match;
  while ((match = re.exec(cmd)) !== null) {
    tokens.push(match[1] ?? match[2] ?? match[3]);
  }
  return tokens;
}

export function validateCliSnippet(rawCmd) {
  const cleaned = rawCmd.replace(/\\\s*\n\s*/g, ' ').replace(/`\s*\n\s*/g, ' ').trim();
  const tokens = tokenizeCli(cleaned);
  if (tokens[0] !== 'shaft-cli') return {ok: true};
  if (tokens.length === 1) return {ok: true};

  const first = tokens[1];
  if (ROOT_FLAGS.has(first)) return {ok: true};
  if (first === '--stateless') {
    return {
      ok: false,
      reason: '`--stateless` must follow an in-process subcommand (`shaft-cli <subcommand> --stateless`), not precede it',
    };
  }
  if (first.startsWith('<') || first.includes('|')) {
    return {ok: true};
  }
  if (!VALID_SUBCOMMANDS.has(first)) {
    return {ok: false, reason: `Unknown shaft-cli subcommand "${first}"`};
  }

  const rest = tokens.slice(2);
  if (rest.includes('--stateless') && !STATELESS_SUBCOMMANDS.has(first)) {
    return {
      ok: false,
      reason: `Subcommand "${first}" does not support --stateless (use --stdio-ok or --session)`,
    };
  }
  if ((first === 'heal' || first === 'healer') && rest.includes('--apply')) {
    return {
      ok: false,
      reason: '`shaft-cli heal --apply` is a removed pre-v2 flag; use `healer propose ...`',
    };
  }
  if (first === 'doctor') {
    const hasPlaceholder = rest.some((t) => t.startsWith('<') || t.includes('|'));
    const action = rest.find((t) => !t.startsWith('-') && !t.includes('=') && !t.startsWith('<') && !t.includes('|'));
    if (!action && !hasPlaceholder && rest.some((t) => t === '--json' || t === '--stdio-ok')) {
      return {
        ok: false,
        reason: '`shaft-cli doctor` requires an action (e.g. `shaft-cli doctor env --stdio-ok --json`)',
      };
    }
    if (action && !VALID_DOCTOR_ACTIONS.has(action)) {
      return {ok: false, reason: `Unknown shaft-cli doctor action "${action}"`};
    }
  }
  if (first === 'call') {
    const toolName = rest.find((t) => !t.startsWith('-') && !t.includes('=')) || '';
    if (/^(?:playwright_|natural_act$)/.test(toolName)) {
      return {
        ok: false,
        reason: `Pre-v2 MCP tool "${toolName}" was removed in shaft-mcp v2`,
      };
    }
  }
  return {ok: true};
}

function extractCliInvocations(content, ext) {
  const candidates = [];
  if (ext === '.svg') {
    for (const m of content.matchAll(/<text[^>]*>([^<]+)<\/text>/g)) {
      const idx = m[1].indexOf('shaft-cli ');
      if (idx === -1) continue;
      const snippet = m[1].slice(idx).trim();
      const second = snippet.split(/\s+/)[1] || '';
      if (second && !PROSE_AFTER_CLI.has(second.replace(/[?.,:)]+$/, ''))) {
        candidates.push(snippet);
      }
    }
    return candidates;
  }

  if (ext === '.md' || ext === '.mdx') {
    for (const fence of content.matchAll(/```[^\n]*\n([\s\S]*?)```/g)) {
      const joined = fence[1].replace(/\\\s*\n/g, ' ').replace(/`\s*\n/g, ' ');
      for (const line of joined.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('shaft-cli ')) candidates.push(trimmed);
      }
    }
    for (const inline of content.matchAll(/`([^`\n]+)`/g)) {
      const trimmed = inline[1].trim();
      if (trimmed.startsWith('shaft-cli ')) {
        const second = trimmed.split(/\s+/)[1] || '';
        const secondClean = second.replace(/[?.,:)]+$/, '');
        if ((secondClean && !PROSE_AFTER_CLI.has(secondClean)) || trimmed.includes('--')) {
          candidates.push(trimmed);
        }
      }
    }
    return candidates;
  }

  for (const str of content.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*?shaft-cli [^'"`\n]+)\1/g)) {
    const text = str[2].trim();
    const idx = text.indexOf('shaft-cli ');
    if (idx === -1) continue;
    const sub = text.slice(idx).split(/&&|\|\||;|\n/)[0].trim();
    const second = sub.split(/\s+/)[1] || '';
    if (second && !PROSE_AFTER_CLI.has(second.replace(/[?.,:)]+$/, ''))) {
      candidates.push(sub);
    } else if (sub.includes('--')) {
      candidates.push(sub);
    }
  }
  return candidates;
}

function collectFiles(rootDir) {
  const roots = ['docs-shaft', 'docs-chaos', 'docs', 'blog', 'src', 'shared', 'static/img'];
  const exts = new Set(['.md', '.mdx', '.ts', '.tsx', '.js', '.mjs', '.svg']);
  const files = [];

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (exts.has(path.extname(entry.name))) files.push(full);
    }
  }

  for (const rel of roots) walk(path.join(rootDir, rel));
  for (const top of ['README.md', 'CONTRIBUTING.md']) {
    const full = path.join(rootDir, top);
    if (fs.existsSync(full)) files.push(full);
  }
  return files;
}

export function scanRepoCliParity(rootDir = ROOT) {
  const errors = [];
  let checkedSnippets = 0;

  for (const file of collectFiles(rootDir)) {
    const rel = path.relative(rootDir, file);
    const ext = path.extname(file);
    const text = fs.readFileSync(file, 'utf8');

    if (ARCHIVED_REPO_RE.test(text)) {
      errors.push(`${rel}: contains reference to archived repo (testng-archetype or using_SHAFT_Engine)`);
    }

    for (const snippet of extractCliInvocations(text, ext)) {
      checkedSnippets += 1;
      const res = validateCliSnippet(snippet);
      if (!res.ok) {
        errors.push(`${rel}: invalid snippet "${snippet}" -> ${res.reason}`);
      }
    }
  }

  return {ok: errors.length === 0, errors, checkedSnippets};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = scanRepoCliParity(ROOT);
  if (!result.ok) {
    console.error('CLI & archived-repo parity failures:\n' + result.errors.map((e) => `  - ${e}`).join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`CLI & archived-repo parity passed (${result.checkedSnippets} shaft-cli snippets checked).`);
  }
}
