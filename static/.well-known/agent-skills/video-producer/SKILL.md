---
name: video-producer
description: Run commercial-safe Chaos Cut video production, post-mux echo gating, and Remotion or FFmpeg render pipelines. Do not use for non-media software tasks.
license: Apache-2.0
metadata:
  author: AutomatestHQ
  tags: [chaos-cut, video-producer, remotion, ffmpeg, audio-qc]
---

# Chaos Cut Video Producer Router

Canonical source: `https://github.com/AutomatestHQ/chaos-cut` (`skills/video-producer/SKILL.md`).
Enforces commercial-safe SPDX licensing, `shared/scripts/postmux_echo_gate.py` (`pause_tail_rms_dbfs <= -44.0 dBFS`, `early_to_late_drop_db >= 18.0 dB`, `TP <= -1.5 dBTP`), and flat leaf subskill discovery.
