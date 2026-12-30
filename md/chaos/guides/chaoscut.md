# ChaosCut operator guide

Onboard AutomatestHQ/chaos-cut v4.0.0, a commercial-safe 3-mode AI video, animation, and voice-clone studio tuned for 6 GB VRAM workstations.

Canonical HTML: https://docs.automatest.org/chaos/guides/chaoscut
Hub Index: https://docs.automatest.org/llms.txt

**Chaos Cut** (`AutomatestHQ/chaos-cut`, `v4.0.0`, Apache-2.0; package name `video-producer` in `pyproject.toml`) is Automatest's modular, commercial-safe AI video production engine built for **6 GB VRAM Linux Mint workstations** (`<= 4.8 GB` hard stage ceiling on RTX 3060). It combines `ffmpeg`, permissive open-source AI (`MIT`, `Apache-2.0`, `BSD-3-Clause`, `LGPL-2.1+`), `fframes`, Motion Canvas, and Remotion.

## Three production modes

| Mode | Resolution / FPS | Skill modules | Audio bus | Framing and companion signature |
| :--- | :--- | :--- | :--- | :--- |
| `omg-shorts` | `1080x1920` (`9:16`, `30 fps`) | `skills/shorts-producer` + `skills/omg-shorts` | OST-adaptive 8-bit/16-bit score (`-25 LUFS` under voice, `-4.5 dB @ 2.4 kHz`) + `-14 LUFS` voice | 4-mode CRT/split/gameplay/era-montage framing, `Pixel Ahmed` 16-bit sprite, `Handjet` + `Press Start 2P`, teal pixel-ring outro |
| `automatest-shorts` | `1080x1920` (`9:16`, `30 fps`) | `skills/shorts-producer` + `skills/automatest-shorts` | Futuristic Zen-Automation stems (`crystalline-pipeline`, `neural-breath`, `zero-flake-sanctuary`, `architects-horizon`) | Full-speaker framing on stress/hook words vs. `50/50` `y=960` split on technical keywords, `Robo-Mohab` sprite, Night Navy `#00263F` single-`<span>` `<bdi>` captions |
| `automatest-training` | `1920x1080` (`16:9`, `30 fps`) | `skills/automatest-training` | `-14 LUFS` studio voice + Zen harmonic chapter stingers (`-60 dBFS` clean silence during live code) | Light Wash `#E6F0F8->#FFFFFF` and Deep Blue `#00335C` stages (no pixel sprites), Top Live Topic & 5-Step Scope HUD, `396x248px` bottom-right PiP dock, 4-state director, zero PiP subtitle overlap |

## Setup profiles and 6 GB VRAM gates

Choose one idempotent setup profile from `docs/setup/INSTALL.md`. Every downloaded model, binary, and font is verified against SHA-256 entries in `models.lock.json`.

| Profile | Purpose | Model disk | Hardware requirement |
| :--- | :--- | :--- | :--- |
| `minimal` | QA gate, CPU captions (`faster-whisper medium`), Remotion renders, loudness, DFN3 CLI, delivery | `~1.6 GB` + `~3 GB` toolchains | No GPU required (Linux or macOS) |
| `gpu` | Adds GPU ASR (`large-v3`), CTC alignment, BiRefNet + ViTMatte matting, Chatterbox Nano + DFN3 English dub chain | `~9.5 GB` additional | NVIDIA driver `>= 550` (`>= 580` for CUDA 13.2 PyTorch 2.15.0 / Nano wheels) |
| `extras` | Optional anime rig (`Rhubarb`, `fframes`/Rust), Demucs, ClearVoice, BEN2, MediaPipe, `earshot`, `sox`/`rubberband`, `rclone` | `~1.5 GB` additional | CPU or GPU; opt-in models need explicit `--only` |
| `all` | Installs every profile above | `~11.6 GB` | Full workstation setup |

