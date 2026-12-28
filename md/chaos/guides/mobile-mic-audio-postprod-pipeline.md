# Mobile-Mic Studio Audio Post-Production Pipeline

Clean-room local Voice AutoEQ, speech-gated Bandwidth Extension, keep-music denoising, dialogue-gated LRA leveling, and CMX3600 EDL cutting across Chaos Engine, Chaos Cut, Chaos Control, Chaos Terminal, Chaos Hub, SHAFT Engine, Automatest, and One More Game.

Canonical HTML: https://docs.automatest.org/chaos/guides/mobile-mic-audio-postprod-pipeline
Hub Index: https://docs.automatest.org/llms.txt

# Mobile-Mic Studio Audio Post-Production Pipeline

> **Status:** Wave `AUP` runtime contracts described on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1326`](https://github.com/AutomatestHQ/chaos-engine/issues/1326) and [`AutomatestHQ/chaos-cut#75`](https://github.com/AutomatestHQ/chaos-cut/issues/75).

Wave `AUP` documents the clean-room, zero-cloud audio post-production architecture (`0` copied upstream source lines) for turning raw smartphone or lavalier speech into broadcast-ready tracks across **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **Chaos Terminal**, **Chaos Hub**, **SHAFT Engine**, **Automatest**, and **One More Game**.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/auphonic-cleanroom-audio-pipeline-dark.svg"
    alt="Mobile-Mic Studio Audio Post-Production Pipeline (Dark theme)"
    width="820"
    height="280"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '820px', height: 'auto'}}
  />
  <img
    src="/img/chaos/auphonic-cleanroom-audio-pipeline-light.svg"
    alt="Mobile-Mic Studio Audio Post-Production Pipeline (Light theme)"
    width="820"
    height="280"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '820px', height: 'auto'}}
  />
</figure>

## Planned Architectural Stages

1. **Raw Linear Capture (`Chaos Terminal` & `Chaos Control`)**: Targets Android `UNPROCESSED` / `VOICE_RECOGNITION` sources so handset AGC and hard noise gates never pump room tone prior to noise-print and STFT dereverb estimation.
2. **3-Class Keep-Music Routing & Session Bleed Cancellation (`Chaos Cut`)**: Separates `speech`, `speech_over_music`, `music`, and `noise_or_breath` windows so `DeepFilterNet3` (`0.5.6 -D --pf -a 24`) cleans presenter speech while preserving retro gameplay BGM, jingles, and earshot SFX, paired with multitrack Sync Tracks offset/PPM drift alignment.
3. **Mobile-Mic Voice AutoEQ & Voiced-Only Bandwidth Extension**: Balances spectral tilt, protects Arabic pharyngeals (`950–1850 Hz`), attenuates plosives, and synthesizes upper-band harmonic air up to `20 kHz` strictly on voiced speech frames (`<= +0.5 dB` unvoiced noise-floor invariance; `0.0 dB` boost target on unvoiced hiss).
4. **Dialogue-Gated LRA, Live-IDE Cut Guard & Formula v9.3 Linear Master (`Automatest`, `One More Game` & `SHAFT Engine`)**: Computes separate dialogue vs. music loudness (`-16.0 LUFS` vocal stem, `-25.0 LUFS` vocal pocket, `192 kHz` `alimiter level=0` to `-14.0 +/- 0.3 LUFS` and `TP <= -1.5 dBTP`), exports `CMX3600` `.edl` timelines, and converts destructive filler/cough cuts to `set_cuts_to_silence` during live IDE typing windows.

## Wave AUP Cross-Repository Contract Matrix

