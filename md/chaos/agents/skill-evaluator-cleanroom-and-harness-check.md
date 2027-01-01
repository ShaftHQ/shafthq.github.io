# SkillEvaluator Clean-Room and 15-Host HarnessCheck

Clean-room 3-tier skill evaluation pipeline, 15-host HarnessCheck strict exit contracts, 149-skill and 100-catalog empirical RSI benchmarks, and ADR-SKE-001..005 governance.

Canonical HTML: https://docs.automatest.org/chaos/agents/skill-evaluator-cleanroom-and-harness-check
Hub Index: https://docs.automatest.org/llms.txt

# SkillEvaluator Clean-Room and 15-Host HarnessCheck

Wave `SKE` specifies a zero-egress, clean-room 3-tier skill evaluation pipeline across 10 repositories with strict unique-key YAML parsing, 15-host `HarnessCheck` limits, offline 4-gram collision checks, rootless `bwrap --unshare-net` execution, and Hesterberg paired-bootstrap statistics (`+0` third-party runtime dependencies, `+0 B` L1 budget growth).

:::info Status
The Wave `SKE` evaluation and corpus-RSI modules documented on this page (`ADR-SKE-001` through `ADR-SKE-005`) are tracked in upstream epics [`AutomatestHQ/chaos-engine#1505`](https://github.com/AutomatestHQ/chaos-engine/issues/1505), [`AutomatestHQ/chaos-cut#170`](https://github.com/AutomatestHQ/chaos-cut/issues/170), [`AutomatestHQ/chaos-control#420`](https://github.com/AutomatestHQ/chaos-control/issues/420), [`AutomatestHQ/shaft#8876`](https://github.com/AutomatestHQ/shaft/issues/8876), [`AutomatestHQ/chaos-terminal#376`](https://github.com/AutomatestHQ/chaos-terminal/issues/376), and [`AutomatestHQ/chaos-vr#146`](https://github.com/AutomatestHQ/chaos-vr/issues/146).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/ske-three-tier-eval-light.svg"
    alt="Wave SKE Three-Tier Clean-Room SkillEvaluator Architecture (light)"
    className="caliber-only-light"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    src="/img/chaos/ske-three-tier-eval-dark.svg"
    alt="Wave SKE Three-Tier Clean-Room SkillEvaluator Architecture (dark)"
    className="caliber-only-dark"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
</figure>

## 15-Host Empirical Constraints

Under `--strict-harness`, any `not_loaded` host exits `1` and any `degraded` host exits `2`, closing upstream exit-`0` blind spots while enforcing a single unique-key YAML parser across every tier:

| Host | Primary Limit | Strict Exit on Violation |
| :--- | :--- | :--- |
| `claude-code` | `1,536` code points / `64 KB` / `2,500` lines | `2` degraded |
| `codex` | `1,024` code points + `agents/openai.yaml` / `64 KB` | `2` degraded |
| `copilot-cli` | `1,024` UTF-16 desc / `32` skills / `64`-char MCP tool cap | `2` degraded |
| `hermes` | `57`-char trigger prefix / `4`-dir layout | `2` degraded |
| `openclaw` | `64 KB` body cap | `2` degraded |
| `opencode` | `51.2 KB` / `2,000` lines | `2` degraded |
| `pi` | Ancestor/DMI drop guard / `64 KB` | `2` degraded |
| `gemini-cli` | `64 KB` body cap | `2` degraded |
| `antigravity` | `64 KB` body cap | `2` degraded |
| `cursor` | `64 KB` body cap | `2` degraded |
| `grok-build-1.0.77` | `64 KB` body cap | `2` degraded |
| `grok-bot` | `64 KB` body cap | `2` degraded |
| `openbot-sqlite` | `64 KB` body cap | `2` degraded |
| `aider` | `64 KB` body cap | `2` degraded |
| `gemini-app-zip` | `<= 88` ZIP entries | `1` not_loaded |

## 10-Surface SPDX & Zero-Egress Firewall

Wave `SKE` allows clean-room conceptual adoption from permissive specs (`Apache-2.0`, `MIT`, `Unicode-3.0`) with `0` copied upstream lines and hard-firewalls external daemons, copyleft registries, and cloud egress:

- **Hard-Firewalled**: `Semgrep` (`LGPL-2.1` + proprietary registry), `psycopg` (`LGPL-3.0-only` Postgres store), privileged `docker.sock` (`Harbor`), external `NeMo Gym` rollouts, `build.nvidia.com` cloud embedding APIs, and unpinned `npx skills add` downloads.
- **Clean-Room Replacements**: Pure-stdlib AST/UTS #39 zero-width & bidi scanner, offline shingled 4-gram Jaccard (`>= 0.18`, `>= 50` shared 4-grams) + TF-IDF decoy trigger matrix (`>= 0.30`), rootless `bwrap --unshare-net` confinement (`<= 4,740 MiB` workstation shared VRAM ceiling), Hesterberg Student-`t` ABBA paired bootstrap + `CE-EPOCH` 90% compaction canary, and zero-Postgres `cas://sha256/<64hex>` + SARIF `2.1.0` ratchets.

## 149-Skill & 100-Catalog Empirical RSI Snapshot

| Cohort | Baseline | Post-RSI Target | Remediation |
| :--- | :--- | :--- | :--- |
| Full 5-repo on-disk corpus (`149` `SKILL.md`) | Mean `82.9`, `144/149` (`96.6%`) `7/7 Load` | `149/149` (`100.0%`) `15/15 Load` | De-nest 4 wrapper layouts (`NESTED_SKILL_COLLISION` / `1,374 -> <= 88` ZIP entries) and add `agents/openai.yaml` (`allow_implicit_invocation: false`) |
| Copilot CLI catalog (`74` Chaos Cut skills) | `74` `CP-LIST-BUDGET` hits (`42` truncated) | `0` `CP-LIST-BUDGET` hits | Partition into 3 `<= 32`-skill domain packs (`23 / 24 / 27`) |
| YAML scalars & outer quotes (`100` `user:*`) | `3` block-scalar drops; `59/100` outer-quoted; `20/100 > 200` UTF-16 | `0` `CP/OW-DESC-ESCAPED` hits | Flatten `>`/`>-` scalars, strip outer quotes, enforce `<= 57`-char trigger prefix |
| Bottom-10 skills RSI cohort | Mean `77.0` (`Grade C`), `0/10` `Grade A` | Mean `94.5` (`Grade A`), `10/10` `Grade A` | Add `metadata.{author,tags}`, front-loaded triggers, and validation blocks (`+0 B` L1) |
| Tier-2 overlap pair (`avatar-pixel-companion` / `brand-kit-manifest`) | `339` shared 4-grams (`Jaccard = 0.1854`), `15,288 B` | `46` shared 4-grams (`Jaccard = 0.0314`), `10,907 B` | Single-source sprite contract (`-86.4%` 4-grams, `-676` tokens) + `51.2 KB`/`64 KB` splitters |

## Governance Decisions (`ADR-SKE-001` .. `ADR-SKE-005`)

- **`ADR-SKE-001` Frontmatter Portability**: Single-line unquoted descriptions, `<= 57`-char trigger verbs, `<= 200` UTF-16 units, `"Do not use for..."` negative triggers on pairs `>= 0.25` TF-IDF cosine, and `<= 88`-entry clean ZIP bundles.
- **`ADR-SKE-002` Topological Delivery**: Strict 5-wave 24-edge DAG ordering across all 10 repositories with `--merge` on `AutomatestHQ/docs`.
- **`ADR-SKE-003` Corpus RSI & Domain Packs**: `<= 32`-skill Copilot packs, `<= 64`-char MCP tool names across all `215` `shaft-mcp` tools, and `0` `NESTED_SKILL_COLLISION` or `DMI_IGNORED` flags.
- **`ADR-SKE-004` Private Bundle Export & SARIF Ratchet**: Pre-seal `chaoscontrol-skill-sync-bundle/v1` export from workstation to Drive plus `report-diff --fail-on-new` (`score >= 85.0`, `not_loaded == 0`, `degraded == 0`, `Jaccard < 0.18`).
- **`ADR-SKE-005` Zero Untracked Local Skills (`ZERO_UNTRACKED_LOCAL_SKILLS`)**: `1-to-1` upstream repository parity for every active user skill with daily drift detection.

## Evaluation Contract Example

```json
{
  "wave": "SKE",
  "strictHarnessExitCodes": {
    "pass": 0,
    "notLoaded": 1,
    "degraded": 2
  },
  "tier1": {
    "uniqueYamlKeys": true,
    "minQualityScore": 70,
    "sarifRatchetFloor": 85.0,
    "maxCopilotPackSkills": 32,
    "maxGeminiZipEntries": 88
  },
  "tier2": {
    "shingleSize": 4,
    "jaccardThreshold": 0.18,
    "minSharedNgrams": 50,
    "tfidfCollisionThreshold": 0.30
  },
  "tier3": {
    "sandbox": "bwrap --unshare-net",
    "bootstrap": "hesterberg-student-t-abba",
    "minLift": 0.05,
    "compactionCanary": "CE-EPOCH-90pct"
  }
}
```

## Related

- [Skill Authoring & Sync](/chaos/agents/skill-authoring-and-sync)
- [Skill Invocation & Verification](/chaos/agents/skill-invocation-and-verification)
- [Skill Curation Sentinel & Conversational Capsules](/chaos/agents/skill-curation-sentinel-and-conversational-capsules)
- [Mechanical Done Gate & Test Integrity](/chaos/agents/mechanical-done-gate-and-test-integrity)
