# Desktop architecture, safety, and privacy

Shipped ChaosControl campaign phases, three-tier playbook locators, ADR-003 and ADR-005 approval law, and local secret handling.

Canonical HTML: https://docs.automatest.org/chaos/reference/desktop-architecture-and-safety
Hub Index: https://docs.automatest.org/llms.txt

This reference describes the Chaos Control desktop contract on current `main`. Operator setup steps live in the [live desktop runbooks](/chaos/guides/live-desktop-runbooks).

:::info Status
`chaos-control doctor --json` reports vault, SPKI, queue, service, and path-wrapper health. HUD-excluded desktop capture (`desktop-agent/capture_driver.py`) and `chaos-control bench --json` (`core/bench_runner.py`, `scripts/chaos_control.py`) are shipped on `AutomatestHQ/chaos-control` `main` (closed epic [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)). Approval law on current product `main` is `ADR-003`, amended by `ADR-005`.
:::

## Campaign and grounding diagram

<figure className="caliber-lockup-frame">
  <img
    src="/img/diagrams/chaos-5-role-routing-dark.svg"
    alt="Chaos Control campaign phases above the three-tier playbook locator stack (Dark theme)"
    width="960"
    height="420"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    src="/img/diagrams/chaos-5-role-routing-light.svg"
    alt="Chaos Control campaign phases above the three-tier playbook locator stack (Light theme)"
    width="960"
    height="420"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '960px', height: 'auto'}}
  />
</figure>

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
| `ADR-006` | Chaos Control owns sealing, leases, and `stop_bg()`. Chaos Terminal owns the interactive PTY session. |

Android approval sheets in Chaos Terminal set `FLAG_SECURE` on the confirm window and call `setFilterTouchesWhenObscured(true)` in `PhysicalTouchApprovalGuard`.

### Two-plane action policy and reach-scoped AG-UI holds

- **Structural + content policy planes (`core/risk_gate.py`):** `evaluate_action_policy()` applies fail-closed `forbid > permit` precedence (`EXPLICIT_FORBID` / `EMPTY_POLICY`), while `scan_content_arguments()` blocks credential-bearing arguments and `reject_caller_storage_overrides()` refuses caller-injected `storage_path` fields.
- **Reach-scoped AG-UI holds (`core/agui_bridge.py`):** `AguiInterruptBridge` maps single-upfront interrupts (`MAX_APPROVALS = 1`) onto `ALLOWED_DECISIONS` (`this_action`, `this_campaign`, `this_node`, `none`, `handled`), raises `ApprovalHeldError(BaseException)` so tool wrappers cannot catch and discard pending holds, and invalidates superseded interrupts on `bump_takeover()`.
- **Click-to-Load media hygiene:** Remote links and external images stay blocked from automatic prefetch (`TerminalHyperlinkSupport.mayPrefetch() == false` and `img-src 'self' data:`), requiring explicit operator confirmation before opening verified `http`/`https` targets.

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

Chaos Engine `bench_gate.py` fails closed when peak VRAM exceeds `4,740 MiB`, when thermal drift exceeds `4.0 C`, or when temperature reaches the `95C` abort line. Pause starts at `88C`. Chaos Control ships `chaos-control bench --json` (`core/bench_runner.py`, supporting `--ci-synthetic` and `--with-local-gpu`) alongside HUD-excluded capture in `desktop-agent/capture_driver.py`.

## Sandboxed capture evidence, `safe_fs`, HW fallback, and `output_identity` receipts

Chaos Control ships zero-shell media evidence tooling in `desktop-agent/capture_evidence.py`, `core/safe_fs.py`, `desktop-agent/gpu_readiness.py`, and `core/receipt_journal.py`:

| Surface | Phase / Approval | Security & Verification Contract |
| :--- | :--- | :--- |
| `desktop.capture_look` | Phase-0 `READ_ONLY` (`0` approvals) | Renders `3x2` or `4x3` (`<= 1280px`) contact sheets via `shell=False`, `-protocol_whitelist file`, and `KernelSandboxRunner` (`bwrap --unshare-net` + seccomp-bpf + `prlimit`); rejects caller-supplied raw `-vf` / `filter_complex` args |
| `desktop.capture_trim` | Lease-gated (`MAX_APPROVALS = 1`) | Trims capture windows inside `KernelSandboxRunner` under `MALLOC_ARENA_MAX=2`, `nice -n 10`, and outer watchdog ceiling `min(300, 4 * step_timeout + 15)` s |
| `core/safe_fs.py` | Every media read/write | `assert_safe_distinct_media_io` blocks destinations sharing `(st_dev, st_ino)` or resolved realpath with any input (`output_is_input`), symlinks, hardlinks, FIFOs, and paths outside `allowed_roots` |
| `desktop-agent/gpu_readiness.py` | Pre-encode probe | `probe_ffmpeg_hw_encoders` and `select_ffmpeg_encoder` record hardware-encoder availability and deterministic CPU fallback telemetry |
| `core/receipt_journal.py` | Every sealed `ChaosEnvelope v3` receipt | `compute_output_identity` (`{size}:{mtime_ns}` via `O_NOFOLLOW`) and `compute_sha256_head_tail` bind verification checks to the exact artifact written |

```json
{
  "ok": true,
  "cmd": "desktop.capture_look",
  "phase0_readonly": true,
  "mutating": false,
  "output_path": "artifacts/look-contact-sheet.png",
  "output_identity": "412890:1766620800123456789",
  "output_sha256_head_tail": "a3f5c8e2...9d1b",
  "tiles": "3x2",
  "width": 1280,
  "hdr_tonemapped": false,
  "timecode_rendered": true,
  "vdc_verification": [
    {
      "check": "output_identity",
      "status": "measured",
      "output_identity": "412890:1766620800123456789"
    }
  ]
}
```

## Related

- [Connect shaft-mcp (218 tools and tiered gateway)](/shaft/agentic/mcp)
- [Multi-agent gateway security and mobile device leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks)
- [Offline zero-VRAM push-to-talk voice guide](/chaos/guides/offline-zero-vram-voice-ptt)
- [Live desktop capture and benchmark verification](/shaft/guides/desktop-live-capture)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
- [Configuration and environment variables](/chaos/reference/configuration-and-env)
