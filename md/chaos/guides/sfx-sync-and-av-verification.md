# Perceptual SFX sync-point and AV cue verification

Contract guide for ce-sfx-manifest/v1 separating 5-point acoustic envelopes from perceptual sync points, speech ducking, mono safety, and multi-repo verification across ChaosEngine, ChaosControl, ChaosCut, and SHAFT.

Canonical HTML: https://docs.automatest.org/chaos/guides/sfx-sync-and-av-verification
Hub Index: https://docs.automatest.org/llms.txt

`ce-sfx-manifest/v1` standardizes sound-effect timing, loudness calibration, speech-overlap ducking, and `CC0-1.0` SHA-256 provenance across **Chaos Engine**, **Chaos Control**, **Chaos Cut**, and **SHAFT**.

Download the canonical Draft 2020-12 schema at [ce-sfx-manifest-v1.schema.json](/schemas/ce-sfx-manifest-v1.schema.json). Its top-level `oneOf` validates both:

- **`$defs.singleAsset` (`schema_version: "ce-sfx-manifest/v1"`):** per-asset catalog metadata entry with loudness bounds, `under_voiceover_db` (`[-8.0, -1.0]`), `low_band_guard` (`110 Hz`), and `CC0-1.0` SHA-256 provenance.
- **`$defs.timelineCueList` (`schema: "ce-sfx-manifest/v1"`, `cues: [...]`):** timeline cue-list manifest validated directly by Chaos Engine `addons/design-skills/scripts/sfx_manifest_qc.py` (`under_voiceover_db` in `[-12.0, -1.0]`, `adapt.rate` 2-tuple, `sub_bass_db`, `low_shelf_duck_db`, and string `tuning`).

## Why Acoustic Peak Is Not the Sync Point

Across the `CC0-1.0` `wyzowl/sfx-kit` reference corpus (320 procedurally synthesized 24-bit/48 kHz WAVs across 28 categories), the perceptual sync point differs from the acoustic peak by more than 1 ms on **135 of 320 assets (42.2%)**. Aligning a long-swell whoosh or arrival chime by its peak causes audible lag or early triggers.

Every asset declares two distinct timing structures:

1. **5-point acoustic envelope (`timing`)**: monotonic timestamps `audible_start <= onset <= peak <= body_end <= audible_end`.
2. **Perceptual sync (`sync`)**: `at` (seconds from file start) and `meets` (`instant`, `action-start`, `move-peak`, `arrival`, or `release`), plus optional multi-hit `parts[]`.

## Universal Placement Formula

```text
start_time = visual_moment_time - (sync.at / playback_rate) + first_transient_offset
```

- At `playback_rate = 1.0`, a cue with `sync.at = 0.250 s` targeting a visual cut at `1.000 s` starts at `0.750 s`.
- At `playback_rate = 1.25`, the same cue starts at `0.800 s`.
- Both `ChaosEngine` (`compute_cue_start_s`) and `ChaosControl` (`schedule_earcon`) apply this exact rate-compensated formula.

## Pre-Calibrated Loudness, Ducking, and Safety Guards

| Guard | Contract Bound | Purpose |
| :--- | :--- | :--- |
| Short loudness | `short_150ms_max_lufs` in `[-32.0, -17.0]` LUFS | Consistent perceived punch across categories |
| Peak ceiling | `true_peak_dbtp` in `[-120.0, -3.0]` dBTP | Prevents inter-sample clipping on mobile speakers |
| Speech ducking | `under_voiceover_db` in `[-8.0, -1.0]` dB (`singleAsset`) or `[-12.0, -1.0]` dB (`timelineCueList`) | Attenuates SFX when `[onset, body_end]` overlaps VO or TTS |
| Sub-bass guard | `low_band_guard.cutoff_hz = 110` Hz (`max_energy_db` in `[-120.0, -3.0]`); timeline `sub_bass_db > -18.0` requires `low_shelf_duck_db <= -3.0` | Avoids low-mid masking under narration |
| Stereo phase | `stereo_correlation_min >= 0.0` | Prevents mono fold-down cancellation |
| Provenance | `spdx_license = "CC0-1.0"`, lowercase 64-hex `sha256` | Verifiable zero-telemetry asset allowlist |

## Multi-Repo Enforcement