```bash
git clone https://github.com/AutomatestHQ/chaos-cut.git
cd chaos-cut

# Preview the install plan without modifying disk
scripts/setup/bootstrap.sh --profile minimal --dry-run

# Run full GPU setup (prints sudo apt-get commands unless --allow-sudo is passed)
scripts/setup/bootstrap.sh --profile gpu --allow-sudo

# Fetch SHA-256-verified models, binaries, and fonts, then verify environment health
python3 scripts/setup/fetch_models.py --profile gpu
python3 scripts/setup/doctor.py --profile gpu
```

:::info
On shared workstations running resident GPU services, Chaos Cut enforces a `<= 4.8 GB` VRAM stage ceiling on 6 GB cards via `skills/gpu-job-on-shared-workstation` and `skills/gpu-watch` (one model at a time, thermal checks, stop-and-restore health checks).
:::

## CLI quickstart

Use `shared/scripts/video_producer_ctl.py` for mode inspection, beat planning, logo firewalls, and mixed-script bidi validation:

```bash
# List registered production modes
python3 shared/scripts/video_producer_ctl.py list-modes

# Compose a Zen-Automation music prompt for a short script
python3 shared/scripts/video_producer_ctl.py compose-music-prompt \
  --mode automatest-shorts \
  --script "Prevent flaky tests in your CI/CD pipeline"

# Enforce mentioned-only third-party tool logo firewall
python3 shared/scripts/video_producer_ctl.py audit-logos \
  --transcript "Today we cover Selenium WebDriver" \
  --logos Selenium

# Validate Brand v1.1 single-span <bdi> captions
python3 shared/scripts/video_producer_ctl.py validate-bidi \
  --html '<span>Core step in <bdi dir="ltr">test automation</bdi></span>'

# Run commercial SPDX license audit and unit tests
python3 shared/scripts/validate_licences.py .
python3 -m unittest discover -s tests -v
```

Additional shipped subcommands on `video_producer_ctl.py` are `plan-beats`, `plan-training`, `compile-sprite-spec`, and `validate-config`.

## Commercial-safe SPDX and dataset gates

`references/engine/commercial-license-matrix.md` audits both **source code** and **pretrained weights** before any commercial course or monetized video run:

- **Approved stack (`MIT`, `Apache-2.0`, `BSD-3-Clause`, `LGPL-2.1+`, `CC0-1.0`):** `ben2-base`, `birefnet`, `vitmatte-small`, `sam2.1-tiny`, `mediapipe-face-landmarker` (CPU), `libplacebo` Vulkan `ewa_lanczos4sharpest` (shader-based, zero training data), `chatterbox-tts`, `qwen3-tts`, `kokoro-82m`, `faster-whisper`, `deepfilternet3`, `stable-diffusion-cpp`, `wan2.1-1.3b`, and opt-in `pbrify-upscaler-dat2-v1`.
- **Blocked non-commercial, copyleft, or dataset-tainted traps:** `wav2lip`, `sadtalker`, `v-express`, `insightface-buffalo_l`, `ultralytics-yolo` (`AGPL-3.0`), `codeformer`, `gfpgan`, `rmbg-1.4` / `rmbg-2.0`, `rvm` (`GPL-3.0`), and stock `realesrgan-x4v3` / `realesrgan-x4plus-anime-6b` pretrained weights (reclassified out of default commercial profiles due to academic research datasets).
- **Disabled unless owner overrides:** `musetalk-1.5` (`MIT`) is off by default and requires explicit owner override.

:::warning
Remotion is free for individuals and companies with up to 3 people; larger organizations require a commercial Remotion company license. Never publish, upload, or post generated videos without explicit owner approval.
:::

## Chaos Engine and shared brand assets

Chaos Cut delegates agent discipline, verification gates, and shared standards to Chaos Engine plus repository-level contracts:

