# Automated Core Web Vitals and cached hybrid E2E

Zero-CLS culprit attribution, Service-Worker egress pitfalls, DPR coordinate normalization, and model-keyed self-healing locator caches across SHAFT and ChaosEngine.

Canonical HTML: https://docs.automatest.org/chaos/guides/core-web-vitals-and-hybrid-e2e
Hub Index: https://docs.automatest.org/llms.txt

# Automated Core Web Vitals and cached hybrid E2E

Visual regressions and layout shifts break both human reading comfort and AI coordinate targeting. SHAFT pairs deterministic **Core Web Vitals (`CLS`, `LCP`, `INP`) culprit attribution** with **model-keyed cached DOM/visual replay** so suites catch regressions fast without flaky vision calls on every run.

## Core Web Vitals gate invariants

| Metric | Production Target | Common Root Cause | Deterministic Fix |
| :--- | :--- | :--- | :--- |
| **`CLS`** | `0.000` (hard cap `<= 0.1`) | Unsized `<img>` / `<svg>`, hydration theme swaps (`useIsBrowser()`), late font swap | Explicit `width`, `height`, and `aspect-ratio`; pure-CSS light/dark diagram toggles |
| **`LCP`** | `<= 2.5s` | Eager large hero bundles, blocking CSS/JS, uncached OG/diagram media | Lazy-load non-critical widgets (`SearchBar`), compress primary JS under `195 KiB` gz |
| **`INP`** | `<= 200ms` | Blocking main-thread hydration or heavy scroll/resize listeners | `ResizeObserver` batching, `passive: true` listeners, bounded tab/search work |

## DPR coordinate normalization and cached hybrid replay

- **Device-pixel-ratio (`DPR`) scaling:** Always normalize visual coordinates against `window.devicePixelRatio` and viewport CSS pixels before clicking or cropping screenshot masks.
- **Model-keyed locator caches:** Key cached DOM/ARIA/visual selectors by page route + DOM fingerprint + model version so stale hints invalidate cleanly when the page changes rather than clicking the wrong target.
- **Service-Worker egress guard:** Block untrusted Service-Worker registration and intercept egress paths during headless audits to prevent cached cross-origin bypasses (`GHSA-xfxg-8r4q-wj4v` class risks).

## Verify portal budgets locally

```bash
# Check JS/CSS gzip budgets and missing /img/ references after production build
node scripts/check-web-budgets.mjs

# Run static token-budget, JSON-LD, media, and social-card homepage contracts
node tests/homepage-performance.test.js
```

## Related

- [OculiX WebGL 3D QC and shot routing](/chaos/guides/oculix-webgl-3d-qc-and-shot-routing)
- [Cached AI self-healing and ARIA snapshots](/shaft/guides/cached-ai-self-healing-and-aria-snapshots)
- [Agentic harness security architecture](/chaos/guides/agentic-harness-security-architecture)
- [Chaos Engine first 5 minutes](/chaos/walkthroughs/first-5-minutes)
