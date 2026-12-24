# Desktop architecture, safety, and privacy

Shipped ChaosControl campaign phases, three-tier playbook locators, ADR-003 and ADR-005 approval law, and local secret handling.

Canonical HTML: https://docs.automatest.org/chaos/reference/desktop-architecture-and-safety
Hub Index: https://docs.automatest.org/llms.txt

This reference describes the ChaosControl desktop contract on current `main`. Operator setup steps live in the [live desktop runbooks](/chaos/guides/live-desktop-runbooks).

:::info Status
`chaos-control doctor --json` reports vault, SPKI, queue, service, and path-wrapper health. Desktop pixel-capture exclusion and `chaos-control bench --json` remain **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)). Approval law on current product `main` is `ADR-003`, amended by `ADR-005`.
:::

## Campaign and grounding diagram

<ThemedImage
  alt="ChaosControl campaign phases above the three-tier playbook locator stack"
  sources={{
    light: '/img/diagrams/chaos-5-role-routing-light.svg',
    dark: '/img/diagrams/chaos-5-role-routing-dark.svg',
  }}
  width={960}
  height={420}
/>

## Campaign phases

`ADR-003` defines four campaign phases. Campaign execution also guarantees `finally: stop_bg()` teardown.

| Phase | CLI | Rule |
| :--- | :--- | :--- |
| Phase 0 `INVESTIGATE` | `chaos-control campaign investigate` | Read-only. Consumes zero approvals. |
| Phase 1 `APPROVE_ONCE` | `chaos-control campaign seal-lease` | Mints one `CampaignApprovalLease`. `MAX_APPROVALS = 1`. |
| Phase 2 `EXECUTE_SILENTLY` | `chaos-control campaign execute` | Zero mid-run prompts. Unexpected drift is skipped and recorded. |
| Phase 3 `REPORT_ALL` | same execute run | Writes `executed_actions[]` and `unexpected_findings[]`. |
| Teardown | `finally: stop_bg()` | Stops the ephemeral background session. |

```text
investigate -> seal-lease -> execute -> report -> stop_bg
```

## Three-tier playbook locators

`core/learning_engine.py` stores a PII-scrubbed locator at mode `0600`:

1. **Tier 1, `tier1_a11y`:** accessibility locator.
2. **Tier 2, `tier2_oculix`:** OCR anchor, template SHA-256, capture backing scale, and similarity floor.
3. **Tier 3, `tier3_norm_coords`:** normalized coordinates.

Desktop actions prefer background actuation. Guide HUD snapshots report `focus_stolen: false`.

## ADR-003 and ADR-005 approval law

| Contract | Rule |
| :--- | :--- |
| `ADR-003` | At most one upfront execution approval. `MAX_APPROVALS = 1`. Zero mid-run and zero post-run prompts. |
| `ADR-005` | Optional discovery gate `MAX_DISCOVERY_GATE_APPROVALS = 1`. Campaign total `TOTAL_CAMPAIGN_APPROVALS_MAX = 2`. Execution lease stays at `MAX_APPROVALS = 1`. |
| `ADR-006` | ChaosControl owns sealing, leases, and `stop_bg()`. ChaosTerminal owns the interactive PTY session. |

Android approval sheets in ChaosTerminal set `FLAG_SECURE` on the confirm window and call `setFilterTouchesWhenObscured(true)` in `PhysicalTouchApprovalGuard`.

## What stays on the workstation

| Data | Shipped handling |
| :--- | :--- |
| Secrets, vault, and Wayland restore token | `~/.chaos-control/secrets/`, directory `0700`, files `0600` |
| Wayland readiness | Reports `restore_token_present` only |
| Doctor output | `_scrub_doctor_text` redacts secrets before print |
| Campaign audit log | `core/audit_log.py` omits raw screen text, typed input, DOM dumps, screenshots, stdout, stderr, and credentials |
| Playbooks | `core/learning_engine.py` stores scrubbed locator entries at `0600` |
| Desktop denylist | `blocked_apps.json` beside the secrets directory |
| Android denylist | `OwnerPolicy` `blocked_packages` |

## Local benchmark gate

ChaosEngine `bench_gate.py` fails closed when peak VRAM exceeds `4,740 MiB`, when thermal drift exceeds `4.0 C`, or when temperature reaches the `95C` abort line. Pause starts at `88C`. `chaos-control bench --json` remains planned.

## Related

- [Multi-agent gateway security and mobile device leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks)
- [Live desktop capture and benchmark verification](/shaft/guides/desktop-live-capture)
- [ChaosTerminal operator guide](/chaos/guides/chaosterminal)
- [Configuration and environment variables](/chaos/reference/configuration-and-env)