| Wave | Epic ID | Repository | Tracking Issue | Scope |
| :--- | :--- | :--- | :--- | :--- |
| Wave 1 | `[AUP-CE-E1]` | `AutomatestHQ/chaos-engine` | [`#1326`](https://github.com/AutomatestHQ/chaos-engine/issues/1326) | Scoped `<scope>:<slug>` SHA-256 preset registry & cloud-training firewall (`+0 B` L1) |
| Wave 1 | `[AUP-CUT-E1]` | `AutomatestHQ/chaos-cut` | [`#75`](https://github.com/AutomatestHQ/chaos-cut/issues/75) | Local DSP router, Voice AutoEQ, voiced-only BWE, bleed cancellation & EDL export |
| Wave 2 | `[AUP-OMG-E1]` | `AutomatestHQ/omg-brain` | [`#21`](https://github.com/AutomatestHQ/omg-brain/issues/21) | `One More Game` keep-music retro BGM/SFX overlay preset |
| Wave 2 | `[AUP-ATB-E1]` | `AutomatestHQ/automatest-brain` | [`#55`](https://github.com/AutomatestHQ/automatest-brain/issues/55) | `Automatest` course & live-IDE cut-sync overlay rules |
| Wave 2 | `[AUP-CTL-E1]` | `AutomatestHQ/chaos-control` | [`#239`](https://github.com/AutomatestHQ/chaos-control/issues/239) | Workstation capture guard & `HTTPS + HMAC-SHA256` webhook verifier |
| Wave 2 | `[AUP-SHF-E1]` | `AutomatestHQ/shaft` | [`#8671`](https://github.com/AutomatestHQ/shaft/issues/8671) | Pure-JDK media QA loudness, timbre, and EDL contract oracle |
| Wave 2 | `[AUP-CT-E1]` | `AutomatestHQ/chaos-terminal` | [`#225`](https://github.com/AutomatestHQ/chaos-terminal/issues/225) | Mobile phone-mic raw capture & `mTLS 1.3` (`<= 48 KiB`) HUD telemetry |
| Wave 2 | `[AUP-HUB-E1]` | `MohabMohie/chaos-hub` | [`#221`](https://github.com/MohabMohie/chaos-hub/issues/221) | `AG-UI 1.0` transcript & editable gain-curve review surface |
| Wave 3 | `[AUP-DOC-E1]` | `ShaftHQ/shafthq.github.io` | [`#1450`](https://github.com/ShaftHQ/shafthq.github.io/issues/1450) | Architecture documentation & zero-CLS dual-theme Caliber v2.0 SVGs |

## Cloud, Installer & Copyleft Firewalls

| Surface | Status | Policy |
| :--- | :--- | :--- |
| Cloud web-service audio uploads & model training | Blocked | Local execution only (local GPU `<= 4,740 MiB` VRAM + Cloud-VM CPU failover) |
| Remote `curl \| sh` CLI installers & unsigned `http://` webhooks | Blocked | SHA-256 `<scope>:<slug>` presets; `HTTPS + HMAC-SHA256 + timestamp + nonce` JSON webhooks |
| `auphonic/eyeD3` (`GPL-3.0`) & `auphonic/Yaafe` (`LGPL-3.0`) | Blocked | Copyleft firewalled (`0` GPL/LGPL runtime dependencies) |
| `DeepFilterNet 0.5.6` (`MIT OR Apache-2.0`), `ClearerVoice-Studio` (`Apache-2.0`), `resemble-enhance` (`MIT`) | Approved local | Permissive clean-room DSP/ML counterparts |

## Pipeline Target Profile (Wave AUP Contract)

Target contract values are tracked in `AutomatestHQ/chaos-engine#1326` and `AutomatestHQ/chaos-cut#75`:

```yaml
preset_id: "brand:voice_cleaner_keep_music"   # scoped <scope>:<slug>, SHA-256 pinned
cloud_upload: false
capture_source: "UNPROCESSED"                 # Android pre-AGC / noise-gate off
denoiser: "deep-filter 0.5.6 -D --pf -a 24"
voiced_bwe_hz: 20000                          # <= +0.5 dB unvoiced noise-floor change
loudness_targets:
  vocal_stem_lufs: -16.0
  vocal_pocket_lufs: -25.0
  master_integrated_lufs: -14.0               # +/- 0.3 LUFS tolerance
  true_peak_dbtp_max: -1.5                    # 192 kHz alimiter level=0
live_ide_cut_policy: "set_cuts_to_silence"
webhook_security: "HTTPS + HMAC-SHA256 + timestamp + nonce"
```

## Related

- [SFX sync and AV verification](/chaos/guides/sfx-sync-and-av-verification)
- [Local voice synthesis, dubbing autofit and provenance](/chaos/agents/local-voice-dubbing-and-provenance)
- [Content studio clean-room architecture](/chaos/guides/content-studio-cleanroom-architecture)
