# ChaosHub On-Prem v1.4 AG-UI 1.0 streaming guide

Specification for ChaosHub On-Prem v1.4 clean-room AG-UI 1.0 SSE streaming, watchdog timeouts, Last-Event-ID replay, RFC 6902 state deltas, and ES256/Ed25519 interrupt-resume.

Canonical HTML: https://docs.automatest.org/chaos/guides/chaoshub-agui-streaming
Hub Index: https://docs.automatest.org/llms.txt

:::note Wave 10 specification status
This page documents the **Wave 10 (`v1.4.0`) specification contract**, not shipped release binaries. Tracking issues remain in progress across `MohabMohie/chaos-hub#116` (sub-issues `#111` to `#115`), `AutomatestHQ/chaos-terminal#114`, `AutomatestHQ/chaos-control#78`, `AutomatestHQ/shaft#8523`, and `AutomatestHQ/chaos-engine#1050`.
:::

## Scope and clean-room provenance

ChaosHub On-Prem adopts the Agent-User Interaction Protocol (`AG-UI 1.0`) as a zero-dependency JSON-over-SSE wire contract served through the Go TLS 1.3 Gatekeeper (`chaoshub-gatekeeper`) and pool-free FastAPI backend (`chaoshub-core`).

- **Studied source pin:** `ag-ui-protocol/ag-ui` (`main @ f79d22b`, Draft 2020-12 JSON Schema `https://ag-ui.com/spec/1.0/schema.json`, MIT License, studied 2026-12-20).
- **Zero third-party SDK runtime dependencies:** No source lines or packages are copied or vendored. ChaosHub rejects `@copilotkit/*`, `@ag-ui/*`, `ag_ui`, `httpx_sse`, and `sseclient` dependencies in core, UI, and `mit-client/`.
- **Rejected wire features:** Binary Protobuf (`application/vnd.ag-ui.event+proto` returns `HTTP 406`), unallowlisted `RunAgentInput.forwardedProps`, double-iframe `MCP Apps`, always-on MCP tool injection, and client-trusted `resume[]` payloads.
- **Air-gap and pool isolation:** Zero external calls under `CHAOSHUB_AIRGAP_STRICT=true`, and zero held PostgreSQL connections (`CHAOSHUB_DB_POOL_MAX=12`) across active SSE generators. Each read or append uses a short scoped transaction.

## Planned endpoints

| Method and path | Purpose |
| :--- | :--- |
| `POST /api/v1/agui/runs` | Opens a run (`Accept: text/event-stream`), validates tenant scope and duplicate `run_id` (`HTTP 409`), and emits `id: <seq>` SSE frames. |
| `GET /api/v1/agui/runs/{run_id}/stream` | Replays missed `agui_run_events` after `Last-Event-ID` (or `?after_seq=<seq>`) and tails live frames until `RUN_FINISHED` or `RUN_ERROR`. |
| `GET /api/v1/agui/capabilities` | Advertises supported event types, replay TTL, and interrupt algorithms behind the same authentication guard. |

## SSE watchdog parity and transport headers

The docs site Cloudflare Worker (`worker/index.js`) and browser fetch consumer (`src/components/Chaos/useChaosGoogleSession.ts`) define strict idle and first-token deadlines. ChaosHub's SSE producer must emit keep-alive comments inside every downstream watchdog window (`15s < 18s < 30s`).

