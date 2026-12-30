# Chaos VR COPPA Kid Safety Guarantees and Chaos Control Dad Co-Pilot

COPPA zero-egress privacy contract, 82 dBA ITU-R BS.1770 audio limiter, 5.0 s visor touch-shield, 20-20-20 Voxel Emerald rest sanctuary, and Chaos Control TLS 1.3 leaf-SPKI mTLS Dad Co-Pilot integration.

Canonical HTML: https://docs.automatest.org/chaos/vr/kid-safety-and-copilot
Hub Index: https://docs.automatest.org/llms.txt

# COPPA kid safety and Dad Co-Pilot

Chaos VR treats pediatric optical safety, hearing protection, and children's privacy (COPPA) as hard-wired architectural gates (`ADR-007`), not opt-in toggles.

## COPPA zero-egress and zero-capture guarantees

Both the Android (`API 29-35`) and iOS (`ios-player/`) builds enforce a strict zero-capture manifest and entitlements boundary:

- **Zero camera permissions**: no `android.permission.CAMERA` or `NSCameraUsageDescription`.
- **Zero microphone permissions**: no `android.permission.RECORD_AUDIO` or `NSMicrophoneUsageDescription`.
- **Zero analytics, ads, or cloud accounts**: all 9 offline CAS worlds and local cinema playback run with zero outbound network egress.
- **Zero third-party game IP**: offline voxel assets are CC0-1.0 clean-room packs; optional personal texture extraction stays strictly local with `0600` file permissions.

## Physical and optical safety controls (`ADR-007`)

| Guard | Threshold / Behavior | Rationale |
| :--- | :--- | :--- |
| **ITU-R BS.1770 Audio Limiter** | Hard cap at `82 dBA` after Resonance HRTF spatialization | Protects pediatric hearing during spatial cinema and coaster scenes |
| **Visor Touch-Shield** | `5.0 s` deliberate hold unlock before exiting VR lock | Prevents accidental screen taps inside CardoO VR Max headsets |
| **20-20-20 Eye-Rest Sanctuary** | Non-skippable `20 s` Voxel Emerald (`#4ADE32` on `#0F172A`) optical-infinity break every `20 min` | Reduces eye strain and convergence fatigue |
| **Parallax and Flash Clamps** | `<= 1.5 deg` stereo parallax (`1.0 deg` default) and `<= 3.0 Hz` WCAG 2.3.1 flash clamp | Prevents diplopia and photosensitive triggers |
| **Kid IPD Calibration** | `50-70 mm` interpupillary distance range | Supports pediatric IPD widths below adult headset presets |

## Chaos Control Dad Co-Pilot integration

Parents can monitor and steer an active Chaos VR session from a paired **Chaos Control** companion device over the local network:

- **Mutual TLS 1.3 transport**: dual-pin leaf-SPKI mTLS (`ChaosEnvelope v3`) authenticates both endpoints without a cloud broker.
- **Fail-closed approvals**: parent commands (pause, switch offline world, adjust IPD, trigger early rest sanctuary, or inspect mono spectator preview at `854x480 @ 15 fps`) require an active local paired session.
- **Zero secret storage in repo**: pairing fingerprints and local certificates live solely in device-local encrypted storage.

Example local co-pilot status probe (using placeholder host and pin syntax):

```bash
chaos-control copilot status \
  --peer-host <local-headset-host> \
  --spki-pin sha256/<LEAF_SPKI_PIN_PLACEHOLDER> \
  --envelope-version 3
```

## Related

- [Chaos VR Overview](/chaos/vr/)
- [Chaos VR Quick Start and Signing](/chaos/vr/quickstart)
- [Chaos VR Architecture (`ADR-001`..`ADR-007`)](/chaos/vr/architecture)
- [Chaos Control Fleet Mesh and Shared Remote UI](/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui)
- [Chaos VR Predictive Back, Zero-PII Crash Forensics and 4-Layer VR Test Pyramid](/chaos/agents/chaos-vr-navigation-diagnostics-and-test-pyramid)
