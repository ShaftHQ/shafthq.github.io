# Full-Duplex Voice Harness, Visual-Context ASR & Disentangled TTS

Clean-room full-duplex foreground-background voice delegation, asymmetric 16k/24k PCM16LE barge-in, visual-context OCR hotword ASR, disentangled identity-style dubbing, and zero-egress biometric voice sovereignty across all 10 Chaos, SHAFT, Automatest, and One More Game repositories.

Canonical HTML: https://docs.automatest.org/chaos/agents/full-duplex-voice-visual-asr-and-disentangled-tts
Hub Index: https://docs.automatest.org/llms.txt

# Full-Duplex Voice Harness, Visual-Context ASR & Disentangled TTS

Agentic voice workflows require three speech primitives working concurrently without blocking background engineering tasks or leaking private speaker biometrics: a **full-duplex foreground-background voice harness**, **visual-context OCR-grounded ASR with speaker diarization**, and **disentangled identity-versus-style iso-duration TTS**. Wave `QA4` codifies clean-room protocols, contract oracles, and sovereignty firewalls across all 10 active repositories with `+0` third-party runtime dependencies and `0` copied upstream lines.

:::info Status
The Wave `QA4` runtime voice harness, OCR hotword compiler, and JDK 17 oracle modules documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1493`](https://github.com/AutomatestHQ/chaos-engine/issues/1493), [`AutomatestHQ/chaos-cut#164`](https://github.com/AutomatestHQ/chaos-cut/issues/164), [`AutomatestHQ/chaos-control#411`](https://github.com/AutomatestHQ/chaos-control/issues/411), [`AutomatestHQ/shaft#8860`](https://github.com/AutomatestHQ/shaft/issues/8860), [`AutomatestHQ/chaos-terminal#367`](https://github.com/AutomatestHQ/chaos-terminal/issues/367), and [`AutomatestHQ/chaos-vr#138`](https://github.com/AutomatestHQ/chaos-vr/issues/138).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/qwen-audio-4-cleanroom-pipeline-light.svg"
    alt="Wave QA4 Full-Duplex Voice Harness, Visual-Context ASR and Disentangled TTS Architecture (Light theme)"
    width="860"
    height="360"
    className="caliber-only-light"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    src="/img/chaos/qwen-audio-4-cleanroom-pipeline-dark.svg"
    alt="Wave QA4 Full-Duplex Voice Harness, Visual-Context ASR and Disentangled TTS Architecture (Dark theme)"
    width="860"
    height="360"
    className="caliber-only-dark"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave QA4 clean-room full-duplex voice, OCR hotword ASR, and disentangled TTS pipeline (CLS = 0.000).</figcaption>
</figure>

## Seven Clean-Room Speech and Sovereignty Laws

1. **Foreground-Background Voice Delegation (`delegation_id`)**: Foreground speech-to-speech interaction and mid-utterance barge-in run concurrently with long-running background `client` or `responses` tasks via non-blocking `thinking`, `instruction`, and `commentary` channels without cancelling active test or build jobs.
2. **Asymmetric `16 kHz` / `24 kHz` `PCM16LE` and Client-Side AEC Gate**: Live duplex sessions enforce `16 kHz` mono `PCM16LE` uplink (`640 B` / `20 ms`) paired with `24 kHz` mono `PCM16LE` downlink (`960 B` / `20 ms`), require active client-side echo cancellation and noise suppression before opening WebSocket/WebRTC media tracks, cancel TTS within `<= 20 ms` on SRR-verified user speech onset, and deduplicate dual-channel subtitles by `event_id`.
3. **Standby Wake-Deadlock Prevention and Two-Line-Item Cost Accounting**: Server-side paused sessions only wake on unmuted speech VAD onset (`!UNMUTE_TO_WAKE` alert in Chaos Terminal); approval holds drop to `$0.00` local holds rather than burning active or standby seconds, while accounting tracks both duplex duration (`3 s` minimum) and backend `responses` LLM token spend plus `CJK = 2x`, `Latin/Arabic = 1x`, `SSML = 0x` character billing.
4. **Local Visual-Context OCR Super-Hotword Compiler**: Closes the public HTTP visual-context gap by extracting slide, IDE AST, gameplay HUD, and VR gaze-cone identifiers locally into capped weight-`50` super-hotwords (`<= 50`) plus glossary terms (`<= 2,000`) and `<= 510 s` speech-boundary chunks while enforcing streaming `diarization` XOR `disfluency_removal` mutual exclusion.
5. **Disentangled Timbre/Prosody and Gap-First Iso-Duration Dubbing**: Separates vocal identity (`speaker_timbre`) from delivery (`speaker_prosody`, `prosody` vs `similarity` modes), enforces SSE streaming when `word_timestamp_enabled` is requested, absorbs dubbing deltas inside `0.88x..1.15x` inter-sentence gaps or native `duration` (`<= 60 s`) targets without destructive `atempo`, and requires `-16.0 LUFS` pre-mix `--studio-dereverb` into `-14.0 LUFS` (`<= -1.5 dBTP`) masters.
6. **Zero-Egress Biometric Sovereignty, ZDR Fail-Closed Routing and Wrapper Quarantine**: Private speaker references (`Voice P` `ref_t3_c011.wav`) remain permanently locked to local workstation execution (`<= 4,740 MiB` shared VRAM cap, `MIT` / `Apache-2.0` SPDX), ZDR-required sessions fail closed locally when cloud endpoints lack ZDR certification, `[411]` `target_model` binding and `24 h` batch URL expiry are enforced, and unofficial third-party credit-markup wrappers (`5x..7.5x` markup) are hard-blocked.
7. **Spatial VR HRTF Diarization and Acoustic Comfort**: Multi-speaker diarized streams map across `[-60 deg, +60 deg]` HRTF azimuth seats capped at `<= 82.0 dBA` (`<= -1.0 dBTP`) alongside Voxel Emerald (`#3C8527` / `#4ADE32`) diegetic HUD pills within `[0.45 m, 2.50 m]` vergence comfort depth.

