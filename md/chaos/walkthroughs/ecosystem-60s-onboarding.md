# Unified 60-second ecosystem onboarding

Single-path 60-second onboarding journey connecting ChaosEngine, SHAFT Engine, ChaosControl, ChaosTerminal, and ChaosCut with shipped vs. planned boundaries.

Canonical HTML: https://docs.automatest.org/chaos/walkthroughs/ecosystem-60s-onboarding
Hub Index: https://docs.automatest.org/llms.txt

Start from one core contract harness (`AutomatestHQ/chaos-engine`) and attach optional Automatest companion repositories only when your workflow needs test execution, mobile/desktop device control, remote terminal access, or AI video production.

Current repository snapshot versions (`src/data/project-signals.json`):

- **ChaosEngine:** `2.0.0` (`28` core skills, `10` supported hosts)
- **SHAFT Engine:** `10.4.20261217` (Java `25`)
- **ChaosTerminal:** `v4.3.1`

## Core harness vs. optional companion repos

| Component | Repository | License | Scope | Status |
| :--- | :--- | :--- | :--- | :--- |
| **ChaosEngine** | `AutomatestHQ/chaos-engine` | MIT | Core agent contract, hook pipeline, memory stores, and `tool.py` CLI | Available |
| **SHAFT Engine** | `AutomatestHQ/shaft` | MIT | Optional Java `25` web, API, mobile, and CLI test automation framework | Available (`10.4.20261217`) |
| **ChaosControl** | `AutomatestHQ/chaos-control` | MIT | Optional E2EE Android (`Shizuku`) and desktop (`AT-SPI2` / `UIA` / `AX`) automation agent | Available on `main` (`v4.0.0`, no public release tag yet) |
| **ChaosTerminal** | `AutomatestHQ/chaos-terminal` | MIT | Optional hardware-locked TLS 1.3 SPKI-pinned mTLS mobile and cross-OS terminal multiplexer | Available (`v4.3.1`) |
| **ChaosCut** | `AutomatestHQ/chaos-cut` | Apache-2.0 | Optional commercial-safe 3-mode AI video studio for 6 GB VRAM workstations | Available (`v4.0.0`) |

:::info
ChaosEngine runs offline with zero telemetry after installation. Adding SHAFT Engine, ChaosControl, ChaosTerminal, or ChaosCut is opt-in and never blocks core ChaosEngine usage.
:::

## Step 1: Install ChaosEngine (0 to 25 seconds)

Run the default user-level installer so ChaosEngine protects all repositories with zero tracked git files.

macOS or Linux:

```bash
curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.sh" | bash
```

Windows PowerShell:

```powershell
irm "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1" | iex
```

For shared team pins, CI gates, and committed hooks, append `--scope project` (`-Scope project` on PowerShell). See [Project scope vs. user scope](/chaos/walkthroughs/project-vs-user-scope) for tradeoffs.

## Step 2: Run doctor and inspect status (25 to 40 seconds)

Verify stores, host adapters, and hooks from inside your target repository.

For a user-level install:

```bash
python3 ~/.local/share/chaos-engine/install.py doctor --project . --json
python3 ~/.local/share/chaos-engine/install.py status --project . --json
```

For a project-scope install, swap the path to `.chaos-engine/install.py`.

## Step 3: Attach optional companions (40 to 60 seconds)

Pick only the companion repositories you need:

| Goal | Shipped command or entrypoint | Deep-dive guide |
| :--- | :--- | :--- |
| Author SHAFT Engine tests (`10.4.20261217`, Java `25`) | Re-run `install.sh` with `--with-shaft-engine-users` (`-WithShaftEngineUsers` on PowerShell) | [Add-on skill packs](/chaos/guides/addons) and [SHAFT installation](/shaft/start/installation) |
| Seal ChaosControl mobile/desktop slots | `./chaos-control init-and-seal` and `./chaos-control doctor --json` | `AutomatestHQ/chaos-control` README (`v4.0.0` on `main`) |
| Pair and verify ChaosTerminal daemon (`v4.3.1`) | `java -jar chaos-server/target/chaos-terminal-daemon.jar --doctor --offline` | [ChaosTerminal operator guide](/chaos/guides/chaosterminal) |
| Bootstrap ChaosCut AI video studio (`v4.0.0`) | `scripts/setup/bootstrap.sh --profile minimal --dry-run` and `python3 scripts/setup/doctor.py --profile minimal` | [ChaosCut operator guide](/chaos/guides/chaoscut) |

## Available vs. planned roadmap

Today, each companion repository uses its own shipped setup and health-check commands above. Unified cross-repo QR onboarding and mesh probes are tracked as roadmap work and are not shipped CLI flags yet.

| Capability | Status | Tracking issue |
| :--- | :--- | :--- |
| Core ChaosEngine install, `doctor`, and 10-host adapters | Available | Shipped in `AutomatestHQ/chaos-engine` (`2.0.0`) |
| External `0600` config pairing, `--doctor`, and `--probe` on ChaosTerminal | Available | Shipped in `AutomatestHQ/chaos-terminal` (`v4.3.1`) |
| ChaosEngine v1.x / v2.0 living ecosystem roadmap | Planned / Roadmap | [AutomatestHQ/chaos-engine#1029](https://github.com/AutomatestHQ/chaos-engine/issues/1029) |
| Unified 60-second onboarding, single-QR hardware identity mesh, and zero-author cold-start gate | Planned / Roadmap | [AutomatestHQ/chaos-engine#1039](https://github.com/AutomatestHQ/chaos-engine/issues/1039) |
| Single-QR mTLS 1.3 + SPKI pairing handshake and planned `chaos-engine doctor --mesh` probe | Planned / Roadmap | [AutomatestHQ/chaos-terminal#113](https://github.com/AutomatestHQ/chaos-terminal/issues/113) |
| AG-UI 1.0 mobile SSE run follower and hardware-keystore Interrupt-Resume signing bridge | Planned / Roadmap | [AutomatestHQ/chaos-terminal#114](https://github.com/AutomatestHQ/chaos-terminal/issues/114) |
| Phase-wrapped 60 fps loops, singleton WebGL pooler, duotone normalizer, and Tiles turn | Planned / Roadmap | [AutomatestHQ/chaos-cut#6 (index entry #211 / CIN-CC-S8)](https://github.com/AutomatestHQ/chaos-cut/issues/6) |

:::warning
Do not script against planned commands such as `chaos-terminal pair` or `chaos-engine doctor --mesh` in CI until the linked roadmap issues close and ship in tagged releases.
:::

## Related

- [Install quickstart](/chaos/install/quickstart)
- [First 5 minutes with ChaosEngine](/chaos/walkthroughs/first-5-minutes)
- [ChaosCut operator guide](/chaos/guides/chaoscut)
- [ChaosTerminal operator guide](/chaos/guides/chaosterminal)
- [Optional ChaosEngine add-on skill packs](/chaos/guides/addons)
- [SHAFT Engine installation](/shaft/start/installation)
