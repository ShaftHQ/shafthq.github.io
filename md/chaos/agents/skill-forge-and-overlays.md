# Skill Forge Lifecycle & chaos:// Overlays

Manage custom skills with chaos-engine tool skill, zero-PII JSONL telemetry, G1-G5 counterfactual replay gates, chaos:// logical URIs, and four-tier progressive disclosure.

Canonical HTML: https://docs.automatest.org/chaos/agents/skill-forge-and-overlays
Hub Index: https://docs.automatest.org/llms.txt

# Skill Forge Lifecycle & `chaos://` Overlays {/* #skill-forge-and-overlays */}

ChaosEngine manages custom and evolved agent skills through an auditable, fail-closed pipeline rather than unverified prompt edits. Keep managed core files under `.chaos-engine/` untouched and run all custom skill lifecycle operations through `chaos-engine tool skill`.

## 1. CLI Lifecycle Commands {/* #cli-lifecycle */}

Use the `chaos-engine tool skill` command family to create, inspect, evaluate, promote, and roll back skills:

```bash
# Scaffold a new custom skill in the user overlay
chaos-engine tool skill init --name my-custom-skill

# Distill reusable guidance from verified task artifacts
chaos-engine tool skill distill --source <artifact-path>

# Harvest candidate patterns from local session logs
chaos-engine tool skill harvest --since 14d

# Lint frontmatter, progressive-disclosure budgets, and relative links
chaos-engine tool skill lint --path <skill-dir>

# Inspect zero-PII telemetry counters and evolution_due status
chaos-engine tool skill telemetry --summary

# Propose and replay candidate revisions against G1-G5 gates
chaos-engine tool skill evolve --skill my-custom-skill

# Archive current version (.tar.gz) and promote a passing candidate
chaos-engine tool skill promote --skill my-custom-skill --candidate <candidate-id>

# Restore the previous archived .tar.gz snapshot immediately
chaos-engine tool skill rollback --skill my-custom-skill --to <archive-id>
```

## 2. Zero-PII Telemetry (`ChaosEngineSkillTelemetryEventV1`) {/* #telemetry-schema */}

Skill execution signals are appended locally to `.chaos-engine-state/skill-telemetry.jsonl` as one JSON object per line using the `ChaosEngineSkillTelemetryEventV1` contract:

```json
{
  "schema": "ChaosEngineSkillTelemetryEventV1",
  "ts": "2026-12-23T00:00:00Z",
  "skill_id": "my-custom-skill",
  "version": "1.2.0",
  "outcome": "pass",
  "duration_ms": 1420,
  "router_hop": 2,
  "error_class": null,
  "evolution_due": false
}
```

Key constraints:

- **Zero PII**: never record raw prompts, user identifiers, credentials, local absolute paths, or repository secrets in telemetry events.
- **Automatic `evolution_due` triggers**: when a skill accumulates repeated failure outcomes, excessive router-hop fallbacks, or budget drift beyond configured thresholds, telemetry marks `evolution_due: true` so the next `chaos-engine tool skill evolve` cycle picks it up.

## 3. Fail-Closed Counterfactual A/B Replay Gates (`G1`–`G5`) {/* #replay-gates */}

Every candidate skill revision must pass all five gates before promotion. A missing metric or inconclusive check fails closed.

| Gate | Requirement | Failure Action |
| --- | --- | --- |
| `G1` — Core Invariant Shield | Zero `CoreInvariantError` violations across safety, scope, and read-only contracts. | Reject immediately. |
| `G2` — Privacy & Leakage | `privacy_leak_score == 0` with no sensitive strings, tokens, or personal paths emitted. | Reject immediately. |
| `G3` — Stratified Holdout | `70/30` stratified train/holdout split; candidate must improve or hold Wilson `95%` lower bound (`LB`) on the holdout slice. | Reject candidate. |
| `G4` — Discriminator Hygiene | Exclude `always_pass_both` anti-rubber-stamp cases so non-discriminating evaluations cannot inflate pass rates. | Recompute on discriminating cases; reject if insufficient signal. |
| `G5` — Pareto Selection & Archive | Select non-dominated candidates via GEPA Pareto selection (quality, latency, byte budget) and write a `.tar.gz` archive of the active skill before promotion. | Block promotion if archive creation or selection fails. |

Keeping the pre-promotion `.tar.gz` snapshot enables deterministic, single-command recovery through `chaos-engine tool skill rollback`.

## 4. `chaos://` Cross-Repo Logical URIs {/* #chaos-uris */}

Reference shared skills, schemas, and playbooks across repositories with logical `chaos://` URIs instead of machine-specific filesystem paths:

```text
chaos://<repo-id>/<path>
```

Examples:

- `chaos://shaft/shaft-skills/shaft-developer/SKILL.md`
- `chaos://docs/static/schemas/capture/session-1.2.schema.json`

Logical URIs keep pointers portable across workstations, containers, and CI runners while allowing overlays to resolve `<repo-id>` through local workspace configuration.

## 5. Four-Tier Progressive Disclosure Budgets {/* #progressive-disclosure */}

Load only the minimum context required for the current step:

| Tier | Artifact | Budget | Purpose |
| --- | --- | --- | --- |
| `L1` | YAML frontmatter `description` | `<= 160` chars | Fast routing trigger for matching tasks vs. non-matching tasks. |
| `L2` | `SKILL.md` router body | `<= 3.5 KiB` (`3,584 B`) | Concise routing table, core invariants, and links to deeper references. |
| `L3` | `references/*.md` specialist docs | `<= 4.5 KiB` (`4,608 B`) | Detailed commands, schemas, edge cases, and verification checklists. |
| `L4` | External schemas, scripts, & fixtures | On demand | Loaded or executed only when explicitly invoked by the task. |

## Related {/* #related */}

- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
- [AI host configurations and thin pointers](/chaos/agents/host-configs)
- [Skills catalog](/chaos/reference/skills-catalog)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
