# iOS, iPadOS & macOS Fleet Architecture and Zero-Mac CI Guide

Shizuku-free Two-Tier iOS automation, SwiftTerm 2.0 Secure Enclave mTLS 1.3 terminal parity, macOS ScreenCaptureKit and launchd daemons, and Linux-to-GitHub-Actions Simulator testing.

Canonical HTML: https://docs.automatest.org/chaos/guides/ios-and-macos-fleet-and-zeromac-ci
Hub Index: https://docs.automatest.org/llms.txt

# iOS, iPadOS & macOS Fleet Architecture and Zero-Mac CI Guide

> **Status:** Wave `APPLE-PARITY` spans 9 slots across 5 repositories (`100%` permissive `MIT` / `Apache-2.0` / `BSD-3-Clause`, `0` copied copyleft lines). All eight upstream slots (`01/09` through `08/09`) are merged (`ed119480c1493ca0a86be78c5afff774fd058a7e`, `93c850bee2d3df69aae72bbbed5f631b995b95a2`, `328f80c52a567fc6e65ed5cb9de8b0daef53faea`, `8baf43dad5ab942f9457421affe8b0e336d8235f`, `b9a79711f33819d700441bd03419f02a7c10dc07` for `AutomatestHQ/shaft#8725` PR `#8733`, and `fb0c63bcaca559020f94c84e49b7face04b5b961` for `AutomatestHQ/chaos-engine#1373` PR `#1381`).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/apple-ios-macos-fleet-architecture-dark.svg"
    alt="Chaos Control and Chaos Terminal iOS, iPadOS, macOS and Zero-Mac CI Architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/apple-ios-macos-fleet-architecture-light.svg"
    alt="Chaos Control and Chaos Terminal iOS, iPadOS, macOS and Zero-Mac CI Architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## 1. Two-Tier Shizuku-Free iOS Execution (Chaos Control)

Non-jailbroken iOS blocks cross-app `AccessibilityService` inspection, cross-app touch synthesis, and third-party off-screen `VirtualDisplay` containers. **Chaos Control** models two explicit capability tiers surfaced in `CapabilityAndDoctorSheet`:

- **Tier 1 (Standalone Sandboxed iOS App, Zero External Host):**
  - **60-120 Hz Fleet Viewer:** Compose Multiplatform (`CADisableMinimumFrameDurationOnPhone=true`) paired with hardware `VideoToolbox` (`AVSampleBufferDisplayLayer`) controlling macOS, Linux, Windows, and Android peers.
  - **Off-Screen Web & Share-Link Runner:** Hidden `WKWebView` using isolated `WKContentWorld.defaultClient` DOM+ARIA inspection and `finally: stop_bg` teardown.
  - **50 MB Jetsam-Safe Screen Streamer & Guide HUD:** Hardware NV12 `1280x720` `ReplayKit` Broadcast Upload Extension (`<= 32 MiB` working set, `0 fps` idle rest, upgrading to in-process `ScreenCaptureKit` on iOS 27+) paired with floating `AVPictureInPictureController` Guide HUD and `ActivityKit` (`<= 4 KB`) Dynamic Island **Stop Guide** `generation_epoch` preemption.
- **Tier 2 (Paired Wireless Developer-Mode Bridge):**
  - Pairs an iOS 17/18+ device in Developer Mode over Apple's `CoreDevice` `RemoteXPC` QUIC tunnel (`remoted` on macOS or permissive `MIT` `go-ios` CLI on Linux; `GPL-3.0` `pymobiledevice3` and `LGPL-2.1` `libimobiledevice` are strictly firewalled) to an on-device `MIT` `WebDriverAgent` runner for cross-app `XCUIElement` trees and touch injection under `MAX_APPROVALS = 1`.

## 2. Chaos Terminal for iOS, iPadOS & macOS

