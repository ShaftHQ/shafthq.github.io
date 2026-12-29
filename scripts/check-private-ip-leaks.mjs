#!/usr/bin/env node
/**
 * Permanent CI leak guard for private ChaosHub IP in public docs.
 * Pure Node ESM, zero external dependencies, zero allowlists.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DOCS_ROOTS = ['docs-chaos', 'docs-shaft'];

export const LEAK_RULES = [
  {
    id: 'private-repo-slug',
    re: /MohabMohie\/chaos-hub/gi,
  },
  {
    id: 'chaoshub-internal-path',
    re: /chaoshub\/(?:api|app|core|db|models|services|schemas|workers|routes|middleware|security|migrations)\/[A-Za-z0-9_./-]+/gi,
  },
  {
    id: 'chaoshub-py-file',
    re: /chaoshub\/[A-Za-z0-9_./-]*\.py\b/gi,
  },
  {
    id: 'chaoshub-dotted-module',
    re: /\bchaoshub\.(?:api|app|core|db|models|services|schemas|workers|routes|middleware|security)\.[A-Za-z0-9_.]+\b/gi,
  },
  {
    id: 'private-migration-file',
    re: /(?:migrations|alembic)\/\d{2,4}_[a-z0-9_]+\.sql\b|\b0\d{2,3}_[a-z0-9_]+\.sql\b|\b0(?:1[3-9]|2[0-4])_[a-z][a-z0-9_]+\b/gi,
  },
  {
    id: 'private-migration-number',
    re: /\bmigrations?\s+`?0\d{2,3}`?(?![0-9A-Za-z_])/gi,
  },
  {
    id: 'internal-v1-path',
    re: /\/internal\/v1\//gi,
  },
  {
    id: 'private-guide-doc',
    re: /\b(?:WEB-GOVERNANCE-CONSOLE-GUIDE|MOBILE-COMPANION-AND-SEALED-PAIRING-GUIDE)\.md\b/gi,
  },
  {
    id: 'private-sql-or-module-name',
    re: /\b(?:cswsh_gate_events|media_render_receipts|loop_breaker_alerts|forbid_loop_breaker_alerts_mutation|session_shares|cedar_policy_decisions|durable_workflow_status|durable_operation_outputs|durable_queues?|team_act_cache|edit_format_yield_metrics|mobile_bridge_compat[a-z0-9_]*|seg_swarm_and_sarif_governance\.py|batch_a_governance\.py|batch_b_w6\.py|codegraph_telemetry_and_porc_guard\.py|icm_telemetry\.py|voice_studio_governance\.py|app\.org_id)\b/gi,
  },
];

export function scanContent(text, relPath = '<input>') {
  const findings = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const rule of LEAK_RULES) {
      rule.re.lastIndex = 0;
      let match;
      while ((match = rule.re.exec(line)) !== null) {
        findings.push({
          file: relPath,
          line: i + 1,
          rule: rule.id,
          match: match[0],
        });
      }
    }
  }
  return findings;
}

function walkDocFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkDocFiles(full));
    } else if (entry.isFile() && /\.(?:md|mdx)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

export function scanDocsRoots(rootDir) {
  const files = [];
  for (const relRoot of DOCS_ROOTS) {
    files.push(...walkDocFiles(path.join(rootDir, relRoot)));
  }
  files.sort();
  const findings = [];
  for (const filePath of files) {
    const relPath = path.relative(rootDir, filePath).split(path.sep).join('/');
    const text = fs.readFileSync(filePath, 'utf8');
    findings.push(...scanContent(text, relPath));
  }
  return { fileCount: files.length, findings };
}

function main() {
  const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const args = process.argv.slice(2);
  let rootDir = defaultRoot;
  if (args[0] === '--root' && args[1]) {
    rootDir = path.resolve(args[1]);
  } else if (args[0]) {
    rootDir = path.resolve(args[0]);
  }
  const { fileCount, findings } = scanDocsRoots(rootDir);
  if (findings.length > 0) {
    for (const f of findings) {
      console.error(`${f.file}:${f.line} [${f.rule}] ${f.match}`);
    }
    console.error(`Private IP leak check FAILED: ${findings.length} finding(s) across ${fileCount} doc file(s).`);
    process.exit(1);
  }
  console.log(`Private IP leak check passed: 0 findings across ${fileCount} doc file(s).`);
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main();
}
