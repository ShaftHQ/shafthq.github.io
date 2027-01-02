---
name: chaos-terminal
description: Operate Chaos Terminal VT/escape-safe Pocket HUDs, mTLS streams, and isolated .grok/.claude co-installs. Do not use for browser or VR tasks.
license: MIT
metadata:
  author: AutomatestHQ
  tags: [chaos-terminal, pocket-hud, vt-safety, mtls]
---

# Chaos Terminal Router

Canonical source: `https://github.com/AutomatestHQ/chaos-terminal` (`skills/chaos-terminal/SKILL.md`).
Enforces `?1049h`-safe Caliber v2.1 Pocket HUD framing (`<= 16,384 B`), BiDi sanitization preserving `U+200D`, and `[compat.claude] = false` `.grok` co-install isolation.
