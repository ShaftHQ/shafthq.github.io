# Agent-ready design systems, concern-routed spec governance, and Night Watch

Clean-room progressive CLI disclosure, 5-rung light-dark() token escalation, concern-routed spec diff verification, INV15/DEC-29 review attribution, and Night Watch stewardship across Chaos, SHAFT Engine, Automatest, and One More Game.

Canonical HTML: https://docs.automatest.org/chaos/agents/agent-ready-design-system-and-spec-governance
Hub Index: https://docs.automatest.org/llms.txt

# Agent-ready design systems, concern-routed spec governance, and Night Watch

> **Status:** Wave `AST` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1340`](https://github.com/AutomatestHQ/chaos-engine/issues/1340) and [`AutomatestHQ/chaos-cut#88`](https://github.com/AutomatestHQ/chaos-cut/issues/88).

Wave `AST` distills clean-room architectural patterns from Meta's open-source **Astryx** design system (`meta/astryx @ 154ce52`, `v0.7.36`, `MIT`, `0` copied source lines) into **Caliber Design System v2.0** (`caliber-v1`), **Caliber Duo v1.0.0**, and **One More Game Formula v9.3** across **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **Chaos Terminal**, **Chaos Hub**, **SHAFT Engine**, **Automatest**, and **One More Game**.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/astryx-caliber-agent-design-architecture-dark.svg"
    alt="Wave AST agent-ready design system, concern-routed spec governance, and Night Watch architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/astryx-caliber-agent-design-architecture-light.svg"
    alt="Wave AST agent-ready design system, concern-routed spec governance, and Night Watch architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Nine-repository execution ledger