- **Renderer & Input:** Built on `SwiftTerm` 2.0 (`MIT`) with native CoreText box-drawing alignment, `terminal-wg` Arabic BiDi + contextual glyph shaping, `?1049h` SGR wheel kinetic scrolling, 1-tap `Select` mouse-capture bypass, and a `>= 48pt` zero-`SIGWINCH` key dock with `[Attach]` `@path` agent file injection.
- **4-Gate Zero-Trust Parity:** Non-exportable Secure Enclave ECDSA P-256 `SecIdentity` + `Network.framework` TLS 1.3 leaf-SPKI pinning (`chain.length == 1`, zero system CA fallback) + `ASWebAuthenticationSession` RFC 8252 OIDC PKCE `S256` (`>= 210,000` PBKDF2 rounds).
- **App Store 2.5.4-Clean Lifecycle:** Uses a ~28s `beginBackgroundTask` grace window followed by `< 200 ms` TLS 1.3 resumption onto persistent remote `tmux` with `TYPE_SYNC_BANNER` resync (plus optional public AVKit PiP live build monitoring).

## 3. macOS Host Daemons & Universal Desktop Clients

- **Chaos Control (`desktop-macos`):** `ScreenCaptureKit` (`SCContentFilter` excluding `ChaosGuide` HUD windows), `VideoToolbox` zero-B-frame H.264/HEVC, `AXUIElement` trees, `CGEvent` synthetic `0x4348414F53` user-data tagging (`< 5 ms` human takeover), IOKit `IOPlatformUUID` seal, Seatbelt `cli.exec_scoped`, and `darwin` TCC Connection Doctor (`-3801` safe fallback).
- **Chaos Terminal (`chaos-server` on macOS):** `launchd` LaunchAgent (`Umask=63` / `0077`), BSD `/sbin/route -n get default` LAN IPv4 discovery for `--pair-uri` Single-QR pairing from both Android and iOS, and explicit `/opt/homebrew/bin/tmux` resolution.

## 4. Developing, Signing & Testing Without a Mac or iPhone

```bash
xcodegen generate --spec ios-app/project.yml
UDID=$(xcrun simctl create "Chaos-iPhone16Pro" "com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro")
xcrun simctl boot "$UDID" && xcrun simctl bootstatus "$UDID" -b
CHAOSTERM_SIMULATOR_LOOPBACK=1 xcodebuild test -project ios-app/ChaosApple.xcodeproj -scheme ChaosAppleE2E -destination "platform=iOS Simulator,id=$UDID" CODE_SIGNING_ALLOWED=NO
```

- **Fast Linux Inner Loop (`< 10s`):** Pure-Swift `ChaosWireCore` (`swift test` with `swift-crypto`), KMP `commonTest`/`jvmTest`, Java 17 `protocol-core`, and declarative `XcodeGen` `project.yml` execute natively on Linux.
- **Hosted GitHub Actions `macos-15` Loopback E2E:** Free public `macos-15` Apple Silicon runners generate the Xcode project via `XcodeGen`, boot a clean `iPhone 16 Pro` Simulator via `xcrun simctl`, execute the loopback `XCUITest` suite, and archive MP4 video recordings alongside `.xcresult` test receipts.
- **100% Linux Provisioning & `ITMS-90186` Parity:** Ad-hoc `$0` signing via external `rcodesign` (`MPL-2.0`) CLI invoked strictly out-of-process in CI/release scripts, or `$99/yr` Apple Developer Program CSR generation on Linux + `.p8` App Store Connect API Key automated TestFlight uploads with shared `Version.xcconfig` bijective CalVer parity across all `.appex` targets.

## 5. Wave APPLE-PARITY Delivery Matrix

