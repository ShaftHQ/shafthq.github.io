# YouTube creator intelligence and 8-gate virality pipeline

Clean-room YouTube creator outlier analytics, zero-codegen Chaos Control telemetry broker, 5-pair Packaging-First gate, 8-gate SHIP/FIX/KILL virality pipeline, and SHAFT Engine shelf and squint QA oracle.

Canonical HTML: https://docs.automatest.org/chaos/agents/youtube-creator-intelligence-and-virality-gates
Hub Index: https://docs.automatest.org/llms.txt

# YouTube creator intelligence and 8-gate virality pipeline

> **Status:** Wave `YTS` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1333`](https://github.com/AutomatestHQ/chaos-engine/issues/1333) and [`AutomatestHQ/chaos-cut#81`](https://github.com/AutomatestHQ/chaos-cut/issues/81).

**Chaos Engine**, **Chaos Control**, **Chaos Cut**, **SHAFT Engine**, **Automatest**, and **One More Game** define a clean-room, zero-codegen YouTube creator intelligence and pre-publish virality pipeline (Wave `YTS`, `0` copied upstream lines). The architecture covers pre-production demand proof, packaging-first lock, retention-to-EDL correlation, and bilingual brand overlays. **Chaos Terminal** and **Chaos Hub** carry `0`-epic dispositions for Wave `YTS`.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/youtube-creator-virality-architecture-dark.svg"
    alt="YouTube creator intelligence and 8-gate virality pipeline (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/youtube-creator-virality-architecture-light.svg"
    alt="YouTube creator intelligence and 8-gate virality pipeline (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Planned architectural firewalls and statistical upgrades

1. **Zero-codegen read-only telemetry broker (`CE-YTS-CONNECT-001`):** Targets replacing browser-walked OAuth bypasses, unpinned `pip` installs, and dynamically generated pull scripts with the planned pure-stdlib `core/youtube_readonly_telemetry_broker.py` in **Chaos Control**. Enforces `MAX_APPROVALS = 1`, `0700`/`0600` `O_NOFOLLOW` secret confinement, pinned-IPv4 `GET`-only egress (`youtube.googleapis.com` and `youtubeanalytics.googleapis.com`), `10,000 units/day` quota accounting, and `< 48h` `NOT_RETURNED_48H_LAG` null-safe lag handling.
2. **Untrusted comment and competitor quarantine (`CE-YTS-INJECT-002`):** Scrubs Unicode BiDi directional overrides, ANSI escapes, `<system|tool_call|assistant|developer>` tags, and imperative override lines before viewer comments or competitor metadata reach any LLM skill.
3. **20-upload channel median and single-variable isolation:** Avoids arithmetic-mean skew (where one viral video hides format breakthroughs) by standardizing on the 20-upload channel median (`>= 3.0x` outlier, `< 0.5x` miss, `< 0.3x` plus `> 90d` unlist candidate), a top-20% publish bar, and single-variable A/B isolation (`topic | title | thumbnail | format | timing`).
4. **Formula v9.3 packaging-first, 8-gate `SHIP | FIX | KILL`, and retention-to-EDL correlation:** Requires 5 scored `Click x Deliver` title and thumbnail pairs (blocking repeated title words on thumbnails) before scripting. Evaluates 8 deterministic virality gates under `ADR-008` draft-only (`private_draft` / `unlisted`) ceilings and correlates 101-bin retention drops (`>= 5.0` percentage points) with Remotion static spans and `-16.0 LUFS` vocal / `-14.0 LUFS` (`<= -1.5 dBTP`) studio audio into frame-accurate `rehook_engine.py` EDL rows.

## Cross-repository module matrix

| Seq | Epic ID | Layer | Repository | Tracking Issue | Planned module / invariant |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 01 | `[YTS-CE-E1]` | Skill and outlier governance | `AutomatestHQ/chaos-engine` | [`#1333`](https://github.com/AutomatestHQ/chaos-engine/issues/1333) | `youtube_creator_skill_governor.py` (`+0 B` L1, CPython 3.14 stdlib) |
| 02 | `[YTS-CUT-E1]` | Studio packaging and EDL | `AutomatestHQ/chaos-cut` | [`#81`](https://github.com/AutomatestHQ/chaos-cut/issues/81) | `youtube_packaging_virality_and_edl_correlator.py` (Formula v9.3) |
| 03 | `[YTS-OMG-E1]` | Gaming lore Shorts overlay | `AutomatestHQ/omg-brain` | [`#26`](https://github.com/AutomatestHQ/omg-brain/issues/26) | `overlays/omg_youtube_outliers_packaging_and_shorts_gate.py` (`1s` AR/EN pivot, `2s` `90%` swipe gate, **One More Game**) |
| 04 | `[YTS-ATB-E1]` | Technical buyer and course funnel | `AutomatestHQ/automatest-brain` | [`#62`](https://github.com/AutomatestHQ/automatest-brain/issues/62) | `overlays/automatest_youtube_lane_funnel_and_course_bridge.py` (pure-Selenium Udemy firewall, `60-90s` live-IDE STP, **Automatest**) |
| 05 | `[YTS-CTL-E1]` | Read-only telemetry broker | `AutomatestHQ/chaos-control` | [`#245`](https://github.com/AutomatestHQ/chaos-control/issues/245) | `youtube_readonly_telemetry_broker.py` (`MAX_APPROVALS = 1`) |
| 06 | `[YTS-SHF-E1]` | Shelf, BiDi, and squint QA oracle | `AutomatestHQ/shaft` | [`#8679`](https://github.com/AutomatestHQ/shaft/issues/8679) | `YouTubePackagingAndViralityOracle.java` (pure JDK 17, `+0` Maven deps) |
| 07 | `[YTS-DOC-E1]` | Docs portal and SVG | `ShaftHQ/shafthq.github.io` | [`#1456`](https://github.com/ShaftHQ/shafthq.github.io/issues/1456) | Portal guide and zero-CLS dual-theme SVGs |

## Target broker and gate contract (Wave YTS)

Check these invariants against [`AutomatestHQ/chaos-engine#1333`](https://github.com/AutomatestHQ/chaos-engine/issues/1333) and [`AutomatestHQ/chaos-control#245`](https://github.com/AutomatestHQ/chaos-control/issues/245) before running telemetry pulls:

```json
{
  "wave": "YTS",
  "status": "tracked",
  "broker_rule": "CE-YTS-CONNECT-001",
  "quarantine_rule": "CE-YTS-INJECT-002",
  "max_approvals": 1,
  "allowed_hosts": ["youtube.googleapis.com", "youtubeanalytics.googleapis.com"],
  "http_methods": ["GET"],
  "daily_quota_units": 10000,
  "lag_sentinel": "NOT_RETURNED_48H_LAG",
  "median_window_uploads": 20,
  "outlier_multiplier_min": 3.0,
  "publish_ceiling": "private_draft",
  "retention_cliff_pp_min": 5.0
}
```

## Related

- [Contrastive creative QC](/chaos/agents/contrastive-creative-qc)
- [Mobile-mic studio audio post-production pipeline](/chaos/guides/mobile-mic-audio-postprod-pipeline)
- [SFX sync and AV verification](/chaos/guides/sfx-sync-and-av-verification)