| Layer | Constant or contract | Value | Source anchor |
| :--- | :--- | :--- | :--- |
| ChaosHub SSE producer | `: keep-alive\n\n` heartbeat | `<= 15 s` (`15_000 ms`) | `MohabMohie/chaos-hub#111` |
| ChaosHub Go Gatekeeper | `GATEKEEPER_AGUI_MAX_RUN_SECONDS` | `1800 s` default (`FlushInterval: -1`) | `MohabMohie/chaos-hub#111` |
| Cloudflare Worker (chunk idle) | `STREAM_CHUNK_IDLE_TIMEOUT_MS` | `18_000 ms` (`18 s`) | `worker/index.js:31` |
| Cloudflare Worker (Gemini first delta) | `FIRST_VISIBLE_DELTA_DEADLINE_MS` | `12_000 ms` (`12 s`) | `worker/index.js:28` |
| Cloudflare Worker (LLM proxy first delta) | `LLM_PROXY_FIRST_DELTA_DEADLINE_MS` | `22_000 ms` (`22 s`) | `worker/index.js:29` |
| Cloudflare Worker (LLM proxy total budget) | `LLM_PROXY_TOTAL_FIRST_DELTA_BUDGET_MS` | `34_000 ms` (`34 s`) | `worker/index.js:30` |
| Browser fetch consumer (inactivity) | `STREAM_INACTIVITY_TIMEOUT_MS` | `30_000 ms` (`30 s`) | `useChaosGoogleSession.ts:114` |
| Browser fetch consumer (first token) | `FIRST_TOKEN_TIMEOUT_MS` | `40_000 ms` (`40 s`) | `useChaosGoogleSession.ts:113` |

Required HTTP response headers on `text/event-stream` responses:

```text
Content-Type: text/event-stream; charset=utf-8
Cache-Control: no-cache, no-transform
X-Accel-Buffering: no
```

Configure `FlushInterval: -1` on the Go Gatekeeper reverse proxy and disable proxy buffering in Kubernetes Ingress or NGINX so individual SSE frames flush immediately without waiting for buffer fill. On `http.Server`, extend write deadlines per stream with `http.ResponseController` up to `GATEKEEPER_AGUI_MAX_RUN_SECONDS` while keeping tight write timeouts on REST routes.

## Authentication with POST and fetch ReadableStream

:::warning Never use EventSource with query-string tokens
Do not authenticate SSE streams via `?token=` or `?access_token=` query parameters. Browser `EventSource` only supports `GET` and cannot attach `Authorization` headers, so query-string tokens leak into reverse-proxy access logs, browser history, `Referer` headers, and error reports.
:::

Use `POST` (to start runs) or `GET` (to resume replay streams) through `fetch()` and read `response.body.getReader()` as a `ReadableStream`. Send `Authorization: Bearer <token>` from volatile heap memory (never persisted query strings), and strip credential attributes (`authorization`, `cookie`, `IDENTITY_TOKEN`) before writing events into PostgreSQL replay logs or studio feeds.

