# Mobile reference-reel animated video task pipeline

Clean-room mobile Tap-Task reference-reel style extraction, multilingual Whisper word alignment, deterministic HTML and Remotion animation, and static-proven FFmpeg mastering across Chaos Engine, Chaos Cut, Automatest, and One More Game.

Canonical HTML: https://docs.automatest.org/chaos/guides/mobile-reference-reel-video-task-pipeline
Hub Index: https://docs.automatest.org/llms.txt

# Mobile reference-reel animated video task pipeline

> **Status:** Wave `HFW` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1329`](https://github.com/AutomatestHQ/chaos-engine/issues/1329) and [`AutomatestHQ/chaos-cut#78`](https://github.com/AutomatestHQ/chaos-cut/issues/78).

Dispatching animated technical deep-dives and gaming Shorts from a phone needs only 2 to 3 reference reels and one concise topic prompt when backed by local workstation governance. Across **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **Chaos Terminal**, **Chaos Hub**, **SHAFT Engine**, **Automatest**, and **One More Game**, Wave `HFW` replaces cloud credit lock-in and phone-home skill telemetry with four clean-room stages (`0` copied upstream source lines).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/mobile-reference-reel-task-pipeline-dark.svg"
    alt="Mobile reference-reel animated video task pipeline (Dark theme)"
    width="820"
    height="280"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '820px', height: 'auto'}}
  />
  <img
    src="/img/chaos/mobile-reference-reel-task-pipeline-light.svg"
    alt="Mobile reference-reel animated video task pipeline (Light theme)"
    width="820"
    height="280"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '820px', height: 'auto'}}
  />
</figure>

## Planned architectural stages

1. **Mobile Tap-Task ingress and detached worker supervision (`Chaos Terminal` and `Chaos Control`):** Packages 2 to 3 reference reels and one topic prompt into `<= 48 KiB` mTLS 1.3 frames, strips GPS and QuickTime location metadata on ingest, blocks third-party skill telemetry and cloud billing prompts, and binds headless render workers to `RENDER_OWNER_PID` inside the `<= 4,740 MiB` workstation VRAM ceiling.
2. **Consensus `VIDEO.md` extraction and multilingual Whisper guard (`Chaos Engine` and `Chaos Cut`):** Compiles a `<= 12 KiB` layered `VIDEO.md` brief capturing median hook window, cut cadence, 3-band audio reactivity, and burned-in subtitle crop exclusions. Enforces zero-impersonation brand rules, blocks `.en` Whisper silent-translation traps on Egyptian Arabic and English speech, and terminates finished caption spans with `opacity: 0` and `visibility: hidden` at `group.end`.
3. **File-derived storyboard gate, word-strike cuts, and long-form scaling (`Chaos Hub`, `Automatest`, and `One More Game`):** Derives live board state directly from on-disk stage files, presents a pre-render `keeps_from_references` versus `changes_for_originality` brief, projects transcript word-strike cuts through AG-UI 1.0 `STATE_DELTA` with `whole_gesture` atomic rollback, and scales `>90s` zoom and callout density for 16:9 courses (`660 -> 165` zooms and `1,320 -> 330` callouts at 30 minutes, `120s/180s` chapter cards, `240s` windows with `8s` overlap).
4. **Static `animation-map`, FFmpeg `prove` gate, and driftless master (`SHAFT Engine` and `Chaos Cut`):** Audits paused-start deterministic timelines, dead zones (`> 1.0s`), pacing bounds, bounding-box collisions (`data-track-kind="captions"` exemptions), `bt2020c -> bt2020nc` HDR fallback (`hdr_colour_label_guessed`), perceptual `--smaller` SSIM quality knees, IEEE-754 `9007199254740 s` millisecond limits, and picture-copy plus `30ms`-faded audio joins mastered to Formula v9.3 (`-14.0 +/- 0.3 LUFS`, `TP <= -1.5 dBTP`).

## Wave HFW cross-repository contract matrix

