# Frame-exact OpenTimelineIO rational time and commercial CTC alignment

Integer-fraction flicks and BigInteger cross-multiplication for zero-drift .otio timelines alongside commercial Apache-2.0 multilingual wav2vec2 CTC forced alignment.

Canonical HTML: https://docs.automatest.org/chaos/guides/frame-exact-otio-and-ctc-alignment
Hub Index: https://docs.automatest.org/llms.txt

The `[OTC-*]` timeline and caption-alignment architecture eliminates floating-point audio/video drift in OpenTimelineIO (`.otio`) pipelines and firewalls `CC-BY-NC-4.0` forced-alignment weights across **Chaos Cut**, **SHAFT**, **Chaos Control**, and **Chaos Engine** (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/otc-exact-otio-ctc-alignment-light.svg"
    alt="OTC Frame-Exact Rational Time OTIO Interchange, Pure-Java QC, and Commercial Apache-2.0 CTC Alignment (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/otc-exact-otio-ctc-alignment-dark.svg"
    alt="OTC Frame-Exact Rational Time OTIO Interchange, Pure-Java QC, and Commercial Apache-2.0 CTC Alignment (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Why `double`-Backed `RationalTime` Drifts vs Exact Integer Math

Upstream OpenTimelineIO stores `RationalTime` as `double _value, _rate` rather than exact `int64` / arbitrary-precision integer fractions. Rescaling cuts repeatedly across `24`, `30000/1001` (`29.97`), `30`, `60` fps, and `48,000 Hz` PCM audio accumulates floating-point rounding drift and silent sample slips.

`AutomatestHQ/chaos-cut` enforces exact rational arithmetic in `src/chaos_cut/timeline/exact_otio_bridge.py`:

- **`ExactTime(ticks, rate_num, rate_den=1)`**: computes exact seconds via `fractions.Fraction(ticks * rate_den, rate_num)`, exposes `PCM_HZ = 48_000` and `FLICKS_PER_SECOND = 705_600_000`, converts strictly when exact (`to_ticks()`, `pcm_samples()`), and sums heterogeneous rates via LCM integer denominators (`concat_cuts()`, `roundtrip_pcm_samples()`).
- **Fail-closed `.otio` export (`export_otio(clips)`)**: raises `MissingReferenceError` if any clip carries `MissingReference.1` or an empty `target_url`, emits standard `Timeline.1` / `Clip.2` / `ExternalReference.1` JSON, and records lossless integer `start_ticks`, `start_rate_num`, `start_rate_den`, `duration_ticks`, `duration_rate_num`, and `duration_rate_den` under `metadata.chaoscut`.

```python
from chaos_cut.timeline.exact_otio_bridge import ExactTime, frames_to_time, roundtrip_pcm_samples

# 1000 frames at 30000/1001 fps = exactly 33.3666...s -> exact integer PCM samples at 48 kHz
ntsc_cut = frames_to_time(1000, 30000, 1001)
assert ntsc_cut.pcm_samples(48_000) == 1_601_600

# Mixed 24 fps + 30 fps + 60 fps cuts sum with 0-sample drift
total_samples = roundtrip_pcm_samples([(24, 24, 1), (30, 30, 1), (60, 60, 1)])
assert total_samples == 144_000
```

## 2. Pure-Java 25 OTIO and Caption QC (`OtioTimelineQcValidator`)

`AutomatestHQ/shaft` validates exported `.otio` files and word-caption manifests in `com.shaft.validation.internal.media.OtioTimelineQcValidator` (`+0` Maven runtime dependencies):

- **`ExactRational(BigInteger numerator, BigInteger denominator)`**: parses JSON numbers, decimal strings, and `"30000/1001"` rational strings into GCD-reduced fractions and compares track sums via exact integer cross-multiplication (`num1 * den2 == num2 * den1`).
- **`validate(otioJson, captionManifestJson)`** enforces:
  - `OTIO_SCHEMA == "Timeline.1"` and zero `MissingReference*` nodes up to `MAX_SCAN_DEPTH = 64`.
  - Exact video-to-audio track duration equality when an `Audio` track is present.
  - Non-negative, strictly positive, monotonically ordered word spans in `captionManifestJson`.
  - Permissive aligner provenance (`ALLOWED_LICENSES = APACHE-2.0, MIT, BSD-2-CLAUSE, BSD-3-CLAUSE`) and hard denial of `BANNED_PROVENANCE_TOKENS` (`CC-BY-NC`, `AGPL`, `GPL-3.0`, `MMS-300M`).

```java
import com.shaft.validation.internal.media.OtioTimelineQcValidator;

var report = OtioTimelineQcValidator.validate(otioJson, captionManifestJson);
assertTrue(report.passed(), () -> String.join("; ", report.violations()));
assertEquals(0, report.missingReferenceCount());
```

## 3. Commercial-Safe Multilingual CTC Forced Alignment

Upstream `ctc-forced-aligner` (`BSD-2-Clause` code) defaults to `MahmoudAshraf/mms-300m-1130-forced-aligner`, whose weights inherit **`CC-BY-NC-4.0`** from `facebook/mms-300m`, while `WhisperX` introduces `BSD-4-Clause` advertising-clause constraints. Automatest locks commercial alignment across three repositories:

| Repository & Module | Enforced Commercial & Memory Guardrails |
| :--- | :--- |
| `chaos-cut/src/chaos_cut/captions/commercial_safe_ctc_aligner.py` | Allowlists `Apache-2.0` `jonatasgrosman/wav2vec2-large-xlsr-53-arabic` and `facebook/wav2vec2-large-xlsr-53`; blocks `mms-300m` and `whisperx` (`NonCommercialAlignerError`); enforces `clamp_star_index()` (`#75` `<star>` OOB fix), `require_iso_ara("ara")` (`#81` ISO-639-3 code), and `preserve_display_tokens()` for mixed Arabic + inline English text |
| `chaos-control/desktop-agent/gpusched_ctc_runner.py` | `CtcAlignmentRunner` splits long voice-overs at FFmpeg `silencedetect` midpoints into `<= 300 s` `MacroChunk`s, runs `30 s` `float16` `EmissionWindow`s with `2 s` context (`PEAK_VRAM_TARGET_MIB = 2048`, hard cap `VRAM_BUDGET_MIB = 4740`, `nice -n 10`, `MAX_CPU_THREADS = 7`, `THERMAL_PAUSE_C = 90.0`, `THERMAL_ABORT_C = 95.0`), and frees CUDA cache after every chunk |
| `chaos-engine/scripts/security/ce_sc12_supply_chain_lint.py` | Static `SC12-MMS-NC` rejects `facebook/mms-*` and `*mms-300m*`; AST rule `SC12-ALIGN-UNPINNED` flags any Python call to `load_alignment_model()` that omits an explicit `model_path` / `model_name` / `model` override |

## Related

- [OculiX 4.0 WebGL visual gates, 3D QC, and 7-engine shot routing](/chaos/guides/oculix-webgl-3d-qc-and-shot-routing)
- [Commercial-safe Typst, BiRefNet, and Silero-VAD media pipeline](/chaos/guides/commercial-safe-vector-and-ml-pipeline)
- [Perceptual SFX sync-point and AV cue verification](/chaos/guides/sfx-sync-and-av-verification)
- [Chaos Cut operator guide](/chaos/guides/chaoscut)
