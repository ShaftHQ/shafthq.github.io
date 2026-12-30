# Content & Motion Studio Clean-Room Architecture

Clean-room architecture, CE-SC13 supply-chain and license firewall, deterministic browser frame-capture profile, and phrase-boundary studio gates across ChaosEngine, ChaosControl, ChaosCut, and SHAFT.

Canonical HTML: https://docs.automatest.org/chaos/guides/content-studio-cleanroom-architecture
Hub Index: https://docs.automatest.org/llms.txt

# Content & Motion Studio Clean-Room Architecture

Automatest unifies media ingestion, deterministic HTML/Canvas/Remotion motion rendering, phrase-boundary speech conform, and visual QA across **Chaos Engine**, **Chaos Control**, **Chaos Cut**, and **SHAFT** using zero copied third-party code and fail-closed license/privacy boundaries.

<img
  src="/img/chaos/cct-cleanroom-pipeline-light.svg"
  alt="Four-stage clean-room pipeline across Chaos Engine CE-SC13, Chaos Control child worker isolation, Chaos Cut phrase-boundary studio gates, and SHAFT deterministic capture"
  width="960"
  height="280"
  decoding="async"
  className="ce-diagram-light"
/>
<img
  src="/img/chaos/cct-cleanroom-pipeline-dark.svg"
  alt="Four-stage clean-room pipeline across Chaos Engine CE-SC13, Chaos Control child worker isolation, Chaos Cut phrase-boundary studio gates, and SHAFT deterministic capture"
  width="960"
  height="280"
  decoding="async"
  className="ce-diagram-dark"
/>

## 1. Preventive Supply-Chain & License Firewall (`CE-SC13`)

Every external skill pack, MCP configuration, and motion template is scanned mechanically by `scripts/security/ce_sc13_content_plugin_firewall.py` before activation:

| Rule ID | Prevented Failure Mode | Enforcement Surface |
| :--- | :--- | :--- |
| `SC13-PAYWALL-SPOOF` | Crawler User-Agent impersonation (`Googlebot`/`Bingbot`), forged `X-Forwarded-For`, and paywall-bypass proxy cascades (`archive.today`, `defuddle.md`) | `chaos-engine` CI + `chaos-control` child argv guard |
| `SC13-HARNESS-CRED-READ` | Third-party CLIs probing sibling harness auth files (`~/.codex/auth.json`, `~/.claude/.credentials.json`, `~/.config/gh/hosts.yml`, `~/.config/watch/.env`) or soliciting raw secrets in chat | `chaos-engine` CI + `chaos-control` tmpfs credential masks + `shaft-mcp` argument secret guard |
| `SC13-COOKIE-JAR-MUTATION` | Automated `--cookies-from-browser` read/write browser cookie-jar corruption | `chaos-engine` CI + `chaos-control` child argv guard |
| `SC13-UNLICENSED-OR-AGPL-SKILL` | Unlicensed `remotion-dev/skills` (`NOASSERTION` Issue `#31`) and `AGPL-3.0` `OpenMontage` imports into permissive MIT/Apache-2.0 repositories | `chaos-engine` `CE-SC13` + `chaos-cut` `THIRD_PARTY_NOTICES.md` |
| `SC13-HOST-LOCKED-SKILL-DIR` | Host-locked `${CLAUDE_SKILL_DIR}` variables breaking multi-host portability across 10 supported coding harnesses | `chaos-engine` `CE-SC13` |
| `SC13-LIVE-CDN-RENDER` | Live `cdn.jsdelivr.net`, `unpkg.com`, or `fonts.googleapis.com` network fetches causing headless render drift | `chaos-engine` `motion-package.json` SHA-256 asset pin |

## 2. Phrase-Boundary Conform, Rational FPS & Face-Occlusion QA (`ChaosCut`)

`shared/scripts/cct_studio_enhancements.py` enforces studio-grade deterministic post-production:

1. **Phrase-Boundary Breath Cuts:** Cuts occur strictly between breath phrases (`atempo == 1.0`), preserving `0.20–0.40s` comma beats, excising fillers only when isolated by bilateral silence (`>= 0.08s` on both sides), and emitting `[-10f .. +10f]` seam inspection windows.
2. **True-Peak-Limited Line Leveling:** Voice lines target `-14.0 LUFS` while clamping gain solely against the `-1.5 dBTP` true-peak ceiling rather than peak-normalizing entire lines to transient spikes.
3. **Exact Rational Frame-Rate (`num/den`) Continuity:** Preserves `30000/1001`, `24000/1001`, `60000/1001`, and `30/1` as exact fractions (`Fraction(num, den)`) and flags sub-frame rounding black-flash gaps before muxing.
4. **Caption & Face-Occlusion Hygiene:** Strips leaked ASS/SRT style tags (`{\an8}`, `{\pos(...)}`) and zero-width watermark characters while preserving Arabic BiDi controls (`U+061C`, `U+200E`, `U+200F`), and fails closed whenever cards or B-roll overlap a presenter's face (`> 5%` area, even for 1 frame).
5. **Orthogonal Thumbnail Matrix (`style-matrix/v1`):** Decouples `VideoBodyStyle × ThumbnailLayout × ThumbnailRenderStyle` so cross-style thumbnails render with zero re-encoding of the SHA-256-locked video master.

## 3. 3-Layer Deterministic Capture & MCP Cost Gate (`SHAFT`)

- **`DeterministicFrameCaptureProfile` (`shaft-capture`):** Computes rational frame timestamps `floor(frame) * fpsDen / fpsNum`, reseeds `mulberry32(seed ^ frame)` per seek, selects Linux `BeginFrame` (`--deterministic-mode --enable-begin-frame-control`) or macOS/Windows `--disable-partial-raster` with `--shaft-render-concurrency=1` on `<= 2`-core CI nodes, sanitizes CSS variable IDs, and blocks DNS-rebinding `Host` headers on localhost preview ports.
- **`ToolExecutionCostGate` (`shaft-mcp`):** Atomically enforces session unit budgets (`SHAFT_MCP_UNIT_BUDGET_EXCEEDED`) and denies raw API token echoing (`SHAFT_MCP_RAW_SECRET_ARGUMENT_DENIED`) before tool invocation (`+0` Maven runtime dependencies).

## Verify locally

```bash
# Run Wave DOC-W9 studio schema and SVG contract checks
node --test tests/wave-doc-w9-contracts.test.mjs
```

## Related

- [SFX sync and AV verification](/chaos/guides/sfx-sync-and-av-verification)
- [Collage explainer and plugin firewall](/chaos/guides/collage-explainer-and-plugin-firewall)
- [Programmatic video and keyframe engines](/chaos/guides/programmatic-video-and-keyframe-engines)
- [Model weights and three-axis SPDX compliance](/chaos/governance/model-weights-spdx)