| Wave | Epic ID | Repository | Tracking Issue | Scope |
| :--- | :--- | :--- | :--- | :--- |
| Wave 1 | `[HFW-CE-E1]` | `AutomatestHQ/chaos-engine` | [`#1329`](https://github.com/AutomatestHQ/chaos-engine/issues/1329) | Foundation skill, consensus rules, and telemetry firewall |
| Wave 1 | `[HFW-CUT-E1]` | `AutomatestHQ/chaos-cut` | [`#78`](https://github.com/AutomatestHQ/chaos-cut/issues/78) | Consensus style, Whisper non-`.en` guard, and render engine |
| Wave 2 | `[HFW-OMG-E1]` | `AutomatestHQ/omg-brain` | [`#23`](https://github.com/AutomatestHQ/omg-brain/issues/23) | **One More Game** reference-reel brand spoke |
| Wave 2 | `[HFW-ATB-E1]` | `AutomatestHQ/automatest-brain` | [`#59`](https://github.com/AutomatestHQ/automatest-brain/issues/59) | **Automatest** deep-dive and course overlay spoke |
| Wave 2 | `[HFW-CTL-E1]` | `AutomatestHQ/chaos-control` | [`#242`](https://github.com/AutomatestHQ/chaos-control/issues/242) | Zero-popup mobile ingress and `RENDER_OWNER_PID` governor |
| Wave 2 | `[HFW-SHF-E1]` | `AutomatestHQ/shaft` | [`#8675`](https://github.com/AutomatestHQ/shaft/issues/8675) | Timeline and FFmpeg contract oracle |
| Wave 2 | `[HFW-CT-E1]` | `AutomatestHQ/chaos-terminal` | [`#229`](https://github.com/AutomatestHQ/chaos-terminal/issues/229) | Mobile Tap-Task dispatcher and HUD spoke |
| Wave 2 | `[HFW-HUB-E1]` | `MohabMohie/chaos-hub` | [`#224`](https://github.com/MohabMohie/chaos-hub/issues/224) | AG-UI 1.0 storyboard gate and word-strike cut spoke |
| Wave 3 | `[HFW-DOC-E1]` | `ShaftHQ/shafthq.github.io` | [`#1453`](https://github.com/ShaftHQ/shafthq.github.io/issues/1453) | Portal architecture guide and zero-CLS dual-theme SVGs |

## Upstream clean-room and firewall matrix

| Reference | License | Disposition | Rule |
| :--- | :--- | :--- | :--- |
| `heygen-com/hyperframes` (`v0.10.66..v0.10.72`) | `Apache-2.0` | Concepts only; cloud firewalled | Blocks `events --skill=*` telemetry, Pro billing gates, and cloud render |
| `kajisho5/ffmpeg-skill` (`v5.0.0..v5.1.0`) | `MIT` | Clean-room counterpart | Pre-execution `prove`, SSIM knee search, subtitle crop exclusion, parallel caption merge |
| `JuneYaooo/rea-video` | `Apache-2.0` | Clean-room counterpart | Layered `VIDEO.md` digest extended to 2 to 3 reel median consensus; sponsors blocked |
| `sanky369/yt-hyperframes-agent`, `NousResearch/hermes-agent` | `MIT` | Clean-room counterpart | Non-impersonation cards, `>90s` density scaling, non-`.en` Whisper guard, `group.end` hide |
| `browser-use/video-use` | `MIT` | Clean-room counterpart | `<= 12 KiB` transcript-first layer and `30ms` fades; cloud Scribe replaced by local Whisper |
| `OpenMontageInc/OpenMontage` | `AGPL-3.0` | Blocked | Zero copied lines, plugins, or prompt ingestion |
| `anubhavg-icpl/vibe` (`whisper-expert`) | `CC-BY-NC-SA-4.0` | Blocked | Zero copied lines, plugins, or prompt ingestion |

## Target pipeline profile (Wave HFW contract)

Verify these contract defaults against [`AutomatestHQ/chaos-engine#1329`](https://github.com/AutomatestHQ/chaos-engine/issues/1329) and [`AutomatestHQ/chaos-cut#78`](https://github.com/AutomatestHQ/chaos-cut/issues/78) before enabling a spoke:

```yaml
wave: HFW
status: tracked
mtls_frame_max_kib: 48
strip_gps_metadata: true
render_owner_pid_bound: true
vram_ceiling_mib: 4740
video_md_max_kib: 12
whisper_model: "faster-whisper large-v3-turbo"
block_en_only_whisper_on_multilingual: true
caption_group_end_css: "opacity: 0; visibility: hidden;"
hdr_fallback: "bt2020c -> bt2020nc"
audio_boundary_fade_ms: 30
master_targets:
  integrated_lufs: -14.0      # +/- 0.3 LUFS
  true_peak_dbtp_max: -1.5
telemetry_phone_home: false
cloud_render: false
```

## Related

- [Programmatic video and keyframe engines](/chaos/guides/programmatic-video-and-keyframe-engines)
- [Mobile-mic studio audio post-production pipeline](/chaos/guides/mobile-mic-audio-postprod-pipeline)
- [Content studio clean-room architecture](/chaos/guides/content-studio-cleanroom-architecture)
