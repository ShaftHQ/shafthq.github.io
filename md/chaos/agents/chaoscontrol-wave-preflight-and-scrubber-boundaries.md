# Chaos Control v4.1 Wave Preflight & Scrubber Boundaries

Command-scoped 3D/audio lease preflight, zero-false-positive telemetry scrubbing, 1-to-1 session isolation, and single-envelope atomic Wave publishing under Chaos Control v4.1.

Canonical HTML: https://docs.automatest.org/chaos/agents/chaoscontrol-wave-preflight-and-scrubber-boundaries
Hub Index: https://docs.automatest.org/llms.txt

# Chaos Control v4.1 Wave Preflight & Scrubber Boundaries

Wave `LLV` Phase-2 hardens the boundary between non-GPU GitHub control-plane envelopes and resident workstation GPU/audio execution under Chaos Control v4.1 (`MAX_APPROVALS = 1`).

:::info Status
The Wave `LLV` Phase-2 command-scoped `ThreeDLeasePreflightValidator` isolation, zero-false-positive `scrub_sensitive_telemetry()` rules, and single-envelope `<= 2 MiB` atomic Wave publisher documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-control#450`](https://github.com/AutomatestHQ/chaos-control/issues/450) and [`AutomatestHQ/chaos-engine#1536`](https://github.com/AutomatestHQ/chaos-engine/issues/1536).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/chaoscontrol-wave-preflight-light.svg"
    alt="Chaos Control v4.1 Wave LLV Phase-2 Preflight and Scrubber Boundary Architecture (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/chaoscontrol-wave-preflight-dark.svg"
    alt="Chaos Control v4.1 Wave LLV Phase-2 Preflight and Scrubber Boundary Architecture (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Command-scoped preflight gate, zero-false-positive redaction integrity, 1-to-1 lease isolation, and file:// Drive Queue atomic Wave publishing (CLS = 0.000).</figcaption>
</figure>

## 1. Core Boundary Guarantees

- **Command-Scoped `ThreeDLeasePreflightValidator` Boundary**: `github.issue_batch` control-plane steps never inherit 3D/audio VRAM, model, or checkpoint deny markers from sibling execution steps (`core/campaign_runner.py`, `core/three_d_lease.py`), while GPU steps remain bounded by `VRAM <= 4,740 MiB` and `nice 10`.
- **Zero-False-Positive Telemetry Scrubbing**: `scrub_sensitive_telemetry()` (`core/learning_engine.py`) removes Luhn-valid PANs, OTPs, emails, and bearer tokens while preserving 40-hex/64-hex digests, `backup-*issue-<num>-<epoch>.json` receipts, and inline byte-count code summaries.
- **1-to-1 `(session_id, campaign_id)` Lease Isolation**: Each sealed Wave envelope binds one `session_id` to one `campaign_id`, with zero forbidden inner-task `session_id` or `task_id` keys (`core/task_file.py`).
- **Single-Envelope Atomic Wave Publishing (`<= 2 MiB`)**: Up to 44 GitHub operations fit inside one `<= 2,097,152 B` envelope (`batch_timeout_ms <= 300,000`), transferring raw `.patch` binaries via `file://` Drive Queue upload rather than LLM Base64 re-transcription (`agent-client/offline_drive_sealer.py`).

## 2. Verification & Governance Checklist

| Gate | Target Module / Artifact | Pass Criterion |
| :--- | :--- | :--- |
| Preflight Isolation | `core/campaign_runner.py` & `core/three_d_lease.py` | `github.issue_batch` never triggers 3D/audio VRAM deny markers |
| Telemetry Redaction | `core/learning_engine.py` (`scrub_sensitive_telemetry()`) | Scrubs Luhn PANs, OTPs, emails, bearer tokens; retains 40/64-hex SHAs & backup names |
| Lease Binding | `core/task_file.py` | Strict 1:1 `(session_id, campaign_id)`, zero nested `session_id`/`task_id` overrides |
| Atomic Envelope | `agent-client/offline_drive_sealer.py` | `<= 44` ops, `<= 2,097,152 B`, `batch_timeout_ms <= 300,000`, `MAX_APPROVALS = 1` |
| Merge Policy | `AutomatestHQ/docs` PRs | `--merge` commit only (`allow_squash_merge: false`) |

## Wave Preflight Contract Example

```json
{
  "wave": "LLV-Phase2",
  "daemonVersion": "4.1",
  "leaseIsolation": {
    "binding": "1:1(session_id, campaign_id)",
    "forbidInnerKeys": ["session_id", "task_id"],
    "maxApprovals": 1
  },
  "preflightBoundary": {
    "controlPlaneCommands": ["github.issue_batch"],
    "gpuVramCapMiB": 4740,
    "niceLevel": 10
  },
  "scrubber": {
    "redact": ["luhn_pan", "otp", "email", "bearer_token"],
    "preserve": ["sha1_40hex", "sha256_64hex", "backup_issue_receipts"]
  },
  "atomicEnvelope": {
    "maxOps": 44,
    "maxBytes": 2097152,
    "maxBatchTimeoutMs": 300000,
    "uploadTransport": "file://"
  }
}
```

## Related

- [LongLive 2.0, Agentic LongLive, LongLive-Plug & Long-WAM Horizon Architecture](/chaos/agents/longlive-2-nvfp4-and-horizon-architecture)
- [Chaos Control Fleet Mesh & Shared Remote UI](/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui)
- [Desktop Architecture & Safety Reference](/chaos/reference/desktop-architecture-and-safety)
- [Elastic Looped Intelligence, Last-Loop KV Caching & Self-Speculative Decoding (Wave DRY)](/chaos/agents/dory2-elastic-looped-intelligence)
