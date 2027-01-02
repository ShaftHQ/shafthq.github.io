# 36 Kinetic Text Effects & Multi-Surface Typography Governance (Wave KTX)

Clean-room Wave KTX governance for 36 kinetic text primitives (TX01..TX36) enforcing UAX #29 and W3C alreq-gap Arabic cursive integrity, .sr-only split-DOM accessibility, TX02 aria-busy coalescing, inline-grid CLS = 0.000, ADR-005 approval anti-spoofing, GPL-3.0 typed.js firewall, and Quest 3 MSDF comfort downgrades across 11 repositories.

Canonical HTML: https://docs.automatest.org/chaos/agents/kinetic-text-effects-and-typography-governance
Hub Index: https://docs.automatest.org/llms.txt

# 36 Kinetic Text Effects & Multi-Surface Typography Governance

Wave `KTX` (`ADR-KTX-DOC-001`) formalizes 36 production web, terminal, video, and spatial kinetic text primitives (`TX01..TX36`) into a clean-room architecture across eleven ecosystem components with `0` copied upstream lines, `+0` third-party runtime dependencies, `+0 B` growth in `always-loaded-budget.json` (`7,083 B`), and `+0 B` growth in `src/css/tokens.css` (`2,965 B`).

:::info Status
The Wave `KTX` `TX01..TX36` taxonomy, W3C `alreq-gap` Arabic cursive lock, `.sr-only` split-DOM contract, `TX02` `aria-busy` coalescer, Chaos Control `ADR-005` approval fence, and Quest 3 MSDF comfort downgrade matrix are tracked in upstream issues [`AutomatestHQ/chaos-engine#1558`](https://github.com/AutomatestHQ/chaos-engine/issues/1558), [`AutomatestHQ/chaos-cut#194`](https://github.com/AutomatestHQ/chaos-cut/issues/194), [`AutomatestHQ/chaos-control#458`](https://github.com/AutomatestHQ/chaos-control/issues/458), [`AutomatestHQ/shaft#8922`](https://github.com/AutomatestHQ/shaft/issues/8922), [`AutomatestHQ/chaos-terminal#406`](https://github.com/AutomatestHQ/chaos-terminal/issues/406), [`AutomatestHQ/automatest-brain#226`](https://github.com/AutomatestHQ/automatest-brain/issues/226), [`AutomatestHQ/omg-brain#133`](https://github.com/AutomatestHQ/omg-brain/issues/133), [`AutomatestHQ/chaos-vr#172`](https://github.com/AutomatestHQ/chaos-vr/issues/172), and [`AutomatestHQ/docs#1586`](https://github.com/AutomatestHQ/docs/issues/1586). The private control-plane (`Chaos Hub (private control plane)`) and storefront (`Automatest Web (public storefront)`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/kinetic-text-36-governance-light.svg"
    alt="Wave KTX 36 Kinetic Text Effects Governance Pipeline (Light)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/kinetic-text-36-governance-dark.svg"
    alt="Wave KTX 36 Kinetic Text Effects Governance Pipeline (Dark)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave KTX 6-category TX01..TX36 taxonomy and SPDX firewall, UAX #29 / W3C alreq-gap Arabic cursive shaping lock, .sr-only split-DOM contract, ADR-005 approval fence, and multi-surface runtime (CLS = 0.000).</figcaption>
</figure>

## 1. Six Mandatory Architectural Guardrails (`ADR-KTX-DOC-001`)

1. **Unicode `UAX #29` & W3C `alreq-gap` Arabic Cursive Shaping**: Per-letter `inline-block` or `transform` splitting, non-zero `letter-spacing` (`TX34`), and `-webkit-text-stroke` (`TX22`, `TX35`) sever Arabic (`ar`/`arz`) contextual glyph joining. `:lang(ar)` enforces `letter-spacing: 0.0em`, bans `-webkit-text-stroke` on `TX22` and `TX35` in favor of `dual_fill_clip`, and routes reveals to whole-word `clip-path`.
2. **Screen-Reader `.sr-only` Split-DOM Contract**: Because VoiceOver and NVDA ignore `aria-label` on non-interactive `span` wrappers, split glyph trees (`TX01`, `TX03`, `TX08`, `TX11`, `TX13`, `TX19`, `TX24`, `TX29`, `TX33`) pair one `.sr-only` canonical text node with `aria-hidden="true"` on the animated visual tree.
3. **Throttled `aria-busy` AI Streaming (`TX02`)**: Sets `aria-busy="true"` during token generation, coalesces `aria-live="polite"` updates to `>= 400 ms` clause boundaries, caps the frontier cursor pulse at `<= 1.0 Hz` (WCAG 2.2 SC `2.3.1`), and exposes a keyboard Stop control (SC `2.2.2`).
4. **Zero-CLS Intrinsic Width Reservation (`CLS = 0.000`)**: `TX05`, `TX11`, `TX17`, `TX19`, `TX30`, `TX32`, and `TX34` stack maximum-width sizers in `inline-grid` (`grid-area: 1 / 1`) alongside `Caliber Duo v1.0.0` (`1000 UPM`, `xHeight = 520/528`) `@font-face` `size-adjust` and `ascent-override` metrics.
5. **Chaos Control `ADR-005` Approval Anti-Spoofing Fence**: Fails closed with `KINETIC_TEXT_FORBIDDEN_ON_APPROVAL_SURFACE` if deceptive displacement or morphing effects (`TX01`, `TX04`, `TX05`, `TX08`, `TX13`, `TX17`, `TX19`, `TX24`, `TX27`, `TX33`) appear on `MAX_APPROVALS = 1` confirmation cards.
6. **Quest 3 `72/90/120 Hz` MSDF Comfort Downgrade**: Auto-downgrades 9 vection and retinal-shear effects (`TX08`, `TX11`, `TX13`, `TX18`, `TX24`, `TX26`, `TX31`, `TX33`, `TX36`) to static `TX09` MSDF reveals inside stereo XR panels bounded to `1.2..2.5 m` depth and `<= 0.35 m/s`.

## 2. Clean-Room SPDX Firewall & Relicensing Watchouts

| Upstream Source / Standard | Pinned Reference | License / Classification | Firewall Disposition |
| :--- | :--- | :--- | :--- |
| `mattboldt/typed.js` (`v3.0.0`) | Jan 2026 release | `GPL-3.0-or-later` / commercial | Hard-firewalled (switched from `MIT` in `v2.1.0`; `+0` external typewriter deps) |
| `TypeIt` & `Motion+` (`splitText`) | Commercial tiers | Paid commercial | Hard-firewalled |
| Vol. 16 Specimen Grid & Reel Repost | Visual 6x6 reference + audio | All rights reserved | Hard-firewalled (`0` copied graphics, code, or commercial audio) |
| `awe0bit/Micro-Lab`, `Remocn/remocn`, `av/remotion-bits`, `holy-cursor/Remotion-Effects-Library` | `475e8f1`, `f207d45`, `main` | `MIT` | Clean-room concept study only (`0` copied lines; example art firewalled) |
| `seek-oss/capsize`, `floating-ui`, `shshaw/Splitting` | `89409a9`, `267c995`, `e905064` | `MIT` | Clean-room metric and `Intl.Segmenter` math only (`0` copied lines) |
| Unicode `UAX #29`, W3C `alreq` / `alreq-gap`, WCAG 2.2 | Open web specifications | Public standard | Adopted normative foundation |

## 3. Six-Category `TX01..TX36` Primitive Matrix

| Category | Primitives | Core Mechanism | Key Guardrails |
| :--- | :--- | :--- | :--- |
| **1. Stream & Slot (`TX01..TX06`)** | `TX01` Roll Over, `TX02` AI Stream, `TX03` Dock, `TX04` Autocorrect, `TX05` Word Wheel, `TX06` To Tag | Dual-clone `translateY(-100%)`, token slice + frontier dot, Gaussian scale, SVG `stroke-dashoffset`, `inline-grid` drum, pill morph | `.sr-only` + `aria-hidden="true"` (`TX01/03`); `aria-busy="true"` + `>= 400 ms` + `<= 1.0 Hz` (`TX02`); `CLS = 0.000` (`TX05`); `>= 24x24px` chip dismiss (`TX06`); `TX01/04/05` banned by `ADR-005` |
| **2. Reveal & Spring (`TX07..TX12`)** | `TX07` Underline, `TX08` Magnetic, `TX09` Unmask, `TX10` Tab Slide, `TX11` Width Wave, `TX12` Circle It | Logical `scaleX`, damped spring `translate3d`, `clip-path: inset()`, `role="switch"`, variable `wdth`, SVG `pathLength="1"` | RTL `inline-start` (`TX07`); `TX08` `<= 12px`, `ADR-005` ban & VR downgrade; cursive-safe `TX09`; `>= 4.5:1` / `>= 3.0:1` (`TX10`); `inline-grid` max-`wdth` (`TX11`); clears Arabic diacritics (`TX12`) |
| **3. Field & Utility (`TX13..TX18`)** | `TX13` Repel, `TX14` Soft Reveal, `TX15` Reflow, `TX16` Brackets, `TX17` Copied, `TX18` Slices | Inverse-square `translate3d`, opacity + bounded blur, `contain: layout` resize, flanking ticks, pill swap, `clip-path: polygon()` | `TX13` banned on `ADR-005` & VR; whole-word Arabic safe (`TX14`); `>= 24x24px` arrow resize (`TX15`); `aria-hidden="true"` ticks (`TX16`); fixed sizer + secret scrub (`TX17`); `<= 3.0 Hz` + VR downgrade (`TX18`) |
| **4. State & Compare (`TX19..TX24`)** | `TX19` Case Shift, `TX20` Resize, `TX21` Typing Dots, `TX22` Compare, `TX23` Focus, `TX24` Cursor Trail | Uppercase wave, 4-corner gizmo, 3-dot `translateY`, solid vs outline scrubber, active vs `2px` blur, `<= 24`-node ring buffer | Brand casing lock (`TX19`); keyboard scale (`TX20`); `<= 1.0 Hz` (`TX21`); Arabic `dual_fill_clip` replacing `-webkit-text-stroke` (`TX22`); `:focus-visible` unblur (`TX23`); VR & `ADR-005` ban (`TX24`) |
| **5. Highlight & Audio (`TX25..TX30`)** | `TX25` Find, `TX26` On a Path, `TX27` Edits, `TX28` Hover Fill, `TX29` Voice, `TX30` Open Up | `::highlight()`, SVG `textPath`, `del`/`ins` redline, `@media (hover: hover)` wipe, 29-bar RMS `scaleY`, center-outward `clip-path` | Zero DOM split (`TX25`); RTL & VR downgrade (`TX26`); `ADR-005` ban (`TX27`); midpoint `>= 4.5:1` (`TX28`); bar-level `scaleY` (`TX29`); cursive-safe whole-word `clip-path` (`TX30`) |
| **6. Scroll & Echo (`TX31..TX36`)** | `TX31` Lean, `TX32` Skeleton, `TX33` Ripple, `TX34` Expand, `TX35` Repeat, `TX36` Scroll Fill | `skewX <= 12 deg`, metric-matched shimmer, radial `translateY`, optical tracking, 5-stack echo, `animation-timeline: view()` | VR downgrade (`TX31`); `aria-busy="true"` + `<= 0.8 Hz` + `Caliber Duo` box (`TX32`); `ADR-005`/Arabic/VR fence (`TX33`); `letter-spacing: 0.0em` on `:lang(ar)` (`TX34`); no Arabic `-webkit-text-stroke` (`TX35`); `0.0 px` cap-band + VR downgrade (`TX36`) |

## 4. Wave KTX 11-Repository Spoke Matrix

| Slot | Key | Repository / Component | Tracking | Enforced Clean-Room Invariants |
| :--- | :--- | :--- | :--- | :--- |
| `01/11` | `KTX-CE-E1` | `AutomatestHQ/chaos-engine` | `#1558` | Root `TX01..TX36` governor, `UAX #29` + `alreq-gap`, `.sr-only` split-DOM, `TX02` `>= 400 ms`, SPDX firewall (`+0 B` L1) |
| `02/11` | `KTX-CUT-E1` | `AutomatestHQ/chaos-cut` | `#194` | Deterministic `frame/fps` (`0 MiB` CPU failover), `9:16` `x <= 772` & `16:9` 120 BPM bar-snap |
| `03/11` | `KTX-CTL-E1` | `AutomatestHQ/chaos-control` | `#458` | `ADR-005` `KINETIC_TEXT_FORBIDDEN_ON_APPROVAL_SURFACE` (`MAX_APPROVALS = 1`) + settle wait |
| `04/11` | `KTX-SHF-E1` | `AutomatestHQ/shaft` | `#8922` | Pure JDK 17 (`-Xlint:all -Werror`) `.sr-only`, `alreq-gap`, `CLS = 0.000`, WCAG 2.2 oracle |
| `05/11` | `KTX-CT-E1` | `AutomatestHQ/chaos-terminal` | `#406` | Pure JDK 17 `?1049h`-safe, zero-`SIGWINCH`, DEC-2026 `54`-col drawer (`<= 16,384 B`) |
| `06/11` | `KTX-ATB-E1` | `AutomatestHQ/automatest-brain` | `#226` | `Caliber Duo v1.0.0` `size-adjust`/`ascent-override` `CLS = 0.000` synthesizer |
| `07/11` | `KTX-OMG-E1` | `AutomatestHQ/omg-brain` | `#133` | Formula v9.3 `arz` cursive lock (`0.0em`, no stroke), `U+2068..U+2069` BiDi isolation |
| `08/11` | `KTX-HUB-E1` | Chaos Hub (private control plane) | Internal | `cas://sha256/` manifest store + AG-UI `chaos.kinetic.stream.v1` SSE projector |
| `09/11` | `KTX-CVR-E1` | `AutomatestHQ/chaos-vr` | `#172` | Quest 3 `72/90/120 Hz` MSDF downgrade (`1.2..2.5 m`, `<= 0.35 m/s`, `<= 4,740 MiB` VRAM) |
| `10/11` | `KTX-WEB-E1` | Automatest Web (public storefront) | Internal | 36-cell interactive specimen playground (`CLS = 0.000`, `360px` `1.35x` font scale) |
| `11/11` | `KTX-DOC-E1` | `AutomatestHQ/docs` | `#1586` | `ADR-KTX-DOC-001` guide + paired `860x360` Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 5. Wave KTX Contract Example

```json
{
  "wave": "KTX",
  "adr": "ADR-KTX-DOC-001",
  "taxonomy": { "range": "TX01..TX36", "categories": 6, "totalEffects": 36 },
  "arabicShaping": {
    "standard": ["UAX #29", "W3C alreq-gap"],
    "letterSpacing": "0.0em",
    "forbidWebkitTextStrokeOn": ["TX22", "TX35"],
    "revealStrategy": "whole_word_clip_path"
  },
  "accessibility": {
    "splitDomContract": "sr_only_plus_aria_hidden_true",
    "tx02AriaBusy": true,
    "tx02CoalesceMinMs": 400,
    "tx02MaxPulseHz": 1.0,
    "layoutReservation": "inline-grid",
    "clsTarget": 0.0,
    "fontMetrics": { "family": "Caliber Duo v1.0.0", "upm": 1000, "overrides": ["size-adjust", "ascent-override"] }
  },
  "approvalFence": {
    "adr": "ADR-005",
    "errorCode": "KINETIC_TEXT_FORBIDDEN_ON_APPROVAL_SURFACE",
    "maxApprovals": 1,
    "bannedEffects": ["TX01", "TX04", "TX05", "TX08", "TX13", "TX17", "TX19", "TX24", "TX27", "TX33"]
  },
  "spdxFirewall": {
    "blockedPackages": [{ "name": "typed.js", "version": "3.0.0", "license": "GPL-3.0-or-later" }]
  },
  "quest3Comfort": {
    "refreshHz": [72, 90, 120],
    "depthRangeM": [1.2, 2.5],
    "maxSpeedMs": 0.35,
    "downgradeToStaticMsdf": ["TX08", "TX11", "TX13", "TX18", "TX24", "TX26", "TX31", "TX33", "TX36"]
  }
}
```

## Related

- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
- [Disney 12 Motion Principles & UI Physics](/chaos/agents/disney-12-motion-principles-and-ui-physics)
- [Core Web Vitals & Hybrid E2E](/chaos/guides/core-web-vitals-and-hybrid-e2e)
- [Chaos VR Architecture](/chaos/vr/architecture)
