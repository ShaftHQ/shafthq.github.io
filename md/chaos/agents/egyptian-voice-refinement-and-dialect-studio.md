# Egyptian Voice Refinement & Dialect Studio (Wave VSR)

Clean-room VoiceStudio v0.6.4-beta.6 delta remediation, commercial-safe MIT/Apache-2.0 Egyptian-Arabic TTS/ASR stack, and Arch 1 6 GB VRAM LoRA dry-run fixes across the Automatest ecosystem.

Canonical HTML: https://docs.automatest.org/chaos/agents/egyptian-voice-refinement-and-dialect-studio
Hub Index: https://docs.automatest.org/llms.txt

# Egyptian Voice Refinement & Dialect Studio

Wave `VSR` (`ADR-VSR-DOC-011`) delivers a clean-room, commercial-safe (`MIT` / `Apache-2.0`) Egyptian Arabic (`arz` / `avl`) voice-clone quick-refinement pipeline across the Chaos, SHAFT Engine, Automatest, and One More Game repositories with `0` copied upstream source lines, `+0` third-party runtime dependencies, `+0 B` growth to `always-loaded-budget.json` (`7,083 B`), and `+0 B` growth to `src/css/tokens.css` (`2,965 B`).

:::info Status
The Wave `VSR` SPDX/GPL-3.0 firewall, anti-collapse `arz` router, Arch 1 `6 GB` VRAM remediation, Harakat-safe chunker, EGP/clock verbalizer, dual-ASR verifier, and ecosystem adapters documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1573`](https://github.com/AutomatestHQ/chaos-engine/issues/1573), [`AutomatestHQ/chaos-cut#205`](https://github.com/AutomatestHQ/chaos-cut/issues/205), [`AutomatestHQ/chaos-control#467`](https://github.com/AutomatestHQ/chaos-control/issues/467), [`AutomatestHQ/shaft#8941`](https://github.com/AutomatestHQ/shaft/issues/8941), [`AutomatestHQ/chaos-terminal#415`](https://github.com/AutomatestHQ/chaos-terminal/issues/415), [`AutomatestHQ/automatest-brain#234`](https://github.com/AutomatestHQ/automatest-brain/issues/234), [`AutomatestHQ/omg-brain#140`](https://github.com/AutomatestHQ/omg-brain/issues/140), and [`AutomatestHQ/chaos-vr#181`](https://github.com/AutomatestHQ/chaos-vr/issues/181).
:::

## Pipeline Architecture

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/egyptian-voice-refinement-pipeline-light.svg"
    alt="Wave VSR Egyptian Voice Refinement and Dialect Studio Pipeline (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/egyptian-voice-refinement-pipeline-dark.svg"
    alt="Wave VSR Egyptian Voice Refinement and Dialect Studio Pipeline (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave VSR clean-room Egyptian-Arabic voice-clone refinement pipeline, Arch 1 2.1 GiB VRAM remediation, Dual-ASR verification, and SPDX/AGPL/NC firewall (CLS = 0.000).</figcaption>
</figure>

## 1. Upstream Provenance & SPDX Firewall

Wave `VSR` audits the `356`-commit post-`v0.6.4-beta.1` delta of `VoiceStudio` (`v0.6.4-beta.6`, commit `421507c3f7ecb56f32946d4e4b70222e2682b3fa`) statically with `0` copied lines. Copyleft, non-commercial, and capped-MAU components are permanently firewalled from commercial outputs.

| Component / Model | Pinned Ref / SHA | License | Disposition |
| :--- | :--- | :--- | :--- |
| `debpalash/VoiceStudio` | `v0.6.4-beta.6` (`421507c3f7ecb56f32946d4e4b70222e2682b3fa`) | `AGPL-3.0-only` + `CLA-1.0` | **Firewalled** (`0` copied lines; clean-room delta analysis only) |
| `k2-fsa/OmniVoice` | `e3c7218c3b4ed7271d712a47f8085bda802bada` (`0.2.1`) | Code `Apache-2.0`; Weights `CC-BY-NC` | **Blocked** for commercial outputs (reference-only audit) |
| `Serveurperso/OmniVoice-GGUF` | `017094167b5c9ed565a5076ac9b3b93c5ecf5c73` | `CC-BY-NC-4.0` | **Blocked** (non-commercial weight inheritance) |
| `bosonai/higgs-audio-v2-tokenizer` | `NOASSERTION` (`2026-10-02` card) | `100,000` annual active user cap (100k-MAU) | **Blocked** (MAU cap and LLM restriction) |
| `espeak-ng-arz.tar.gz` (inside `tiny-voca`) | `2026-12-09` snapshot | `GPL-3.0` | **Firewalled** (archive excluded; fixed 2-speaker model only) |
| `oddadmix/chatterbox-egyptian-v0` | `2bade9776c2695513e6575db0adc20daaa665373` | `MIT` | **Commercial Pass** (Arch 1, `mtl_tokenizer.json` vocab `2,352`, `[ar]` ID `721`) |
| `itshamdi404/Egy_Arabic_Qwen3-TTS-12Hz-1.7B-Base` | `54e5e8ec75574aa8f139ecbd860f556cee9dd11f` | `Apache-2.0` | **Commercial Pass** (Arch 2, `1.92B` params, native inline Latin BPE) |
| `abdelfattah-khaled/Qwen3-TTS-12Hz-1.7B-Base-Egy-Arabic-GGUF` | `740e493d` (`Q8_0` `audio.cpp`) | `Apache-2.0` | **Commercial Pass** (`--language auto` mandatory) |
| `silma-ai/silma-tts` | `2d9ee870b14da9a049fa19391a15296fcb29c5f8` | Code `MIT` / Weights `Apache-2.0` | **Commercial Pass** (Arch 3, `150M` DiT, `checkpoint_activations=True`) |
| `mohammedaly22/QwenCleo-ASR` | `50f6b901a3b882bdf28e71efd91f9f561510fc6f` | `Apache-2.0` | **Commercial Pass** (dual-ASR oracle with `faster-whisper-large-v3`) |

