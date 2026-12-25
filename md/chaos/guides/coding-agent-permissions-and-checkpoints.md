# Per-action lease matrices, hookless shadow-git, and coding-agent firewalls

Reference for (cmd_family, sub_action) lease enforcement, symlink-rejecting external-GIT_DIR shadow checkpoints, PG16 budget envelopes, Polyform license fireguards, and the 7-CVE coding-agent hardening matrix.

Canonical HTML: https://docs.automatest.org/chaos/guides/coding-agent-permissions-and-checkpoints
Hub Index: https://docs.automatest.org/llms.txt

The `[CAZ-*]` architecture layers fine-grained `(cmd_family, sub_action)` lease permissions, hookless external-`GIT_DIR` workspace checkpoints, and a 7-CVE + Polyform license firewall on top of the event-sourced loop-breaker foundation documented in [Event-sourced agent state, stuck-loop breakers, and session ownership isolation](/chaos/guides/event-sourced-agents-and-stuck-detection) (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/caz-lease-matrix-shadow-git-light.svg"
    alt="Per-Action Lease Matrix, Hookless Shadow-Git Checkpoints and Polyform Firewall (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/caz-lease-matrix-shadow-git-dark.svg"
    alt="Per-Action Lease Matrix, Hookless Shadow-Git Checkpoints and Polyform Firewall (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Per-action `(cmd_family, sub_action)` lease permission matrix

Coarse tool-level grants let an agent authorized for `git.status` execute `git.push` or `git.reset`. In `AutomatestHQ/chaos-control`, `security/action_permission_matrix.py` enforces tuple-level permissions on every leased batch step:

- `step_sub_action(step)` normalizes `(cmd_family, sub_action)` from explicit `sub_action` / `action` fields or dotted tool names (raising `ValueError("SUB_ACTION_SCHEMA")` on malformed entries).
- `normalize_allowed(entries)` accepts `"family:sub"`, `"family.sub"`, or structured dicts `{"cmd_family": ..., "sub_action": ...}`.
- `enforce_sub_action(step, allowed_sub_actions)` checks exact `(fam, sub)` membership (or explicit wildcards) and raises `PermissionError("SUB_ACTION_NOT_LEASED:<fam>:<sub_action>")` on any unleased sub-action.

## 2. Hookless external-`GIT_DIR` shadow-git Time-Travel

In-repo checkpoint branches pollute `git status`, trigger user hooks, and risk `.git_disabled` corruption. In `AutomatestHQ/chaos-engine`, `scripts/workspace/shadow_checkpoint.py` keeps workspace snapshots completely outside the repository:

- **Isolated bare repo (`0700`):** Stores snapshots in `<state>/shadow.git` under `fcntl.flock` exclusion using `GIT_DIR` + `GIT_WORK_TREE`, never writing inside the target repo's `.git/` directory.
- **Hookless and protocol-locked:** Runs every `git` command with `-c core.hooksPath=/dev/null -c protocol.allow=never` and literal pathspecs (`:(literal).`) so malicious repo hooks or glob metacharacters never execute.
- **Symlink rejection and bounded retention:** `_reject_symlinks(work)` aborts `create()` and `restore()` with `ShadowError` if any symlink exists in the working tree. `prune(work, state, max_snaps=500, max_days=30)` trims expired `refs/snapshots/*` commits and runs `git gc --prune=now`.
- **Mobile operator restore and budget envelopes:** `ChaosTerminal` exposes `MobileOverlayInspectors.OP_SHADOW_RESTORE` (`workspace.shadow_restore`) over pinned `mtls-1.3-spki`, while `MohabMohie/chaos-hub` migration `019_budget_envelopes_temporal_memory_and_local_otel.sql` persists per-run token and cost caps in `factory_budget_envelopes`.

```bash
# Verify per-action sub-action lease enforcement locally
python3 -c '
from security.action_permission_matrix import enforce_sub_action
ok = enforce_sub_action({"cmd": "git.diff"}, ["git:diff", "git:status"])
assert ok["enforced"] and ok["sub_action"] == "diff"
print("Leased:", ok)
'
```

## 3. Polyform Free Trial trap and telemetry firewall

:::warning Check sub-repository licenses before assuming root MIT applies
An open-source core repository licensed under `MIT` can sit beside an enterprise companion repository under a non-OSS time-limited license (such as the 30-day/year Polyform Free Trial License used in `OpenHands/enterprise`) or bundle default-ON client analytics (`posthog-js`).
:::

`AutomatestHQ/chaos-engine` blocks both traps at CI time via `scripts/security/ce_sc12_supply_chain_lint.py`:

- `SC12-POLYFORM`: rejects Polyform non-commercial and time-limited trial dependencies from production surfaces.
- `SC12-POSTHOG-JS`: blocks default-ON client PostHog telemetry imports.

## 4. Seven-CVE coding-agent hardening matrix

| Advisory / Defect | Root cause | Automatest preventive control |
| :--- | :--- | :--- |
| `CVE-2026-47119` (`GHSA-9pw8-7895-6wxc`) | Stored XSS in inline SVG stealing `csrf_token` | Strict CSP + static SVG sanitizer banning `<script>`, `<foreignObject>`, and `on*` handlers (`seo_geo_gate.py`) |
| `CVE-2026-51851` | File browser `save_text_file` path traversal | Canonical `realpath` containment (`role_write_sandbox.py`, `safe_fs.contained`) |
| `CVE-2026-4308` | Server-side PDF renderer SSRF | RFC 3986 egress URL classifier and `--unshare-net` sandbox (`egress_url_classifier.py`, `BrowserEgressPolicyGuard`) |
| `CVE-2026-122236` | Unauthenticated landing/control endpoint | Mandatory bearer/mTLS auth on ChaosHub and ChaosControl endpoints (`CE-MCP-AUTH-001`) |
| `CVE-2026-75482` (`GHSA-hpx7-jm9p-88gh`) | Trajectory inspector `serve_file_content` path traversal leaking secrets | Contained root resolution + redaction of raw secrets before serialization |
| Cross-origin `postMessage` leak (`v2.15`) | Wildcard `targetOrigin` leaking session tokens to parent frames | Explicit loopback `Origin` verification (`cswsh_origin_gate.py`) |
| Tokenless loopback OAuth & ambient A2A forwarding (`v2.16`) | Unauthenticated local OAuth callback and automatic bearer forwarding | RFC 9449 DPoP sender-constrained proofs (`security/dpop.py`) + `strip_authorization()` (`mcp_gateway.py`) |

## Related

- [Event-sourced agent state, stuck-loop breakers, and session ownership isolation](/chaos/guides/event-sourced-agents-and-stuck-detection)
- [Agentic IDE harness security: zero-shell argv, CSWSH gates, and role sandboxes](/chaos/guides/agentic-harness-security-architecture)
- [Multi-agent gateway security and mobile leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