- **Chaos Engine (live on `main`):** `addons/design-skills/scripts/sfx_manifest_qc.py` (`validate_manifest`, `compute_cue_start_s`, `is_key_compatible`, `inspect_wav`) validates `$defs.timelineCueList` manifests (`"schema": "ce-sfx-manifest/v1"`, `"cues": [...]`), verifying 5-point monotonic timing, `sync.meets` membership, `adapt.rate` bounds, pitched varispeed/key compatibility against `--bgm-key`, speech-overlap ducking (`under_voiceover_db` in `[-12.0, -1.0]`, `sub_bass_db > -18.0` requiring `low_shelf_duck_db <= -3.0`), hit density (`<= 6` hits per 10 s, `>= 0.5 s` same-ID gap), and 48 kHz 16/24-bit WAV SHA-256, peak (`<= -1.0 dBFS`), and stereo correlation (`>= 0.0`).
- **Chaos Control (live on `main`):** `core/earcon_sync_contract.py` (`EarconEnvelope`, `EarconManifestEntry`, `ScheduledEarcon`, `schedule_earcon`) enforces the **Hard Background Audio Mute Law** (`execution_surface == "background"` returns `audible_allowed=False`, `gain_db=-inf`, `reason="BACKGROUND_HARD_MUTE"`), `MAX_PEAK_DBTP = -3.0`, `under_voiceover_db` in `[-8.0, -1.0]`, and a `120 ms` default echo-refractory window (`DEFAULT_ECHO_REFRACTORY_MS = 120`) during duplex voice sessions.
- **Chaos Cut (live house baseline + Tier-2 tracked in `AutomatestHQ/chaos-cut#35`):** `shared/house-standards.json` locks final loudness at `-14.0 LUFS` and `<= -1.5 dBTP` via `skills/loudness-mastering/scripts/master_linear.sh`; the 4-tier perceptual sync timeline mixer and on-demand `CC0-1.0` pack loader are tracked in `AutomatestHQ/chaos-cut#35` (`[SFX-CUT-E1]`).
- **SHAFT (tracked in `AutomatestHQ/shaft#8614` / `[SFX-SH-E1]`):** specifies pure-Java 25 `AudioSyncPointVerifier` in `shaft-video` (`+0` Maven runtime deps) parsing 16-bit/24-bit PCM and 32-bit float WAV bytes and asserting `|actual_start - expected_start| <= 33.4 ms` (one frame at 30 fps).

```bash
# Validate a ce-sfx-manifest/v1 timeline cue manifest against local WAV assets and speech spans
python3 addons/design-skills/scripts/sfx_manifest_qc.py validate \
  manifest.json \
  --wav-root ./sfx \
  --bgm-key "C major pentatonic" \
  --speech-segments vad.json
```

## Minimal Valid Single-Asset Manifest Example

Validates against `$defs.singleAsset` in [ce-sfx-manifest-v1.schema.json](/schemas/ce-sfx-manifest-v1.schema.json):

```json
{
  "schema_version": "ce-sfx-manifest/v1",
  "id": "ui-whoosh-soft",
  "category": "transitions",
  "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "spdx_license": "CC0-1.0",
  "sample_rate_hz": 48000,
  "bit_depth": 24,
  "channels": 2,
  "timing": {
    "audible_start": 0.01,
    "onset": 0.04,
    "peak": 0.36,
    "body_end": 0.42,
    "audible_end": 0.50
  },
  "sync": {
    "at": 0.25,
    "meets": "move-peak",
    "note": "Align perceptual apex to midpoint of card slide"
  },
  "loudness": {
    "short_150ms_max_lufs": -21.5,
    "true_peak_dbtp": -3.5,
    "stereo_correlation_min": 0.0
  },
  "under_voiceover_db": -4.0,
  "low_band_guard": {
    "cutoff_hz": 110,
    "max_energy_db": -12.0,
    "highpass_recommended": true
  }
}
```

## Minimal Valid Timeline Cue-List Example (`sfx_manifest_qc.py`)

Validates against `$defs.timelineCueList` in [ce-sfx-manifest-v1.schema.json](/schemas/ce-sfx-manifest-v1.schema.json) and passes `python3 addons/design-skills/scripts/sfx_manifest_qc.py validate`:

```json
{
  "schema": "ce-sfx-manifest/v1",
  "cues": [
    {
      "id": "whoosh_soft_01",
      "duration_s": 0.80,
      "timing": {
        "audible_start": 0.02,
        "onset": 0.12,
        "peak": 0.34,
        "body_end": 0.62,
        "audible_end": 0.78
      },
      "sync": {
        "at": 0.28,
        "meets": "move-peak"
      },
      "tuning": "untuned",
      "playback_rate": 1.0,
      "adapt": {
        "rate": [0.75, 1.35]
      },
      "visual_s": 5.0,
      "first_transient_s": 0.0,
      "under_voiceover_db": -5.0,
      "sub_bass_db": -24.0,
      "license": "CC0-1.0"
    }
  ]
}
```

## Related

- [Torn-paper collage explainer and SPDX plugin firewall](/chaos/guides/collage-explainer-and-plugin-firewall)
- [Chaos Cut operator guide](/chaos/guides/chaoscut)
- [Chaos Cut studio architecture and brand overlays](/chaos/studio/chaos-cut-overview)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