| Seq | Epic ID | Layer | Repository | Tracking Issue | Planned responsibility |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 01 | `[AST-CE-E1]` | Tier 1 | `AutomatestHQ/chaos-engine` | [`#1340`](https://github.com/AutomatestHQ/chaos-engine/issues/1340) | Progressive CLI disclosure, local `stdio` MCP fence, opt-in `addons/design-skills` (`+0 B` L1), `specs_for_diff`, `INV15`/`DEC-29` escalation |
| 02 | `[AST-CUT-E1]` | Tier 1 | `AutomatestHQ/chaos-cut` | [`#88`](https://github.com/AutomatestHQ/chaos-cut/issues/88) | Remotion `INV2/3/16` Effect-ban AST gate, mechanical kebab target oracle, `<= 64 KiB` dual-theme `light-dark()` compiler |
| 03 | `[AST-OMG-E1]` | Tier 2 | `AutomatestHQ/omg-brain` | [`#32`](https://github.com/AutomatestHQ/omg-brain/issues/32) | Formula v9.3 agent-ready overlay catalog, 4-edge container bleed, and `<bdi dir="ltr">` RTL shaping (**One More Game**) |
| 04 | `[AST-ATB-E1]` | Tier 2 | `AutomatestHQ/automatest-brain` | [`#68`](https://github.com/AutomatestHQ/automatest-brain/issues/68) | Caliber v2.0 + Caliber Duo agent-ready CLI catalog and Sapphire/Garnet brand partition (**Automatest**) |
| 05 | `[AST-CTL-E1]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#252`](https://github.com/AutomatestHQ/chaos-control/issues/252) | `DesignSystemInitAndSwizzleLease` (`MAX_APPROVALS = 1`) and workstation agent-design fence |
| 06 | `[AST-SHF-E1]` | Tier 2 | `AutomatestHQ/shaft` | [`#8685`](https://github.com/AutomatestHQ/shaft/issues/8685) | Pure-JDK 17 `AstryxDesignSystemContractOracle` for `shaft-mcp` WCAG, hydration, and `onOpenChange` layer checks |
| 07 | `[AST-CT-E1]` | Tier 2 | `AutomatestHQ/chaos-terminal` | [`#237`](https://github.com/AutomatestHQ/chaos-terminal/issues/237) | `DesignVibeAndNightWatchBriefFrame` (`CTAS`, `<= 4 KiB`, `0 SIGWINCH`) companion status brief |
| 08 | `[AST-HUB-E1]` | Tier 2 | `MohabMohie/chaos-hub` | [`#232`](https://github.com/MohabMohie/chaos-hub/issues/232) | Concern-routed spec graph (`specs_for_diff`), `INV15`/`DEC-29` tracker, `Check-17` anti-slop lint, and Night Watch (`INV-03`) |
| 09 | `[AST-DOC-E1]` | Tier 3 | `ShaftHQ/shafthq.github.io` | [`#1463`](https://github.com/ShaftHQ/shafthq.github.io/issues/1463) | Docs portal guide, zero-CLS dual-theme SVGs, and contract test |

## Six upstream hazards targeted in clean-room governance

| Upstream failure mode (`meta/astryx @ 154ce52`) | Clean-room family guard | Owning epics |
| :--- | :--- | :--- |
| Bare `npx astryx` npm-squatting collision and `0.0.0-bootstrap.0` placeholder traps (`charts`, `vega`, `lab`) | Fail-closed scoped CLI check and lockstep version verifier (`MAX_APPROVALS = 1`) | `[AST-CE-E1]`, `[AST-CTL-E1]` |
| Remote `astryx.atmeta.com/mcp` query egress and silent `0`-tool invalid `transport` bug | Local `stdio`-only project-pinned MCP fence | `[AST-CE-E1]`, `[AST-CTL-E1]` |
| Root `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` marker injection clobbering L1 budgets | Opt-in `addons/design-skills` routing keeping `always-loaded-budget.json == 7,086 B` (`+0 B` L1) | `[AST-CE-E1]`, `[AST-CTL-E1]` |
| Silent run-together compound selectors (`progressbar`, `codeblock`), dark-only `gothic`, `+283 kB` CSS, and `15/57` blank templates | Mechanical kebab target oracle, `<= 64 KiB` dual-theme `light-dark()` compiler, and `shaft-mcp` hydration gate | `[AST-CUT-E1]`, `[AST-SHF-E1]`, `[AST-ATB-E1]` |
| Non-deterministic React Effects in video scenes and broken Arabic/RTL `<span>` ligatures | Remotion `INV2/3/16` Effect-ban gate, 4-edge container bleed, and `<bdi dir="ltr">` shaping guard | `[AST-CUT-E1]`, `[AST-OMG-E1]` |
| Endless PR review loops and overlapping background maintenance bots | `specs_for_diff` trigger isolation, `INV15`/`DEC-29` 3-generation owner escalation, and self-disabling Night Watch roles (`INV-03`) | `[AST-CE-E1]`, `[AST-CT-E1]`, `[AST-HUB-E1]`, `[AST-DOC-E1]` |

## Five-rung Caliber v2.0 styling escalation and pillar exclusivity

1. **Rung 1 (`Props`):** Semantic component props (`is*`/`has*` booleans, with `onOpenChange` restricted strictly to overlay-layer components).
2. **Rung 2 (`defineTheme tokens`):** Dual `[light, dark]` tuples compiled to static `@layer caliber-base` `light-dark()` CSS (`#F2F7FC` Surface Wash / `#0F172A` Stealth Obsidian, `#181D27` Caliber Ink at `16.88:1` on `#FFFFFF` and `15.67:1` on `#F2F7FC`, AAA).
3. **Rung 3 (`Component @scope`):** Verified mechanical kebab targets (`caliber-progress-bar`, `caliber-checkbox-input-label`).
4. **Rung 4 (`Layer className`):** Ordered CSS `@layer` cascade preventing utility specificity inversions while preserving **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **Chaos Terminal**, and **Chaos Hub** Crimson Garnet `#C4162A` (`0% #005596` in Chaos SVGs) distinct from **Automatest** and **SHAFT Engine** Krypton Sapphire `#005596`.
5. **Rung 5 (`Leased Swizzle`):** Gated behind `DesignSystemInitAndSwizzleLease` (`MAX_APPROVALS = 1`) with an explicit `upgrade_path_severed: true` SHA-256 provenance receipt.

```json
{
  "wave": "AST",
  "status": "tracked",
  "upstream_pin": "meta/astryx@154ce52 (v0.7.36, MIT)",
  "copied_source_lines": 0,
  "always_loaded_budget_bytes": 7086,
  "l1_delta_bytes": 0,
  "css_budget_kib_max": 64,
  "ctas_max_bytes": 4096,
  "swizzle_lease": "DesignSystemInitAndSwizzleLease",
  "max_approvals": 1,
  "upgrade_path_severed_on_swizzle": true,
  "review_escalation_generations": 3
}
```

## Related

- [Clean-room agentic diagramming and drift gates](/chaos/guides/clean-room-agentic-diagramming-and-drift)
- [Motion director choreography and accessibility gates](/chaos/agents/motion-director-choreography-and-a11y-gates)
- [Hybrid deterministic code review pipeline](/chaos/agents/hybrid-deterministic-code-review-pipeline)