## Ten-Repository Wave QA4 Architecture

| Slot | Repository | Epic Code | Responsibility |
| :--- | :--- | :--- | :--- |
| `01/10` | `AutomatestHQ/chaos-engine` | `QA4-CE-E1` | Full-duplex `delegation_id` harness governor, standby/two-line billing math, ZDR, wrapper quarantine, and Voice P sovereignty firewall (`+0 B` L1) |
| `02/10` | `AutomatestHQ/chaos-cut` | `QA4-CUT-E1` | Visual-context OCR super-hotword compiler, `510 s` chunker, diarization/acronym `<bdi dir="ltr">` refiner, and disentangled iso-duration dub planner |
| `03/10` | `AutomatestHQ/chaos-control` | `QA4-CTL-E1` | Asymmetric `16k`/`24k` `PCM16LE` & client-AEC guard, `<= 20 ms` SRR barge-in, `event_id` dedup, and `0 ms` Stop-Guide halt (`MAX_APPROVALS = 1`) |
| `04/10` | `AutomatestHQ/shaft` | `QA4-SHF-E1` | Pure-JDK 17 SHAFT MCP full-duplex FDB turn-taking, visual-hotword recall, monotonic diarization, and `CJK=2x / SSML=0x` contract oracle |
| `05/10` | `AutomatestHQ/chaos-terminal` | `QA4-CT-E1` | Pure-JDK 17 SIGWINCH-safe `?1049h` mobile HUD strip for parallel duplex voice, `delegation_id` progress, and `!UNMUTE_TO_WAKE` alerts |
| `06/10` | `AutomatestHQ/automatest-brain` | `QA4-ATB-E1` | Udemy Pure Selenium slide/IDE visual hotwords (`arz`/`en`), fixed `(?<!\w)` TTS lexicon, and Brand v1.1 `#FFFFFF` white-plate gate |
| `07/10` | `AutomatestHQ/omg-brain` | `QA4-OMG-E1` | Formula v9.3 `ColdOpen` PD-textlogo & moving gameplay lore hotwords, `SPEECH_S` gesture hold, and clean End Card gate |
| `08/10` | `chaos-hub` | `QA4-HUB-E1` | Zero-SaaS `cas://sha256/` voice/diarization ledger, `[411]` `target_model` & `24 h` URL expiry guard, and AG-UI 1.0 `CUSTOM` SSE projector |
| `09/10` | `AutomatestHQ/chaos-vr` | `QA4-CVR-E1` | Quest 3 (`72/90/120 Hz`) gaze-cone ASR hotword selector, `[-60, +60]` deg HRTF diarization seating, and `<= 82 dBA` Voxel Emerald comfort governor |
| `10/10` | `AutomatestHQ/docs` | `QA4-DOC-E1` | Official architecture guide and zero-CLS (`CLS = 0.000`) dual-theme Caliber v2.1 SVG pipeline diagrams |

## Voice Harness Contract Example

```json
{
  "wave": "QA4",
  "audio": {
    "uplinkHz": 16000,
    "uplinkFrameBytes20ms": 640,
    "downlinkHz": 24000,
    "downlinkFrameBytes20ms": 960,
    "encoding": "PCM16LE",
    "clientAecRequired": true,
    "bargeInMaxMs": 20
  },
  "asr": {
    "maxSuperHotwords": 50,
    "maxGlossaryTerms": 2000,
    "maxChunkSeconds": 510,
    "streamingDiarizationXorDisfluency": true
  },
  "tts": {
    "disentangledAxes": ["speaker_timbre", "speaker_prosody"],
    "gapAutofitRange": [0.88, 1.15],
    "preMixLufs": -16.0,
    "masterLufs": -14.0,
    "truePeakMaxDbtp": -1.5,
    "biometricLocalOnly": "Voice P"
  },
  "governance": {
    "maxApprovals": 1,
    "workstationVramCapMiB": 4740,
    "casScheme": "cas://sha256/",
    "standbyAlert": "!UNMUTE_TO_WAKE"
  }
}
```

## Related

- [TinyASR On-Device Transducer & Hybrid ASR](/chaos/agents/tinyasr-on-device-transducer-and-hybrid-asr)
- [Local Voice Dubbing & Provenance](/chaos/agents/local-voice-dubbing-and-provenance)
- [OmniVoice Persona & SmartFit Dubbing](/chaos/agents/omnivoice-persona-and-smartfit-dubbing)
- [Offline Zero-VRAM Voice PTT](/chaos/guides/offline-zero-vram-voice-ptt)