```ts
const controller = new AbortController();
const response = await fetch("https://chaoshub.example.internal/api/v1/agui/runs", {
  method: "POST",
  headers: {
    Accept: "text/event-stream",
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionToken}`,
  },
  body: JSON.stringify({ threadId, runId, messages: [] }),
  signal: controller.signal,
});
if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
const reader = response.body.getReader();
```

## Custom event schemas (`chaoshub:*`)

ChaosHub maps domain telemetry, audit seals, policy staging, and FinOps accounting onto AG-UI `CUSTOM` events. All five schemas prohibit raw source code, DOM dumps, prompts, and credentials in line with `INV-03`.

```json
[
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
  },
  {
    "type": "CUSTOM",
    "name": "chaoshub:worm_receipt",
    "value": {
      "runId": "run_01J9...",
      "parentRunId": "run_01J8...",
      "receiptSeq": 4092,
      "compactedStreamSha256": "sha256:3ac8...",
      "chainPrevHash": "sha256:0f11...",
      "signatureAlgorithm": "Ed25519"
    }
  },
  {
    "type": "CUSTOM",
    "name": "chaoshub:gate_verdict",
    "value": {
      "runId": "run_01J9...",
      "gateType": "RELEASE_GATE",
      "verdict": "ALLOW",
      "commitSha": "a1b2c3d4e5f6",
      "policyRevision": 12,
      "signedByKeyId": "org_key_01"
    }
  },
  {
    "type": "CUSTOM",
    "name": "chaoshub:finops_ledger",
    "value": {
      "runId": "run_01J9...",
      "tier": "balanced",
      "inputTokens": 4120,
      "outputTokens": 680,
      "estimatedCostUsd": 0.0084,
      "budgetState": "NORMAL"
    }
  },
  {
    "type": "CUSTOM",
    "name": "chaoshub:policy_diff",
    "value": {
      "policyId": "pol_hooks_default",
      "fromRevision": 7,
      "toRevision": 8,
      "etag": "W/\"rev-8\"",
      "changedKeysCount": 2,
      "signatureVerified": true
    }
  }
]
```

## Last-Event-ID replay and STATE_DELTA compaction

ChaosHub assigns a monotonic per-run `seq` integer in `agui_run_events` and emits `id: <seq>` on each SSE frame. Clients reconnect to `GET /api/v1/agui/runs/{run_id}/stream` with the `Last-Event-ID: <seq>` header (or `?after_seq=<seq>` fallback).

- **Exact delta replay:** When `last_seq` falls within retained `agui_run_events` rows (default `CHAOSHUB_AGUI_REPLAY_TTL_HOURS = 24`), the server streams every missed event with `seq > last_seq` in arrival order.
- **Compaction fallback:** When `last_seq` precedes the latest compacted checkpoint (`agui_state_snapshots.compact_seq`), the server emits a `STATE_SNAPSHOT` at `compact_seq` followed by subsequent deltas so no state update is dropped silently.
- **Optimistic concurrency for `STATE_DELTA`:** Incremental state updates use RFC 6902 JSON Patch operations paired with `ETag` / `base_revision` (or `scene_revision`) checks. On a `409 Conflict`, clients refetch a fresh `STATE_SNAPSHOT` and never dump tenant state payloads into browser console errors.
- **Committed read watermarks:** Studio views filter on committed rows (`version > 0`) and monotonic `after_seq` watermarks so post-command reads do not surface uncommitted state.
- **WORM terminal sealing:** In-flight state lives in `agui_runs` and `agui_run_events`. At `RUN_FINISHED` or `RUN_ERROR`, ChaosHub writes one atomic terminal `INSERT` into append-only `session_receipts` containing `parent_run_id` and `compacted_stream_sha256`.

## Hardware-signed Interrupt-Resume (`MAX_APPROVALS = 1`)

Policy-gated operations (`chaoshub:two_strike`, `chaoshub:release_gate`, `chaoshub:budget_override`, and a ChaosControl confirm interrupt) pause Run 1 with `RUN_FINISHED(outcome="interrupt")` and persist a single-use challenge nonce (`expires_at = +300 s`) in `agui_pending_interrupts`.

Run 2 resumes only when `ResumeEntry.metadata["chaoshub"]` carries a valid `Ed25519` or `ECDSA P-256 (ES256)` signature from an active, non-revoked key in `mobile_approval_devices`. On Android, ChaosTerminal `ReviewConfirmSheet` and `AguiInterruptApprovalSheet` add `FLAG_SECURE`, and `PhysicalTouchApprovalGuard` calls `setFilterTouchesWhenObscured(true)`. When an active ChaosControl `BatchApprovalLease` (`MAX_APPROVALS = 1`, `ADR-003`) already covers the action class within scope and TTL, ChaosHub records `metadata["chaoshub"].leaseId` without pausing mid-run. Any takeover event calling `GenerationEpochGuard.bump_takeover` invalidates superseded `interrupt_id` values.

```mermaid
sequenceDiagram
  participant Client as "Operator Console / MIT Client"
  participant GK as "chaoshub-gatekeeper (:8443 TLS 1.3)"
  participant Core as "chaoshub-core (AG-UI Runtime)"
  participant DB as "PostgreSQL 16 (WORM + Nonces)"
  participant Device as "ChaosTerminal (ES256 / Ed25519 Keystore)"
  Client->>GK: "POST /api/v1/agui/runs (Bearer PAT)"
  GK->>Core: "Forward stream (FlushInterval: -1, HMAC v3)"
  Core->>DB: "INSERT agui_pending_interrupts (nonce, args_sha256, ttl: 300s)"
  Core-->>Client: "STATE_SNAPSHOT + RUN_FINISHED (outcome='interrupt')"
  Note over Device: "FLAG_SECURE confirm (MAX_APPROVALS = 1)"
  Device->>Core: "Sign challenge nonce (ES256 or Ed25519)"
  Client->>GK: "POST /api/v1/agui/runs (ResumeEntry + metadata.chaoshub)"
  GK->>Core: "Forward signed resume (no query-string token)"
  Core->>DB: "Verify active device key + atomic FOR UPDATE nonce consume"
  DB-->>Core: "Nonce consumed (replay rejected on reuse)"
  Core-->>Client: "Emit RUN_STARTED, execution deltas, and RUN_FINISHED"
  Core->>DB: "Atomic terminal INSERT session_receipts (parent_run_id, sha256)"