1. **Harness startup (`SKILL.md`):** Start every session with `python3 .chaos-engine/tool.py entry --full` (or the user-level Chaos Engine install) and `doctor`, then load `skills/iterative-production-loop/SKILL.md` and one Level-1 media card under `cards/media-types/`.
2. **House numbers (`shared/house-standards.json`):** Single source of truth for loudness (`-14.0 LUFS` integrated, `-1.5 dBTP` true peak, `-25.0 LUFS` BGM under voice), `1080x1920` and `1920x1080` safe zones, cold-open length (`>= 3.0 s`), and B-roll limits (`max_clip_s: 3.0`).
3. **Shared brand kits (`shared/brand/`):** Stores `brand.json`, `automatest/brand-kit.json`, and font locks verified by `doctor.py` against `models.lock.json` so Arabic text renders with connected glyphs (`Handjet`, `Cairo`, `Noto Sans Arabic`) and inline Latin terms stay isolated via `<bdi dir="ltr">`.
4. **Portable skill discovery and link checks:** Discover and verify cross-host skill overlays with `python3 .chaos-engine/runtime/skill_overlay.py --list-registry` and `python3 .chaos-engine/runtime/skill_overlay.py --verify-links`.

## Studio VDC verification loop (`probe -> edit -> check -> look -> review`)

Every rendered Chaos Cut episode enforces two-pass loudness (`-14.0 LUFS` integrated, `-1.5 dBTP` true peak) and 4-zone speaker restoration house laws. Under the shared Automatest **SPEC v2 / VDC** contract (`harness/runtime/vdc_verifier.py` in Chaos Engine), verification steps follow a fail-closed loop:

```text
probe -> edit -> check (--expect-identity S:M) -> look (contact sheet) -> review
```

- **Independent probe & `output_identity` (`S:M`):** Measure output loudness, resolution, and duration independently after render and fail closed (`not_measured` or `attribution: "unresolved"`) if the rendered file changed or could not be probed.
- **Upstream Chaos Cut Wave FFM extensions ([AutomatestHQ/chaos-cut#32](https://github.com/AutomatestHQ/chaos-cut/issues/32)):** `spec_contract.py --json`, `--sparse` active-span Remotion-over-FFmpeg compositing (`55–75%` 2-core failover speedup), and `episode_review_page.py` (`C1..Cn` / `T1..Tn` 9:16 safe-zone mark-and-copy review snapshots) are tracked on the roadmap below.

## Available vs. planned roadmap

| Capability | Status | Tracking issue |
| :--- | :--- | :--- |
| 3-mode studio (`omg-shorts`, `automatest-shorts`, `automatest-training`), `bootstrap.sh`, `fetch_models.py`, `doctor.py` | Available | Shipped in `AutomatestHQ/chaos-cut` (`v4.0.0`) |
| SPDX license matrix audit (`audit-licenses`) and SHA-256 `models.lock.json` verification | Available | Shipped in `AutomatestHQ/chaos-cut` (`v4.0.0`) |
| `spec_contract.py --json`, `--sparse` active-span compositing, and `episode_review_page.py` (`[FFM-CUT-E1]`) | Planned / Roadmap | [AutomatestHQ/chaos-cut#32](https://github.com/AutomatestHQ/chaos-cut/issues/32) |
| Phase-wrapped 60 fps zero-shimmer loops, singleton `GLView` WebGL pooler, `feColorMatrix` duotone normalizer, and single-mount Tiles turn (`[CIN-CC-S8]`) | Planned / Roadmap | [AutomatestHQ/chaos-cut#6 (index entry #211 / CIN-CC-S8)](https://github.com/AutomatestHQ/chaos-cut/issues/6) |
| Chaos Engine v1.x / v2.0 living ecosystem roadmap | Planned / Roadmap | [AutomatestHQ/chaos-engine#1029](https://github.com/AutomatestHQ/chaos-engine/issues/1029) |

## Related

- [Unified 60-second ecosystem onboarding](/chaos/walkthroughs/ecosystem-60s-onboarding)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
- [Install quickstart](/chaos/install/quickstart)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
