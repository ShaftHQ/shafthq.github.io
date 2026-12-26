# OmniVoice Persona & Smart Fit Dubbing Architecture

Clean-room local voice persona governance, token-shielded Smart Fit multilingual dubbing, chaptered M4B study guides, and triple-stack license firewalls across Chaos Engine, Chaos Cut, Chaos Control, Chaos Terminal, Chaos Hub, SHAFT Engine, Automatest, and One More Game.

Canonical HTML: https://docs.automatest.org/chaos/agents/omnivoice-persona-and-smartfit-dubbing
Hub Index: https://docs.automatest.org/llms.txt

# OmniVoice Persona & Smart Fit Dubbing Architecture

> **Status:** Wave `OVS` runtime contracts described on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1327`](https://github.com/AutomatestHQ/chaos-engine/issues/1327) and [`AutomatestHQ/chaos-cut#77`](https://github.com/AutomatestHQ/chaos-cut/issues/77).

This guide documents the clean-room architecture (`0` copied upstream source lines) for portable `.ovsvoice` personas, incremental multilingual dubbing, and offline MCP automation across **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **Chaos Terminal**, **Chaos Hub**, **SHAFT Engine**, **Automatest**, and **One More Game**.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/omnivoice-persona-smartfit-architecture-dark.svg"
    alt="OmniVoice Persona and Smart Fit Dubbing Architecture (Dark theme)"
    width="820"
    height="280"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '820px', height: 'auto'}}
  />
  <img
    src="/img/chaos/omnivoice-persona-smartfit-architecture-light.svg"
    alt="OmniVoice Persona and Smart Fit Dubbing Architecture (Light theme)"
    width="820"
    height="280"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '820px', height: 'auto'}}
  />
</figure>

## Triple-Stack License Firewall

Zero upstream lines are copied. Every commercial deliverable enforces the following license boundaries before synthesis or distribution:

| Component | Upstream License | Commercial Course / Fleet Status | Enforcement Rule |
| :--- | :--- | :--- | :--- |
| VoiceStudio (`debpalash/VoiceStudio`) | `AGPL-3.0-only` + closed-source Pro | Blocked | Clean-room re-implementation only |
| OmniVoice code (`k2-fsa/OmniVoice`) | `Apache-2.0` | Reference only | No copied source lines |
| OmniVoice pretrained weights | `CC-BY-NC` (per `#60` / `#258`) | Blocked on paid deliverables | Allowed only when tagged `internal_non_commercial_preview` |
| `bosonai/higgs-audio-v2-tokenizer` | Boson Higgs Audio 2 + Meta Llama 3 | Capped at `100,000` annual active users (AAU) | Cumulative fleet metering in **Chaos Hub** |

## Nine-Epic Wave OVS Module Matrix

| Seq | Epic ID | Repository | Tracking Issue | Scope |
| :--- | :--- | :--- | :--- | :--- |
| 01 / 09 | `[OVS-CE-E1]` | `AutomatestHQ/chaos-engine` | [`#1327`](https://github.com/AutomatestHQ/chaos-engine/issues/1327) | Offline `.ovsvoice` persona, triple-stack SPDX & zero-hang runtime governor |
| 02 / 09 | `[OVS-CUT-E1]` | `AutomatestHQ/chaos-cut` | [`#77`](https://github.com/AutomatestHQ/chaos-cut/issues/77) | Smart Fit timing, karaoke `.ass` export, and AudioSeal gate |
| 03 / 09 | `[OVS-OMG-E1]` | `AutomatestHQ/omg-brain` | [`#22`](https://github.com/AutomatestHQ/omg-brain/issues/22) | **One More Game** voiceover and dual-track captions |
| 04 / 09 | `[OVS-ATB-E1]` | `AutomatestHQ/automatest-brain` | [`#56`](https://github.com/AutomatestHQ/automatest-brain/issues/56) | **Automatest** course token shielding, incremental redub, and `.m4b` manifest |
| 05 / 09 | `[OVS-CTL-E1]` | `AutomatestHQ/chaos-control` | [`#241`](https://github.com/AutomatestHQ/chaos-control/issues/241) | Offline local-voice dispatch and MCP policy |
| 06 / 09 | `[OVS-SHF-E1]` | `AutomatestHQ/shaft` | [`#8673`](https://github.com/AutomatestHQ/shaft/issues/8673) | Pure-JDK **SHAFT Engine** verification fixtures |
| 07 / 09 | `[OVS-CT-E1]` | `AutomatestHQ/chaos-terminal` | [`#227`](https://github.com/AutomatestHQ/chaos-terminal/issues/227) | Local voice studio CLI/TUI status and telemetry |
| 08 / 09 | `[OVS-HUB-E1]` | `MohabMohie/chaos-hub` | [`#223`](https://github.com/MohabMohie/chaos-hub/issues/223) | `.ovsvoice` fleet compliance, MCP recipes, and AG-UI ledger |
| 09 / 09 | `[OVS-DOC-E1]` | `ShaftHQ/shafthq.github.io` | [`#1452`](https://github.com/ShaftHQ/shafthq.github.io/issues/1452) | Architecture documentation and zero-CLS dual-theme Caliber v2.0 SVGs |

## Planned Key Contracts

- **Token shielding (`Automatest`)**: Targets CLI flags (`--release 17`), filenames (`pom.xml`, `report.pdf`), URLs, Maven coordinates, and semver tokens (`v9.4.2`) to prevent sentence-boundary splits while expanding Romance ordinals (`1.º`, `2ª`, `1°`) and dates (`le 1 mai`, `1 de maio`).
- **Incremental lecture redub & `.m4b`**: Content-addressed keys `(chapter_id, cue_id, text_sha256, consistent_ref_clip_sha256)` are specified to re-render only modified lines with a consistent speaker anchor, outputting dual-track MP4 (`Original` + localized dub + `.vtt`/`.srt`) and chapter-indexed `.m4b` study guides.
- **Fleet compliance & MCP recipes (`Chaos Hub`)**: Specifies 3-part consent verification, AudioSeal preview watermarking (`409` on unmarked preview-only shares), `destructiveHint: false`, `openWorldHint: false`, and offline-only translation routes inside MCP recipes.
- **Restart-persistent zero-PII attention (`AG-UI 1.0`)**: Tracks `untranslated_line_ids`, `overrun_cutoff_line_ids`, `unspoken_line_ids`, and `retried_passage_ids` without exposing speaker PII.

## Redub Cache Key & Attention Contract (Wave OVS Spec)

Contract schemas are tracked in `AutomatestHQ/chaos-engine#1327` and `MohabMohie/chaos-hub#223`:

```json
{
  "cache_key": ["chapter_id", "cue_id", "text_sha256", "consistent_ref_clip_sha256"],
  "mcp_annotations": { "destructiveHint": false, "openWorldHint": false },
  "agui_attention": {
    "untranslated_line_ids": [],
    "overrun_cutoff_line_ids": [],
    "unspoken_line_ids": [],
    "retried_passage_ids": []
  },
  "weight_usage_tag": "internal_non_commercial_preview"
}
```

## Related

- [Local voice synthesis, dubbing autofit and provenance](/chaos/agents/local-voice-dubbing-and-provenance)
- [Model weights SPDX governance](/chaos/governance/model-weights-spdx)
- [Mobile-mic studio audio post-production pipeline](/chaos/guides/mobile-mic-audio-postprod-pipeline)