| Slot | Epic Code | Repository | Tracking Issue | Status |
| :---: | :--- | :--- | :--- | :--- |
| `01/09` | `[APPLE-CORE-CT-E1]` | `AutomatestHQ/chaos-terminal` | [`#261`](https://github.com/AutomatestHQ/chaos-terminal/issues/261) | Merged ([PR `#263`](https://github.com/AutomatestHQ/chaos-terminal/pull/263), `ed119480c1`) |
| `02/09` | `[APPLE-MAC-CC-E2]` | `AutomatestHQ/chaos-control` | [`#284`](https://github.com/AutomatestHQ/chaos-control/issues/284) | Merged ([PR `#288`](https://github.com/AutomatestHQ/chaos-control/pull/288), `93c850bee2`) |
| `03/09` | `[APPLE-TERM-UI-E3]` | `AutomatestHQ/chaos-terminal` | [`#262`](https://github.com/AutomatestHQ/chaos-terminal/issues/262) | Merged ([PR `#267`](https://github.com/AutomatestHQ/chaos-terminal/pull/267), `328f80c52a`) |
| `04/09` | `[APPLE-CC-IOS-T1-E4]` | `AutomatestHQ/chaos-control` | [`#285`](https://github.com/AutomatestHQ/chaos-control/issues/285) | Merged ([PR `#291`](https://github.com/AutomatestHQ/chaos-control/pull/291), `8baf43dad5`) |
| `05/09` | `[APPLE-CC-IOS-GUIDE-E5]` | `AutomatestHQ/chaos-control` | [`#286`](https://github.com/AutomatestHQ/chaos-control/issues/286) | Merged ([PR `#291`](https://github.com/AutomatestHQ/chaos-control/pull/291), `8baf43dad5`) |
| `06/09` | `[APPLE-CC-IOS-T2-E6]` | `AutomatestHQ/chaos-control` | [`#287`](https://github.com/AutomatestHQ/chaos-control/issues/287) | Merged ([PR `#291`](https://github.com/AutomatestHQ/chaos-control/pull/291), `8baf43dad5`) |
| `07/09` | `[APPLE-SHF-ORACLE-E7]` | `AutomatestHQ/shaft` | [`#8725`](https://github.com/AutomatestHQ/shaft/issues/8725) | Merged ([PR `#8733`](https://github.com/AutomatestHQ/shaft/pull/8733), `b9a79711f3`) |
| `08/09` | `[APPLE-CE-ROUTER-E8]` | `AutomatestHQ/chaos-engine` | [`#1373`](https://github.com/AutomatestHQ/chaos-engine/issues/1373) | Merged ([PR `#1381`](https://github.com/AutomatestHQ/chaos-engine/pull/1381), `fb0c63bcac`) |
| `09/09` | `[APPLE-DOCS-E9]` | `ShaftHQ/shafthq.github.io` | [`#1480`](https://github.com/ShaftHQ/shafthq.github.io/issues/1480) | This guide |

```json
{
  "wave": "APPLE-PARITY",
  "slot": "09/09",
  "copiedCopyleftLines": 0,
  "permissiveLicenses": ["MIT", "Apache-2.0", "BSD-3-Clause"],
  "firewalledCopyleft": ["pymobiledevice3 (GPL-3.0)", "libimobiledevice (LGPL-2.1)", "RustDesk (AGPL-3.0)", "Sunshine (GPL-3.0)", "NectarLink (MPL-2.0/GPL-3.0)"],
  "iosTiers": ["tier1-sandboxed", "tier2-remotexpc-wda"],
  "maxApprovals": 1,
  "terminalRenderer": "SwiftTerm 2.0 (MIT)",
  "macosSyntheticTag": "0x4348414F53",
  "zeroMacRunner": "macos-15",
  "calverSync": "ITMS-90186"
}
```

## Related

- [Install quickstart](/chaos/install/quickstart)
- [Chaos Control fleet mesh and write-once mobile + desktop remote control UI](/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
- [Guide for developers and architects](/chaos/guides/developers-and-architects)
- [Optional Chaos Engine add-on skill packs](/chaos/guides/addons)
