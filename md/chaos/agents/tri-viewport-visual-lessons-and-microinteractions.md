# Tri-Viewport Interactive Visual Lessons & 25-Micro-Interaction Governance

Clean-room architecture for single-DOM Tri-Viewport (9:16 Reel, 1:1 Square, 16:9 Course Lab) visual playgrounds and compositor-only WCAG 2.2 micro-interactions (Wave ATH).

Canonical HTML: https://docs.automatest.org/chaos/agents/tri-viewport-visual-lessons-and-microinteractions
Hub Index: https://docs.automatest.org/llms.txt

# Tri-Viewport Interactive Visual Lessons & 25-Micro-Interaction Governance

Wave `ATH` standardizes clean-room single-DOM Tri-Viewport visual lessons (`9:16` Short, `1:1` Square, and `16:9` DevTools Course Playground) and 25 compositor-only WCAG 2.2 micro-interactions across the Automatest repository family with `0` copied upstream lines, `+0` third-party runtime dependencies, and `+0 B` L1 budget growth.

:::info Status
The Wave `ATH` single-DOM Tri-Viewport stage, 25-pattern compositor physics verifier, slide-lease confirmation gate, and Quest 3 spatial torso comfort oracle documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1531`](https://github.com/AutomatestHQ/chaos-engine/issues/1531), [`AutomatestHQ/chaos-cut#186`](https://github.com/AutomatestHQ/chaos-cut/issues/186), [`AutomatestHQ/chaos-control#445`](https://github.com/AutomatestHQ/chaos-control/issues/445), [`AutomatestHQ/shaft#8907`](https://github.com/AutomatestHQ/shaft/issues/8907), [`AutomatestHQ/chaos-terminal#390`](https://github.com/AutomatestHQ/chaos-terminal/issues/390), and [`AutomatestHQ/chaos-vr#160`](https://github.com/AutomatestHQ/chaos-vr/issues/160).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/tri-viewport-microinteraction-architecture-light.svg"
    alt="Wave ATH Tri-Viewport Visual Lesson and 25-Micro-Interaction Pipeline (Light)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/tri-viewport-microinteraction-architecture-dark.svg"
    alt="Wave ATH Tri-Viewport Visual Lesson and 25-Micro-Interaction Pipeline (Dark)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave ATH clean-room SPDX firewall, single-DOM Tri-Viewport stage, 20+5 compositor physics & WCAG 2.2 parity, and multi-repo delivery pipeline (CLS = 0.000).</figcaption>
</figure>

## 1. Core Clean-Room & Accessibility Guarantees

- **Clean-Room SPDX Firewall**: Hard-firewalls proprietary third-party visual lesson SaaS kits, unlicensed (`NOASSERTION`) UI repos, paid motion plugins, and expression-evaluating animation runtimes (`CWE-95`), deriving all motion timing from W3C native CSS/Web Animations and MIT physics math.
- **Single-DOM Tri-Viewport Stage**: One accessible HTML/CSS/JS source switches cleanly across three aspect ratios:
  - `9:16` (`1080x1920`, symmetric `(540, 960)` Chaos Cut Short frame)
  - `1:1` (`1080x1080` square social card)
  - `16:9` (`1920x1080` interactive course lab with live DevTools track/state overlay and Pure Selenium JUnit 6 code pane)
- **Compositor-Only & WCAG 2.2 Parity**: Enforces `transform`, `opacity`, and `grid-template-rows` transitions, plus mandatory non-gesture fallbacks across all 25 patterns:
  - **SC 2.5.1 (Pointer Gestures)**: Single-pointer button alternatives for `Slide to confirm`, `Swipe to delete`, `Pattern unlock`, and `Pull to refresh`.
  - **SC 2.5.7 (Dragging Movements)**: Stepper/button alternatives for `Drag to reorder` and `Velocity slider`.
  - **SC 2.2.1 (Timing Adjustable)**: `Undo countdown >= 5s` with pause-on-focus and keyboard cancel.
  - **RTL & Reduced Motion**: Logical `[dir="rtl"]` mirroring and `0ms` instant state resolution under `prefers-reduced-motion: reduce`.

## 2. Tri-Viewport Matrix & Spoke Enforcement

| Viewport | Dimensions | Primary Consumer | Verification Gate |
| :--- | :--- | :--- | :--- |
| `9:16` Short | `1080x1920` (`540, 960` center) | Chaos Cut & One More Game | Safe-zone clearance + `-14.0 LUFS` audio sync |
| `1:1` Square | `1080x1080` | Social & docs preview cards | `CLS = 0.000`, `<= 1px` overflow |
| `16:9` Course Lab | `1920x1080` | Automatest Course Studio & SHAFT Engine | Live DevTools overlay + Pure Selenium JUnit 6 oracle |
| Spatial Panel | `[0.45, 2.50] m` torso-locked | Chaos VR (Quest 3 `72/90/120 Hz`) | `<= 3.0 Hz` pulse cap + zero head-locked HUD |

## Tri-Viewport Contract Example

```json
{
  "wave": "ATH",
  "patternCount": 25,
  "viewports": [
    {"id": "reel-9x16", "width": 1080, "height": 1920, "center": [540, 960]},
    {"id": "card-1x1", "width": 1080, "height": 1080},
    {"id": "lab-16x9", "width": 1920, "height": 1080}
  ],
  "compositorOnlyProperties": ["transform", "opacity", "grid-template-rows"],
  "wcagGates": {
    "singlePointerFallback": ["2.5.1", "2.5.7"],
    "undoCountdownMinSeconds": 5,
    "reducedMotionMs": 0,
    "rtlLogicalMirroring": true
  },
  "cleanRoomCopiedLines": 0
}
```

## Related

- [Disney 12 Motion Principles & UI Physics](/chaos/agents/disney-12-motion-principles-and-ui-physics)
- [Motion Director Choreography & Accessibility Gates](/chaos/agents/motion-director-choreography-and-a11y-gates)
- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
- [Twenty Design Terms and Sub-30s Explainers (DT01..DT20)](/chaos/guides/twenty-design-terms-and-sub30s-explainers)
