# Multi-agent gateway security and mobile device leases

Reference contract for RFC 9449 DPoP proof binding, PAM EntitlementProfile vs. ephemeral Grant leases under MAX_APPROVALS = 1, hash-chained WORM Agent Access Audit denial layers, and batch vs. interactive Android codename-api streaming leases.

Canonical HTML: https://docs.automatest.org/chaos/reference/multi-agent-gateway-security-and-mobile-leases
Hub Index: https://docs.automatest.org/llms.txt

This reference documents the local-first, provider-neutral security contract across `ChaosControl`, `ChaosTerminal`, and `SHAFT` covering RFC 9449 DPoP sender-constrained proofs, Privileged Access Management (`EntitlementProfile` vs. `Grant`) leases, hash-chained Write-Once-Read-Many (`WORM`) access auditing, and bounded Android streaming leases.

:::info Status
The RFC 9449 DPoP proof verifiers (`chaos-control/security/dpop.py`, `shaft-mcp` `McpHttpDpopVerifier.java`, `chaos-terminal` `DpopProofBuilder.java`), `EntitlementProfile` / `Grant` leases (`core/entitlements.py`), hash-chained 3-layer WORM audit log (`core/audit_log.py`), `MobileStreamingSession` / `streaming_lease_status.py`, and SHAFT `DeviceCatalogResolver` are shipped on product `main`. This page publishes the cross-repo portal reference under `ShaftHQ/shafthq.github.io#1346`.
:::

## Architecture overview

<figure className="caliber-lockup-frame">
  <img
    src="/img/diagrams/chaos-gateway-dpop-mobile-lease-dark.svg"
    alt="Multi-agent gateway security plane (RFC 9449 DPoP with 128-bit CSPRNG jti and ReplayCache, EntitlementProfile to ETag-guarded Grant under MAX_APPROVALS = 1, and 3-layer hash-chained WORM Agent Access Audit) above the four-step mobile codename-api catalog, probe_readiness, parent-capped renew_ttl lease, and stop_bg teardown unlinking the status file (Dark theme)"
    width="1120"
    height="520"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '1120px', height: 'auto'}}
  />
  <img
    src="/img/diagrams/chaos-gateway-dpop-mobile-lease-light.svg"
    alt="Multi-agent gateway security plane (RFC 9449 DPoP with 128-bit CSPRNG jti and ReplayCache, EntitlementProfile to ETag-guarded Grant under MAX_APPROVALS = 1, and 3-layer hash-chained WORM Agent Access Audit) above the four-step mobile codename-api catalog, probe_readiness, parent-capped renew_ttl lease, and stop_bg teardown unlinking the status file (Light theme)"
    width="1120"
    height="520"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '1120px', height: 'auto'}}
  />
</figure>

## RFC 9449 DPoP proof binding

Relay and gateway endpoints bind OAuth and session tokens to the caller's asymmetric key pair using [RFC 9449](https://www.rfc-editor.org/rfc/rfc9449) Demonstrating Proof-of-Possession (`DPoP`). Every authenticated request presents a signed `DPoP` JWT (`typ: dpop+jwt`, ES256 low-S P1363) containing `htm`, `htu`, `iat`, `jti`, and the access-token hash `ath`.

### Why deterministic `jti` is forbidden

Deriving `jti` deterministically as `base64url(sha256(authCode))` (recorded in `google/skills#236`) is explicitly **forbidden**:

- Any retry, redirect replay, or concurrent call reusing the same authorization code produces an identical `jti`, violating RFC 9449 Section 4.2 uniqueness.
- Strict replay caches reject legitimate retries as false replays, while relaxed caches lose replay protection altogether.

### Required `jti`, replay cache, and clock-skew bounds

1. **128-bit CSPRNG `jti`:** Generate at least 16 cryptographically random bytes per proof and encode them as unpadded base64url (22 characters).
2. **Bounded replay cache:** Record `(jkt, jti)` in a bounded LRU+TTL replay cache (`ReplayCache(max_entries=8192, ttl_s=300.0)` in `chaos-control/security/dpop.py`; `replayTtlMs = 300_000L` in `chaos-terminal` `DpopProofBuilder.java`) and reject duplicates with `DPOP_REPLAY_DETECTED`.
3. **Component-specific clock-skew windows:**
   - `chaos-control/security/dpop.py`: `max_skew_s: int = 60` (`DPOP_IAT_SKEW`).
   - `shaft/shaft-mcp` `McpHttpDpopVerifier.java`: configurable `5..300s`.
   - `chaos-terminal` `ClockSkewValidator.java`: `+/- 30s` for OIDC PKCE and `+/- 60s` for `PinnedEcdhE2eeChannel`.

