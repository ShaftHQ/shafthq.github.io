# Anti-Slop design.md, Greyscale Wireframe & Trait Tournament

Clean-room 5-stage anti-slop pipeline uniting bidirectional design.md contracts, 6 domain taste profiles, SSRF-fenced reference topology, Stage-1 greyscale wireframes, and N=10 trait tournaments.

Canonical HTML: https://docs.automatest.org/chaos/agents/anti-slop-design-md-wireframe-and-trait-tournament
Hub Index: https://docs.automatest.org/llms.txt

# Anti-Slop `design.md`, Greyscale Wireframe & Trait Tournament

Generic AI-slop linters treat every high-contrast accent, badge, or dark surface as a SaaS template failure, breaking legitimate brand grammars such as `@OMG-OneMoreGame` arcade HUDs and Quest 3 spatial trays. Wave `UNS` replaces heuristic regex bans with a **5-stage clean-room pipeline** built on Python stdlib, deterministic O(n) token scanning, and Ottosson OKLCH color math (`+0 B` `src/css/tokens.css` growth).

:::info Status
The Wave `UNS` bidirectional `design.md` compiler, SSRF-fenced reference topology digestor, Stage-1 greyscale wireframe gate, and `N=10` trait-recombination tournament documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1532`](https://github.com/AutomatestHQ/chaos-engine/issues/1532), [`AutomatestHQ/chaos-cut#187`](https://github.com/AutomatestHQ/chaos-cut/issues/187), [`AutomatestHQ/chaos-control#446`](https://github.com/AutomatestHQ/chaos-control/issues/446), [`AutomatestHQ/shaft#8909`](https://github.com/AutomatestHQ/shaft/issues/8909), [`AutomatestHQ/chaos-terminal#391`](https://github.com/AutomatestHQ/chaos-terminal/issues/391), and [`AutomatestHQ/chaos-vr#162`](https://github.com/AutomatestHQ/chaos-vr/issues/162).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/unslop-wireframe-tournament-architecture-light.svg"
    alt="Wave UNS 5-Stage Anti-Slop Design Pipeline (Light)"
    width="920"
    height="380"
    style={{aspectRatio: '920 / 380', width: '100%', maxWidth: '920px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/unslop-wireframe-tournament-architecture-dark.svg"
    alt="Wave UNS 5-Stage Anti-Slop Design Pipeline (Dark)"
    width="920"
    height="380"
    style={{aspectRatio: '920 / 380', width: '100%', maxWidth: '920px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave UNS five-stage design.md compiler, SSRF-fenced reference topology, greyscale wireframe gate, N=10 trait tournament, and 10-repo SPDX enforcement (CLS = 0.000).</figcaption>
</figure>

## 1. Bidirectional `design.md` Compiler & 6 Taste Profiles

Each repository compiles and validates a machine-readable `design.md` contract bound to one of six domain taste profiles:

| Profile | Domain Anchor | Primary Allowances | Key Rejections |
| :--- | :--- | :--- | :--- |
| `studio_course` | Automatest Course Studio (`$199.99` USD) | `#FFFFFF` white-plate logo lockup, `clear_space_h >= 1.0` | `org.testng`, `SHAFT_Engine`, eyebrow pills |
| `enterprise_saas` | Caliber v2.1 docs & portals | Structured semantic surfaces, zero-CLS SVGs | Generic hype copy, raw-on-dark logo lockups |
| `arcade_gaming_hud` | `@OMG-OneMoreGame` Formula v9.3 | `#090D16` canvas, `#38BDF8` cyan, `#FACC15` gold, `#F8FAFC` wordmarks (`>= 8.0:1`) | Cyberpunk purple gradients, logo soup, static stills |
| `vr_spatial` | Chaos VR Quest 3 (`72/90/120 Hz`) | Voxel Emerald (`#3C8527` / `#4ADE32`) diegetic affordances | 2D glassmorphism, purple billboards, `> 3.0 Hz` pulse |
| `cli_operator` | Chaos Control & Chaos Terminal | High-density monospace tables, deterministic exit codes | Decorative gradients, animated spinners in non-TTY |
| `hub_registry` | Chaos Hub CAS registry | Content-addressed `cas://sha256/<64hex>` receipts | License-laundered wrappers, SSRF target URLs |

## 2. SSRF-Fenced Reference Topology & Stage-1 Greyscale Gate

1. **Reference Topology (`asset_copied == False`)**: Visual grounding uses structural **ratios** (`LOOK`/`STYLE` descriptors), accepting only public `https://` URLs while rejecting loopback, RFC 1918 private, link-local, cloud metadata (`169.254.169.254`), `localhost`, `*.local`, and `*.internal` targets.
2. **Stage-1 Greyscale Wireframe Gate**: Before color tokens or motion polish run, every candidate must pass structural hierarchy checks: `max_oklch_chroma <= 0.008`, `>= 3` luminance tiers, focal area ratio in `[0.18, 0.46]`, `x <= 772` avatar safe-zone clearance, and Quest 3 spatial panels in `[0.45, 2.50] m` (`binocular_disparity_deg <= 1.5`).
3. **Token-Bounded `N=10` Trait Tournament**: Scores `10` wireframe candidates across four orthogonal axes (`layout`, `density`, `hierarchy`, `motion` for 2D; `depth`, `material`, `affordance`, `motion` for spatial VR) and streams **AG-UI 1.0 `CUSTOM` SSE** receipts capped at `<= 16,384` UTF-8 bytes per frame.
4. **O(n) Scanner, RTL Safety & SPDX Firewall**: Runs ReDoS-free linear scanning, isolates Latin tokens in `<bdi dir="ltr">` inside Egyptian Arabic (`arz`) captions (`end_card_show_series_subtitle == False`), blocks `CC-BY-4.0`/`CC-BY-NC-ND`/`GPL-*`/`AGPL-*`/`NOASSERTION` packs before `cas://sha256/<64hex>` storage, caps workstation baker VRAM at `<= 4,740 MiB`, and enforces `<= 3.0 Hz` pulse with `coppa_egress_bytes == 0`.

## Five-Stage Pipeline Contract Example

```json
{
  "wave": "UNS",
  "tasteProfiles": [
    "studio_course",
    "enterprise_saas",
    "arcade_gaming_hud",
    "vr_spatial",
    "cli_operator",
    "hub_registry"
  ],
  "referenceTopology": {
    "allowedScheme": "https",
    "assetCopied": false,
    "ssrfBlocked": ["127.0.0.0/8", "10.0.0.0/8", "169.254.169.254", "localhost", "*.local", "*.internal"]
  },
  "greyscaleGate": {
    "maxOklchChroma": 0.008,
    "minLuminanceTiers": 3,
    "focalAreaRange": [0.18, 0.46]
  },
  "tournament": {
    "candidates": 10,
    "maxSseFrameBytes": 16384
  },
  "hardwareCaps": {
    "workstationVramMiB": 4740,
    "maxPulseHz": 3.0,
    "coppaEgressBytes": 0
  }
}
```

## Related

- [Stitch DESIGN.md and W3C DTCG 2025.10 Token Compiler](/chaos/agents/stitch-design-md-and-dtcg-compiler)
- [Website Unslop 10-Tip Diagnostic & 10-Stage Craft Pass DAG](/chaos/agents/website-unslop-10tips-and-9pass-craft-pipeline)
- [Border-Free Surface Hierarchy, 4-Axis Restyle Governance & Zero-Binary SARIF Gates](/chaos/agents/ux-engine-borderless-hierarchy-and-slop-governance)
- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