## 2. Arch 1 (`chatterbox-egyptian-v0`) 6 GB Remediation

On the shared 6 GB GPU workstation (hard cap `4,740 MiB`), default `ChatterboxMultilingualTTS.from_local()` loads `T3` (`Llama_520M`), `S3Gen`, and `VoiceEncoder` simultaneously on CUDA without gradient checkpointing, causing `11.5 s` longest-clause `bf16` LoRA backward passes to exceed the VRAM guard.

1. **Pre-Cache & CPU Eviction**: Pre-compute `t3_cond` and `s3` speech tokens once, evict `S3Gen` and `VoiceEncoder` to CPU (`torch.cuda.empty_cache()`), and enable `t3.tfmr.gradient_checkpointing_enable()` with `use_cache=False`. Peak training VRAM drops to `~2.1 GiB` (`<= 4,740 MiB`).
2. **Explicit Tokenizer Binding & Shape Guard**: Load `mtl_tokenizer.json` explicitly (`2,352` entries, IDs `0..2351`) rather than the upstream `grapheme_mtl_merged_expanded_v1.json` default. Assert all token IDs `< 2,352`, preserve the `2,454`-row checkpoint embedding shape, and route `arz -> language_id="ar"` (`ID 721`) only on verified Egyptian-pretrained `T3` (`dialect_pretrained == True`).
3. **GGUF Language Flag Guard**: For `Egy_Arabic_Qwen3-TTS-12Hz-1.7B-Base` GGUF previews via `audio.cpp`, pass `--language auto` because `--language arabic` is absent from `codec_language_id`.
4. **DiT Activation Checkpointing**: On `silma-ai/silma-tts`, force `checkpoint_activations=True` for safe 6 GB workstation execution.

## 3. Clean-Room Quick-Refinement & Dialect Controls

1. **Zero-Retrain 8.0s Anchor Gate**: Mine clean vocal reference slices using `IDEAL_REF_DURATION_S = 8.0` (`5.0-11.5s` accepted window) with a `0.3s` adjacent-turn guard to prevent cross-speaker bleed.
2. **Harakat Boundary Protection**: Keep Arabic combining diacritics (`U+064B..U+065F`, `U+0670`) attached to their base glyph during long-text chunking, whole-word lexicon replacement, and emoji boundary splitting.
3. **EGP & Clock Verbalizer**: Normalize Egyptian Pound (`EGP`) currency amounts, Masri clock expressions, and ordinals before tokenization to prevent Fusha (*tanween*) register drift.
4. **Persistent Prosody & Single-Pass Speed**: Maintain `[slow]`, `[fast]`, `[emphasis]`, and `[spell]` tags across `[pause]` markers without double-applying speed adjustments past `15 s`; cap dub speed scaling at `<= 1.12x` (rejecting upstream `1.8x` distortion).
5. **Dual-ASR Verification & Acronym Guard**: Pair `mohammedaly22/QwenCleo-ASR` (`ar-EG`) with `faster-whisper-large-v3` to catch *tanween* drift and protect 2-letter acronyms (`AI`, `CI`, `CD`, `ER`, `OR`, `UM`) from disfluency stripping.
6. **Crash-Resumable Manifest & Governance**: Track chapter and course pieces in a SHA-256-verified resumable manifest, scrub `$HOME` paths from logs, keep Voice MCP schemas compact, and enforce `MAX_APPROVALS = 1`.

## Wave VSR Contract Example

```json
{
  "wave": "VSR",
  "adr": "ADR-VSR-DOC-011",
  "firewall": {
    "blockedWeights": ["OmniVoice", "OmniVoice-GGUF", "higgs-audio-v2-tokenizer"],
    "blockedArchives": ["espeak-ng-arz.tar.gz"],
    "copyleftRefOnly": "debpalash/VoiceStudio@421507c3f7ecb56f32946d4e4b70222e2682b3fa",
    "copiedUpstreamLines": 0
  },
  "arch1Remediation": {
    "model": "oddadmix/chatterbox-egyptian-v0",
    "license": "MIT",
    "tokenizer": "mtl_tokenizer.json",
    "vocabSize": 2352,
    "arTokenId": 721,
    "embeddingRows": 2454,
    "preCache": ["t3_cond", "s3"],
    "cpuEvict": ["S3Gen", "VoiceEncoder"],
    "gradientCheckpointing": true,
    "useCache": false,
    "peakVramGiB": 2.1,
    "sharedVramCapMiB": 4740
  },
  "refinement": {
    "anchorWindowSeconds": [5.0, 11.5],
    "idealAnchorSeconds": 8.0,
    "adjacentTurnGuardSeconds": 0.3,
    "harakatRanges": ["U+064B..U+065F", "U+0670"],
    "persistentProsodyTags": ["[slow]", "[fast]", "[emphasis]", "[spell]"],
    "dualAsr": ["mohammedaly22/QwenCleo-ASR", "faster-whisper-large-v3"],
    "maxApprovals": 1
  }
}
```

## Related

- [OmniVoice Persona and SmartFit Dubbing](/chaos/agents/omnivoice-persona-and-smartfit-dubbing)
- [Local Voice Dubbing and Provenance](/chaos/agents/local-voice-dubbing-and-provenance)
- [TinyASR On-Device Transducer and Hybrid ASR](/chaos/agents/tinyasr-on-device-transducer-and-hybrid-asr)
- [Model Weights SPDX Governance](/chaos/governance/model-weights-spdx)
