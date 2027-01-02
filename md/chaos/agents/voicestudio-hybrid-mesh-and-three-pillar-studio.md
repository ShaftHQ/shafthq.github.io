# VoiceStudio Hybrid MLX/Remote-GPU Mesh & Three-Pillar Studio

Clean-room 3-axis SPDX firewall, Apple Silicon MLX autonomy, mTLS remote GPU offload, zero-stretch dubbing, and chaptered M4B narration across the Chaos and SHAFT ecosystem.

Canonical HTML: https://docs.automatest.org/chaos/agents/voicestudio-hybrid-mesh-and-three-pillar-studio
Hub Index: https://docs.automatest.org/llms.txt

# VoiceStudio Hybrid MLX/Remote-GPU Mesh & Three-Pillar Studio

This architecture guide documents our clean-room engineering program inspired by auditing `debpalash/VoiceStudio` (`v0.6.4-beta.6` @ `421507c3f7ecb56f32946d4e4b70222e2682b3fa` / tip `e7fc63e695830bbc299c64c1d59101e1656fe422`, `AGPL-3.0-only` hard-firewalled with zero copied source lines).

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/voicestudio-hybrid-mesh-architecture-light.svg"
    alt="VoiceStudio Hybrid MLX and Remote mTLS GPU Mesh Architecture (Light)"
    width="780"
    height="272"
    style={{aspectRatio: '780 / 272', width: '100%', maxWidth: '780px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/voicestudio-hybrid-mesh-architecture-dark.svg"
    alt="VoiceStudio Hybrid MLX and Remote mTLS GPU Mesh Architecture (Dark)"
    width="780"
    height="272"
    style={{aspectRatio: '780 / 272', width: '100%', maxWidth: '780px', height: 'auto'}}
  />
</figure>

## 1. Fact-Checking "Macs Need a Remote Backend"

- **Intel Macs (`mac-x64`)**: Lack PyTorch macOS x86_64 wheels (`#889`) and operate strictly as thin UI clients that require a remote backend.
- **Apple Silicon Macs (`mac-arm64`, M1 to M5)**: Run natively offline when routed through `Blaizzy/mlx-audio` (`MIT`, `0.6.13`) with a `25%` unified-memory cache cap and single-resident TTS-before-ASR offload (preventing `16 GB` unified-memory OOM SIGKILLs `#1125` and `#1698`). Heavy `20+`-line dubbing batches burst over SPKI-pinned mTLS 1.3 (`ChaosEnvelope v3.2`, `MAX_APPROVALS = 1`) to a remote GPU workstation (`<= 4,740 MiB` VRAM cap).

## 2. Three-Axis Commercial SPDX Firewall

| Engine / Asset | Code SPDX | Weights & Tokenizer License | Disposition |
| :--- | :--- | :--- | :--- |
| `debpalash/VoiceStudio` | `AGPL-3.0-only` | Delegates per model (`OmniVoice` default `CC-BY-NC-4.0`) | `HARD_FIREWALL` |
| `k2-fsa/OmniVoice` & `OmniVoice-GGUF` | `Apache-2.0` / `MIT` | `CC-BY-NC-4.0` + Boson Higgs Audio 2 (`100k` annual user cap) | `HARD_FIREWALL` |
| `SWivid/F5-TTS` (`v1.2.2`) & `Habibi-TTS` | `MIT` | `CC-BY-NC-4.0` (`Emilia-Dataset` lineage) | `HARD_FIREWALL` |
| `OHF-Voice/piper1-gpl` (`v1.8.0`) | `GPL-3.0-only` | Per-voice model card | `HARD_FIREWALL` |
| `whisperX` + `MMS_FA` (`mms-300m`) | `BSD-2-Clause` | `MMS_FA` aligner is `CC-BY-NC-4.0` | `HARD_FIREWALL` |
| `Qwen/Qwen3-TTS-12Hz` + `mlx-audio` | `Apache-2.0` + `MIT` | `Apache-2.0` (`0.6B`, `1.7B`, `VoiceDesign`, `Tokenizer-12Hz`) | `ALLOW_PERMISSIVE` |
| `hexgrad/Kokoro-82M` & `Caramel-2` | `Apache-2.0` | `Apache-2.0` (retain `NOTICE` / dataset attribution) | `ALLOW_PERMISSIVE` |
| `htdemucs` + `sherpa-onnx` + `silero-vad` | `MIT` / `Apache-2.0` | `MIT` / `Apache-2.0` (`CAM++` speaker embeddings) | `ALLOW_PERMISSIVE` |

## 3. Three Clean-Room Studio Pillars

1. **Voice Design & Consent Governance**: Deterministic prompt+seed presets and `5-15 s` Demucs-isolated zero-shot cloning with fail-closed `#5025`/`#5036` missing-voice preflight and instant consent-withdrawal tombstones.
2. **Zero-Stretch (`atempo == 1.0`) Video Dubbing**: Replaces `1.5x-1.8x` SmartFit time-stretching with a 4-tier natural-speed rephrase and slot-margin solver plus content-addressed dirty-line volume remixing (`-16.0 LUFS` stem to `-14.0 LUFS` master).
3. **Footnote-Clean Narration & Streaming Agents**: Strips running page numbers and footnote markers (`v0.6.4-beta.5` class), caps M4B output at `255` mobile chapters with `20 s` atomic crash-resume checkpoints, and exposes proxy-safe relative discovery plus `24 kHz` `s16le` LiveKit/Pipecat streaming (`#5040`) and `#5089` cross-OS path scrubbing.

## Validation Example

```bash
node --test tests/voicestudio-hybrid-mesh-docs.test.mjs
```

## Related

- [Bilingual Studio Corpus & Multi-Architecture LoRA](./bilingual-studio-corpus-and-multiarch-lora)
- [Egyptian Voice Refinement and Dialect Studio](./egyptian-voice-refinement-and-dialect-studio)
