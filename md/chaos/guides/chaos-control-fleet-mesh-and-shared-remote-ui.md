# Chaos Control fleet mesh and write-once mobile + desktop remote control UI

N-device 4-layer zero-trust fleet mesh (Google OIDC PKCE S256, hardware key attestation, Dual-Pin mTLS 1.3 leaf-SPKI, blind E2EE relay) and write-once Compose Multiplatform remote control across Android, macOS, Linux, and Windows.

Canonical HTML: https://docs.automatest.org/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui
Hub Index: https://docs.automatest.org/llms.txt

# Chaos Control fleet mesh and write-once mobile + desktop remote control UI

> **Status:** Wave `CC-MESH-UI` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-control#260`](https://github.com/AutomatestHQ/chaos-control/issues/260) and [`AutomatestHQ/chaos-control#259`](https://github.com/AutomatestHQ/chaos-control/issues/259).

Wave `CC-MESH-UI` plans to scale **Chaos Control** beyond the two-slot (`desktop` + `mobile`) boundary into an **N-to-M Zero-Trust Fleet Mesh** paired with a **write-once Compose Multiplatform (`ui-shared`)** live viewing and manual remote-control interface across **Android**, **macOS**, **Linux**, and **Windows** (`100% Apache-2.0 / MIT` clean-room synthesis, `0` copied copyleft lines; `RustDesk` `AGPL-3.0` is hard-firewalled).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/cc-mesh-ui-fleet-architecture-dark.svg"
    alt="Chaos Control N-device zero-trust fleet mesh and write-once Compose Multiplatform remote control UI architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/cc-mesh-ui-fleet-architecture-light.svg"
    alt="Chaos Control N-device zero-trust fleet mesh and write-once Compose Multiplatform remote control UI architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Nine-repository execution ledger

