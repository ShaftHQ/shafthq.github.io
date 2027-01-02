# Blood Clean-Room Architecture & Sidecar Matrix (Wave BLD)

Clean-room architectural evaluation of anomalyco/blood v0.0.30, three-tier adoption matrix, opt-in sidecar canary policy, and ADR-BLD-001 through ADR-BLD-008.

Canonical HTML: https://docs.automatest.org/chaos/agents/blood-cleanroom-architecture-and-sidecar-matrix
Hub Index: https://docs.automatest.org/llms.txt

# Blood Clean-Room Architecture & Sidecar Matrix

Forensic baseline: `anomalyco/blood` (`dev @ fa60394f13d1792d25bff9260a954a55d94d8833`, `v0.0.30`, `blood-tools v0.3.0`, `SPDX-License-Identifier: MIT`).

This guide records why **0 / 11** Automatest repositories migrate to pre-1.0 Blood as a runtime dependency, while adopting **8 clean-room stdlib architectural ports** and an opt-in `-baseline` CLI sidecar canary.

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/blood-decision-matrix-light.svg"
    alt="Wave BLD Decision Matrix (Light)"
    width="880"
    height="320"
    style={{aspectRatio: '880 / 320', width: '100%', maxWidth: '880px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/blood-decision-matrix-dark.svg"
    alt="Wave BLD Decision Matrix (Dark)"
    width="880"
    height="320"
    style={{aspectRatio: '880 / 320', width: '100%', maxWidth: '880px', height: 'auto'}}
  />
</figure>

## Three-Tier Adoption Matrix

| Tier | Policy | Scope |
| --- | --- | --- |
| Tier 0: Reject | Full runtime/compiler migration rejected | 11 / 11 repos (`0` migrations before `1.0` GA) |
| Tier 1: Opt-In Sidecar | `CHAOS_BLOOD_TOOLS=1` with `-baseline` flag (`bfd` / `bjq`) + Python fallback | Read-only scan canaries with byte-exact SHA-256 parity |
| Tier 2: Clean-Room Ports | Dependency-free MIT stdlib modules (`0` copied upstream lines) | Curriculum cards, retro timebase, SARIF ratchet, XR gate, 12-plane CLS |

## ADR-BLD-001 through ADR-BLD-008

- **ADR-BLD-001 (No Pre-1.0 Compiler / Unaudited Crypto):** Ban shipping `std.crypto` / `tls.Unaudited` and ban teaching Blood migration as production-ready prior to `1.0` GA.
- **ADR-BLD-002 (Opt-In Sidecar Default Off):** `CHAOS_BLOOD_TOOLS` defaults to `0`; any CLI crash or timeout sets SARIF `executionSuccessful: false` honestly and falls back to stdlib Python.
- **ADR-BLD-003 (Clean-Room Isolation):** All 8 ports are authored from architectural specifications under `SPDX-License-Identifier: MIT` with zero upstream source copying.
- **ADR-BLD-004 (Rational Timebase & Atomic SimFs):** OMG Shorts conform `NES_NTSC`, `SNES_NTSC`, `ARCADE_NTSC`, and `PAL_50` via exact integer rationals onto `30 fps` master frames with write-fsync-rename durability.
- **ADR-BLD-005 (Bounded Telemetry & Backpressure):** `chaos-hub` uses bounded FIFO `OutcomePipe`, 5-min TTL DNS cache, 32-stripe counters, and `BLD001..BLD012` SARIF 2.1.0 ratchets.
- **ADR-BLD-006 (Quest 3 Zero-Alloc & VRAM Hygiene):** `chaos-vr` enforces `heap_allocs == 0`, `buffer_copies == 0`, `<= 12 MiB` compact auxiliary surfaces (rejecting `128+64 MiB` defaults), and non-shipping `wasm32` micro-kernels.
- **ADR-BLD-007 (Zero-CLS Dual-Theme Web Guard):** `automatest.org` enforces 12-plane AB/BA `CLS == 0.0`, `prefers-reduced-motion: reduce`, explicit SVG dimensions, `+0 B` `tokens.css`, and SHA-256 `.wasm` provenance.
- **ADR-BLD-008 (Wave Separation & Merge Policy):** Wave BLD is strictly isolated from Wave BLS (`#1598` Bloodshot 3D Digital Twin). All Wave BLD PRs merge via standard `--merge` (never squash/rebase) once required checks pass.

## 1.0 GA Revisit Triggers

1. Stable `blood` `v1.0.0` language specification and compiler ABI freeze.
2. Independent external audit clearing cryptography and TLS modules.
3. Cross-platform reproducible binaries verified on Linux, Windows, and macOS CI.
4. Zero silent canvas/GPU drops and documented compact surface defaults.

## Validation Example

```bash
# Verify Wave BLD dual-theme SVG XML integrity and byte budget (< 3,584 B)
python3 -c 'import pathlib, xml.etree.ElementTree as ET
for p in ("static/img/chaos/blood-decision-matrix-light.svg", "static/img/chaos/blood-decision-matrix-dark.svg"):
    raw = pathlib.Path(p).read_bytes()
    assert len(raw) <= 3584
    ET.fromstring(raw)
print("BLD_SVG_XML_OK")'
```

## Related

- [Bloodshot Code-First Studio & 3D Twin](./bloodshot-codefirst-studio-and-3d-twin)
- [Mechanical Done Gate & Test Integrity](./mechanical-done-gate-and-test-integrity)
