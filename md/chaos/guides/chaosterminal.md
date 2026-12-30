# ChaosTerminal operator guide

Operator onboarding for AutomatestHQ/chaos-terminal v4.3.5 covering the 4-gate zero-trust model, opt-in sudo isolation, pairing scripts, and ChaosControl handoff.

Canonical HTML: https://docs.automatest.org/chaos/guides/chaosterminal
Hub Index: https://docs.automatest.org/llms.txt

**Chaos Terminal** (`AutomatestHQ/chaos-terminal`, `v4.3.5` in `src/data/project-signals.json`, MIT license) pairs an Android device (API 29..35, zero third-party AAR dependencies) directly to a Linux, macOS, or Windows workstation running a shaded Java 17 daemon (`chaos-terminal-daemon.jar`). Local Wi-Fi uses **TLS 1.3 leaf-SPKI-pinned mutual TLS**; WAN relay traffic uses **pinned ECDH P-256 + AES-256-GCM end-to-end encryption**.

## Cross-OS workstation and privilege model

| Platform | Terminal backend | Hardware and L2 anchor | User autostart (`scripts/install_autostart.py`) | `Allow sudo` default |
| :--- | :--- | :--- | :--- | :--- |
| **Linux** | `tmux` raw bridge + `posix_pty_bridge.py` | `/proc/net/arp`, `ip neigh`, `/etc/machine-id`, DMI UUID | `systemd --user` (`chaos-terminal.service`, `UMask=0077`) | OFF (`PR_SET_NO_NEW_PRIVS` + `0700` `bin-nosudo` guard) |
| **macOS** | `tmux` + `posix_pty_bridge.py` | BSD `arp -an` (`MacNormalizer.java`) + `IOPlatformUUID` | `LaunchAgents` (`org.automatest.chaos-terminal.plist`, `Umask=63`) | OFF (`0700` `PATH` + shell rc guard) |
| **Windows** | PowerShell / `cmd.exe` PTY + `windows_desktop_attach.ps1` | `arp -a` + `MachineGuid` registry anchor | `schtasks` (`ChaosTerminalDaemon`, `/SC ONLOGON /RL LIMITED`) | Disabled (`Not supported on connected host OS (Windows)`) |
| **Android (API 29..35)** | Pure-Java zero-AAR APK (`chaos-terminal-vX.Y.Z-android-release-signed.apk`) | StrongBox / TEE Keystore + OIDC PKCE S256 | Foreground watch service (`TerminalWatchService.java`) | Frozen `io.shafthq.chaosterm.android` identity for zero-relogin upgrades |

## Four-gate zero-trust model

1. **Gate 0, Workstation hardware seal (`HostHardwareGuard.java`):** Verifies salted PBKDF2-HMAC-SHA256 identity (`>= 210,000` rounds) over physical NIC MACs, OS machine ID, and board/product anchor before opening keystores or sockets.
2. **Gate 1, Layer-2 neighbor binding (`KernelArpMacGate.java`, `MacNormalizer.java`):** Constant-time (`MessageDigest.isEqual`) LAN IP-to-MAC verification on Linux, macOS, and Windows.
3. **Gate 2, TLS 1.3 leaf SPKI pin and relay E2EE (`PinnedMtlsFactory.java`, `PinnedEcdhE2eeChannel.java`):** Enforces `TLSv1.3` only, `chain.length == 1`, `BasicConstraints CA:FALSE`, mutual leaf SPKI SHA-256 pinning on `/chaosterm/ws`, and HKDF-SHA256 AES-256-GCM over relays.
4. **Gate 3, Google OIDC PKCE and hardware keystore (`GooglePkceAuthManager.java`, `PhoneDeviceGuard.java`, `GoogleOidcVerifier.java`):** RFC 8252 S256 PKCE inside hardware-backed Android Keystore with a `+/- 30s` `ClockSkewValidator.java` replay cache.

## Pairing and approval ergonomics

### Available workflow: Phase 1 external `0600` config

Chaos Terminal currently seals devices with read-only fingerprint capture and external `0600` configuration files (`NOFOLLOW_LINKS`, failing closed with `EX_CONFIG = 78` if symlinks or group/other bits exist):

```bash
# 1. Inspect options for salted PBKDF2 hardware and phone fingerprint capture
python3 scripts/chaos_phone_fingerprint.py --help

# 2. Provision mutual TLS 1.3 PKCS#12 keystores and seal 0600 config (--config-only avoids rebuilds)
python3 scripts/provision_and_lock.py --help

# 3. Install cross-OS user-session autostart (defaults to --mode internet-tunnel via wrapper)
bash scripts/install-chaos-autostart.sh --help
python3 scripts/install_autostart.py --help
```

