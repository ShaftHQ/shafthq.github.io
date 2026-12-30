#!/usr/bin/env node
/**
 * Permanent CI IP boundary firewall for private ChaosHub/internal IP across
 * public docs, SVGs, components, worker/functions, static assets, and built site outputs.
 * Pure Node ESM, zero external dependencies, zero allowlists, fail-closed CLI.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SCAN_ROOTS = [
  { dir: 'docs-chaos', extRe: /\.(?:md|mdx|json|txt|ya?ml|svg)$/i },
  { dir: 'docs-shaft', extRe: /\.(?:md|mdx|json|txt|ya?ml|svg)$/i },
  { dir: 'docs', extRe: /\.(?:md|mdx|json|txt|ya?ml|svg)$/i },
  { dir: 'blog', extRe: /\.(?:md|mdx|json|txt|ya?ml|svg)$/i },
  { dir: 'src', extRe: /\.(?:js|jsx|ts|tsx|mjs|cjs|mts|cts|json|css|md|mdx|svg|html|txt|ya?ml)$/i },
  { dir: 'worker', extRe: /\.(?:js|mjs|cjs|ts|json)$/i },
  { dir: 'functions', extRe: /\.(?:js|mjs|cjs|ts|json)$/i },
  { dir: 'shared', extRe: /\.(?:js|mjs|cjs|ts|json)$/i },
  {
    dir: 'static',
    extRe:
      /\.(?:svg|json|txt|md|mdx|xml|html|js|mjs|cjs|css|sh|ps1|bat|cmd|sql|py|toml|env|csv|ini|conf|webmanifest|ya?ml)$|\.env\.[a-z0-9._-]+$|^(?:_headers|_redirects|install)$/i,
  },
];

export const BUILD_FILE_EXT_RE =
  /\.(?:html|js|mjs|cjs|json|svg|txt|md|mdx|xml|css|sh|ps1|bat|cmd|sql|py|toml|env|csv|ini|conf|map|webmanifest|ya?ml)$|\.env\.[a-z0-9._-]+$|^(?:_headers|_redirects|install)$/i;

export const DOCS_ROOTS = SCAN_ROOTS.map((entry) => entry.dir);

const SPKI_PIN_SOURCE =
  '(?<![A-Za-z0-9])(?:[a-z0-9]+_)?spki(?:_?(?:pin|hash|sha256))?\\s*=\\s*[\'"]?(?:sha256\\/)?(?!([A-Za-z0-9+_\\/-])\\1{42}(?:=?)(?![A-Za-z0-9+_\\/-]))[A-Za-z0-9+_\\/-]{43}=?(?![A-Za-z0-9+_\\/-])' +
  '|\\bpin-sha256\\s*=\\s*[\'"](?!([A-Za-z0-9+\\/])\\2{42}=)[A-Za-z0-9+\\/]{43}=[\'"]' +
  '|[\'"](?:[a-z0-9]+_)?spki(?:_?(?:pin|hash|sha256))?[\'"]\\s*:\\s*[\'"](?:sha256\\/)?(?!([A-Za-z0-9+_\\/-])\\3{42}=?[\'"])[A-Za-z0-9+_\\/-]{43}=?[\'"]' +
  '|(?:^|[\\s,{])(?:[a-z0-9]+_)?spki(?:_?(?:pin|hash|sha256))?\\s*:\\s*[\'"]?(?:sha256\\/)?(?!([A-Za-z0-9+_\\/-])\\4{42}=?(?![A-Za-z0-9+_\\/-]))[A-Za-z0-9+_\\/-]{43}=?(?![A-Za-z0-9+_\\/-])' +
  '|--(?:[a-z0-9]+-)?spki(?:-(?:pin|hash|sha256))?(?:\\s+|=)[\'"]?(?:sha256\\/)?(?!([A-Za-z0-9+_\\/-])\\5{42}=?(?![A-Za-z0-9+_\\/-]))[A-Za-z0-9+_\\/-]{43}=?(?![A-Za-z0-9+_\\/-])';

const RULE_DEFS = Object.freeze([
  Object.freeze({
    id: 'private-repo-slug',
    source: 'MohabMohie[\\\\/](?:chaos-hub|hrsd-automation-tests)\\b',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'chaosgauge-private-repo',
    source: '(?:ShaftHQ[\\\\/])?Chaos[-_]?Gauge[-_]private\\b',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'chaosgauge-holdout-dir',
    source: '(?<![A-Za-z0-9])gauge[-_]holdouts?(?:[\\\\/]|(?![A-Za-z0-9_-]))',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'chaosgauge-private-task-id',
    source: '(?<![A-Za-z0-9])chaosgauge-(?:[a-z0-9_-]+-)?private-\\d{1,4}(?!\\d)',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'chaosgauge-opaque-receipt',
    source: '\\bopaque[_-]receipt\\.jsonl?\\b',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'chaoshub-internal-path',
    source:
      '(?:chaoshub|(?:src[\\\\/])?chaos[_-]hub)[\\\\/](?:api|app|auth|cli|config|core|db|middleware|migrations|models|policy|routes|schemas|security|services|telemetry|utils|workers)[\\\\/][A-Za-z0-9_.\\/-]+',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'chaoshub-py-file',
    source: '(?:chaoshub|(?:src[\\\\/])?chaos[_-]hub)[\\\\/](?:[A-Za-z0-9_.-]+[\\\\/])*[A-Za-z0-9_.-]+\\.py\\b',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'chaoshub-dotted-module',
    source:
      '\\b(?:chaoshub|chaos_hub)\\.(?:api|app|auth|cli|config|core|db|middleware|migrations|models|policy|routes|schemas|security|services|telemetry|utils|workers)\\.[A-Za-z0-9_.]+\\b',
    flags: 'gi',
  }),
  Object.freeze({
    id: 'private-migration-file',
    source:
      '(?:migrations|alembic)[\\\\/]\\d{2,4}_[a-z0-9_]+\\.(?:sql|py)\\b|\\b0\\d{2,3}_[a-z][a-z0-9_]+\\.(?:sql|py)\\b|\\b0(?:0[1-9]|[1-9]\\d)_[a-z][a-z0-9_]+\\b|\\b0\\d{3}_[a-z][a-z0-9_]+\\b',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'private-migration-number',
    source: '\\b(?:migrations?|mig)\\s*(?:(?:#|:|\\*\\*|`)\\s*){0,3}0\\d{2,3}(?![0-9A-Za-z_])',
    flags: 'gi',
  }),
  Object.freeze({
    id: 'internal-v1-path',
    source: '[\\\\/](?:internal[\\\\/](?:v\\d+|admin|debug|metrics)|api[\\\\/]internal)[\\\\/]',
    flags: 'gi',
  }),
  Object.freeze({
    id: 'private-guide-doc',
    source: '\\b(?:WEB-GOVERNANCE-CONSOLE-GUIDE|MOBILE-COMPANION-AND-SEALED-PAIRING-GUIDE)\\.md\\b',
    flags: 'gi',
  }),
  Object.freeze({
    id: 'unredacted-walkthrough-video-id',
    source: '\\bJv2bl1OWyLs\\b',
    flags: 'g',
  }),
  Object.freeze({
    id: 'operational-tunnel-domain',
    source: '\\b[a-z0-9][a-z0-9-]*\\.(?:cfargotunnel|trycloudflare)\\.com\\b',
    flags: 'gi',
  }),
  Object.freeze({
    id: 'cloudflared-tunnel-token',
    source: '\\beyJhIjoi[A-Za-z0-9_-]{20,}\\b|--cloudflared-token(?:\\s+|=)[\'"]?(?!<)[A-Za-z0-9_.+\\/-]{16,}',
    flags: 'gi',
  }),
  Object.freeze({
    id: 'operational-spki-pin',
    source: SPKI_PIN_SOURCE,
    flags: 'gi',
    multiline: true,
  }),
  Object.freeze({
    id: 'pairing-uri-embedded-secret',
    source:
      'chaoshub:\\/\\/pair\\/?(?=[?#])[^\\s"\'<>]{0,512}?(?:[?&#]|&amp;)[A-Za-z0-9_-]*(?:token|bearer|secret|password|pass|jwt|hmac|api[-_]?key|private[-_]?key|auth|sig|session|cred)=',
    flags: 'gi',
    crossLine: true,
  }),
  Object.freeze({
    id: 'private-sql-or-module-name',
    source:
      '\\b(?:cswsh_gate_events|media_render_receipts|media_model_registry|factory_budget_envelopes|loop_breaker_alerts|forbid_loop_breaker_alerts_mutation|session_shares|cedar_policy_decisions|porc_policy_decisions|trg_porc_policy_decisions_[a-z_]+|trg_cedar_policy_decisions_[a-z_]+|sop_tag_artifacts|durable_workflow_status|durable_operation_outputs|durable_queues?|team_act_cache|edit_format_yield_metrics|mobile_bridge_compat[a-z0-9_]*|episodic_inferences|episodic_feedback_events|dicl_examples|eval_cache_entries|heal_ci_bench_verdicts|attention_inbox_events|signed_recipes|agent_snapshots|costorm_mindmaps|temporal_hybrid_memories|resource_fifo_leases|sub_recipes_depth|binder_chunk_bytes|agui_run_events|agui_state_snapshots|agui_runs|session_receipts|agui_pending_interrupts|mobile_approval_devices|audit_security_events|CHAOSHUB_DB_POOL_MAX|BoundedTelemetryWriter|assert_no_internal_path_override|_scan_recipe_manifest|_MAX_RECIPE_WALK_DEPTH|check_zero_pickle\\.py|seg_swarm_and_sarif_governance\\.py|batch_a_governance\\.py|batch_b_w6\\.py|codegraph_telemetry_and_porc_guard\\.py|icm_telemetry\\.py|voice_studio_governance\\.py|app\\.org_id)\\b',
    flags: 'gi',
    crossLine: true,
  }),
]);

export const LEAK_RULES = Object.freeze(
  RULE_DEFS.map((r) => Object.freeze({ id: r.id, re: new RegExp(r.source, r.flags) })),
);

const HTML_NAMED_ENTITIES = Object.freeze({
  sol: '/',
  bsol: '\\',
  colon: ':',
  amp: '&',
  quot: '"',
  apos: "'",
  equals: '=',
  quest: '?',
  lowbar: '_',
  period: '.',
  hyphen: '-',
  dash: '-',
  num: '#',
});

const INVISIBLE_FORMAT_RE = /[\u200B-\u200F\u2060\u034F\u180E\uFEFF\u00AD]/g;

const COMPILED_RULES = RULE_DEFS.map((r) => ({
  id: r.id,
  re: new RegExp(r.source, r.flags),
  multiline: Boolean(r.multiline),
  crossLine: Boolean(r.crossLine),
}));

function decodePrintableAsciiOnce(text) {
  let out = text.replace(INVISIBLE_FORMAT_RE, '').normalize('NFKC').replace(/\\\//g, '/');
  if (/\\(?:[ux]|0[4-7]|1[0-7])/i.test(out)) {
    out = out.replace(/\\(?:u00|x)([2-6][0-9a-fA-F]|7[0-9a-eA-E])/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    );
    out = out.replace(/\\u\{0*([2-6][0-9a-fA-F]|7[0-9a-eA-E])\}/gi, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    );
    out = out.replace(/\\(0[4-7][0-7]|1[0-6][0-7]|17[0-6])/g, (_, oct) => {
      const code = parseInt(oct, 8);
      return code >= 0x20 && code <= 0x7e ? String.fromCharCode(code) : `\\${oct}`;
    });
  }
  if (out.includes('&')) {
    out = out.replace(
      /&(?:#x0*([2-6][0-9a-fA-F]|7[0-9a-eA-E])(?:;|(?![0-9a-fA-F]))|#0*(3[2-9]|[4-9]\d|1[01]\d|12[0-6])(?:;|(?!\d))|(sol|bsol|colon|amp|quot|apos|equals|quest|lowbar|period|hyphen|dash|num);)/gi,
      (_, hex, dec, named) => {
        if (named) return HTML_NAMED_ENTITIES[named.toLowerCase()] || _;
        return String.fromCharCode(hex ? parseInt(hex, 16) : parseInt(dec, 10));
      },
    );
  }
  if (out.includes('%')) {
    out = out.replace(/%([2-6][0-9a-fA-F]|7[0-9a-eA-E])/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }
  return out;
}

function normalizeEncodedLine(line) {
  let prev = line;
  for (let pass = 0; pass < 5; pass += 1) {
    const next = decodePrintableAsciiOnce(prev);
    if (next === prev) break;
    prev = next;
  }
  return prev;
}

export function scanContent(text, relPath = '<input>') {
  const findings = [];
  const rawText = String(text || '');
  const lines = rawText.split(/\r?\n/);
  const seenKeys = new Set();

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const normLine = normalizeEncodedLine(rawLine);
    const variants = normLine === rawLine ? [rawLine] : [rawLine, normLine];
    for (const variant of variants) {
      for (const rule of COMPILED_RULES) {
        rule.re.lastIndex = 0;
        let match;
        while ((match = rule.re.exec(variant)) !== null) {
          const trimmed = match[0].trim();
          const key = `${i + 1}\0${rule.id}\0${trimmed}`;
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);
          findings.push({
            file: relPath,
            line: i + 1,
            rule: rule.id,
            match: trimmed,
          });
        }
      }
    }
  }

  // Catch multiline SPKI declarations (e.g. JSON `"spki":\n  "<43>"` or CLI `--spki\n  <43>`)
  // and cross-line split private slugs/holdouts/receipts (e.g. `MohabMohie/\nchaos-hub`).
  if (lines.length > 1) {
    const normLines = lines.map(normalizeEncodedLine);
    const normFull = normLines.join('\n');
    for (const rule of COMPILED_RULES.filter((r) => r.multiline)) {
      rule.re.lastIndex = 0;
      let match;
      while ((match = rule.re.exec(normFull)) !== null) {
        if (!match[0].includes('\n')) continue;
        const lineNum = normFull.slice(0, match.index).split('\n').length;
        const trimmed = match[0].replace(/\s+/g, ' ').trim();
        const key = `${lineNum}\0${rule.id}\0${trimmed}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        findings.push({
          file: relPath,
          line: lineNum,
          rule: rule.id,
          match: trimmed,
        });
      }
    }

    for (let i = 0; i < normLines.length - 1; i += 1) {
      const joined = `${normLines[i].trimEnd()}${normLines[i + 1].trimStart()}`;
      for (const rule of COMPILED_RULES.filter((r) => r.crossLine)) {
        rule.re.lastIndex = 0;
        let match;
        while ((match = rule.re.exec(joined)) !== null) {
          const boundary = normLines[i].trimEnd().length;
          const end = match.index + match[0].length;
          if (match.index >= boundary || end <= boundary) continue;
          const trimmed = match[0].trim();
          const key = `${i + 1}\0${rule.id}\0${trimmed}`;
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);
          findings.push({
            file: relPath,
            line: i + 1,
            rule: rule.id,
            match: trimmed,
          });
        }
      }
    }
  }

  return findings;
}

function walkMatchingFiles(dir, extRe, baseRealDir, visited = new Set(), symlinkErrors = []) {
  let lstat;
  try {
    lstat = fs.lstatSync(dir);
  } catch (err) {
    if (err?.code === 'ENOENT') return [];
    symlinkErrors.push({
      file: path.relative(baseRealDir, dir).split(path.sep).join('/') || '.',
      line: 1,
      rule: 'symlink-integrity',
      match: err.message,
    });
    return [];
  }

  let realDir;
  try {
    realDir = fs.realpathSync(dir);
  } catch (err) {
    symlinkErrors.push({
      file: path.relative(baseRealDir, dir).split(path.sep).join('/') || '.',
      line: 1,
      rule: lstat.isSymbolicLink() ? 'broken-symlink' : 'symlink-integrity',
      match: err.message,
    });
    return [];
  }
  if (realDir !== baseRealDir && !realDir.startsWith(baseRealDir + path.sep)) {
    symlinkErrors.push({
      file: path.relative(baseRealDir, dir).split(path.sep).join('/'),
      line: 1,
      rule: 'symlink-escape',
      match: realDir,
    });
    return [];
  }
  if (!fs.statSync(realDir).isDirectory()) return [];
  if (visited.has(realDir)) return [];
  visited.add(realDir);
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) {
      const rel = path.relative(baseRealDir, full).split(path.sep).join('/');
      let realTarget;
      let stat;
      try {
        realTarget = fs.realpathSync(full);
        stat = fs.statSync(realTarget);
      } catch (err) {
        symlinkErrors.push({
          file: rel,
          line: 1,
          rule: 'broken-symlink',
          match: err.message,
        });
        continue;
      }
      if (realTarget !== baseRealDir && !realTarget.startsWith(baseRealDir + path.sep)) {
        symlinkErrors.push({
          file: rel,
          line: 1,
          rule: 'symlink-escape',
          match: realTarget,
        });
        continue;
      }
      if (stat.isDirectory()) {
        out.push(...walkMatchingFiles(full, extRe, baseRealDir, visited, symlinkErrors));
      } else if (stat.isFile() && (extRe.test(entry.name) || extRe.test(path.basename(realTarget)))) {
        out.push(full);
      }
    } else if (entry.isDirectory()) {
      out.push(...walkMatchingFiles(full, extRe, baseRealDir, visited, symlinkErrors));
    } else if (entry.isFile() && extRe.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function scanFileList(baseDir, files, preFindings = []) {
  files.sort();
  const findings = [...preFindings];
  for (const filePath of files) {
    const relPath = path.relative(baseDir, filePath).split(path.sep).join('/');
    const text = fs.readFileSync(filePath, 'utf8');
    findings.push(...scanContent(text, relPath));
  }
  return { fileCount: files.length, findings };
}

export function scanDocsRoots(rootDir) {
  const realRoot = fs.realpathSync(rootDir);
  const files = [];
  const rootCounts = {};
  const symlinkErrors = [];
  for (const { dir, extRe } of SCAN_ROOTS) {
    const dirFiles = walkMatchingFiles(path.join(rootDir, dir), extRe, realRoot, new Set(), symlinkErrors);
    rootCounts[dir] = dirFiles.length;
    files.push(...dirFiles);
  }
  return { ...scanFileList(rootDir, files, symlinkErrors), rootCounts };
}

export function scanBuildDir(buildDir) {
  const realBuild = fs.realpathSync(buildDir);
  const symlinkErrors = [];
  const files = walkMatchingFiles(buildDir, BUILD_FILE_EXT_RE, realBuild, new Set(), symlinkErrors);
  return scanFileList(buildDir, files, symlinkErrors);
}

function parseCliArgs(args, defaultRoot) {
  let rootDir = null;
  let buildDir = null;
  let i = 0;
  while (i < args.length) {
    const arg = args[i];
    if (arg === '--root') {
      const next = args[i + 1];
      if (!next || next.startsWith('-') || rootDir !== null) {
        return { error: '--root requires exactly one directory path.' };
      }
      rootDir = path.resolve(next);
      i += 2;
    } else if (arg === '--build-dir') {
      const next = args[i + 1];
      if (!next || next.startsWith('-') || buildDir !== null) {
        return { error: '--build-dir requires exactly one directory path.' };
      }
      buildDir = path.resolve(next);
      i += 2;
    } else if (arg.startsWith('-')) {
      return { error: `unknown flag ${arg}.` };
    } else {
      if (rootDir !== null || buildDir !== null) {
        return { error: `unexpected extra arguments: ${args.slice(i).join(' ')}` };
      }
      rootDir = path.resolve(arg);
      i += 1;
    }
  }
  if (rootDir === null && buildDir === null) {
    rootDir = defaultRoot;
  }
  return { rootDir, buildDir };
}

function assertDirExists(dirPath, label) {
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    console.error(`Private IP leak check FAILED: ${label} directory does not exist: ${dirPath}`);
    process.exit(1);
  }
}

function main() {
  const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const parsed = parseCliArgs(process.argv.slice(2), defaultRoot);
  if (parsed.error) {
    console.error(`Private IP leak check FAILED: ${parsed.error}`);
    process.exit(1);
  }

  let totalFiles = 0;
  const allFindings = [];

  if (parsed.rootDir !== null) {
    assertDirExists(parsed.rootDir, 'root');
    const res = scanDocsRoots(parsed.rootDir);
    if (res.fileCount === 0 && res.findings.length === 0) {
      console.error(`Private IP leak check FAILED: 0 scannable files found under ${parsed.rootDir}.`);
      process.exit(1);
    }
    totalFiles += res.fileCount;
    allFindings.push(...res.findings);
  }

  if (parsed.buildDir !== null) {
    assertDirExists(parsed.buildDir, 'build');
    const res = scanBuildDir(parsed.buildDir);
    if (res.fileCount === 0 && res.findings.length === 0) {
      console.error(`Private IP leak check FAILED: 0 scannable files found under build dir ${parsed.buildDir}.`);
      process.exit(1);
    }
    totalFiles += res.fileCount;
    allFindings.push(...res.findings);
  }

  if (allFindings.length > 0) {
    for (const f of allFindings) {
      console.error(`${f.file}:${f.line} [${f.rule}] ${f.match}`);
    }
    console.error(`Private IP leak check FAILED: ${allFindings.length} finding(s) across ${totalFiles} file(s).`);
    process.exit(1);
  }
  console.log(`Private IP leak check passed: 0 findings across ${totalFiles} file(s).`);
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
