# Skill Forge lifecycle and chaos:// overlays

Manage custom skills with chaos-engine tool skill, zero-PII JSONL telemetry, G1-G5 counterfactual replay gates, chaos:// logical URIs, and four-tier progressive disclosure.

Canonical HTML: https://docs.automatest.org/chaos/agents/skill-forge-and-overlays
Hub Index: https://docs.automatest.org/llms.txt

# Skill Forge lifecycle and `chaos://` overlays {/* #skill-forge-and-overlays */}

Chaos Engine manages custom and evolved agent skills through an auditable, fail-closed pipeline rather than unverified prompt edits. Keep managed core files under `.chaos-engine/` untouched and run all custom skill lifecycle operations through `chaos-engine tool skill`.

## 1. CLI lifecycle commands {/* #cli-lifecycle */}

Use the `chaos-engine tool skill` command family (`harness/runtime/skill_forge.py`) to create, inspect, evaluate, promote, lock, and roll back skills:

```bash
# Scaffold a new custom skill in project or user overlay scope
chaos-engine tool skill init my-custom-skill --scope user --template workflow

# Distill reusable guidance from a verified local checkout with explicit SPDX license
chaos-engine tool skill distill --source ./path/to/pinned-checkout --slug my-custom-skill --spdx MIT

# Harvest candidate regression proposals from local telemetry logs
chaos-engine tool skill harvest --since-days 14 --min-runs 2

# Lint one skill by slug or the full catalog with strict v2 and placement checks
chaos-engine tool skill lint my-custom-skill --strict-v2 --enforce-placement
chaos-engine tool skill lint --all --strict-v2

# Inspect zero-PII telemetry counters and evolution_due status
chaos-engine tool skill telemetry my-custom-skill --json
chaos-engine tool skill telemetry --json --compact

# Propose and replay candidate revisions against G1-G5 gates
chaos-engine tool skill evolve my-custom-skill
chaos-engine tool skill evolve --due --model local

# Archive the active skill (.tar.gz) and promote a passing proposal ID
chaos-engine tool skill promote my-custom-skill --proposal my-custom-skill-abcd1234

# Restore the archived .tar.gz snapshot and tombstone the rolled-back candidate
chaos-engine tool skill rollback my-custom-skill --to <base-sha256>

# Search capabilities offline, reconcile skills-lock.json, or emit well-known index
chaos-engine tool skill find replay gates --limit 8
chaos-engine tool skill lock --verify --lock-file skills-lock.json
chaos-engine tool skill well-known --output static/.well-known/agent-skills/index.json
```

:::info
`distill --source` accepts a local checked-out directory or file for offline distillation. Passing an `http://` or `https://` URL fails closed unless pinned to a 40-hex commit (`@<40-hex>`) and checked out locally first.
:::

## 2. Zero-PII telemetry (`ChaosEngineSkillTelemetryEventV1`) {/* #telemetry-schema */}

Skill execution signals are appended locally with `0600` file permissions to `.chaos-engine-state/skill-telemetry.jsonl` as one JSON object per line (capped at `2 MiB` / `5,000` lines) using `ChaosEngineSkillTelemetryEventV1`:

```json
{
  "schema": "ChaosEngineSkillTelemetryEventV1",
  "ts": "2026-12-23T00:00:00Z",
  "slug": "my-custom-skill",
  "intent_fp": "a1b2c3d4e5f60718",
  "matched_tokens": ["skill", "replay", "gates"],
  "wrong_trigger": false,
  "two_strike": false,
  "gate_code": "",
  "l2_bytes_read": 2140,
  "outcome": "ok"
}
```

Key constraints:

- **Zero PII**: intents are hashed with a local per-project `.telemetry-salt` into a 16-hex `intent_fp`. Emails, secret tokens (`ghp_`, `sk-`, `AKIA`, JWTs), and long numeric identifiers are scrubbed before writing.
- **Automatic `evolution_due` triggers**: once a skill has at least `5` recorded uses, telemetry marks `evolution_due: true` when `wrong_trigger_rate > 0.15`, `two_strike_rate > 0.10`, any `gate_code` repeats `>= 2` times, or `l2_bytes_read > 3584`.

## 3. Fail-closed counterfactual A/B replay gates (`G1` to `G5`) {/* #replay-gates */}

Every candidate skill revision must pass all five gates before promotion. A missing metric or inconclusive check fails closed.

| Gate | Requirement | Failure Action |
| --- | --- | --- |
| `G1`: Core Invariant Shield | Zero `CoreInvariantError` violations across safety, scope, and read-only contracts. | Reject immediately. |
| `G2`: Privacy & Leakage | `privacy_leak_score == 0` with no sensitive strings, tokens, or personal paths emitted. | Reject immediately. |
| `G3`: Stratified Holdout | `70/30` stratified train/holdout split; candidate must improve or hold Wilson `95%` lower bound (`LB`) on the holdout slice. | Reject candidate. |
| `G4`: Discriminator Hygiene | Exclude `always_pass_both` anti-rubber-stamp cases so non-discriminating evaluations cannot inflate pass rates. | Recompute on discriminating cases; reject if insufficient signal. |
| `G5`: Pareto Selection & Archive | Select non-dominated candidates via `gepa_propose` (quality vs. token cost) and write a `.tar.gz` archive of the active skill before promotion. | Block promotion if archive creation or selection fails. |

Keeping the pre-promotion `.tar.gz` snapshot enables deterministic, single-command recovery through `chaos-engine tool skill rollback <slug>`, which also records the rolled-back `candidate_sha256` in tombstones so a bad revision is not silently re-promoted.

## 4. `chaos://` cross-repo logical URIs {/* #chaos-uris */}

Reference shared skills, schemas, and playbooks across repositories with logical `chaos://` URIs instead of machine-specific filesystem paths:

```text
chaos://<repo-id>/<path>
```

Examples:

- `chaos://shaft/shaft-skills/shaft-developer/SKILL.md`
- `chaos://docs/static/schemas/capture/session-1.2.schema.json`

Logical URIs keep pointers portable across workstations, containers, and CI runners while allowing overlays to resolve `<repo-id>` through local workspace configuration.

## 5. Four-tier progressive disclosure budgets {/* #progressive-disclosure */}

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

<!-- Synced against AutomatestHQ/chaos-engine harness/runtime/skill_forge.py @ 8f16642a477d -->
