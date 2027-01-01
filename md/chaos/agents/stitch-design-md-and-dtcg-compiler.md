# Stitch DESIGN.md and W3C DTCG 2025.10 Token Compiler

Clean-room 9-section DESIGN.md and W3C DTCG 2025.10 governance, WCAG 2.2 AA remediation, font and SPDX firewall, and multi-spoke compilation across Chaos, SHAFT Engine, Automatest, and One More Game.

Canonical HTML: https://docs.automatest.org/chaos/agents/stitch-design-md-and-dtcg-compiler
Hub Index: https://docs.automatest.org/llms.txt

# Stitch DESIGN.md and W3C DTCG 2025.10 Token Compiler

Wave `DMD` introduces clean-room governance linking Stitch 9-Section `DESIGN.md` prose, `0.5.0` YAML frontmatter and fenced token blocks, and W3C DTCG `2025.10` (`$value`, `$type`, `{group.token}` aliases, `$extends`) across all ten ecosystem repositories with zero third-party runtime dependencies and `+0 B` always-loaded L1 growth (`always-loaded-budget.json = 7,083 B`).

:::info Status
The Wave `DMD` runtime compiler spokes documented on this page (`stitch_design_md_dtcg_governor.py`, `design_md_remotion_and_overlay_compiler.py`, `cdp_design_md_extractor_and_ssrf_guard.py`, `StitchDesignMdAndDtcgDriftOracle.java`, and companion spoke modules) are tracked in upstream epics [`AutomatestHQ/chaos-engine#1509`](https://github.com/AutomatestHQ/chaos-engine/issues/1509), [`AutomatestHQ/chaos-cut#172`](https://github.com/AutomatestHQ/chaos-cut/issues/172), [`AutomatestHQ/chaos-control#426`](https://github.com/AutomatestHQ/chaos-control/issues/426), [`AutomatestHQ/shaft#8884`](https://github.com/AutomatestHQ/shaft/issues/8884), [`AutomatestHQ/chaos-terminal#384`](https://github.com/AutomatestHQ/chaos-terminal/issues/384), and [`AutomatestHQ/chaos-vr#151`](https://github.com/AutomatestHQ/chaos-vr/issues/151).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/stitch-design-md-architecture-light.svg"
    alt="Wave DMD Stitch DESIGN.md and W3C DTCG 2025.10 architecture (Light theme)"
    width="960"
    height="320"
    className="caliber-only-light"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    src="/img/chaos/stitch-design-md-architecture-dark.svg"
    alt="Wave DMD Stitch DESIGN.md and W3C DTCG 2025.10 architecture (Dark theme)"
    width="960"
    height="320"
    className="caliber-only-dark"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
</figure>

## Precedence, Ingress Firewall & L2 Capsule Budget

Wave `DMD` resolves five recurring `DESIGN.md` ecosystem failure modes (schema drift, `>= 5,000`-token L1 context blowout, WCAG 2.2 AA contrast failures, proprietary font / trade-dress leaks, and flat web-only CSS output) through four fail-closed invariants:

1. **Deterministic Precedence Reconciler**: Enforces `AGENTS.md -> DESIGN.md -> voice-playbook.md -> W3C DTCG 2025.10 tokens.json` where machine-canonical `tokens.json` always overrides conflicting `DESIGN.md` prose (`TOKEN_PROSE_DRIFT`).
2. **Sub-1,200-Token L2 Design Capsule (`+0 B` L1)**: Compiles dual-dialect `DESIGN.md` (`0.5.0` YAML + 9-Section Markdown) and `tokens.json` into a `< 1,200`-token L2 capsule with `@components/<name>` progressive slices while keeping `always-loaded-budget.json` pinned at `7,083 B`.
3. **Auto-Remediating WCAG 2.2 AA & 8-State/RTL Gate**: Enforces `>= 4.5:1` normal text contrast, `>= 3.0:1` UI boundary contrast, 8 interaction states (`default`, `hover`, `focus`, `active`, `disabled`, `loading`, `empty`, `offline`), `prefers-reduced-motion: reduce`, `@media (hover: hover)`, `100svh`, `125%` mobile OS font-scale clearance, and logical RTL (`margin-inline`, `<bdi dir="ltr">`).
4. **Font, Trade-Dress, SSRF & Prompt-Injection Firewall**: Enforces first-party **Caliber Duo v1.0.0** (`Caliber Display` + `Caliber Text`, `MIT OR OFL-1.1`), blocks proprietary font traps, third-party brand clones, unscoped `npx`, cloud `--key` flags, `--cookie-file`, `file://`, metadata IPs, and `@import url(...)` directives.

## Spoke Contracts

| Spoke | Module | Key Invariants |
| :--- | :--- | :--- |
| `chaos-engine` | `stitch_design_md_dtcg_governor.py` | Dual-dialect parser, DTCG precedence, WCAG 2.2 auto-remediation, font/SPDX firewall, `< 1200`-token L2 capsule |
| `chaos-cut` | `design_md_remotion_and_overlay_compiler.py` | CPU-only (`gpu_vram_mib == 0`) Remotion `9:16` `(540, 960)` / `16:9`, `<bdi dir="ltr">`, `alimiter level=0` |
| `chaos-control` | `cdp_design_md_extractor_and_ssrf_guard.py` | Fail-closed SSRF guard, 60/30/10 clustering, `MAX_APPROVALS = 1` |
| `shaft` | `StitchDesignMdAndDtcgDriftOracle.java` | Pure Java WCAG 2.2 AA, nearest-RGB off-token drift, `125%` mobile font-scale overflow |
| `chaos-terminal` | `DesignMdDriftAndContrastHudFrame.java` | JDK 17 `?1049h`-safe Caliber v2.1 4-color HUD strip (`<= 16,384 B`) |
| `automatest-brain` | `automatest_caliber_design_md_pack.py` | Caliber v2.1 + Caliber Duo, white-plate `>= 1.0h`, lower-row `x <= 772` |
| `omg-brain` | `omg_arcade_design_md_and_rtl_pack.py` | OMG Formula v9.3, `arz` + `<bdi dir="ltr">`, 5 clips in `[2.55, 2.85]s` |
| `chaos-hub` | `design_md_cas_dtcg_and_sarif_bridge.py` | `cas://sha256/<64hex>`, SARIF `2.1.0` ratchet, AG-UI `1.0` SSE |
| `chaos-vr` | `vr_spatial_design_md_compiler.py` | `[0.45, 2.50] m` vergence, `<= 1.50 deg` disparity, `<= 3.00 Hz` pulse, `<= 4,740 MiB` VRAM on workstation/headset |

## W3C DTCG 2025.10 Capsule Contract

```json
{
  "wave": "DMD",
  "spec": "W3C-DTCG-2025.10",
  "precedence": ["AGENTS.md", "DESIGN.md", "voice-playbook.md", "tokens.json"],
  "l2CapsuleMaxTokens": 1200,
  "l1BudgetDeltaBytes": 0,
  "fonts": {
    "display": "Caliber Display",
    "text": "Caliber Text",
    "spdx": "MIT OR OFL-1.1"
  },
  "wcag": {
    "normalTextMin": 4.5,
    "uiBoundaryMin": 3.0,
    "reducedMotionMs": 0,
    "mobileFontScalePct": 125
  }
}
```

## Related

- [Agent-Ready Design System & Spec Governance](/chaos/agents/agent-ready-design-system-and-spec-governance)
- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
- [Open-UI Clean-Room Interaction Contracts & SHAFT Anchor Oracles](/chaos/agents/open-ui-interaction-contracts-and-anchor-oracles)
- [Disney 12 Motion Principles & UI Physics](/chaos/agents/disney-12-motion-principles-and-ui-physics)
