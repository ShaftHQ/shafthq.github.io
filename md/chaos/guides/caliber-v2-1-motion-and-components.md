# Caliber v2.1 Motion, 12-Component Kit & Chaos VR Marks

Canonical reference for Caliber v2.1 motion laws, 20 practical polish rules, 12 cross-platform CaliberKit components, and Chaos VR Green Lantern marks.

Canonical HTML: https://docs.automatest.org/chaos/guides/caliber-v2-1-motion-and-components
Hub Index: https://docs.automatest.org/llms.txt

# Caliber v2.1 Motion, 12-Component Kit & Chaos VR Marks

Caliber **v2.1** widens Caliber v2.0 (`data-geometry="caliber-v1"`) across docs, web, mobile, desktop, and SHAFT reports with clean-room motion laws, practical UI polish rules, a 12-component cross-platform kit, and the Chaos VR Green Lantern + Voxel Emerald emblem. All surfaces run zero external runtime dependencies, `+0 B` L1 prompt budget impact, and `0% #005596` on Chaos assets.

## Chaos VR Emblem (Zero-CLS Dual-Theme Lockup)

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/brand/chaosvr-lockup-light.svg"
    alt="Chaos VR Green Lantern Voxel Emerald Lockup (Light)"
    width="858"
    height="240"
    loading="eager"
    style={{width: '100%', maxWidth: '429px', height: 'auto', aspectRatio: '858 / 240'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/brand/chaosvr-lockup-dark.svg"
    alt="Chaos VR Green Lantern Voxel Emerald Lockup (Dark)"
    width="858"
    height="240"
    loading="eager"
    style={{width: '100%', maxWidth: '429px', height: 'auto', aspectRatio: '858 / 240'}}
  />
</figure>

The light-mode square app-mark plate is published at `/img/brand/chaosvr-symbol-primary.svg` (`1024x1024`, pure `M/L/Z` geometry, `#526378` Titanium upper rail, `#00335C` Deep Navy lower rail, `#3C8527` Voxel Emerald chamfered ring, and `#4ADE32` buffered Luminous Voxel core with `0% #005596`). On the dark lockup, the rails shift to `#CBD5E1` (upper) and `#64748B` (lower) with `0% #00335C`.

## 10 Element Animations & UX Laws (`[11]..[20]`)

1. **`[11]` `ConfirmPulse`:** Subtle confirmation scale/opacity feedback on completed actions (such as Copy-to-clipboard checkmarks).
2. **`[12]` `SharedElementMorph`:** Smooth transform continuity between summary tiles and expanded detail sheets (`0` layout thrashing).
3. **`[13]` `OpticalIconSwap`:** `180ms` opacity + `0.92 -> 1.0` scale + `2px` optical blur swap on theme switches and copy controls.
4. **`[14]` `RubberBandBoundary`:** Damped overscroll resistance using `d' = (0.55 * d * R) / (d + 0.55 * R)`.
5. **`[15]` `MaskedDirectionalReveal`:** Clip-path directional reveal for drawers and disclosure panels.
6. **`[16]` `StagedFocusScrim`:** `200ms` backdrop scrim fade for mobile navigation sheets and dialogs (`100svh` safe viewport).
7. **`[17]` `FrequencyZeroGate`:** Mandatory `0ms` transition duration for high-frequency keyboard paths (Command Search, sidebar tree traversal, PTY) and `prefers-reduced-motion: reduce`.
8. **`[18]` `FittsHitTargetGuard`:** Platform hit-target floors of `48dp` Android, `44pt` iOS, `40px` Web, and `36px` Desktop.
9. **`[19]` `HicksProgressiveDisclosure`:** Maximum `1` primary CTA per card or dialog (`<= 1`).
10. **`[20]` `DohertyFlowBudget`:** `<= 100ms` synchronous visual feedback and `<= 400ms` total transition settle.

## Practical Polish (`[T01]..[T20]`), Hierarchy (`[K01]..[K05]`), Mobile (`[R01]..[R05]`) & Launch (`[P01]..[P04]`)

- **Typography & Form Polish (`[T01]..[T20]`):** `text-align: start` prose capped at `65ch` (`max-inline-size: 65ch`), `font-weight: 400` body, `-0.02em` display headings at `1.15` line-height, `margin-block: 48px 10px` asymmetric heading spacing, right-aligned `tabular-nums slashed-zero` metrics, persistent `<label>` above inputs, verb+object CTAs, destructive actions separated opposite Save (`margin-inline-end: auto`, `>= 16px`), layered slate-tinted shadows, `100svh` mobile containers, and high-contrast `:focus-visible` outlines (`#526378` light / `#64748B` dark).
- **Wireframe-to-Screen Hierarchy (`[K01]..[K05]`):** 3-tier tonal elevation (`L0 -> L1 -> L2`), 3-role typography triad, `60/30/10` single-CTA accent budget, calm semantic status pills, and optical concentric radii (`R_outer = R_inner + padding`).
- **375px / 320px Mobile Breakage Guards (`[R01]..[R05]`):** Zero horizontal overflow on tables/KPIs/toolbars, `clamp()` fluid KPI figures, safe search reflow, `48dp`/`44pt` touch targets, and `env(safe-area-inset-bottom)` sticky-footer protection.
- **Cold-Start Waterfall Elimination (`[P01]..[P04]`):** `0ms` cached entitlement shell plus `1 * RTT <= 400ms` parallel launch fan-out (`Promise.all` / Kotlin `async` / Swift `TaskGroup`).

## 12 Shared `CaliberKit` Components (8 States Each)

Every component implements `default`, `hover` (guarded by `@media (hover: hover) and (pointer: fine)`), `focus_visible`, `active`, `disabled`, `loading`, `empty`, and `error` on `#FFFFFF` / `#F8FAFC` (light) and `#0F172A` / `#162033` (dark, `#64748B` border):

1. `CaliberSquircleBadge`
2. `CaliberActionButton`
3. `CaliberCalmPill`
4. `CaliberCardSurface`
5. `CaliberSharedModalSheet`
6. `CaliberSegmentedSwitch`
7. `CaliberStatusIndicator`
8. `CaliberDisclosurePanel`
9. `CaliberToastBanner`
10. `CaliberSearchCommandBar`
11. `CaliberMetricTile`
12. `CaliberEmptyErrorState`

## CI Verification & Oracle Contract

`CaliberUiMotionAndUxLawOracle` in SHAFT Engine enforces these bounds (`CLS = 0.0`, `MAX_PRIMARY_CTAS_PER_SURFACE = 1`, `MAX_DOHERTY_FEEDBACK_MS = 100`, `MAX_DOHERTY_SETTLE_MS = 400`, `MIN_DESTRUCTIVE_SEPARATION_PX = 16`), alongside production-bundle stripping of dev-only tuner symbols and `0` bare `100vh`, `scale(0)`, or unguarded `:hover` rules.

```json
{
  "designSystem": "caliber-v2.1",
  "geometry": "caliber-v1",
  "maxPrimaryCtasPerSurface": 1,
  "dohertyFeedbackMsMax": 100,
  "dohertySettleMsMax": 400,
  "reducedMotionMs": 0,
  "fittsFloors": { "androidDp": 48, "iosPt": 44, "webPx": 40, "desktopPx": 36 },
  "components": 12,
  "states": ["default", "hover", "focus_visible", "active", "disabled", "loading", "empty", "error"],
  "clsMax": 0.0
}
```

## Related

- [Chaos VR 15-Modality Glasses Engine & Clean-Room Minecraft Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Agent-ready design systems, concern-routed spec governance, and Night Watch](/chaos/agents/agent-ready-design-system-and-spec-governance)
- [Chaos Hub Web & Mobile Companion](/chaos/guides/chaoshub-web-and-mobile-companion)
