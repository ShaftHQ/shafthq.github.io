# Bilingual Studio Corpus Ingest & Multi-Architecture LoRA Training (Wave VSR-AZ)

Commercial-safe HTTP-Range studio audio ingest, 3-tier acoustic gating, causal-shifted T3 + grafted Qwen3-TTS-1.7B single-speaker LoRA recipes, and double-blind human ear acceptance.

Canonical HTML: https://docs.automatest.org/chaos/agents/bilingual-studio-corpus-and-multiarch-lora
Hub Index: https://docs.automatest.org/llms.txt

# Bilingual Studio Corpus Ingest & Multi-Architecture LoRA Training (Wave VSR-AZ)

Wave `VSR-AZ` documents the Phase-2 architectural decisions (`ADR-VSR-AZ-001` through `ADR-VSR-AZ-008`) governing colloquial Egyptian-Arabic (`arz` / `ar-EG`) + inline technical-English single-speaker voice cloning on a shared `6 GB` GPU workstation (`<= 4,740 MiB` peak VRAM guard).

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/bilingual-studio-lora-pipeline-light.svg"
    alt="Wave VSR-AZ Bilingual Studio Corpus Ingest and Multi-Arch LoRA Pipeline (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/bilingual-studio-lora-pipeline-dark.svg"
    alt="Wave VSR-AZ Bilingual Studio Corpus Ingest and Multi-Arch LoRA Pipeline (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
</figure>

## Why Zero-Recording Workarounds Are Tombstoned (`ADR-VSR-AZ-001`)

Controlled `-14.0 LUFS` double-blind human ear evaluations established four hard exclusions:

1. **Zero-shot public dialect checkpoints (`< 1 min` reference audio):** Crowd-pretrained checkpoints impose external vowel placement and consonant shifts (vowel-fronting proper nouns, hardening glottal `qaf`, and phoneticizing unspaced Latin acronyms).
2. **Mid-sentence dual-engine clause splicing:** Stitching an Arabic TTS engine to a separate English TTS engine breaks vocal-tract resonance, breath momentum, and `F0` pitch continuity at every code-switch boundary.
3. **Compressed room-mic panel LoRAs:** Fine-tuning on reverberant multi-speaker talks lowers clean studio speaker similarity relative to dry close-mic anchors.
4. **Arabic phonetic spelling of English technical terms:** Transliterating Latin identifiers into Arabic graphemes forces heavy syllable timing instead of natural bilingual code-switching.

Until a studio-trained single-speaker bilingual LoRA passes double-blind human ear acceptance, production pipelines fail closed to **real recorded presenter audio** or an **approved English base voice paired with bilingual AR/EN captions**.

## HTTP-Range Audio-Only Studio Ingest & 3-Tier Acoustic Gate (`ADR-VSR-AZ-002`)

Rather than downloading tens of gigabytes of `4K` / `1080p60` raw camera video, the ingest stage serves remote storage over a read-only local loopback HTTP-Range endpoint and extracts `48 kHz` `24-bit` PCM audio directly (`ffmpeg -vn`), deduplicating lightweight `.mkv` twin captures before applying a 3-tier gate:

- **Tier 1A (Dead-Dry Broadcast Boom Mic):** `SNR >= 55 dB`, post-word decay `<= -45 dB`, noise floor `<= -95 dBFS`, peak `<= -6.5 dBFS` (ingested directly with zero spectral distortion).
- **Tier 1B (Close Studio Mic + Steady Room Floor):** `25-50 dB` SNR, `-60` to `-45 dBFS` steady room floor, cleaned via `DeepFilterNet3` + dual-scale STFT dereverb at `-16.0 LUFS` pre-mix stem headroom.
- **Tier 2 (Reserve) & Quarantine:** Hardware silence-gated or mildly reflective shoots stay in Tier-2 reserve; `>= -0.3 dBFS` clipped takes and post-edited mixes containing BGM are excluded automatically.

## Multi-Architecture Single-Speaker GPU LoRA Recipes (`ADR-VSR-AZ-003..006`)

1. **Clause & Dual-ASR Hygiene:** Every training clip is silence-snapped to `[4.0 s, 11.5 s]` (`0` MSA *tanween* `U+064B..U+064D`, colloquial Arabic kept in Arabic script, inline technical terms kept in native Latin script, `temperature=0.0, beam_size=1` on CPU Whisper validation, plus isolated holdout clips).
2. **Arch 2 (`Egy_Arabic_Qwen3-TTS-12Hz-1.7B-Base`, `Apache-2.0`, `151,936`-token native BPE):** Selectively grafts `speaker_encoder.*` from `Qwen/Qwen3-TTS-12Hz-1.7B-Base` (`tts_model_type="base"`), pre-extracts `12 Hz` codec tokens offline, and trains `r=16, alpha=32, lr=3e-5` PEFT LoRA (`~3.9 GiB` train VRAM).
3. **Arch 1 (`oddadmix/chatterbox-egyptian-v0`, `MIT`, `2,352`-token `mtl_tokenizer.json`):** Applies causal 1-token cross-entropy shift (`logits[:, :-1]` vs `labels[:, 1:]`), verifies initial validation loss `< ln(2352)` at Gate-0, offloads frozen `S3Gen`/`VoiceEncoder` to CPU (`~2.15-3.60 GiB` train VRAM), and penalizes unscripted tail word insertions during 6-seed Best-of-N selection.
4. **Workstation GPU Lease & `tmux` Bootstrap Guard:** Training runs inside an approved `workstation-gpu-session` (`backend="tmux"` under `app.slice`, `<= 1,500 B` inline bootstrap argv, `ROLLBACK.md` written before pausing resident LLM inference, and automatic post-job service restoration).

## Validation Example

```bash
# Run offline contract checks for the studio corpus governor and GPU lease guard
python3 -I -B -m unittest tests/test_bilingual_studio_corpus_and_gpu_lease_governor.py -v
```

## Related

- [Egyptian Voice Refinement and Dialect Studio](/chaos/agents/egyptian-voice-refinement-and-dialect-studio)
- [OmniVoice Persona and SmartFit Dubbing](/chaos/agents/omnivoice-persona-and-smartfit-dubbing)