```

## Degraded startup, reach-scoped approvals, and media anti-exfiltration

Four cross-repo controls harden AG-UI 1.0 sessions across **ChaosEngine**, **ChaosControl**, **ChaosHub**, and **ChaosTerminal**:

- **Degraded-startup diagnostic (`chaos.parts-not-loaded`):** When optional skills, MCP servers, or hooks fail to initialize, `chaos-engine/harness/runtime/cob_openbot.py` (`parts_not_loaded()`) emits a `CUSTOM` event named `chaos.parts-not-loaded` carrying printable-ASCII `part`, `reason`, and bounded `name` (`<= 80` chars). ChaosHub validates the envelope through `validate_parts_not_loaded_event()` in `chaoshub/services/batch_a_governance.py` so operators see an explicit degraded-startup banner instead of silent partial enforcement.
- **Reach-scoped approval decisions & unswallowable holds (`AguiInterruptBridge`):** In `AutomatestHQ/chaos-control`, `core/agui_bridge.py` publishes `ALLOWED_DECISIONS = ("this_action", "this_campaign", "this_node", "none", "handled")` (`allow_once` -> `this_action`, `allow_campaign` -> `this_campaign`, `deny` -> `none`, `"I did it myself"` -> `handled`) while keeping `MAX_APPROVALS = 1`. Pending approval holds raise `ApprovalHeldError(BaseException)` so generic `except Exception:` tool wrappers cannot swallow an interrupt. In `AutomatestHQ/chaos-terminal`, `AguiInterruptEnvelope.ApprovalReach` renders `"this_conversation"` as `"Allow for this session"`.
- **Two-plane structural + content action policy (`chaos-control/core/risk_gate.py`):** Plane 1 (`evaluate_action_policy`) enforces fail-closed Cedar semantics (`forbid` beats `permit`; empty policy sets return `EMPTY_POLICY`). Plane 2 (`scan_content_arguments` + `reject_caller_storage_overrides`) scans tool argument payloads for leaked credentials (`Authorization: Bearer ...`) and rejects caller-supplied `storage_path` overrides before execution.
- **Click-to-Load external media anti-exfiltration:** External Markdown images and remote media links are never auto-fetched (`img-src 'self' data:` CSP on docs/UI surfaces, `sanitize_markdown_xss()` stripping dangerous URL schemes and raw HTML in ChaosHub shares, and `TerminalHyperlinkSupport.mayPrefetch()` returning `false` in ChaosTerminal so tracking pixels cannot leak operator IPs).

## Security checks summary

- Replay nonces expire after `300 s` and fail closed with `RUN_ERROR` (`code: "interrupt_expired"`).
- Revoked device keys, forged signatures, and replayed nonces fail closed and write `audit_security_events`.
- Multimodal URL sources are blocked under `CHAOSHUB_AIRGAP_STRICT` and DNS-pinned SSRF checks.
- Cross-tenant `threadId`, `runId`, and `interruptId` lookups fail closed (`HTTP 403` or `HTTP 404`).

## Related

- [Chaos Hub Web & Mobile Companion Overview](/chaos/guides/chaoshub-web-and-mobile-companion)
- [Optional ChaosEngine add-on skill packs](/chaos/guides/addons)
- [Configuration and environment variables](/chaos/reference/configuration-and-env)
- [SHAFT Pulse ChaosHub integration](/shaft/integrations/chaoshub-pulse)
