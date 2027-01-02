# Skills and Hooks Ecosystem Optimization (ADR-SKH-001..008)

Clean-room Wave SKH architecture covering 67/100 catalog packing (+0 B L1), 100% unquoted ADR-SKE frontmatter parity, 10-host hook hardening, post-mux echo gating, 4-private-repo signed Drive sync, and 7-hub .well-known/agent-skills/index.json discovery.

Canonical HTML: https://docs.automatest.org/chaos/agents/skills-and-hooks-ecosystem-optimization
Hub Index: https://docs.automatest.org/llms.txt

# Skills and Hooks Ecosystem Optimization (`ADR-SKH-001..008`)

Wave `SKH` (`ADR-SKH-001` through `ADR-SKH-008`) consolidates agentic skill packaging, frontmatter hygiene, 10-host hook hardening, `.grok`/`.claude`/`.githooks` secret posture, post-mux audio echo enforcement, 4-private-repo signed Drive sync, and 7-hub `agentskills.io` `discovery/0.2.0` indexing across eleven active repositories while keeping `+0 B` L1 `always-loaded-budget.json` (`7,083 B`), `+0 B` `src/css/tokens.css` (`2,965 B`), `+0` third-party runtime dependencies, and `MAX_APPROVALS = 1`.

:::info Status
Wave `SKH` spans eleven active ecosystem repositories tracked across [`AutomatestHQ/chaos-engine#1601`](https://github.com/AutomatestHQ/chaos-engine/issues/1601), [`AutomatestHQ/chaos-engine#1602`](https://github.com/AutomatestHQ/chaos-engine/issues/1602), [`AutomatestHQ/chaos-control#482`](https://github.com/AutomatestHQ/chaos-control/issues/482), [`AutomatestHQ/chaos-cut#219`](https://github.com/AutomatestHQ/chaos-cut/issues/219), [`AutomatestHQ/chaos-cut#220`](https://github.com/AutomatestHQ/chaos-cut/issues/220), [`AutomatestHQ/shaft#8969`](https://github.com/AutomatestHQ/shaft/issues/8969), [`AutomatestHQ/chaos-terminal#431`](https://github.com/AutomatestHQ/chaos-terminal/issues/431), [`AutomatestHQ/automatest-brain#245`](https://github.com/AutomatestHQ/automatest-brain/issues/245), [`AutomatestHQ/omg-brain#147`](https://github.com/AutomatestHQ/omg-brain/issues/147), [`AutomatestHQ/chaos-vr#189`](https://github.com/AutomatestHQ/chaos-vr/issues/189), and [`AutomatestHQ/docs#1604`](https://github.com/AutomatestHQ/docs/issues/1604). The private control-plane (`Chaos Hub (private control plane)`) and public-web (`Automatest Website (private repo)`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/skh-skills-hooks-architecture-light.svg"
    alt="Wave SKH 11-repository skill packing, 10-host hook hardening, and 7-hub well-known discovery architecture (Light)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/skh-skills-hooks-architecture-dark.svg"
    alt="Wave SKH 11-repository skill packing, 10-host hook hardening, and 7-hub well-known discovery architecture (Dark)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave SKH 67/100 catalog packing, 156/156 unquoted frontmatter and flat leaf discovery, 10-host hook hardening, and 7-hub /.well-known/agent-skills/index.json architecture (CLS = 0.000).</figcaption>
</figure>

## 1. Owner-Approved Decisions (`ADR-SKH-001` .. `ADR-SKH-008`)

| ADR ID | Scope | Architectural Contract | Quantitative Gate |
| :--- | :--- | :--- | :--- |
| `ADR-SKH-001` | User Catalog Packing (`100 -> 67`) | Reclaim saturated `100/100` catalog (`95` enabled + `5` disabled) to `67/100` (`33` free slots): remove `5` disabled reserve slots, pack `31` single-caller micro-skills into `12` multi-file `subskills/` routers, and promote `chaos-vr`, `mcp-governance`, and `automatest-docs`. | `<= 75` active slots (`67` target), `<= 88` entries/ZIP, `< 51.2 KB`/ref, `+0 B` L1 (`7,083 B`) |
| `ADR-SKH-002` | Corpus Frontmatter & Addon De-Nesting | Populate `metadata.{author,tags}` on `100%` of `SKILL.md` files, strip outer YAML quotes, flatten folded block scalars, cap descriptions at `<= 195` chars (`<= 57`-char action-verb lead + `"Do not use for..."` negative boundaries on `>= 0.25` TF-IDF cosine pairs), migrate manual-invocation policy to `agents/openai.yaml`, and replace `4` ancestor wrapper `SKILL.md` files with `addon.json` + leaf `skills/video-producer/SKILL.md`. | `15/15` host matrix `LOADED`, `0` `NESTED_SKILL_SKIPPED`, `0` outer quotes, Tier-1 `skill_lint --strict-v2 >= 85/100` |
| `ADR-SKH-003` | 10-Host Hook Hardening | Live `SKILL.md` frontmatter parser in `check_generator_drift.py`, Windows Store `WindowsApps\python*.exe` `exit 9009 -> py -3` fallback in `launch.py` and `win_hook.py`, `stop_hook_active <= 8` recursion cap in `continuation_gate.py`, session-bound SHA-256 read receipts (`entry_gate.py`), and OS p95 hook budgets (`linux: 28.0 ms`, `windows: 54.0 ms`, `macos: 34.0 ms`). | `0` cross-session receipt replays, `0` `Stop > 8` loops, `0` Win `9009` bypasses, `p95 <= baseline * 1.20` |
| `ADR-SKH-004` | Cross-Repo `.grok`, `.claude` & `.githooks` | Uniform `.grok/config.toml` (`respect_gitignore = true`, `worktree_inherits_main_approvals = false`, `[compat.claude] = false`, `[compat.cursor] = false`, secret `ignore_paths`), `.claude/settings.json` secret-deny globs, and `.githooks/pre-commit` (`skill_lint --strict-v2` + CWE-798 scan). | `0` `.grok`/`.claude` double-loads, `0` worktree approval leaks, `100%` secret-glob parity |
| `ADR-SKH-005` | Studio Post-Mux Echo Gate & 4-Gram Dedup | Add `shared/scripts/postmux_echo_gate.py` (`pause_tail_rms_dbfs <= -44.0 dBFS`, `early_to_late_drop_db >= 18.0 dB`, `TP <= -1.5 dBTP`), forbid unconditional `--allow-no-wpe` in `qa_gate.sh`, wire post-mux checks into `publish_gate.py`, deduplicate sprite tables (`Jaccard 0.1854 -> 0.0314`), and split `> 51.2 KB` references under `<= 24 KB`. | `max_fourgram_jaccard < 0.18`, `max_ref_bytes <= 51,200`, `100%` post-mux echo verification |
| `ADR-SKH-006` | 4-Private-Repo Signed Drive Skill-Sync Bus | Workstation `systemd --user` daily timer (`07:45`) plus git `post-commit` hook running `private_skill_bundle_exporter.py` and `private_bundle_preseal_hook.py` (`MAX_APPROVALS = 1`) for all 4 private repositories. | `4/4` private repos covered, ECDSA-P256 + SHA-256 pre-seal gate, `0` CWE-798 leaks |
| `ADR-SKH-007` | 7-Hub `.well-known` Discovery & Drift Purge | Expand `static/.well-known/agent-skills/index.json` (`0.2.0`) from `3` to `7` public hubs, author `skills/chaos-vr/SKILL.md`, refresh `shaft` `candidates.json` (`<= 90` days), deduplicate `7` mobile references, and retire legacy aliases and dead scripts. | `7/7` public hubs in `/.well-known/agent-skills/index.json`, `intake_age_days <= 90`, `0` dead scripts |
| `ADR-SKH-008` | 4-Wave Acyclic Delivery & Merge Policy | Deliver 13 file-disjoint PRs across 4 topological waves (`39/39` `addBlockedBy` edges, `2/2` `addSubIssue` edges), enforcing `--merge` commits on `AutomatestHQ/docs` (`allow_squash_merge: false`). | `0` cross-ticket file collisions, `--merge` verified on `main` |

## 2. Canonical 7-Hub `/.well-known/agent-skills/index.json` (`0.2.0`)

`docs.automatest.org` publishes deterministic `agentskills.io` `discovery/0.2.0` metadata emitted by `scripts/build-wellknown-skills.mjs` (`< 1 MiB` cap, symlink-rejected, SHA-256 verified):

| # | Skill Hub Slug | Canonical Repository | Canonical Source Path | Role |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `shaft-developer` | `AutomatestHQ/shaft` | `shaft-skills/shaft-developer/SKILL.md` | SHAFT Engine Java 25 and MCP/CLI specialist router |
| 2 | `chaos-engine` | `AutomatestHQ/chaos-engine` | `harness/skills/chaos-engine/SKILL.md` | Portable 10-host SDLC harness and Skill Forge router |
| 3 | `chaos-control` | `AutomatestHQ/chaos-control` | `skills/chaos-control/SKILL.md` | Multi-device execution contract (`ChaosEnvelope v3`, `MAX_APPROVALS = 1`) |
| 4 | `video-producer` | `AutomatestHQ/chaos-cut` | `skills/video-producer/SKILL.md` | Clean-room studio production, echo gating, and commercial-safe media router |
| 5 | `chaos-terminal` | `AutomatestHQ/chaos-terminal` | `skills/chaos-terminal/SKILL.md` | VT/escape safety, Pocket HUD, and `.grok`/`.claude` co-install isolation |
| 6 | `chaos-vr` | `AutomatestHQ/chaos-vr` | `skills/chaos-vr/SKILL.md` | Quest 3 comfort envelopes (`72/90/120 Hz`, `[0.45m, 2.50m]`) and COPPA zero-egress |
| 7 | `automatest-docs` | `AutomatestHQ/docs` | `static/.well-known/agent-skills/automatest-docs/SKILL.md` | Caliber v2.1 docs portal, dual-theme SVGs, and `llms.txt` token budget governance |

## 3. Eleven-Repository Wave SKH Delivery Ledger

| Slot | Key | Repository / Component | Wave | Key Enforced Invariant |
| :-: | :--- | :--- | :--- | :--- |
| `01/13` | `SKH-CE-E1` | `AutomatestHQ/chaos-engine` (`#1601`) | Wave 1 | `67/100` catalog packing, `ADR-SKE` frontmatter normalization, `addon.json` de-nesting |
| `02/13` | `SKH-CE-S1` | `AutomatestHQ/chaos-engine` (`#1602`) | Wave 1 | Win `9009 -> py -3`, `Stop <= 8`, session-bound read receipts (`#1586`), p95 hook budgets |
| `03/13` | `SKH-CTL-E1` | `AutomatestHQ/chaos-control` (`#482`) | Wave 1 | 4-private-repo signed Drive skill-sync scheduler (`07:45`) & `.grok` vault deny posture |
| `04/13` | `SKH-CUT-E1` | `AutomatestHQ/chaos-cut` (`#219`) | Wave 2 | Leaf `skills/video-producer/SKILL.md`, 4-gram dedup (`< 0.18`), `<= 24 KB` ref splits |
| `05/13` | `SKH-CUT-S1` | `AutomatestHQ/chaos-cut` (`#220`) | Wave 2 | `postmux_echo_gate.py` (`<= -44.0 dBFS`, `>= 18.0 dB`, `<= -1.5 dBTP`) in `qa_gate.sh` + `publish_gate.py` |
| `06/13` | `SKH-SHF-E1` | `AutomatestHQ/shaft` (`#8969`) | Wave 2 | Pure JDK 17 intake freshness oracle (`<= 90d`), negative triggers, mobile ref dedup |
| `07/13` | `SKH-HUB-E1` | Chaos Hub (private control plane) | Wave 2 | CAS SARIF `2.1.0` & AG-UI ecosystem ratchet (`<= 75` slots, `Tier-1 >= 85`, `15/15` hosts) |
| `08/13` | `SKH-CT-E1` | `AutomatestHQ/chaos-terminal` (`#431`) | Wave 3 | `.grok` `[compat.claude] = false` co-install isolation & `?1049h`-safe `SLOTS/LOAD/GROK` HUD |
| `09/13` | `SKH-ATB-E1` | `AutomatestHQ/automatest-brain` (`#245`) | Wave 3 | Brand/course overlay packing, retired token purge, Wave VSR & likeness pinning |
| `10/13` | `SKH-OMG-E1` | `AutomatestHQ/omg-brain` (`#147`) | Wave 3 | Retired alias purge, Formula v9.3 (`showSeriesSubtitle: false`, `<bdi dir="ltr">`) |
| `11/13` | `SKH-CVR-E1` | `AutomatestHQ/chaos-vr` (`#189`) | Wave 3 | First-class `skills/chaos-vr/SKILL.md` & comfort/COPPA safety gate |
| `12/13` | `SKH-WEB-E1` | Automatest Website (private repo) | Wave 3 | 4th private repo onboarding into signed Drive sync & White-Plate `CLS = 0.000` gate |
| `13/13` | `SKH-DOC-E1` | `AutomatestHQ/docs` (`#1604`) | Wave 4 | `7`-hub `/.well-known/agent-skills/index.json`, `ADR-SKH-001..008` guide & Caliber v2.1 SVGs |

## 4. Wave SKH Contract Example

```json
{
  "wave": "SKH",
  "adrs": ["ADR-SKH-001", "ADR-SKH-002", "ADR-SKH-003", "ADR-SKH-004", "ADR-SKH-005", "ADR-SKH-006", "ADR-SKH-007", "ADR-SKH-008"],
  "catalogPacking": {
    "targetActiveSlots": 67,
    "maxActiveSlotsRatchet": 75,
    "freeSlotsReclaimed": 33,
    "maxZipEntries": 88,
    "maxReferenceBytes": 51200,
    "l1AlwaysLoadedBytes": 7083,
    "l1DeltaBytes": 0
  },
  "hookHardening": {
    "win9009Fallback": ["py", "-3"],
    "maxStopHookRecursion": 8,
    "sessionBoundReceiptPrefix": "ce-skill-receipt-v2",
    "p95BaselinesMs": { "linux": 28.0, "windows": 54.0, "macos": 34.0 },
    "grokCompatClaude": false,
    "grokCompatCursor": false,
    "worktreeInheritsMainApprovals": false
  },
  "postmuxEchoGate": {
    "pauseTailRmsDbfsMax": -44.0,
    "earlyToLateDropDbMin": 18.0,
    "truePeakDbtpMax": -1.5,
    "maxFourgramJaccard": 0.18
  },
  "wellKnownDiscovery": {
    "schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    "hubCount": 7,
    "hubs": ["shaft-developer", "chaos-engine", "chaos-control", "video-producer", "chaos-terminal", "chaos-vr", "automatest-docs"]
  },
  "governance": {
    "privateSyncRepoCount": 4,
    "maxApprovals": 1,
    "tokensCssDeltaBytes": 0
  }
}
```

## Related

- [Skill Authoring and Sync](/chaos/agents/skill-authoring-and-sync)
- [Skill Forge and Overlays](/chaos/agents/skill-forge-and-overlays)
- [Skill Evaluator Clean-Room and Harness Check](/chaos/agents/skill-evaluator-cleanroom-and-harness-check)
- [Hooks and Lifecycle Reference](/chaos/reference/hooks-and-lifecycle)
