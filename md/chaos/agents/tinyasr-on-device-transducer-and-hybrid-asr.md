# TinyASR Clean-Room On-Device Transducer & Hybrid Bilingual ASR Architecture

Clean-room architecture guide for Telegram TinyASR (~60M INT4 4g64 TZF2/TZF7) integration, 7 forensic remediations, and the 10-repository Wave TAS deployment contract.

Canonical HTML: https://docs.automatest.org/chaos/agents/tinyasr-on-device-transducer-and-hybrid-asr
Hub Index: https://docs.automatest.org/llms.txt

# TinyASR Clean-Room On-Device Transducer & Hybrid Bilingual ASR Architecture

This guide documents the Wave `TAS` integration architecture for **Telegram TinyASR** across the Automatest / SHAFT ecosystem: an on-device streaming transducer operating within a `<= 120 MiB` RAM envelope with dual-pass Egyptian Arabic (`ar-EG`) and English (`en`) technical code-switch preservation.

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/tinyasr-hybrid-transducer-pipeline-light.svg"
    alt="TinyASR 4-stage hybrid streaming transducer pipeline diagram (light theme)"
    className="caliber-only-light"
    width="840"
    height="340"
    style={{ aspectRatio: '840 / 340', width: '100%', height: 'auto' }}
  />
  <img
    src="/img/chaos/tinyasr-hybrid-transducer-pipeline-dark.svg"
    alt="TinyASR 4-stage hybrid streaming transducer pipeline diagram (dark theme)"
    className="caliber-only-dark"
    width="840"
    height="340"
    style={{ aspectRatio: '840 / 340', width: '100%', height: 'auto' }}
  />
</figure>

## Model & Runtime Specifications

| Property | Specification |
| --- | --- |
| Model family | Zipformer v9a (`TZF2`) & Zapformer v10 c6 (`TZF7`) |
| Parameter footprint | `~60M` parameters quantized to INT4 (`4g64`) |
| Language coverage | `38` packs covering `75` languages and script variants |
| Download size | `~28.7-37.9 MiB` per language pack |
| Peak runtime RAM | `<= 120 MiB` resident memory |
| 73-language macro-WER | `12.3%` macro-average |
| Egyptian Arabic (Casablanca) | `31.56%` WER vs Whisper Large v3 `57.81%` WER |
| Arabic (FLEURS) | `5.03%` WER |
| Auxiliary heads & models | `eou_head` (end-of-utterance), `tinylid` (`~4 MiB`), `tinypar` (`~700 KB`) |
| Hardware runtime target | LiteRT 2.5.0 GPU/CPU delegate port |

## Seven Forensic Remediations

1. **SHA-40 License Firewall (`Apache-2.0` vs `GPL-3.0`)**: Pin upstream source strictly to `Apache-2.0` commits (`>= ded454f` / `>= 0b8ad96`). Reject pre-relicense `GPL-3.0` forks and isolate orphaned `LICENSE-EXCEPTION.md` artifacts before any build or packaging step.
2. **Dataset & VAD Commercial Attribution Flow-Down**: Maintain explicit attribution notices for `YODAS v3` (`ESPnet`, `CC BY 3.0`) and `Silero VAD` (`MIT`) across downstream redistributables and generated release manifests.
3. **Dual-Pass Bilingual `ar-EG + en` Hybrid Span Routing & QAT Recipe**: Route Arabic-dominant speech and Latin technical tokens through separate span passes, fine-tuning via `--partial-init` from `model.dequantized.safetensors` for `1500` steps using the `4g64` QAT recipe.
4. **Context-Bias Clamping & Beam Lock**: Clamp context-bias scores to `(0.0, 3.5]` (`DEFAULT_BIAS_SCORE = 2.2`), enforce 1-piece token preservation for glossary terms, and cap decoder expansion at `beam <= 8` to prevent hallucination and tail latency spikes.
5. **Trailing-Silence Flush & Open-Turn Ellipsis Stripping**: Pad bounded clips with `>= 0.80 s` (`12,800` samples @ 16 kHz) of trailing silence to avoid final-word drops, and strip synthetic trailing `"..."` markers emitted when `eouProbability <= 0.5`.
6. **Binary Allowlist for Language ID (`tinylid.bin.gz`)**: Validate `tinylid.bin.gz` via SHA-256 checksum and parse strictly as a C-struct allowlist binary. Block raw Python pickle `.bin` model artifacts unconditionally.
7. **Upstream Audio Dereverb Normalization**: Enforce `--studio-dereverb` targeting `-16.0 LUFS` integrated loudness prior to VAD and transducer inference to suppress room-reverb false partials and premature EOU triggers.