Config precedence in `BuildLockConfig`:

1. `--config <path>` CLI flag
2. `CHAOSTERM_CONFIG` environment variable
3. `$XDG_CONFIG_HOME/chaos-terminal/chaosterm-lock.properties` (or `~/.config/chaos-terminal/chaosterm-lock.properties`)
4. Embedded classpath `/chaosterm-lock.properties`

### Operator approval and Chaos Control handoff (`ADR-006`)

- **Opt-in privilege escalation:** `Allow sudo (Linux / macOS)` stays `false` until explicitly toggled in Settings, keeping interactive shell sessions unprivileged by default.
- **Non-destructive session handoff:** Opening or closing Chaos Terminal does not terminate, mask, or restart Chaos Control `systemd` services.
- **Monotonic takeover revocation:** Taking control via Chaos Terminal handoff increments `generation_epoch`; in-flight Chaos Control automation steps carrying a superseded epoch halt with `USER_TAKEOVER_EPOCH_REVOKED`.
- **Zero secret leakage:** Chaos Terminal never receives raw relay secrets, signing private keys, or ambient campaign leases over unauthenticated IPC.

## Build, verify, and shipped daemon flags

```bash
# Build protocol-core + chaos-server (-Werror) and run TestNG suites
mvn -B -ntp clean package

# Inspect version, run 7-gate offline self-test doctor, and print redacted fingerprint probe
java -jar chaos-server/target/chaos-terminal-daemon.jar --version
java -jar chaos-server/target/chaos-terminal-daemon.jar --doctor --offline
java -jar chaos-server/target/chaos-terminal-daemon.jar --probe

# Build zero-Gradle / zero-AAR Android API 35 APK and run pure-JVM tests
bash android-app/build-apk.sh --run-jvm-tests

# Run Python script tests and archive governance gate
python3 -m unittest discover -s scripts -p 'test_*.py'
python3 scripts/ci_governance_gate.py --all --check-archive chaos-server/target/chaos-terminal-daemon.jar
```

Verified runtime flags in `ChaosDaemonMain.java`:

| Flag | Purpose |
| :--- | :--- |
| `--config <path>` | Override path to `0600` `chaosterm-lock.properties` |
| `--daemon-props <path>` | Override path to runtime daemon properties file |
| `--port <n>`, `-p <n>` | Override mTLS listening port |
| `--bind <host>` | Override bind interface address |
| `--lan-only` | Restrict daemon transport to LAN |
| `--internet-tunnel` / `--tunnel-only` | Enable Cloudflare Tunnel transport alongside LAN or exclusively |
| `--tunnel-port <n>` | Override local tunnel relay port |
| `--cloudflared-token-file <0600-path>` | Read tunnel token from owner-only file (zero-`argv` secret passing) |
| `--no-beacon` / `--beacon-relay-url <url>` | Disable rendezvous beacon or set custom relay URL |
| `--doctor [--json] [--quiet] [--offline]` | Execute 7-gate daemon self-test |
| `--probe` | Print redacted local hardware fingerprint diagnostics |
| `--version`, `-v`, `--help`, `-h` | Print version (`4.3.5`) or usage summary |

:::warning
`ChaosDaemonMain.java` rejects raw `--cloudflared-token` CLI arguments (`CWE-214`) and aborts startup on loopback or security-bypass flags (`--dev`, `--insecure`, `--loopback`). Always pass tokens via `--cloudflared-token-file <0600-path>` or `CHAOSTERM_CLOUDFLARED_TOKEN`.
:::
## Mobile Sessions Drawer & Status Color Key

The Android mobile sessions drawer (`AutomatestHQ/chaos-terminal#173`) separates the currently viewed session from background terminals using calm surface hierarchy and a compact, color-coded status legend.

### Active vs. inactive hierarchy

- **Active session (`100%` brightness):** Uses an elevated card surface, a blue selection border with a left vertical accent bar, and an explicit `ACTIVE` pill so the currently viewed terminal stands out immediately.
- **Inactive sessions (dimmed neutral cards):** Rendered on flat neutral cards with `0.60` title opacity and `0.80` metadata opacity while maintaining at least `4.5:1` WCAG AA contrast in both Dark and Light themes.
- **Low-noise drawer chrome:** Uses a calm `+ New Terminal` surface button and neutral monochrome preview lines so semantic color stays reserved for live session status.

