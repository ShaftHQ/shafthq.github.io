# Mobile spatial selectors and sub-500ms quiescence

Guide to SHAFT MobileSpatialQuiescenceBarrier two-digest sub-500ms layout settle, relative spatial predicates (above, below, leftOf, rightOf, near), and Android VirtualDisplay plus iOS simulator diagnostics.

Canonical HTML: https://docs.automatest.org/shaft/guides/mobile-spatial-selectors-and-quiescence
Hub Index: https://docs.automatest.org/llms.txt

`MobileSpatialQuiescenceBarrier` (`AutomatestHQ/shaft`, `shaft-engine/src/main/java/com/shaft/gui/internal/mobile/MobileSpatialQuiescenceBarrier.java`, shipped via closed epic [#8559](https://github.com/AutomatestHQ/shaft/issues/8559)) replaces fixed `Thread.sleep` waits and `2.5s` UIAutomator idle penalties with a deterministic sub-500ms two-digest quiescence barrier paired with Euclidean spatial relative selectors (`+0` Maven runtime dependencies).

## 1. Sub-500ms two-digest quiescence barrier

UIAutomator's default accessibility idle check frequently stalls for `2.5` seconds or more on screens with pulsing indicators, media carousels, or Android `starting_reveal` splash leashes. `MobileSpatialQuiescenceBarrier.awaitQuiescence()` polls the normalized accessibility tree snapshot until two consecutive polls produce the exact same SHA-256 layout digest or `DEFAULT_BUDGET_MS` (`500L` ms) elapses:

- **Input:** `Supplier<String> snapshotSupplier`, `long budgetMs` (default `500L`), `long pollIntervalMs`.
- **Output:** `SettleResult(boolean settled, int polls, long elapsedMs, String layoutDigest)`.
- **Interrupt hygiene:** Restores `Thread.currentThread().interrupt()` and returns `settled = false` cleanly if interrupted mid-poll.

```java
import com.shaft.gui.internal.mobile.MobileSpatialQuiescenceBarrier;
import com.shaft.gui.internal.mobile.MobileSpatialQuiescenceBarrier.Bounds;
import java.util.List;

var settle = MobileSpatialQuiescenceBarrier.awaitQuiescence(
    () -> "<hierarchy><node id='total' text='$42.00'/></hierarchy>",
    MobileSpatialQuiescenceBarrier.DEFAULT_BUDGET_MS,
    25L
);

var label = new Bounds("price-label", 40, 200, 120, 32);
var candidates = List.of(
    new Bounds("price-value", 180, 200, 90, 32),
    new Bounds("checkout-btn", 40, 260, 240, 48)
);

var priceRight = MobileSpatialQuiescenceBarrier.rightOf(label, candidates);
var buttonBelow = MobileSpatialQuiescenceBarrier.below(label, candidates);
```

## 2. Relative spatial selectors (`Bounds` geometry)

When mobile views lack stable `resource-id` or `accessibility-id` attributes—or when localized RTL/LTR labels sit next to unlabeled toggles—resolve elements geometrically over `Bounds(id, x, y, width, height)` using Euclidean center distance (`Math.hypot(a.centerX() - b.centerX(), a.centerY() - b.centerY())`):

| Helper Method | Geometric Filter Relative to `anchor` | Tie-Breaker |
| :--- | :--- | :--- |
| `above(anchor, candidates)` | `c.bottom() <= anchor.y()` (excludes `anchor.id()`) | Nearest center distance |
| `below(anchor, candidates)` | `c.y() >= anchor.bottom()` (excludes `anchor.id()`) | Nearest center distance |
| `leftOf(anchor, candidates)` | `c.right() <= anchor.x()` (excludes `anchor.id()`) | Nearest center distance |
| `rightOf(anchor, candidates)` | `c.x() >= anchor.right()` (excludes `anchor.id()`) | Nearest center distance |
| `near(anchor, candidates, maxDistancePx)` | `distance(anchor, c) <= maxDistancePx` | Nearest center distance |

Combine `MobileAccessibilityTreeConverter` (`shaft-engine/src/main/java/com/shaft/gui/internal/aria/MobileAccessibilityTreeConverter.java`) with `MobileSpatialQuiescenceBarrier` so agent-authored selectors remain resilient across dynamic list orderings and screen densities.

## 3. Android animation-leash and iOS simulator diagnostics

Use these targeted checks when mobile layout quiescence does not converge within `500 ms`:

- **Android 14–16 splash/animation leashes and `VirtualDisplay`:** Disable window/transition/animator scale (`0.0`) on CI emulators and run `AndroidVirtualDisplayDoctor` (`shaft-engine/src/main/java/com/shaft/gui/internal/mobile/AndroidVirtualDisplayDoctor.java`) to detect headless `VirtualDisplay` surface readiness issues. See [Android 14-16 offscreen VirtualDisplay and Binder capture architecture](/chaos/guides/android-offscreen-virtualdisplay-architecture) for the full ADB and Binder diagnostic flow.
- **iOS `WKWebView` context switching and simulator architecture (`arm64` vs. `x86_64`):** Confirm that the built `.app` binary slice matches the booted Xcode simulator architecture (`lipo -info MyApp.app/MyApp`) before launching XCUITest/Appium; mismatched slices cause immediate launch-time crashes that masquerade as quiescence timeouts. For hybrid `WKWebView` screens, switch cleanly to the webview context before requesting DOM/ARIA snapshots.

```bash
# 1. Disable Android emulator animations for deterministic sub-500ms quiescence
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0

# 2. Verify iOS simulator binary architecture matches the host runner
lipo -info path/to/MyApp.app/MyApp
```

## Related

- [Zero-token cached AI self-healing and generation-fenced ARIA snapshots](/shaft/guides/cached-ai-self-healing-and-aria-snapshots)
- [Mobile and Flutter testing guide](/shaft/guides/mobile-and-flutter)
- [Android 14-16 offscreen VirtualDisplay and Binder capture architecture](/chaos/guides/android-offscreen-virtualdisplay-architecture)
- [Connect shaft-mcp (218 tools and tiered gateway)](/shaft/agentic/mcp)
