# Meshic Procedural Patterns & Five-Tier Caliber ASCII Banners

Zero-CLS dual-theme guide to the clean-room Meshic 9-effect pattern compiler and 5-tier Caliber v2.1 installer banner system.

Canonical HTML: https://docs.automatest.org/chaos/agents/meshic-procedural-patterns-and-caliber-ascii-banners
Hub Index: https://docs.automatest.org/llms.txt

# Meshic Procedural Patterns & Five-Tier Caliber ASCII Banners

This guide documents the clean-room procedural pattern compiler (**9 effects**: `LEGO Mosaic`, `Masked Grid Shimmer`, `Halftone Dots`, `ASCII Grid`, `Scanlines`, `Ordered Dither`, `Node Graph`, `Starburst`, and `Flannel`) and the 5-tier adaptive `/install` ASCII banner stack shared across the Chaos ecosystem. All implementations add `0` copyleft or third-party runtime dependencies.

## Architecture Diagram (`CLS = 0.000`)

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/meshic-caliber-ascii-architecture-light.svg"
    alt="Meshic Procedural Pattern and Five-Tier Caliber ASCII Banner Architecture (Light)"
    width="840"
    height="320"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/meshic-caliber-ascii-architecture-dark.svg"
    alt="Meshic Procedural Pattern and Five-Tier Caliber ASCII Banner Architecture (Dark)"
    width="840"
    height="320"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Five-Tier `/install` Terminal Capability Table

| Tier | Capability | Escape Format | Accessibility & Fallback |
| --- | --- | --- | --- |
| 1 | `plain` | None (pure ASCII) | `--screen-reader`, `NO_COLOR`, non-TTY pipes |
| 2 | `ansi16` | Semantic 4-bit SGR | Respects user terminal palette |
| 3 | `ansi256` | Quantized xterm-256 | SSH and legacy multiplexers |
| 4 | `truecolor` | 24-bit RGB SGR | Modern desktop and mobile terminals |
| 5 | `kitty_sixel` | Vector / raster graphics | Full Caliber v2.1 crisp glyph preview |

## WCAG 2.2 AA / AAA Contrast Ledger

| Surface / Token | Hex | Background | Contrast | Rating |
| --- | --- | --- | --- | --- |
| Automatest Wordmark (Plate Required) | `#005596` | `#FFFFFF` | `7.66:1` | `AAA` |
| OMG Cyan D-Pad | `#38BDF8` | `#090D16` | `9.07:1` | `AAA` |
| OMG Gold Pixel Core | `#FACC15` | `#090D16` | `12.69:1` | `AAA` |
| Chaos VR Structural Emerald (Large Only) | `#3C8527` | `#090D16` | `4.23:1` | `AA-Large` |
| Chaos VR Luminous Voxel Ink | `#4ADE32` | `#090D16` | `10.90:1` | `AAA` |

## Clean-Room Firewalls & Verification Oracle

- Proprietary pattern web apps (`meshic.app`), `LGPL-3.0-or-later` `chafa`, and unverified third-party FIGlet `.flf`/`.tlf` fonts remain **hard-firewalled** (`0` copied lines or bundled fonts).
- `ShaftAsciiAndMeshicPatternOracle` in SHAFT Engine enforces a separate **width-driven TTY fallback ladder** (Tier 1 wide `>= 88` cols, Tier 2 `>= 54` cols, Tier 3 `< 54` cols, Tier 4 `!stdoutTty && hasDevTty`, Tier 5 `screenReader || noColor || !stdoutTty` plain semantic header), which orders tiers opposite to the `/install` capability table above. It checks the monochrome SHAFT oracle palette (rejecting `#C4162A`), XML/XXE/entity/script safety, SVG node counts, RGBA PNG `color_type == 6`, SHA-256 golden digests, and `18x20` moat touches with zero external Maven dependencies.
- Separately from the SHAFT oracle, mobile terminal views clamp ASCII banners to `54` columns with zero SIGWINCH churn, and daemon artwork upload endpoints enforce `XXE`, `SSRF`, and `16 MP` bomb guards.

```json
{
  "wave": "MSH",
  "effects": ["LEGO Mosaic", "Masked Grid Shimmer", "Halftone Dots", "ASCII Grid", "Scanlines", "Ordered Dither", "Node Graph", "Starburst", "Flannel"],
  "bannerTiers": ["plain", "ansi16", "ansi256", "truecolor", "kitty_sixel"],
  "clsMax": 0.0,
  "mobileBannerMaxCols": 54,
  "copyleftDeps": 0
}
```

## Related

- [AAA Game Subsystems & Live-DCC MCP Firewall](/chaos/agents/aaa-game-subsystems-and-dcc-mcp-firewall)
- [Chaos VR 15-Modality Glasses Engine & Clean-Room Minecraft Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