## 10-Repository Wave `TAS` Responsibility Matrix

| Workstream Code | Repository | Primary Responsibility |
| --- | --- | --- |
| `TAS-CE-E1` | `AutomatestHQ/chaos-engine` | Root TZF2/TZF7 spec governor, SHA-40 Apache-2.0 vs pre-ded454f GPL firewall & hybrid VRAM router (+0 B L1) |
| `TAS-CUT-E1` | `AutomatestHQ/chaos-cut` | PyAV-free 16kHz +0.85s padded FFmpeg decode, SHA-256 `tinylid.bin.gz` allowlist, code-switch span merger & 1500-step QAT gate |
| `TAS-CTL-E1` | `AutomatestHQ/chaos-control` | Speech-only VAD LID gate, spoken PII scrubber, LiteRT 2.5.0 thermal/RAM pack selector & `MAX_APPROVALS = 1` EOU lease guard |
| `TAS-SHF-E1` | `AutomatestHQ/shaft` | Pure-JDK 17 streaming transducer latency (`<= 110ms`), `>= 800ms` silence flush & Latin technical code-switch QA oracle |
| `TAS-CT-E1` | `AutomatestHQ/chaos-terminal` | Zero-SIGWINCH voice HUD preview, ANSI/control sanitizer, EOU commit gate & destructive-command manual-Enter guard |
| `TAS-ATB-E1` | `AutomatestHQ/automatest-brain` | Caliber v2.1 bilingual technical phrase trie (`score=2.2`, 1-BPE-piece lock), Pixel Mohab clearance & Udemy `CC BY 3.0` YODAS notice |
| `TAS-OMG-E1` | `AutomatestHQ/omg-brain` | Formula v9.3 `ar-EG` colloquial ending-preservation biasing (`#44`), `<bdi dir="ltr">` gaming proper-noun pills & clean End Card lock |
| `TAS-HUB-E1` | `Chaos Hub` (private control plane) | Content-addressed `<= 64 KiB` TZF/TinyLID/TinyPar CAS manifest store & prompt-fenced AG-UI 1.0 `CUSTOM` stream emitter |
| `TAS-CVR-E1` | `AutomatestHQ/chaos-vr` | Quest 3 / PCVR zero-VRAM CPU voice governor (`<= 120 MiB` RAM, `<= 4,740 MiB` shared scene VRAM ceiling) & `[0.65m, 2.20m]` Voxel Emerald comfort lock |
| `TAS-DOC-E1` | `AutomatestHQ/docs` | Canonical `docs.automatest.org` architecture guide and zero-CLS Caliber v2.1 dual-theme pipeline SVGs (`--merge` only) |

## Contract Schema

```json
{
  "contract": "tinyasr-hybrid-transducer",
  "families": ["TZF2", "TZF7"],
  "quantization": "4g64",
  "peakRamMiB": 120,
  "beamMax": 8,
  "biasRange": [0.0, 3.5],
  "defaultBiasScore": 2.2,
  "trailingSilenceFlushMs": 800,
  "paddedDecodeSeconds": 0.85,
  "medianLatencySlaMs": 110.0,
  "eouCommitThreshold": 0.5,
  "dereverbTargetLufs": -16.0,
  "qatSteps": 1500
}
```

## Operational Guardrails Summary

- **Streaming latency SLA**: Median partial/commit update latency `<= 110.0 ms`.
- **Trailing flush floor**: `>= 800 ms` (`12,800` samples at 16 kHz).
- **PTY safety default**: `partial` frames and any event with `eouProbability <= 0.5` write `0` bytes to the PTY; high-impact prefixes (`rm `, `git push`, `sudo `, `dd `, `mkfs`, `chmod `, `kubectl delete`) always require manual Enter confirmation.
- **Zero-SIGWINCH guarantee**: Voice preview overlays must emit `0` `SIGWINCH` events during dictation.

## Related

- [Offline Zero-VRAM Voice Push-to-Talk](/chaos/guides/offline-zero-vram-voice-ptt)
- [Local Voice Dubbing & Provenance](/chaos/agents/local-voice-dubbing-and-provenance)
- [Open-UI Clean-Room Interaction Contracts & SHAFT Anchor Oracles](/chaos/agents/open-ui-interaction-contracts-and-anchor-oracles)
