# Open-source AI coding stack clean-room audit

Clean-room SPDX, telemetry, and 19-GHSA security firewall matrix across 13 open-source AI coding tools mapped to ChaosEngine, SHAFT Engine, and ChaosControl.

Canonical HTML: https://docs.automatest.org/chaos/reference/open-source-ai-coding-stack-audit
Hub Index: https://docs.automatest.org/llms.txt

# Open-source AI coding stack clean-room audit

Wave `RD-W11` audited 13 open-source AI coding tools (`0` copied lines) to separate reusable engineering patterns from copyleft subtrees, default-ON telemetry, and workstation security vulnerabilities.

<img
  src="/img/architecture/rdw11-cleanroom-stack.svg"
  alt="Three-column flow from 13 audited open-source AI coding tools through license, telemetry, and 19-GHSA firewalls into Chaos Engine, SHAFT Engine, and Chaos Control"
  width="880"
  height="260"
  decoding="async"
  style={{width: '100%', maxWidth: '880px', height: 'auto', aspectRatio: '880 / 260', display: 'block'}}
/>

## Key license splits and telemetry firewalls

| Domain / Tool Studied | Verified License / Telemetry Finding | Clean-Room Adoption / Firewall |
| :--- | :--- | :--- |
| **Zed crates (`ACP` / `Zeta`)** | Editor crates carry `GPL-3.0-or-later`; `ACP` / `Zeta` specs are `Apache-2.0` | Protocol study only; keep `GPL-3.0-or-later` editor code out of MIT repos |
| **`dyad`** | Subtree `dyad/src/pro` uses `FSL-1.1-ALv2` (non-OSS source-available) | Firewall `src/pro` subtree; never mix into permissive packages |
| **`semgrep-rules` vs `opengrep`** | `semgrep-rules` v1.0 carries competing-use restrictions | Invoke `opengrep` as an external subprocess with in-house rules only |
| **`The-PR-Agent/pr-agent`** | Transitioned to `MIT` on `2026-07-09` | Verify pinned commit SHA license before consuming patterns |
| **`cjpais/Handy` / Speech** | `MIT` wrapper + `CC-BY-4.0` `Parakeet TDT 0.6B v3` vs non-commercial legacy Moonshine | CPU-pinned `Silero VAD v6.2` + `Parakeet v3` (`0 MiB` GPU VRAM); reject NC weights |
| **Telemetry traps (`open-design`, `orca`, `kilocode`)** | Default-ON outbound telemetry / analytics | Enforce `DO_NOT_TRACK=1` and zero outbound phone-home in CI and local runs |

## Workstation hardening (19-GHSA posture)

- Never run unverified third-party installer pipes (`curl | sh`) or auto-trust untrusted repository MCP servers.
- Keep `0 MiB` GPU VRAM footprint for offline voice dictation (`ADR-007` physical push-to-talk gating) so shared 6 GB workstations stay safe.
- Pair failed UI locators with read-only DOM-to-source provenance (`data-oid` / `_debugSource` / Vue `__file`) and opt-in SARIF 2.1.0 security probes inside **SHAFT**.

```bash
# Run the portal static hygiene and brand-asset checks
node scripts/verify_brand_manifest.mjs
node scripts/ci/ui-anti-slop-sarif.mjs --check
```

## Related

- [Offline zero-VRAM voice push-to-talk](/chaos/guides/offline-zero-vram-voice-ptt)
- [Security crosswalk](/chaos/reference/security-crosswalk)
- [Commercial-safe vector and ML pipeline](/chaos/guides/commercial-safe-vector-and-ml-pipeline)
- [Skill invocation and verification](/chaos/agents/skill-invocation-and-verification)