```python
import base64
import os
import time

def mint_dpop_claims(htm: str, htu: str, ath: str) -> dict[str, object]:
    """Build RFC 9449 DPoP claims using a fresh 128-bit CSPRNG jti."""
    jti = base64.urlsafe_b64encode(os.urandom(16)).rstrip(b"=").decode("ascii")
    return {
        "htm": htm.upper(),
        "htu": htu,
        "iat": int(time.time()),
        "jti": jti,
        "ath": ath,
    }
```

## PAM `EntitlementProfile` vs. ephemeral `Grant` leases

`core/entitlements.py` separates static, declarative policy scope from single-run execution authority:

| Primitive | Lifetime | Owner | Purpose |
| :--- | :--- | :--- | :--- |
| **`EntitlementProfile`** | Long-lived (declarative policy) | Workstation owner | Defines `allowed_slots`, `allowed_command_prefixes`, and `max_request_duration_ms`, hashed via RFC 8785 canonical JSON (`digest_sha256`). Grants zero ambient execution rights. |
| **Ephemeral `Grant`** | Short-lived (single campaign) | `ChaosControl` (`mint_grant()`) | Bound to `entitlement_digest_sha256` and an optimistic-concurrency `etag`. Mutations (`revoke`, `advance_epoch`) require matching `If-Match` or fail with HTTP `412` (`GRANT_ETAG_MISMATCH`). |

### Approval-law invariants (`ADR-003`, `ADR-005`, `ADR-007`)

| Constant / Rule | Enforced Value | Meaning |
| :--- | :--- | :--- |
| `MAX_APPROVALS` | `1` | At most one upfront execution approval per campaign (`ADR-003`). Second mint fails with HTTP `409` (`APPROVAL_BUDGET_EXCEEDED`). |
| `MID_RUN_APPROVALS_ALLOWED` | `0` | Zero mid-run interactive prompts. Unexpected privilege or target drift is denied and recorded. |
| `POST_RUN_APPROVALS_ALLOWED` | `0` | Zero post-run approval prompts. Teardown executes unconditionally inside `finally: stop_bg()`. |
| `MAX_DISCOVERY_GATE_APPROVALS` | `1` | Optional read-only discovery gate (`ADR-005`, `TOTAL_CAMPAIGN_APPROVALS_MAX = 2`); execution lease stays at `MAX_APPROVALS = 1`. |
| Local hardware-origin confirm | Required (`ADR-007`) | Runtime `core/risk_gate.py` fails closed with HTTP `403` (`INTERACTIVE_CONFIRM_UNAVAILABLE`) when local physical confirmation is unavailable; `chaos-engine` hooks enforce `REVIEW_CONFIRM_BYPASS_DENY` against synthetic `REVIEWING` input. |

## WORM `Agent Access Audit` denial layers

`CampaignAuditLog` (`core/audit_log.py`) and `relay-server/chaos_control_relay.py` write append-only, hash-chained records (`prev_record_sha256` -> `record_sha256`) at mode `0600` with raw screen text, typed input, screenshots, bearer tokens, and private keys stripped before serialization. Every denial is classified into one of three shipped `denial_layer` enum values (`core/audit_log.py`, `core/streaming_lease_status.py`):

| `denial_layer` | Shipped Denial Codes & Sources |
| :--- | :--- |
| `PERIMETER_TRANSPORT` | `DPOP_REPLAY_DETECTED`, `DPOP_IAT_SKEW`, `DPOP_HTU_MISMATCH`, `DPOP_ATH_MISMATCH`, `DPOP_USE_NONCE`, `DPOP_INVALID` (`security/dpop.py`, `relay-server/chaos_control_relay.py`) |
| `LEASE_POLICY` | `GRANT_INACTIVE`, `GRANT_ETAG_MISMATCH` (`412`), `APPROVAL_BUDGET_EXCEEDED` (`409`), `ENTITLEMENT_DENIED`, `EXPLICIT_FORBID`, `DEFAULT_FORBID`, `REQUIRE_SEAL`, `USER_TAKEOVER_EPOCH_REVOKED` (`core/entitlements.py`, `core/risk_gate.py`, `core/campaign_runner.py`) |
| `CONTENT_SCANNER` | Secret, PII, and prompt-injection scanner denials (`core/risk_gate.py`, `core/campaign_runner.py`) |

### Explicit do-not-adopt firewall

Automatest rejects the following upstream cloud and security anti-patterns by design:

