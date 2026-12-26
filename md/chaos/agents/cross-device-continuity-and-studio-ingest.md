# Cross-device continuity, capability matrix, and direct studio AV ingest

Clean-room architecture for the 9-repo Wave NKL topology, dual-SPDX firewall, Capability Matrix vs 27 peer toggles, Connection Doctor, UID-2000 lifecycle, and zero-recompression mobile AV ingest.

Canonical HTML: https://docs.automatest.org/chaos/agents/cross-device-continuity-and-studio-ingest
Hub Index: https://docs.automatest.org/llms.txt

# Cross-device continuity, capability matrix, and direct studio AV ingest

> **Status:** Wave `NKL` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1341`](https://github.com/AutomatestHQ/chaos-engine/issues/1341) and [`AutomatestHQ/chaos-control#256`](https://github.com/AutomatestHQ/chaos-control/issues/256).

Wave `NKL` specifies cross-device continuity, capability discovery, Android power resilience, Connection Doctor probes, and direct zero-recompression studio AV ingest across **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **SHAFT Engine**, **Chaos Terminal**, **Automatest**, **One More Game**, and **Chaos Hub** with `0` copied upstream source lines.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/cross-device-continuity-architecture-dark.svg"
    alt="Wave NKL cross-device continuity, capability matrix, Connection Doctor, and direct studio AV ingest architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/cross-device-continuity-architecture-light.svg"
    alt="Wave NKL cross-device continuity, capability matrix, Connection Doctor, and direct studio AV ingest architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Nine-repository execution ledger

