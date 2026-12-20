# Desktop architecture, safety, and privacy

Reference for five-role routing, three-tier hybrid grounding, ADR-003 and ADR-007 confirmation law, device-egress rules, and reproducible local benchmarks.

Canonical HTML: https://docs.automatest.org/chaos/reference/desktop-architecture-and-safety
Hub Index: https://docs.automatest.org/llms.txt

This reference describes the ChaosControl desktop architecture contract used by live capture nodes. Operator setup steps live in the [live desktop runbooks](/chaos/guides/live-desktop-runbooks). Commands marked **Planned / Roadmap** are not shipped CLI flags.

:::info Status
`chaos-control doctor --json` currently reports vault, SPKI, queue, service, and path-wrapper health. Desktop capture, HUD exclusion, voice probes, and `chaos-control bench --json` remain **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)).
:::

## Routing and grounding diagram

<ThemedImage
  alt="Five-role routing pipeline above a three-tier hybrid grounding stack"
  sources={{
    light: '/img/diagrams/chaos-5-role-routing-light.svg',
    dark: '/img/diagrams/chaos-5-role-routing-dark.svg',
  }}
  width={960}
  height={420}
/>

## Five-role cognitive and motor routing

Each live desktop turn is split across five roles so speech, planning, policy, actuation, and verification stay separable:

| Role | Responsibility | Fail-closed rule |
| :--- | :--- | :--- |
| `speech` | Capture the operator utterance or typed instruction | Drop the turn if the transcript is empty or the capture device is unavailable |
| `brain` | Assemble local context, prior receipts, and allowed tools | Refuse tools that are not on the active allowlist |
| `decide` | Choose the next grounded action and required confirmation class | Escalate to `ADR-007` when the action needs a physical-origin confirm |
| `motor` | Execute the grounded click, type, or gesture without stealing focus | Abort on takeover epoch revoke or HUD exclusion failure |
| `verify` | Re-read the target surface and write a receipt | Mark the step failed if the post-condition is missing |

```text
speech -> brain -> decide -> motor -> verify
```

## Three-tier hybrid grounding

Grounding prefers the cheapest signal that can identify the target without moving keyboard focus:

1. **Tier 1, `@eN` A11y/DOM:** accessibility nodes and semantic locators.
2. **Tier 2, `OculiX 4.0` / `Tess4J`:** deterministic OCR when the surface is pixel-only.
3. **Tier 3, `Dexter-1-0.8B` / `Qwen3-VL-2B-Instruct`:** local decision or vision-language grounding inside the workstation VRAM envelope.

The HUD overlay stays outside the capture region. Focus-stealing clicks are rejected.

## ADR-003 batch leases and ADR-007 confirmation

| Contract | When it applies | Operator requirement |
| :--- | :--- | :--- |
| `ADR-003` batch leases | Non-interactive, pre-authorized batches | A lease names the allowed package or window set and expires with the epoch |
| `ADR-007` physical-origin confirmation | Interactive or high-impact actions | An un-obscured confirm from a paired hardware device; `MAX_APPROVALS = 1` |

`ADR-003` never substitutes for `ADR-007`. A batch lease cannot approve a new interactive action, and a used approval nonce cannot be replayed.

## What leaves your device

| Data | Default handling | Leaves the workstation? |
| :--- | :--- | :--- |
| Screen frames and HUD overlays | Processed locally for the active turn | No, unless the operator exports a receipt |
| Accessibility trees and OCR text | Kept in the local turn buffer | No |
| Model prompts and completions | Stay on the local runtime when a local model is selected | Only if the operator configured a remote provider |
| Device keys, restore tokens, and pairing secrets | `0600` files or hardware keystores | No |
| Telemetry | Off unless an explicit opt-in sink is configured | Only after opt-in |

## Benchmark methodology

Reproducible desktop measurements use a fixed viewport, a named OS backend, and JSON receipts. Until `chaos-control bench --json` ships, record the same fields by hand:

```bash
# Planned / Roadmap: AutomatestHQ/chaos-control#79
# chaos-control bench --json
printf '%s\n' '{"backend":"x11","viewport":"1920x1080","tier":"a11y","latency_ms":0,"vram_mib":0}'
```

Report backend, viewport, grounding tier, end-to-end latency, peak VRAM, and whether the HUD was excluded from capture. Do not compare numbers across different OS backends.

## SPDX and model firewall

| Component | License posture | Status |
| :--- | :--- | :--- |
| `OsPredicate` + `OculiX 4.0` + `Tess4J` | `MIT` / `Apache-2.0` | Approved |
| `SteelmanLabs/Dexter-1-0.8B` | `Apache-2.0` | Approved |
| `Qwen/Qwen3-VL-2B-Instruct` | `Apache-2.0` | Approved |
| `OmniParser-v2.0 icon_detect_v3` | `MIT` | Approved |
| `omlab/VLX-Decide-1.0-2B`, `Qwen2.5-VL-3B`, `LiquidAI/d1-2B` | rejected licenses or `trust_remote_code` | Rejected |
| Legacy `AGPL-3.0` weights | copyleft conflict | Disallowed |

Clean-room note: architecture concepts were reviewed from `lymvista/DeskDive` `v0.4.1` (`MIT OR Apache-2.0`). This page copies zero source lines.

## Related

- [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks)
- [Live desktop capture and benchmark verification](/shaft/guides/desktop-live-capture)
- [ChaosTerminal operator guide](/chaos/guides/chaosterminal)
- [Configuration and environment variables](/chaos/reference/configuration-and-env)
