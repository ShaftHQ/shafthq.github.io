#!/usr/bin/env node
/**
 * Permanent CI leak guard for private ChaosHub IP in public docs and Chaos SVGs.
 * Pure Node ESM, zero external dependencies, zero allowlists, fail-closed CLI.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SCAN_ROOTS = [
  { dir: 'docs-chaos', extRe: /\.(?:md|mdx)$/i },
  { dir: 'docs-shaft', extRe: /\.(?:md|mdx)$/i },
  { dir: 'static/img/chaos', extRe: /\.svg$/i },
];

export const DOCS_ROOTS = SCAN_ROOTS.map((entry) => entry.dir);

export const LEAK_RULES = [
  {
    id: 'private-repo-slug',
    re: /MohabMohie\/chaos-hub/gi,
  },
  {
    id: 'chaoshub-internal-path',
    re: /(?:chaoshub|src\/chaos_hub)\/(?:api|app|auth|cli|config|core|db|middleware|migrations|models|policy|routes|schemas|security|services|telemetry|utils|workers)\/[A-Za-z0-9_./-]+/gi,
  },
  {
    id: 'chaoshub-py-file',
    re: /(?:chaoshub|src\/chaos_hub)\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.py\b/gi,
  },
  {
    id: 'chaoshub-dotted-module',
    re: /\b(?:chaoshub|chaos_hub)\.(?:api|app|auth|cli|config|core|db|middleware|models|policy|routes|schemas|security|services|telemetry|utils|workers)\.[A-Za-z0-9_.]+\b/gi,
  },
  {
    id: 'private-migration-file',
    re: /(?:migrations|alembic)\/\d{2,4}_[a-z0-9_]+\.sql\b|\b0\d{2,3}_[a-z][a-z0-9_]+\.sql\b|\b0(?:0[1-9]|[1-9]\d)_[a-z][a-z0-9_]+\b/gi,
  },
  {
    id: 'private-migration-number',
    re: /\b(?:migrations?|mig)\s*(?:#|:|\*\*|`)?\s*0\d{2,3}(?![0-9A-Za-z_])/gi,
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
    id: 'unredacted-walkthrough-video-id',
    re: /\bJv2bl1OWyLs\b/g,
  },
  {
    id: 'private-sql-or-module-name',
    re: /\b(?:cswsh_gate_events|media_render_receipts|media_model_registry|factory_budget_envelopes|loop_breaker_alerts|forbid_loop_breaker_alerts_mutation|session_shares|cedar_policy_decisions|porc_policy_decisions|trg_porc_policy_decisions_[a-z_]+|trg_cedar_policy_decisions_[a-z_]+|sop_tag_artifacts|durable_workflow_status|durable_operation_outputs|durable_queues?|team_act_cache|edit_format_yield_metrics|mobile_bridge_compat[a-z0-9_]*|episodic_inferences|episodic_feedback_events|dicl_examples|eval_cache_entries|heal_ci_bench_verdicts|attention_inbox_events|signed_recipes|agent_snapshots|costorm_mindmaps|temporal_hybrid_memories|resource_fifo_leases|sub_recipes_depth|binder_chunk_bytes|agui_run_events|agui_state_snapshots|agui_runs|session_receipts|agui_pending_interrupts|mobile_approval_devices|audit_security_events|CHAOSHUB_DB_POOL_MAX|BoundedTelemetryWriter|assert_no_internal_path_override|_scan_recipe_manifest|_MAX_RECIPE_WALK_DEPTH|check_zero_pickle\.py|seg_swarm_and_sarif_governance\.py|batch_a_governance\.py|batch_b_w6\.py|codegraph_telemetry_and_porc_guard\.py|icm_telemetry\.py|voice_studio_governance\.py|app\.org_id)\b/gi,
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

function walkMatchingFiles(dir, extRe) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkMatchingFiles(full, extRe));
    } else if (entry.isFile() && extRe.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

export function scanDocsRoots(rootDir) {
  const files = [];
  for (const { dir, extRe } of SCAN_ROOTS) {
    files.push(...walkMatchingFiles(path.join(rootDir, dir), extRe));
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
  if (args.length > 0) {
    if (args[0] === '--root') {
      if (args.length !== 2 || !args[1] || args[1].startsWith('-')) {
        console.error('Private IP leak check FAILED: --root requires exactly one directory path.');
        process.exit(1);
      }
      rootDir = path.resolve(args[1]);
    } else if (args[0].startsWith('-')) {
      console.error(`Private IP leak check FAILED: unknown flag ${args[0]}.`);
      process.exit(1);
    } else if (args.length !== 1) {
      console.error(`Private IP leak check FAILED: unexpected extra arguments: ${args.slice(1).join(' ')}`);
      process.exit(1);
    } else {
      rootDir = path.resolve(args[0]);
    }
  }
  if (!fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) {
    console.error(`Private IP leak check FAILED: root directory does not exist: ${rootDir}`);
    process.exit(1);
  }
  const { fileCount, findings } = scanDocsRoots(rootDir);
  if (fileCount === 0) {
    console.error(`Private IP leak check FAILED: 0 scannable files found under ${rootDir}.`);
    process.exit(1);
  }
  if (findings.length > 0) {
    for (const f of findings) {
      console.error(`${f.file}:${f.line} [${f.rule}] ${f.match}`);
    }
    console.error(`Private IP leak check FAILED: ${findings.length} finding(s) across ${fileCount} file(s).`);
    process.exit(1);
  }
  console.log(`Private IP leak check passed: 0 findings across ${fileCount} file(s).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
