---
id: chaoshub-pulse
title: ChaosHub Pulse (AG-UI 1.0 telemetry)
description: Configure opt-in, zero-code INV-03 AG-UI 1.0 telemetry from SHAFT Engine to ChaosHub Pulse without adding Maven dependencies.
slug: /integrations/chaoshub-pulse
keywords: [SHAFT, ChaosHub, Pulse, AG-UI, telemetry, INV-03, privacy, chaoshub.agui.enabled, auto-heal]
tags: [chaoshub, pulse, ag-ui, telemetry, privacy]
---

:::note Wave 10 specification status
This integration documents the **Wave 10 (`v1.4.0`) specification contract** tracked in `AutomatestHQ/shaft#8523` (paired with the self-hosted Chaos Hub control plane), not a released Maven artifact. The emitter adds zero new Maven dependencies by using JDK `java.net.http.HttpClient` and internal JSON serialization.
:::

## Opt-in configuration

Chaos Hub Pulse telemetry is disabled by default. When `chaoshub.agui.enabled=false`, SHAFT allocates zero background threads, buffers, or network sockets (`0 ms` runtime overhead). When enabled, delivery is non-blocking and fails open on HTTP timeouts or `5xx` responses so sink outages never fail test suites.

Add the contract properties to `src/main/resources/properties/custom.properties`:

```properties
chaoshub.agui.enabled=true
chaoshub.agui.endpoint=https://chaoshub.example.internal/api/v1/agui/runs
```

| Property | Default | Behavior |
| :--- | :--- | :--- |
| `chaoshub.agui.enabled` | `false` | Enables opt-in AG-UI 1.0 emission to Chaos Hub Pulse. Leave `false` for zero-allocation offline runs. |
| `chaoshub.agui.endpoint` | unset | HTTPS endpoint routed through `chaoshub-gatekeeper` (TLS 1.3). |

## `INV-03` zero-code privacy guarantee

Before serializing any JSON frame, the `INV-03` sanitization gate removes source paths, raw test-method lines, DOM/HTML snapshots, credentials, and PII captured inside hooks such as `ExecutionSummaryReport.recordHealedLocator(...)`.

| Category | Fields | Status |
| :--- | :--- | :--- |
| Stripped before wire egress | `sourceLocation` (for example `LoginTest.java:42`), raw test-method code, DOM/HTML snapshots, credentials, PII | Dropped (`0` bytes emitted) |
| Emitted telemetry fields | `runId`, `threadId`, `stepName` (opaque URN / SHA-256 ID in strict privacy mode), `originalLocatorHash`, `healedLocatorHash`, `healingStrategy`, `confidenceScore`, `confidenceDelta`, `retryAttempt`, `quarantineCandidate`, `elapsedMs` | Permitted |

## AG-UI 1.0 event mapping

| SHAFT lifecycle event | AG-UI 1.0 wire event |
| :--- | :--- |
| Suite start and finish | `RUN_STARTED`, `RUN_FINISHED` |
| Test or action start and finish | `STEP_STARTED`, `STEP_FINISHED` |
| Locator healing or flake signal | `CUSTOM` with `name: "chaoshub:shaft_autoheal"` |

Example sanitized `chaoshub:shaft_autoheal` frame:

```json
{
  "type": "CUSTOM",
  "name": "chaoshub:shaft_autoheal",
  "value": {
    "runId": "run_01J9...",
    "threadId": "thr_01J9...",
    "stepName": "urn:shaft:step:sha256:9f2c...",
    "originalLocatorHash": "sha256:1b4a...",
    "healedLocatorHash": "sha256:7d0e...",
    "healingStrategy": "role_normalized_text",
    "confidenceScore": 0.94,
    "confidenceDelta": 0.21,
    "retryAttempt": 1,
    "quarantineCandidate": false,
    "elapsedMs": 142
  }
}
```

For `shaft-mcp` (`HealerService`, `TraceService`) and `shaft-cli` (`SseParser`, `TriageCommand`, `HealerCommand`), stream consumption targets `GET /api/v1/agui/runs/{run_id}/stream` with `Last-Event-ID` cursor replay and `<= 15 s` keep-alive handling.

## Related

- [Chaos Hub On-Prem v1.4 AG-UI 1.0 streaming guide](/chaos/guides/chaoshub-agui-streaming)
- [SHAFT properties generator and configuration](/shaft/reference/properties/)
