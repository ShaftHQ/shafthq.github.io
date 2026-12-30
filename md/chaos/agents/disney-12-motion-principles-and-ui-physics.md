# Disney 12 Animation Principles and Modern UI Physics

Clean-room perceptual spring physics, closed-form analytic harmonic oscillators, compositor-only 12-principles choreography, sliding-window gesture velocity handoff, vestibular safety, and SPDX license firewall across all 10 Chaos, SHAFT, Automatest, and One More Game repositories.

Canonical HTML: https://docs.automatest.org/chaos/agents/disney-12-motion-principles-and-ui-physics
Hub Index: https://docs.automatest.org/llms.txt

# Disney 12 Animation Principles and Modern UI Physics

Great interface motion communicates spatial origin, physical mass, and causal state transitions without taxing layout threads or user comfort. Wave `DMP` codifies classical 1930s animation craft (Frank Thomas and Ollie Johnston's 12 Principles) alongside modern perceptual spring physics, gesture velocity preservation, RTL logical transforms, and accessibility laws across all 10 active Chaos, SHAFT, Automatest, and One More Game repositories.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/disney-12-motion-principles-pipeline-light.svg"
    alt="Disney 12 Motion Principles and UI Physics Pipeline (Light theme)"
    width="840"
    height="340"
    loading="eager"
    className="caliber-only-light"
    style={{ aspectRatio: '840 / 340', width: '100%', height: 'auto' }}
  />
  <img
    src="/img/chaos/disney-12-motion-principles-pipeline-dark.svg"
    alt="Disney 12 Motion Principles and UI Physics Pipeline (Dark theme)"
    width="840"
    height="340"
    loading="eager"
    className="caliber-only-dark"
    style={{ aspectRatio: '840 / 340', width: '100%', height: 'auto' }}
  />
</figure>

## Interactive motion physics preview

Toggle between Caliber v2.1 motion presets and the **4-Phase Refresh** (`CaliberAsyncAction`) demo below to inspect compositor-only transforms, area-conserving Squash and Stretch, rapid-tap deduplication, redacted error recovery, and `prefers-reduced-motion: reduce` parity (`0 ms` for `CaliberAsyncAction` controls, `120 ms` opacity dissolve for spatial presets) without shifting page layout (`CLS = 0.000`).

## Caliber interactive action and sync contract (`CaliberAsyncAction`)

Every Refresh, Sync, Retry, Connect, Pair, and Send control across Android, iOS, Desktop, and Web follows the canonical four-phase `CaliberAsyncAction` contract so interactive operations give immediate tactile confirmation with zero layout shift (`CLS === 0`) and zero duplicate in-flight requests.

| Phase | Timing / Curve | Visual, Haptic, and Concurrency Contract |
| :--- | :--- | :--- |
| **1. Tap / Press** | `0 ms` (`<= 100 ms` Doherty budget) | Active press scale `0.97` + light haptic cue (`LIGHT`); collapses to `0 ms` and identity transform under `prefers-reduced-motion: reduce` |
| **2. Loading** | `180 ms` `OpticalIconSwap` (`0 ms` reduced) | In-flight deduplication lock ignores concurrent duplicate taps (rapid triple-click executes `1` operation); fixed `min-width` control keeps `CLS === 0` |
| **3. Settled (Success)** | `220 ms` `ConfirmPulse` (`0 ms` reduced) | Displays `✓ Updated` for `1.2 s` + `CONFIRM` haptic + `tabular-nums` freshness timestamp (`Updated 0s ago`) + subtle changed-row highlight |
| **3. Settled (Error)** | `220 ms` (`0 ms` reduced) | Emits `REJECT` haptic + redacted `CaliberToastBanner` (strips tokens, JWTs, Bearer secrets, private IPs, and internal paths down to safe allowlisted codes such as `[HTTP 503]`) + 1-tap `Retry` (`T19`) |
| **4. Lifecycle-Safe Reset** | `1200 ms` token-guarded timer | Auto-resets `✓ Updated` back to `idle` only when the operation token still matches; stale tokens and unmounted components cancel cleanly |

### Native pull-to-refresh parity and quiet `K03` chrome

- **Platform-native pull-to-refresh**: Android View (`SwipeRefreshLayout`), Android Compose (`PullToRefreshBox`), iOS SwiftUI (`.refreshable`), and Web (accessible header `Refresh` trigger) render the Caliber partition accent on `#162033` (dark) or `#FFFFFF` (light).
- **Quiet `K03` secondary header chrome**: Header `Refresh` controls demote to quiet `K03` neutral/borderless secondary controls (`48dp` Android, `48pt` iOS, `44px` Web) so each screen preserves at most `1` primary CTA (`HicksProgressiveDisclosure`).
- **`tabular-nums` staleness and Android Doze recovery hints**: Relative `last_seen` labels (`Updated 0s ago`, `Offline · 31m ago`) enforce `font-variant-numeric: tabular-nums slashed-zero` to eliminate horizontal digit jitter, pairing stale offline peers with inline actionable recovery guidance (such as Android Doze / battery-optimization exemption steps when sleeping peers drop off the mesh).

## Eight clean-room motion laws

1. **Perceptual-to-Analytic Spring Compiler**: Designers author perceptual `(visualDuration, bounce)` pairs that compile directly into `(stiffness, damping, mass)` and closed-form damped harmonic oscillator equations (`O(1)` evaluation, zero 1 ms forward-Euler energy drift across 60 Hz, 90 Hz, and 120 Hz displays) plus progressive `linear(...)` CSS fallbacks.
2. **Volume-Preserving Squash and Stretch**: Elastic toggles and arcade badges conserve area (`scaleX * scaleY = 1.0`) with a 2 to 3 frame anticipation crouch before launch, never distorting text legibility.
3. **Pose-to-Pose Compositor Morphing**: Dynamic confirmation pills cross-fade labels through a `4px` optical blur while animating only GPU-composited properties (`transform`, `opacity`, `clip-path`, `filter`), eliminating sibling layout thrashing.
4. **Capped Overlapping Action and Stagger**: Radial menus, tool chips, and spatial quick-wheels stagger between `40 ms` and `70 ms` per item, hard-capped at `6` slots with `animation-fill-mode: both` so elements never flash at `opacity: 0` before their delay.
5. **Solid Drawing Depth and Shading**: 3D card hinges and spatial panels clamp perspective to `600 px .. 1000 px` (`0.45 m .. 2.50 m` in VR) and cap receding-face luminance darkening at `<= 30%` with tilt-coupled drop shadows.
6. **Asymmetric Exit and Frequency Restraint**: Exits run `20% .. 30%` shorter than entrances (`cubic-bezier(0.32, 0.72, 0, 1)`), while keyboard shortcuts and high-frequency interactions (`>= 30/min`) execute in `0 ms` to stay invisible.
7. **Sliding-Window Gesture Velocity Handoff**: Touch and pointer flings estimate release velocity over a `50 ms .. 100 ms` trailing window and seed initial velocity `v0` directly into momentum projection and `1 / (1 + d/c)` rubber-band clamping.
8. **Vestibular Safety, RTL Polarity, and SPDX Firewall**: `prefers-reduced-motion: reduce` replaces spatial travel and 3D tilt with gentle `120 ms` opacity dissolves (and locks the VR world horizon), `[dir='rtl']` mirrors horizontal translation polarity cleanly, and automated gates enforce `PROD_DEVTOOLS_STRIP` while quarantining unmaintained or redistribution-restricted packages.

## Ten-repository ecosystem architecture

| Slot | Repository | Epic Code | Responsibility |
| --- | --- | --- | --- |
| `01/10` | `AutomatestHQ/chaos-engine` | `DMP-CE-E1` | Perceptual/analytic spring compiler, 12-principles validator, dual-axis arcs, and 10-source SPDX firewall |
| `02/10` | `AutomatestHQ/chaos-cut` | `DMP-CUT-E1` | Remotion 30/60 fps studio 12-principles choreography and compositor-only QA gate |
| `03/10` | `AutomatestHQ/chaos-control` | `DMP-CTL-E1` | 50-100 ms gesture velocity tracker, momentum snap, rubber-band clamp, and reduced-motion guard |
| `04/10` | `AutomatestHQ/shaft` | `DMP-SHF-E1` | Pure-JDK UI motion physics, layout-thrash, asymmetric exit, and WCAG reduced-motion MCP oracle |
| `05/10` | `AutomatestHQ/chaos-terminal` | `DMP-CT-E1` | Android/server kinetic scroll fling, 16.6 ms / 8.33 ms frame budget classifier, and Caliber v2.1 HUD |
| `06/10` | `AutomatestHQ/automatest-brain` | `DMP-ATB-E1` | Caliber v2.1 Topic HUD Pose-to-Pose 4px optical blur morph and 6-slot chip stagger overlay |
| `07/10` | `AutomatestHQ/omg-brain` | `DMP-OMG-E1` | Formula v9.3 Squash and Stretch arcade pack, Solid Drawing hinge, and Arabic RTL caption jitter guard |
| `08/10` | `Chaos Hub` (private control plane) | `DMP-HUB-E1` | Zero-SaaS SHA-256 motion audit CAS receipts, `PROD_DEVTOOLS_STRIP` gate, toast stack, and AG-UI 1.0 emitter |
| `09/10` | `AutomatestHQ/chaos-vr` | `DMP-CVR-E1` | Quest 3 90Hz/120Hz analytic spatial HUD springs, horizon-lock vestibular firewall, and workstation GPU VRAM guard |
| `10/10` | `ShaftHQ/shafthq.github.io` | `DMP-DOC-E1` | Architecture specification, interactive preview, and zero-CLS (`CLS = 0.000`) dual-theme Caliber v2.1 pipeline SVGs |

## Clean-room spring and safety contract

```json
{
  "wave": "DMP",
  "designSystem": "caliber-v2.1",
  "geometry": "caliber-v1",
  "solver": "closed-form-analytic-o1",
  "compositorOnly": ["transform", "opacity", "clip-path", "filter"],
  "staggerMs": [40, 70],
  "staggerMaxSlots": 6,
  "solidDrawingPerspectivePx": [600, 1000],
  "maxFaceDarkeningPct": 30,
  "asymmetricExitShorterPct": [20, 30],
  "reducedMotionDissolveMs": 120,
  "rtlCaptionMaxBounce": 0.08,
  "prodDevtoolsStrip": true,
  "clsMax": 0.0,
  "asyncActionContract": {
    "primitive": "CaliberAsyncAction",
    "pressScale": 0.97,
    "opticalIconSwapMs": 180,
    "confirmPulseMs": 220,
    "autoResetMs": 1200,
    "reducedMotionMs": 0,
    "inFlightDedupe": true,
    "quietChromeRule": "K03",
    "tabularNumsStaleness": true,
    "redactedToastWithRetry": "T19"
  }
}
```

## Related

- [Caliber v2.1 Motion, 12-Component Kit & Chaos VR Marks](/chaos/guides/caliber-v2-1-motion-and-components)
- [Motion Director Choreography and Accessibility Gates](/chaos/agents/motion-director-choreography-and-a11y-gates)
- [Mechanical Done-Gate and Test Integrity](/chaos/agents/mechanical-done-gate-and-test-integrity)