1. **No GCP managed control planes or vendor device farms:** Reject `agentplatform`, `google.genai`, `devicerun.googleapis.com`, `devicestreaming.googleapis.com`, `policyassist.googleapis.com`, Apigee/IAP service extensions, BigQuery audit sinks, and GCS buckets. Runtime, relay, audit, and eval planes remain 100% provider-neutral and local/stdlib-first.
2. **No telemetry attribution headers or unpinned skill installs:** Strip `X-Goog-Api-Client: ... agent-skills/1.0` and `CLOUDSDK_METRICS_REQUEST_ATTRIBUTION` injection rules. Reject unpinned `npx skills add/update` (`CE-SC11`) and mutable branch submodules in favor of immutable 40-hex commit SHAs plus SHA-256 verification.
3. **No automatic org-admin escalation on `403` (`google/skills#239`):** HTTP `403` responses fail closed and log a denial; never auto-grant org-admin or broader IAM roles.
4. **No dynamic string-concatenated `eval()` (`google/skills#244`):** Forbidden across hooks, guards, and CLI wrappers (`CE-MCP-EXEC-001`).
5. **No Windows `cp1252` silent crashes (`google/skills#277`):** Always open subprocesses and stdout/stderr with explicit UTF-8 encoding so console encoding errors never masquerade as exit-`1` eval regressions.
6. **No truthiness bugs or swallowed auth errors (`google/skills#278`, `#258`, `#281`):** Never treat numeric `0.0` pass rates as missing (`is None`), and never collapse `401`/`403` auth failures into `not found`.

## Batch vs. interactive Android `codename-api` catalog and mobile streaming leases

`chaos-control/core/mobile_streaming.py` (`MobileSlotArbiter`) enforces a strict single-holder boundary on `target_slot="mobile"` so a batch run and an interactive stream never overlap (`MOBILE_SLOT_BUSY`):

| Dimension | Batch mode (`SHAFT` / `DeviceCatalogResolver`) | Interactive streaming mode (`ChaosControl` + `ChaosTerminal`) |
| :--- | :--- | :--- |
| **Selection & pin** | `DeviceCatalogResolver.resolveExact()` resolves a unique `DeviceEntry` (`udidOrCodename`, model, API) and emits `jobToDeviceManifest()` (`schemaVersion: "2.0"`) | Phase-0 `pin_device()` requires `DevicePin(device_model_codename, sdk_int, display_group_isolated)`; missing or guessed values fail with `DEVICE_PIN_REQUIRED` |
| **Readiness gate** | `DeviceCatalogResolver.isBootReady(bootCompleted, sdkInt)` validates `sys.boot_completed=1` and API level | `probe_readiness()` runs read-only `adb shell getprop ro.build.version.sdk` and verifies `sdk_int` matches `DevicePin` (`DEVICE_PIN_MISMATCH` / `DEVICE_NOT_READY`) |
| **Lifetime** | Single test suite execution | `renew_ttl()` caps renewal to parent `CampaignApprovalLease` `expires_at_ms` (`MID_RUN_APPROVALS_ALLOWED = 0`) |
| **Teardown** | `driver.quit()` + `DeviceCatalogResolver.teardownCommands()` | `MobileStreamingSession.close()` terminates `ForwarderRegistry` PIDs (`SIGTERM`), runs `stop_bg()` in `finally:`, releases `MobileSlotArbiter`, and unlinks status file |

### `getprop` readiness probes

Before marking a device ready, probe Android system properties directly over `adb shell getprop`:

```bash
adb -s "$SERIAL" shell getprop ro.build.version.sdk   # verified by probe_readiness() against DevicePin.sdk_int
adb -s "$SERIAL" shell getprop sys.boot_completed     # must equal 1 (DeviceCatalogResolver.isBootReady)
```

### Owner-only lease status file and deterministic `stop_bg` teardown

1. **Parent-capped TTL (`renew_ttl`):** Computes `expires_at_ms = min(now_ms + requested_ttl_ms, parent_lease.expires_at_ms)` so a stream can never outlive its parent `CampaignApprovalLease`.
2. **Secret-free status snapshot (`CHAOSTERM_STREAMING_LEASE_STATUS_FILE`):** `core/streaming_lease_status.py` publishes at most `MAX_STATUS_BYTES = 4096` bytes via `0600` + `O_NOFOLLOW` + atomic `os.replace` containing **only three keys**: `expires_at_ms`, `remainingTtlMs`, and `denial_layer` (`device_serial` is omitted).
3. **Deterministic teardown (`MobileStreamingSession.close()`):** Inside `finally:`, terminates all registered forwarder PIDs (`ForwarderRegistry.terminate_all()` via `SIGTERM`), executes `stop_bg()`, releases `MobileSlotArbiter`, and **unlinks** the status file via `streaming_lease_status.clear()` (never writing terminal state keys). Teardown reports `teardown_stop_bg_verified` alongside per-slot `DevicePin(device_model_codename, sdk_int, display_group_isolated)` provenance.

## Related

- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
- [Desktop architecture, safety, and privacy](/chaos/reference/desktop-architecture-and-safety)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
- [Configuration and environment variables](/chaos/reference/configuration-and-env)
- [Mobile and Flutter testing in SHAFT](/shaft/testing/mobile)
