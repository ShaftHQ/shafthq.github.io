# Skill Curation, Sentinel Outbound Governance & Conversational Paste Capsules

Architecture guide for Wave MSK clean-room skill curation, skills.sh YAML quoting, non-author verification, Sentinel scope guards, and 80-150 line conversational capsules.

Canonical HTML: https://docs.automatest.org/chaos/agents/skill-curation-sentinel-and-conversational-capsules
Hub Index: https://docs.automatest.org/llms.txt

# Skill Curation, Sentinel Outbound Governance & Conversational Paste Capsules

> **Status:** Wave `MSK` spans 9 repositories with `+0 B` L1 budget growth and `0` copied upstream lines. All eight upstream epics are merged, including `AutomatestHQ/shaft#8717` (PR `#8721`, `0913357880d6e0e4469dde289a897a39827d0bf1`).

This guide documents the Wave `MSK` clean-room architecture across **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **SHAFT Engine** (`shaft-mcp`), **Chaos Terminal**, **Automatest Brain**, **One More Game** (`OMG Brain`), **Chaos Hub**, and **`docs.automatest.org`**.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/skill-curator-sentinel-verifier-architecture-dark.svg"
    alt="Wave MSK Skill Curation, Sentinel Governance and Non-Author Verification Architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/skill-curator-sentinel-verifier-architecture-light.svg"
    alt="Wave MSK Skill Curation, Sentinel Governance and Non-Author Verification Architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Upstream Provenance & Firewalls

- `aicodedecode/awesome-muse-skills` (`main @ 89322dd`): MIT originals separated from curated imports. Enforces `UNDETERMINED_ORIGIN_IMPORT_BLOCKED` and `AFFILIATE_REFERRAL_FUNNEL_BLOCKED` (blocking `museaicodes.com`, `profitai.in`, `editpdf.profitai.in`, `3C77QC`, `N8DCUB`), and quotes YAML frontmatter scalars (including `description:` and leading YAML indicator characters) after stripping UTF-8 BOM to prevent silent `antfu/skills-cli` drops (`255/907`).
- Meta Muse architecture specification: System-isolated `Sentinel` outbound intent verification, per-connector access scopes (`DISABLED`, `READ_ONLY`, `DRAFT_ONLY`, `SEND_OR_MUTATE`), blind credential vault redaction, `MAX_APPROVALS = 1`, `AWAITING_OWNER_APPROVAL` scheduled holds, `AMBIGUOUS_TARGET_REFERENCE` fail-closed checks, and `AUTO_APPROVE_BYPASS_FORBIDDEN`.
- `reblox01/LearnMuse` (`master @ 6f1bea1`): Non-author verifier (`author_id != verifier_id`, closed verdicts `{VERIFIED, CANDIDATE, REJECTED, BLOCKED}`), 4-level coexistence routing (`PATCH_ACTIVE_SKILL -> PATCH_UMBRELLA_SKILL -> PATCH_REFERENCE_DOC -> CREATE_NEW_SKILL`), frozen retracted-diagnosis baseline audit, `2,200 / 1,375`-char summary budgets without truncating `MEMORY.md`, and `14d` stale / `30d` archive-never-delete curation (`pin`/`lock` immune, `deleted_count == 0`).

## Context-Aware Safety & Portability

- Ignores only `#`-comment placeholder lines (`EXAMPLE`, `PLACEHOLDER`, `YOUR_TOKEN`, `<TOKEN>`) inside closed code fences for `CREDENTIAL_EXFIL` and `WEBHOOK_EXFIL` patterns; `DESTRUCTIVE_RM`, `BASE64_EXEC`, and `PROMPT_INJECTION` always fail even inside code fences.
- Strips `${CLAUDE_PLUGIN_ROOT}/` prefixes during distillation for cross-tool portability.

## Conversational Paste Capsules

For chat-only models without local filesystem access, `compile_paste_capsule()` emits `80-150` line, 5-section capsules with local file paths redacted to `<REDACTED_PATH>`; callers run `strip_claude_plugin_root()` / `scan_skill_safety()` first when removing `${CLAUDE_PLUGIN_ROOT}/` prefixes.

## Wave MSK Repository Delivery Matrix

| Seq | Code | Repository | Epic | Status |
| --- | --- | --- | --- | --- |
| 01/09 | `MSK-CE-E1` | `AutomatestHQ/chaos-engine` | `#1366` | Merged (PR `#1370`, `c145694aff`) |
| 02/09 | `MSK-CUT-E1` | `AutomatestHQ/chaos-cut` | `#100` | Merged (PR `#102`, `5e419c0c9e`) |
| 03/09 | `MSK-CTL-E1` | `AutomatestHQ/chaos-control` | `#275` | Merged (PR `#278`, `0269e0ca7c`) |
| 04/09 | `MSK-SHF-E1` | `AutomatestHQ/shaft` | `#8717` | Merged (PR `#8721`, `0913357880`) |
| 05/09 | `MSK-CT-E1` | `AutomatestHQ/chaos-terminal` | `#255` | Merged (PR `#259`, `91c10bbff4`) |
| 06/09 | `MSK-ATB-E1` | `AutomatestHQ/automatest-brain` | `#87` | Merged (PR `#89`, `70a463cc9e`) |
| 07/09 | `MSK-OMG-E1` | `AutomatestHQ/omg-brain` | `#41` | Merged (PR `#43`, `b70a8a2103`) |
| 08/09 | `MSK-HUB-E1` | Chaos Hub control plane | Private | Implemented (self-hosted control plane) |
| 09/09 | `MSK-DOC-E1` | `ShaftHQ/shafthq.github.io` | `#1476` | This guide |

```json
{
  "wave": "MSK",
  "copiedUpstreamLines": 0,
  "l1BudgetGrowthBytes": 0,
  "connectorScopeLadder": ["DISABLED", "READ_ONLY", "DRAFT_ONLY", "SEND_OR_MUTATE"],
  "coexistenceActions": [
    "PATCH_ACTIVE_SKILL",
    "PATCH_UMBRELLA_SKILL",
    "PATCH_REFERENCE_DOC",
    "CREATE_NEW_SKILL"
  ],
  "maxApprovals": 1,
  "curatorPolicy": {
    "staleDays": 14,
    "archiveDays": 30,
    "deletedCount": 0,
    "selfVerifyAllowed": false
  },
  "pasteCapsule": {
    "minLines": 80,
    "maxLines": 150,
    "sections": 5
  },
  "firewalls": [
    "UNDETERMINED_ORIGIN_IMPORT_BLOCKED",
    "AFFILIATE_REFERRAL_FUNNEL_BLOCKED",
    "AUTO_APPROVE_BYPASS_FORBIDDEN",
    "AWAITING_OWNER_APPROVAL",
    "AMBIGUOUS_TARGET_REFERENCE"
  ]
}
```

## Related

- [Core skills catalog](/chaos/reference/skills-catalog)
- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
- [Meta Muse host guide](/chaos/hosts/meta-muse)
- [Kid-Safe Game Synthesis and SHAFT Engine Oracles](/chaos/agents/kid-safe-game-synthesis-and-shaft-oracles)