| Seq | Epic ID | Layer | Repository | Tracking Issue | Planned responsibility |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 01 | `[CC-FLEET-E1]` | Tier 1 | `AutomatestHQ/chaos-control` | [`#260`](https://github.com/AutomatestHQ/chaos-control/issues/260) | `ADR-009` N-device zero-trust fleet mesh registry v4, OIDC `PKCE S256`, hardware attestation, Dual-Pin `TLSv1.3` |
| 02 | `[CC-MEDIA-ANDROID-E2]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#261`](https://github.com/AutomatestHQ/chaos-control/issues/261) | Android host live streamer, zero-B-frame H.264/HEVC, per-app off-screen `VirtualDisplay`, `0 fps` idle rest |
| 03 | `[CC-MEDIA-DESKTOP-E3]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#258`](https://github.com/AutomatestHQ/chaos-control/issues/258) | Cross-OS desktop host media & input daemon (`PipeWire`, `SCK`, `DXGI < 6 ms` HUD-excluded capture) |
| 04 | `[CC-UI-KMP-E4]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#259`](https://github.com/AutomatestHQ/chaos-control/issues/259) | Write-once Compose Multiplatform (`ui-shared`) Caliber v2.0 shell, Fleet Drawer/Rail, Thumbnail Wall, Connection Doctor |
| 05 | `[CC-SYNC-VAULT-E5]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#262`](https://github.com/AutomatestHQ/chaos-control/issues/262) | Channel-3 secret-safe sync plane, OTP-redacted clipboard, blind `[vault]` injection, credit-window chunk drop |
| 06 | `[CC-MESH-CT-E6]` | Tier 2 | `AutomatestHQ/chaos-terminal` | [`#241`](https://github.com/AutomatestHQ/chaos-terminal/issues/241) | `FleetMeshPeerHandoffFrame` (`CTFM`, `0x4354464D`, `<= 4 KiB`) 1-tap PTY handoff |
| 07 | `[CC-MESH-SHF-E7]` | Tier 2 | `AutomatestHQ/shaft` | [`#8688`](https://github.com/AutomatestHQ/shaft/issues/8688) | Pure-JDK 17 cross-OS fleet display mixed-DPI coordinate oracle (**SHAFT Engine**) |
| 08 | `[CC-MESH-CE-E8]` | Tier 2 | `AutomatestHQ/chaos-engine` | [`#1342`](https://github.com/AutomatestHQ/chaos-engine/issues/1342) | Opt-in **Chaos Control** multi-device fleet target routing in **Chaos Engine** preserving `desktop`/`phone` aliases |
| 09 | `[CC-MESH-DOC-E9]` | Tier 3 | `ShaftHQ/shafthq.github.io` | [`#1466`](https://github.com/ShaftHQ/shafthq.github.io/issues/1466) | Docs portal guide, zero-CLS dual-theme SVGs, and contract test |

## Four-layer fail-closed fleet security (`ADR-009`)

| Security gate | Cryptographic enforcement | Owning epics |
| :--- | :--- | :--- |
| **1. Google Sign-In Account Lock** | Native system-browser OIDC `PKCE S256` (`RFC 8252`); constant-time `PBKDF2-HMAC-SHA256` (`>= 210,000` iterations) match against Owner Google `sub` | `[CC-FLEET-E1]` |
| **2. Hardware Attestation & Keyring Seal** | Non-exportable keys in Android `StrongBox`/`TEE`, macOS `Secure Enclave`, Windows `TPM 2.0 CNG`, and Linux `TPM 2.0` + `libsecret`/`systemd-creds` (`0` plaintext keys) | `[CC-FLEET-E1]`, `[CC-MEDIA-ANDROID-E2]` |
| **3. Monotonic Owner Roster Lease** | Planned enrollment of device `N+1` consumes `MAX_APPROVALS = 1` on an enrolled approver, increments `manifest_version`, and preserves `desktop`/`phone` aliases | `[CC-FLEET-E1]`, `[CC-MESH-CE-E8]` |
| **4. Dual-Pin mTLS 1.3 + Blind E2EE Relay** | Direct LAN/Tailscale `TLSv1.3` (`chain.length == 1`, `CA:FALSE`, leaf `SPKI`) plus blind `ECDH-P256 + HKDF-SHA256 + AES-256-GCM` relay routing | `[CC-FLEET-E1]`, `[CC-SYNC-VAULT-E5]` |

## Write-once mobile and cross-OS desktop parity

1. **Single shared Caliber v2.0 shell (`ui-shared`):** Adaptive Fleet Drawer (`< 600dp` slide-over drawer vs. `>= 600dp` persistent rail + Multi-View Thumbnail Wall), live Dark/Light switching with `0` `Activity.recreate()` (`#0F172A` Stealth Obsidian / `#F2F7FC` Surface Wash, `#C4162A` Crimson Garnet, `0% #005596`), and Connection Doctor (`[CC-UI-KMP-E4]`).
2. **Zero-copy hardware streaming (`< 35 ms` LAN / `< 80 ms` Relay targets):** Zero-B-frame H.264/HEVC plus `libopus` audio over 4 multiplexed channels with screen-off `0 fps` idle link rest, per-app `VirtualDisplay` windows, out-of-band cursor bitmaps, and instant `GenerationEpochGuard` human physical takeover (`[CC-MEDIA-ANDROID-E2]`, `[CC-MEDIA-DESKTOP-E3]`, `[CC-MESH-SHF-E7]`).
3. **Secret-safe sync and terminal handoff:** Sensitive/OTP-redacted clipboard, 1-tap blind `[vault]` secret injection, credit-controlled chunked file drop, and 1-tap `CTFM` (`0x4354464D`) handoff into **Chaos Terminal** (`[CC-SYNC-VAULT-E5]`, `[CC-MESH-CT-E6]`, `[CC-MESH-DOC-E9]`).

```json
{
  "wave": "CC-MESH-UI",
  "status": "tracked",
  "adr": "ADR-009",
  "license_firewall": "Apache-2.0 / MIT (RustDesk AGPL-3.0 blocked)",
  "copied_copyleft_lines": 0,
  "oauth_flow": "OIDC PKCE S256 (RFC 8252)",
  "pbkdf2_iterations_min": 210000,
  "tls": "TLSv1.3 leaf-SPKI (chain.length == 1, CA:FALSE)",
  "relay_cipher": "ECDH-P256+HKDF-SHA256+AES-256-GCM",
  "max_approvals": 1,
  "ctfm_magic": "0x4354464D",
  "ctfm_max_bytes": 4096,
  "human_takeover_guard": "GenerationEpochGuard"
}
```

## Dual-Path Workstation Relay & Cloud Queue Compatibility Gate

:::info Status
The Wave `CCB` runtime relay, vault sync, and installer compatibility fixes in [`AutomatestHQ/chaos-control#424`](https://github.com/AutomatestHQ/chaos-control/issues/424) are **shipped**, while companion upstream release-skill gates in [`AutomatestHQ/chaos-engine#1508`](https://github.com/AutomatestHQ/chaos-engine/issues/1508) remain **tracked**.
:::

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/cc-dual-path-cloud-queue-bridge-dark.svg"
    alt="Chaos Control Dual-Path Workstation Relay and Cloud Queue Bridge architecture (Dark theme)"
    width="840"
    height="340"
    className="caliber-only-dark"
    style={{aspectRatio: '840 / 340', width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/cc-dual-path-cloud-queue-bridge-light.svg"
    alt="Chaos Control Dual-Path Workstation Relay and Cloud Queue Bridge architecture (Light theme)"
    width="840"
    height="340"
    className="caliber-only-light"
    style={{aspectRatio: '840 / 340', width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

Four release invariants govern **Path A** (`Mobile App <-> CCB1 Quick Tunnel <-> Workstation Relay <-> Desktop Daemon`) and **Path B** (`Cloud-VM Sealer [12-Key Vault] -> Drive Queue Bus -> Workstation Relay -> Results`):

1. **Managed Queue Env Marker & Permissions:** Workstation `gdrive-queue.env` must carry the `# X-ChaosControl-Managed: v4` header and strict `0600` file mode.
2. **Owner Hash & Salt Pairing:** `CHAOS_EXPECTED_OWNER_HASH` must be paired with `CHAOS_OWNER_PBKDF2_SALT_B64` so verifier checks stay deterministic across reloads.
3. **12-Key Sealer Vault Sync Mode:** Sync `files["registry.json"]` in place on the 12-key Cloud-VM sealer vault instead of replacing it with a 1-file `export-vault-bundle`.
4. **Linux Accessibility Dependency:** Pre-check the Linux `gi` AT-SPI2 binding before launching desktop daemon actions on Linux hosts.

## Related

- [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks)
- [Non-root Android 14-16 VirtualDisplay and chunked Binder IPC](/chaos/guides/android-offscreen-virtualdisplay-architecture)
- [Cross-device continuity, capability matrix, and direct studio AV ingest](/chaos/agents/cross-device-continuity-and-studio-ingest)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