### 4-color semantic status key

A compact status legend appears directly beneath the sessions filter bar:

| Color and indicator | Status | Meaning |
| :--- | :--- | :--- |
| **Cyan (`● Running`)** | Running | Command or agent turn actively executing (shows active subagent count, plus `· new` when unread output arrives). |
| **Amber (`▲ Input needed`)** | Input needed | CLI or agent paused waiting on an interactive prompt or operator confirmation. |
| **Emerald (`✓ Done`)** | Done | Task completed (`✓ Done · new` until viewed). |
| **Muted Slate (`○ Idle` / `○ Exited`)** | Idle / Exited | Shell prompt idle or process exited. |

### External Bubble Tea v2 and Crush CLI mobile ergonomics (`FSL-1.1-MIT` boundary)

Chaos Terminal interoperates cleanly with user-installed Bubble Tea v2 terminal UIs (including external `Crush` CLI and `OpenCode`) without bundling or copying third-party source code:

- **1-tap `Select` SGR mouse-capture bypass (`TerminalKeyDockController.java`):** When a TUI enables SGR mouse capture (`mouseCaptureActive() == true`), Chaos Terminal reveals a `Select` chip so mobile touch drags copy terminal text instead of forwarding mouse wheel/click escape sequences to the TUI.
- **Verified `OSC 52` clipboard sync (`Osc52ClipboardArbiter.java`):** Accepts direct and `tmux` DCS-wrapped `OSC 52` clipboard writes with `500 ms` SHA-256 deduplication (`DEDUPE_WINDOW_NANOS`) while denying `OSC 52 ; c ; ?` clipboard reads.
- **Portrait narrow-column layout & Crush agent detection:** `TerminalAgentStateDetector` recognizes `AgentKind.CRUSH` (`"crush"`), and portrait phone viewports (`< 100` columns) pair naturally with unified diff views rather than split side-by-side panes.
- **Clean-room `FSL-1.1-MIT` firewall:** `Crush` is supported strictly as an external user-installed CLI running inside a PTY session—never vendored, embedded, or redistributed in Automatest artifacts.

For `DECSET 2026/2027`, C0-sanitized `OSC 133` shell hooks, stacked panes, and escape-sequence defenses, see [Chaos Terminal VT fidelity, OSC 133 shell hooks, and escape security](/chaos/guides/chaosterminal-vt-and-escape-security).

## Available vs. planned roadmap

| Capability | Status | Tracking issue or doc |
| :--- | :--- | :--- |
| External `0600` config precedence, `--doctor`, `--probe`, opt-in sudo isolation, 4-gate zero-trust daemon | Available | Shipped in `AutomatestHQ/chaos-terminal` (`v4.3.5`) |
| Interactive QR/SPAKE2+ pairing (`chaos-terminal pair`), `devices.json` allowlist, dual-pin rotation, pluggable OIDC | Planned / Roadmap | `docs/CONFIGURABLE-PAIRING-PLAN.md` (Phases 2-4) |
| Unified single-QR mTLS 1.3 + SPKI pairing handshake shared with Chaos Control and planned `chaos-engine doctor --mesh` probe | Planned / Roadmap | [AutomatestHQ/chaos-terminal#113](https://github.com/AutomatestHQ/chaos-terminal/issues/113) |
| AG-UI 1.0 mobile SSE run follower and hardware-keystore Ed25519/ES256 Interrupt-Resume signing bridge | Planned / Roadmap | [AutomatestHQ/chaos-terminal#114](https://github.com/AutomatestHQ/chaos-terminal/issues/114) |
| Unified 60-second onboarding and single-QR hardware identity mesh epic | Planned / Roadmap | [AutomatestHQ/chaos-engine#1039](https://github.com/AutomatestHQ/chaos-engine/issues/1039) |
| Chaos Engine v1.x / v2.0 living ecosystem roadmap | Planned / Roadmap | [AutomatestHQ/chaos-engine#1029](https://github.com/AutomatestHQ/chaos-engine/issues/1029) |

## Related

- [Multi-agent gateway security and mobile device leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [Chaos Hub AG-UI streaming guide](/chaos/guides/chaoshub-agui-streaming)
- [Live desktop runbooks](/chaos/guides/live-desktop-runbooks)
- [Unified 60-second ecosystem onboarding](/chaos/walkthroughs/ecosystem-60s-onboarding)
- [Chaos Cut operator guide](/chaos/guides/chaoscut)
- [Install quickstart](/chaos/install/quickstart)
