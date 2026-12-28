# Commercial-safe Typst, BiRefNet, and Silero-VAD media pipeline

Zero-Chromium Typst and vello_cpu vector plates, Arabic Harakat cluster guards, <= 4,740 MiB BiRefNet and BEN2 matting with triple-SPDX firewalls, zero-torchaudio Silero-VAD ONNX, unmodified MPL-2.0 mediabunny muxing, and PG16 WORM provenance receipts.

Canonical HTML: https://docs.automatest.org/chaos/guides/commercial-safe-vector-and-ml-pipeline
Hub Index: https://docs.automatest.org/llms.txt

The `[CCM-*]` commercial media architecture delivers deterministic `0 MiB` GPU vector typography, `<= 4,740 MiB` presenter matting, zero-`torchaudio` ONNX voice gating, unmodified `MPL-2.0` WebCodecs preview muxing, and PG16 triple-SPDX provenance across **ChaosCut**, **ChaosEngine**, and **ChaosHub** (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/ccm-pipeline-spdx-light.svg"
    alt="CCM Zero-Chromium Typst and vello_cpu Vector Pipeline, BiRefNet and BEN2 Matting, Silero-VAD ONNX, and PG16 Triple-SPDX Ledger (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/ccm-pipeline-spdx-dark.svg"
    alt="CCM Zero-Chromium Typst and vello_cpu Vector Pipeline, BiRefNet and BEN2 Matting, Silero-VAD ONNX, and PG16 Triple-SPDX Ledger (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Zero-Chromium `Typst 0.15.1` and `vello_cpu` Vector Plates

- **Hermetic Typst compilation (`chaos-cut/src/chaos_cut/vector/typst_compiler.py`)**: invokes `typst compile` with `--root`, `--font-path`, `--ignore-system-fonts`, `--ignore-embedded-fonts`, `--package-path`, and `--input payload=<json>` (`shell=False`, `0 MiB` GPU), maintaining symmetric `1080x1920` geometry (`CENTER = (540, 960)`) and a stationary caption slot at `(80, 1640)`.
- **CPU RGBA8 FFmpeg streaming (`chaos-cut/src/chaos_cut/vector/vello_pipe.py` + `rust/cc-vello-pipe`)**: `rust/cc-vello-pipe` (`Apache-2.0`) currently ships a pure-stdlib CPU RGBA8 plate writer (`vello_gpu` stays disabled; `vello_cpu`-only target) paired with `vello_pipe.py`'s `spawn_ffmpeg_rawvideo()` (`ffmpeg -f rawvideo -pix_fmt rgba -i -`) and process-group cleanup (`reap_process_group()`).
- **Arabic Harakat shaping defense (`typst #7955`)**: `chaos-cut/src/chaos_cut/vector/harakat_guard.py` (`assert_unbroken_arabic_clusters`, `split_breaks_harakat`) and `chaos-engine/scripts/design_qc_pkg/arabic_harakat_lint.py` (`design_qc.py harakat`) fail closed whenever markup, color spans, or delimiters separate an Arabic base letter (`U+0621..U+064A` / `U+0671..U+06D3`) from its combining Harakat (`U+064B..U+065F`, `U+0670`).

## 2. `<= 4,740 MiB` Presenter Matting and Triple-SPDX Firewall

`chaos-cut/PROVENANCE.md` and `src/chaos_cut/matting/model_gate.py` (`assert_model_allowed`, `trust_remote_code=False`, allowlist `status == "allowed"`, optional 40-hex `revision`, `VRAM_CAP_MIB = 4740`, `NonPermissiveBackboneOrVramCapError`) enforce runtime matting admission, while triple-SPDX (`code_spdx`, `weights_spdx`, `backbone_spdx`) provenance and `.ckpt`/`.pth` pickle rejection are enforced by `chaos-engine/scripts/supply_chain_guard.py` (`SC12-TRIPLE-SPDX`, `SC12-PICKLE-WEIGHTS`) with `harness/contracts/commercial_model_allowlist.json` and by PG16 `media_model_registry` (`024_media_provenance_ledger.sql`):

| Model / Repository | Pinned 40-Hex HF Revision | License / Backbone Finding | Peak VRAM | Verdict |
| :--- | :--- | :--- | :---: | :---: |
| `ZhengPeng7/BiRefNet_lite-matting` | `7eb42d5a026708c6e032cf862a071c81aaf5fbdc` | `MIT` (`safetensors`) | `2,048 MiB` | **Allowed** (default in `birefnet_runner.py`) |
| `ZhengPeng7/BiRefNet-matting` (`1024px`) | `0dcc78392cd6f4b4f67d0d144a8459e1e2060223` | `MIT` (`safetensors`) | `3,277 MiB` | **Allowed** |
| `PramaLLC/BEN2` | `e48a20765fb421d19dcdb0bf3cc61e802ca5ec8f` | `MIT` (`safetensors`) | `1,800 MiB` | **Allowed** |
| `PramaLLC/BEN3` + `facebookresearch/dinov3` | Blocked | Bundles Meta custom **DINO License** backbone + excludes closed `MHFNet` | n/a | **Firewalled** (`SC12-BEN3`) |
| `ZhengPeng7/BiRefNet_HR-matting` (`2048px`) | Blocked | `MIT` weights, exceeds `4,740 MiB` workstation VRAM ceiling | `5,110 MiB` | **Firewalled** (`SC12-BIREFNET-HR`, `SC12-VRAM`) |
| `SWivid/F5-TTS`, `spotify/pedalboard`, `espeak-ng`, `LivePortrait`, `MuseTalk`, `LatentSync` | Blocked | `CC-BY-NC` Emilia weights / `GPL-3.0` / NC InsightFace / weight ambiguity | n/a | **Firewalled** (`scripts/supply_chain_guard.py`) |

- **Two-pass blur-fusion decontamination (`src/chaos_cut/matting/fg_decontaminate.py`)**: `decontaminate_foreground()` removes background color spill across semi-transparent alpha edges (`0.05 < alpha < 0.95`) using resolution-scaled box-blur passes (`r1 = 90`, `r2 = 6` at `1920px` height) and quantifies residual color bleed with `halo_spill_score()`.
- **Motion-gated temporal alpha deflicker (`src/chaos_cut/matting/temporal_alpha.py`)**: `temporal_ema()` applies `beta_static = 0.35` EMA smoothing strictly on low-motion edge pixels (`0.03 < alpha < 0.97` and `|delta| < 0.02`), preserving crisp silhouette motion while lowering static hair-edge `temporal_variance()`.

## 3. Zero-`torchaudio` Silero-VAD ONNX, De-Reverb, and Unmodified `mediabunny`

- **Zero-`torchaudio` ONNX VAD (`src/chaos_cut/audio/silero_onnx_vad.py`)**: runs `Silero-VAD` v5+ (`MIT` code + `MIT` ONNX weights) on `CPUExecutionProvider` (`intra_op_num_threads = 1`, `0 MiB` GPU) after SHA-256 verification (`load_onnx_session`). Uses `16,000 Hz` PCM, `512`-sample windows plus `64`-sample context, recurrent state `float32[2, 1, 128]`, and hysteresis thresholds (`THRESHOLD = 0.50`, `NEG_THRESHOLD = 0.35`, `MIN_SPEECH_MS = 220`, `MIN_SILENCE_MS = 120`, `SPEECH_PAD_MS = 35`).
- **MIT-allowlisted 50% Hann overlap-add de-reverb (`src/chaos_cut/audio/vocal_dereverb.py`)**: `assert_commercial_mit_audio_checkpoint()` verifies `licence == "MIT"`, allowlist membership, non-symlink regular file status, `.onnx`-only extension (rejecting pickle suffixes), and 64-hex SHA-256 digests, while `assert_vram_budget()` enforces `VRAM_CAP_MIB = 3200`. `hann_overlap_add()` / `process_identity_ola()` guarantee unity-gain seams while keeping production mastering on the locked two-pass linear `-14.0 LUFS` / `-1.50 dBTP` chain (`-25 LUFS` ducked BGM pocket).
- **Unmodified `MPL-2.0` WebCodecs muxer (`web/studio-muxer/src/mux_preview.ts`)**: consumes `mediabunny@1.66.8` unmodified via npm (never vendored or patched), exposing `createPreviewMuxSession()` over `Mp4OutputFormat({ fastStart: "in-memory" | "reserve" })`, `CanvasSource`, and `AudioBufferSource`.

## 4. PG16 Triple-SPDX Registry and WORM Render Receipt Ledger

`MohabMohie/chaos-hub` migration `024_media_provenance_ledger.sql` enforces database-level compliance with `FORCE ROW LEVEL SECURITY` scoped by `app.org_id`:

- **`media_model_registry`**: enforces HTTPS URLs, `40`-hex `hf_commit_sha40`, `64`-hex `artifact_sha256`, `artifact_format IN ('safetensors', 'onnx', 'pure_code')`, regex blocks against `ben3|dinov3|f5tts` and `.pt/.pth/.ckpt/.pkl/.pickle/.dill/.joblib`, explicit permissive allowlist regexes on `code_spdx`, `weights_spdx`, and `backbone_spdx` (including unmodified `MPL-2.0`), and `max_vram_mib <= 4740`.
- **`media_render_receipts`**: append-only WORM table (`BEFORE UPDATE OR DELETE` and `BEFORE TRUNCATE` triggers raising exceptions) recording `output_sha256`, `models_used`, `fonts_sha256`, `stage_kind` (`media_cpu_prep` / `media_gpu_lease`), `peak_vram_mib <= 4740`, `integrated_lufs`, `true_peak_dbtp <= -1.50`, `center_x`, `center_y`, `harakat_ligature_qc_pass`, and hash-chained `prev_hash` / `entry_hash`.

```bash
# Audit ChaosEngine commercial media allowlist and CE-SC12 rules
python3 scripts/supply_chain_guard.py harness/contracts/commercial_model_allowlist.json

# Lint Arabic Harakat clusters before Typst plate compilation
python3 addons/design-skills/scripts/design_qc.py harakat ./captions-ar.txt
```

## Related

- [Frame-exact OpenTimelineIO rational time and commercial CTC alignment](/chaos/guides/frame-exact-otio-and-ctc-alignment)
- [OculiX 4.0 WebGL visual gates, 3D QC, and 7-engine shot routing](/chaos/guides/oculix-webgl-3d-qc-and-shot-routing)
- [Torn-paper collage explainer and SPDX plugin firewall](/chaos/guides/collage-explainer-and-plugin-firewall)
- [ChaosCut studio architecture and brand overlays](/chaos/studio/chaos-cut-overview)