| Seq | Epic ID | Layer | Repository | Tracking Issue | Planned responsibility |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 01 | `[NKL-CE-E1]` | Tier 1 | `AutomatestHQ/chaos-engine` | [`#1341`](https://github.com/AutomatestHQ/chaos-engine/issues/1341) | Core continuity contracts, capability schema, dual-SPDX firewall, dual `Ed25519 + FIPS 204 ML-DSA-65` feed verifier, and `DOZE_REST` planner |
| 02 | `[NKL-CUT-E1]` | Tier 2 | `AutomatestHQ/chaos-cut` | [`#91`](https://github.com/AutomatestHQ/chaos-cut/issues/91) | Zero-recompression `H.265/HEVC` + `libopus 1.6.1` ingest consumer and studio render gates |
| 03 | `[NKL-CTL-E1]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#256`](https://github.com/AutomatestHQ/chaos-control/issues/256) | `Standard`/`Assist`/`Elevated` privilege gates, `DOZE_REST` (`NectarLink #1729`), UID-2000 `InputServer` leak reaper (`NectarLink #1675`), and Connection Doctor guard |
| 04 | `[NKL-SHF-E1]` | Tier 2 | `AutomatestHQ/shaft` | [`#8686`](https://github.com/AutomatestHQ/shaft/issues/8686) | Pure-JDK 17 capability-matrix and mobile SUT `VirtualDisplay` checks via `shaft-mcp` |
| 05 | `[NKL-CT-E1]` | Tier 2 | `AutomatestHQ/chaos-terminal` | [`#240`](https://github.com/AutomatestHQ/chaos-terminal/issues/240) | mTLS 1.3 transport, Connection Doctor mesh probes, and LAN/USB peer mux |
| 06 | `[NKL-ATB-E1]` | Tier 2 | `AutomatestHQ/automatest-brain` | [`#72`](https://github.com/AutomatestHQ/automatest-brain/issues/72) | Dual-surface 16:9 Udemy and 9:16 Shorts capture blueprint plus Caliber Duo partition (**Automatest**) |
| 07 | `[NKL-OMG-E1]` | Tier 2 | `AutomatestHQ/omg-brain` | [`#35`](https://github.com/AutomatestHQ/omg-brain/issues/35) | Formula v9.3 60/120 fps gameplay ingest, hash oracle, and Arabic BiDi transcripts (**One More Game**) |
| 08 | `[NKL-HUB-E1]` | Tier 2 | `MohabMohie/chaos-hub` | [`#234`](https://github.com/MohabMohie/chaos-hub/issues/234) | Per-tenant RBAC capability matrix, bounded queue reconciler, and AG-UI 1.0 stream |
| 09 | `[NKL-DOC-E1]` | Tier 3 | `ShaftHQ/shafthq.github.io` | [`#1465`](https://github.com/ShaftHQ/shafthq.github.io/issues/1465) | Docs portal guide, zero-CLS dual-theme SVGs, and contract test |

## Dual-SPDX clean-room firewall

- **Zero copied upstream lines:** External `MPL-2.0` and `GPL-3.0-or-later` repositories are barred from being vendored, ported, or pasted into `AutomatestHQ`, `MohabMohie`, or `ShaftHQ` repositories.
- **Contract-first reimplementation:** Only protocol-level semantics (bounded offline queues, capability negotiation, and audio/video codec envelopes) are authored from scratch under repository licenses.
- **Fail-closed egress and feed verification:** **Chaos Hub** projectors and ingest gates are specified to stay pure-compute modules with zero implicit outbound HTTP calls; feed manifests require dual `Ed25519 + FIPS 204 ML-DSA-65` signatures with monotonic `seq`, freshness checks, SHA-256 pinning, and `allow_unsigned_fallback=False` (`[NKL-CE-E1]`).

## Capability Matrix vs. 27 Peer Toggles

Each paired peer (`desktop`, `mobile`, or `headless_server_nas`) targets exposing two orthogonal surfaces:

1. **Immutable Capability Matrix:** Hardware and OS-level capabilities verified at probe time (`virtual_display`, `audio_playback_capture`, `opus_ingest`, `mtls_hub`, `archive_vault`).
2. **27 Peer Toggles:** User- and tenant-scoped runtime switches covering clipboard direction, notification forwarding, continuity scan capture, DND lock, and offline queue retention.

**Chaos Hub** is specified to aggregate both surfaces inside tenant RBAC boundaries while bounding `Waiting to send` queues at `<= 256` items per peer with TTL expiry and instant purge on `unpair`.

## Privilege tiers, Doze keep-alive, Connection Doctor, and Play Protect remedy

- **Three privilege tiers (`[NKL-CE-E1]`):** Separates `Standard`, `Assist` (remote input, notifications, SMS), and `Elevated` (`virtual_display`, `run_commands`, mirrorless internal audio) so capabilities fail closed with an explicit `enablement_remedy`.
- **Adaptive Doze-safe keep-alive (`NectarLink #1729`):** Transitions idle screen-off links into `DOZE_REST` (`interval_s=0`, `<= 12` Wi-Fi wakeups/hr) instead of `5 s` wake-storms (`1,200-1,600` wakeups/hr).
- **Leak-free UID-2000 teardown (`NectarLink #1675`):** Deterministically releases `VirtualDisplay` handles, audio playback capture sessions, and shell-privileged UID-2000 `InputServer` bindings on session exit or `unpair`.
- **Connection Doctor and Play Protect EFP (`185 markets`):** Targets verifying mTLS 1.3 certificate validity and leaf-SPKI pinning across peers, reporting exact pass/fail ratios before recording starts, and guiding direct USB ADB installation with explicit user approval when Google Play Protect Enhanced Fraud Protection blocks sideloaded helpers across `185 markets`.

## Zero-recompression mobile-to-studio AV ingest

- **Video and audio:** Direct LAN/USB `60/120` fps `H.265/HEVC` elementary streams paired with `Android 10+` `AudioPlaybackCapture` or `Elevated` mirrorless internal audio encoded via `libopus 1.6.1`.
- **Automatest dual-surface framing:** 16:9 Udemy frames require `y <= 984` (`96 px` bottom control clearance); 9:16 Shorts target preserving `(540.0, 960.0)` symmetry and `x <= 772` clearance left of the `Pixel Mohab` alcove `[792, 1159, 984, 1366]`.
- **One More Game Formula v9.3:** Targets enforcing `>= 5` distinct `2.55-2.85 s` moving gameplay clips via frame-hash divergence, `1.30x` HUD-safe crop, DND lock, `>= 8.0:1` WCAG contrast (`#F8FAFC` on `#070914` at `18.97:1` and `#090D16` at `18.57:1`), and `<bdi dir="ltr">` wrapping for Latin game terms inside Egyptian-Arabic transcripts.
- **Privacy fail-closed:** OTP codes, sensitive clipboards, and bearer tokens must be scrubbed before both course rendering and AG-UI 1.0 `CROSS_DEVICE_CONTINUITY_DELTA` emission.

```json
{
  "wave": "NKL",
  "status": "tracked",
  "spdx_firewall": ["MPL-2.0", "GPL-3.0-or-later"],
  "copied_source_lines": 0,
  "peer_toggles": 27,
  "privilege_tiers": ["Standard", "Assist", "Elevated"],
  "queue_limit_per_peer": 256,
  "feed_manifest_signatures": ["Ed25519", "FIPS 204 ML-DSA-65"],
  "nectarlink_remediations": ["NectarLink #1675", "NectarLink #1729"],
  "play_protect_efp_markets": 185,
  "video_codec": "H.265/HEVC",
  "audio_codec": "libopus 1.6.1",
  "agui_event": "CROSS_DEVICE_CONTINUITY_DELTA",
  "companion_alcove_box": [792, 1159, 984, 1366]
}
```

## Related

- [Non-root Android 14-16 VirtualDisplay and chunked Binder IPC](/chaos/guides/android-offscreen-virtualdisplay-architecture)
- [Chaos Control fleet mesh and shared remote UI](/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui)
- [Mobile-mic audio post-production pipeline](/chaos/guides/mobile-mic-audio-postprod-pipeline)
