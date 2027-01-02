# Console-Skill Recompilation & PlayStation VR Architecture (Wave CSK)

Clean-room Wave CSK architecture delivering CSK01..CSK12 zero-ROM/zero-BIOS magic firewalls, SPDX copyleft isolation, Dual-CRC verification, dual-path PlayStation VR Mode governor, 6-profile 0.15 radial deadzone controller remapping, poll-frame replay, and VMC 3-way conflict-preserving sync across 10 repositories and 12 tickets.

Canonical HTML: https://docs.automatest.org/chaos/agents/console-skill-recomp-and-vr-playstation-architecture
Hub Index: https://docs.automatest.org/llms.txt

# Console-Skill Recompilation & PlayStation VR Architecture

Wave `CSK` establishes a zero-ROM, zero-BIOS, clean-room static recompilation and dual-path PlayStation VR Mode architecture (`CSK01..CSK12`) across ten ecosystem components (`12` tickets, `29` `addBlockedBy` edges, `2` `addSubIssue` links) with `0` copied upstream lines, `+0` third-party runtime dependencies, `+0 B` growth in `always-loaded-budget.json` (`7,083 B`), and `+0 B` growth in `src/css/tokens.css` (`2,965 B`).

:::info Status
The Wave `CSK` zero-ROM magic firewall, Dual-CRC verifier, Dual-Path PlayStation VR Governor, 6-profile controller remapper, poll-frame replay, and VMC 3-way sync are tracked in upstream issues [`AutomatestHQ/chaos-engine#1566`](https://github.com/AutomatestHQ/chaos-engine/issues/1566), [`AutomatestHQ/chaos-cut#198`](https://github.com/AutomatestHQ/chaos-cut/issues/198), [`AutomatestHQ/chaos-control#462`](https://github.com/AutomatestHQ/chaos-control/issues/462), [`AutomatestHQ/shaft#8924`](https://github.com/AutomatestHQ/shaft/issues/8924), [`AutomatestHQ/chaos-terminal#410`](https://github.com/AutomatestHQ/chaos-terminal/issues/410), [`AutomatestHQ/automatest-brain#229`](https://github.com/AutomatestHQ/automatest-brain/issues/229), [`AutomatestHQ/omg-brain#135`](https://github.com/AutomatestHQ/omg-brain/issues/135), [`AutomatestHQ/chaos-vr#174`](https://github.com/AutomatestHQ/chaos-vr/issues/174), [`AutomatestHQ/chaos-vr#175`](https://github.com/AutomatestHQ/chaos-vr/issues/175), [`AutomatestHQ/chaos-vr#176`](https://github.com/AutomatestHQ/chaos-vr/issues/176), and [`AutomatestHQ/docs#1589`](https://github.com/AutomatestHQ/docs/issues/1589). The private control-plane (`Chaos Hub (private control plane)`) workstream is tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/console-skill-vr-playstation-architecture-light.svg"
    alt="Wave CSK Console-Skill Recompilation and PlayStation VR Architecture (Light)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/console-skill-vr-playstation-architecture-dark.svg"
    alt="Wave CSK Console-Skill Recompilation and PlayStation VR Architecture (Dark)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave CSK zero-ROM/zero-BIOS magic and SPDX copyleft firewall, dual-path PlayStation VR Mode governor, 6-profile 0.15 radial deadzone controller remapper with poll-frame replay, and VMC 3-way conflict-preserving sync (CLS = 0.000).</figcaption>
</figure>

## 1. Zero-ROM Firewall & SPDX Copyleft Isolation

All pipelines scan full streams (not truncated `256 KiB` prefixes) and fail closed on copyrighted media or firmware magic bytes: `CD001`, `MComprHD`, `CISO`, `ZISO`, `\x7fELF`, `.irx`, `TIM2`, `VAGp`, and `AFS\x00`. File writes, archive repacks, `.psu` inspections, and `.orig` backups require `O_NOFOLLOW` plus `os.path.realpath` containment.

| Upstream Repository | Pinned SHA | SPDX | Disposition |
| :--- | :--- | :--- | :--- |
| `Jakeschincariol/console-skill` | `a508929f1e8f5dd6f54afe489fd74340df3b6f74` | `MIT` | Concepts studied (`0` copied lines); 11-skill workflow hardened |
| `hkmodd/ps2-recomp-Agent-SKILL` | `a1cafc23ac2d37d16ce979d3d4987a0bb6989dda` | `MIT` | Concepts studied; fixed nonexistent `Runtime.h` template with `PS2_REGISTER_GAME_OVERRIDE` |
| `ran-j/PS2Recomp` | `d21b8ac6cdb50e76e9f5417619cc07d5b4b4dac9` | `GPL-3.0` | Hard-firewalled (external process/stream boundary only) |
| `PCSX2/pcsx2` | `2e19051c7a7b3f4befb99dd02e2e18bf7bf7d7df` | `GPL-3.0` | Hard-firewalled (`.pnach` 32-bit LE word-XOR CRC format interop only) |
| `chiaki-ng/chiaki-ng` | `def191b43e20712294dea77eab97b6696a145924` | `AGPL-3.0` | Hard-firewalled (external boundary; Chaos VR uses first-party relay + `VirtualDisplay`) |
| `N64Recomp`, `ghidra`, `ghidra-emotionengine-reloaded`, `GhydraMCP`, `raylib` | Verified pins | `MIT` / `Apache-2.0` / `Zlib` | Concepts studied (`0` copied lines) |

## 2. `CSK01..CSK12` Defect Remediation Matrix

| Rule | Remediated Defect | Enforced Clean-Room Control |
| :--- | :--- | :--- |
| `CSK01` | Truncated `256 KiB` asset scan & unguarded copyleft | Full-stream magic quarantine (`CD001`, `MComprHD`, `CISO`, `ZISO`, `\x7fELF`, `.irx`, `TIM2`, `VAGp`, `AFS\x00`) + copyleft boundary |
| `CSK02` | Symlink escape (`CWE-59`) on archives/saves/patches | `O_NOFOLLOW` + `os.path.realpath` root containment |
| `CSK03` | Non-atomic `STATE.md.tmp` & predictable temp files | Lock-safe unique temp-file + `fsync` commit with `CE-EPOCH-` canary |
| `CSK04` | `os.killpg` after `proc.wait()` PID reuse | Kill process group before `wait()`, fixed-argv `shell=False`, `MAX_APPROVALS = 1` |
| `CSK05` | `__pycache__/*.pyc` `UnicodeDecodeError` test crashes | Bytecode-immune tree walkers skipping `__pycache__` and binaries |
| `CSK06` | `BOOT` vs `BOOT2` ambiguity & duplicated CRC logic | Canonical Dual-CRC (`crc32_std` + `crc_pnach`) + `SYSTEM.CNF` `BOOT2` validator |
| `CSK07` | Wall-clock `sleep()` input drift across refresh rates | `PS2X_INPUT_SCRIPT` poll-frame-indexed deterministic replay (`uint32` counter) |
| `CSK08` | `0.08` axis deadzone, Pad 0 duplication, abrupt `Escape` | 6-profile `0.15` radial deadzone remapper, DS2 `0x73` port isolation, `180 ms` Back dedup / `2,200 ms` exit toast |
| `CSK09` | Broken `Runtime.h` template & dead-stripped overrides | `PS2_REGISTER_GAME_OVERRIDE` whole-archive linkage + 9-tier log ranker |
| `CSK10` | Noisy retail ELF float32 widescreen scans | HUD-safe `4:3 -> 16:9 / 21:9` aspect and `1.75 m` disparity solver |
| `CSK11` | `< 60 fps` ARM64 software GS reprojection sickness | Dual-Path PlayStation VR Governor (`<= 4,740 MiB` workstation relay + Android `VirtualDisplay` `async_atw_frame_hold=True`, `72/90/120 Hz`, `<= 1.45 deg` disparity, `<= 82.0 dBA`) |
| `CSK12` | Oversized always-loaded skill listings | Opt-in `addons/` packaging keeping `always-loaded-budget.json` at `7,083 B` |

## 3. Dual-Path PlayStation VR Mode & Sub-Issues

- **Path A (Shared GPU Workstation Relay)**: Offloads 3D static-recomp titles within `<= 4,740 MiB` VRAM, preserving stereo refresh locks at `72/90/120 Hz`.
- **Path B (Android `VirtualDisplay`)**: Enforces `async_atw_frame_hold=True` whenever guest software rasterization falls below headset refresh, holding the HUD at `1.75 m`, stereo disparity at `<= 1.45 deg`, flash rate at `<= 3.0 Hz`, and acoustic output at `<= 82.0 dBA` (`-1.0 dBTP`).
- **Controller & Replay (`CSK-CVR-S1`, `#175`)**: Packs 6 spatial profiles with `0.15` radial deadzone rescaling, DS2 `0x73` active-low port-isolated packets, `PS2X_INPUT_SCRIPT` monotonic `uint32` poll-frame replay, and `180 ms` Back deduplication opening a `2,200 ms` floating exit toast instead of quitting on `Escape`.
- **VMC & Widescreen (`CSK-CVR-S2`, `#176`)**: Performs read-only Sony PS2 Memory Card superblock validation, `O_NOFOLLOW` + `os.path.realpath` `.psu` inspection, 3-way conflict-preserving save sync, and curved-plane `4:3 -> 16:9 / 21:9` scaling.

## 4. Wave CSK 10-Repository / 12-Ticket Spoke Matrix

| Slot | Ticket | Repository / Component | Tracking | Enforced Clean-Room Invariants |
| :--- | :--- | :--- | :--- | :--- |
| `01/10` | `CSK-CE-E1` | `AutomatestHQ/chaos-engine` | `#1566` | Root `CSK01..CSK12` schema, zero-ROM magic firewall, Dual-CRC (`+0 B` L1) |
| `02/10` | `CSK-CUT-E1` | `AutomatestHQ/chaos-cut` | `#198` | `0 MiB` VRAM CPU failover, `-14.0 LUFS` / `<= 82.0 dBA` capture guard |
| `03/10` | `CSK-CTL-E1` | `AutomatestHQ/chaos-control` | `#462` | Kill-before-wait supervision, zero-PII, `MAX_APPROVALS = 1`, `O_NOFOLLOW` guard |
| `04/10` | `CSK-SHF-E1` | `AutomatestHQ/shaft` | `#8924` | Pure JDK 17 (`-Xlint:all -Werror`) `3/3` suites for `CSK01..CSK12` |
| `05/10` | `CSK-CT-E1` | `AutomatestHQ/chaos-terminal` | `#410` | Pure JDK 17 `3/3` HUD suites (`<= 16,384 B`, `?1049h`-safe) |
| `06/10` | `CSK-ATB-E1` | `AutomatestHQ/automatest-brain` | `#229` | `$199.99` SPDX firewall and `CSK01..CSK12` lab grader |
| `07/10` | `CSK-OMG-E1` | `AutomatestHQ/omg-brain` | `#135` | Formula v9.3 `arz` `<bdi dir="ltr">` safe-zones and `-14.0 +/- 0.5 LUFS` |
| `08/10` | `CSK-HUB-E1` | Chaos Hub (private control plane) | Internal | `cas://sha256/<64hex>` sealer, PII redactor, `SARIF 2.1.0`, AG-UI SSE |
| `09/10` | `CSK-CVR-E1` | `AutomatestHQ/chaos-vr` | `#174` | Dual-Path PlayStation VR Governor (`<= 4,740 MiB` relay + Android `VirtualDisplay`) |
| `09a/10` | `CSK-CVR-S1` | `AutomatestHQ/chaos-vr` | `#175` | 6-profile `0.15` radial deadzone, DS2 `0x73`, `PS2X_INPUT_SCRIPT`, `180 ms` / `2,200 ms` Back toast |
| `09b/10` | `CSK-CVR-S2` | `AutomatestHQ/chaos-vr` | `#176` | VMC read-only superblock, `O_NOFOLLOW` `.psu`, 3-way conflict-preserving sync, widescreen solver |
| `10/10` | `CSK-DOC-E1` | `AutomatestHQ/docs` | `#1589` | Guide + paired `860x360` Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 5. Wave CSK Contract Example

```json
{
  "wave": "CSK",
  "rules": ["CSK01", "CSK02", "CSK03", "CSK04", "CSK05", "CSK06", "CSK07", "CSK08", "CSK09", "CSK10", "CSK11", "CSK12"],
  "zeroRomMagicFirewall": ["CD001", "MComprHD", "CISO", "ZISO", "\\x7fELF", ".irx", "TIM2", "VAGp", "AFS\\x00"],
  "spdxFirewall": {
    "externalBoundaryOnly": [
      { "repo": "ran-j/PS2Recomp", "license": "GPL-3.0" },
      { "repo": "PCSX2/pcsx2", "license": "GPL-3.0" },
      { "repo": "chiaki-ng/chiaki-ng", "license": "AGPL-3.0" }
    ]
  },
  "integrity": {
    "dualCrc": ["crc32_std", "crc_pnach"],
    "pathFlags": ["O_NOFOLLOW", "os.path.realpath"],
    "maxApprovals": 1
  },
  "vrGovernor": {
    "workstationRelayVramCapMiB": 4740,
    "androidVirtualDisplayAsyncAtwFrameHold": true,
    "refreshHz": [72, 90, 120],
    "hudFocalM": 1.75,
    "maxDisparityDeg": 1.45,
    "maxSplDba": 82.0
  },
  "inputAndSaves": {
    "profiles": 6,
    "radialDeadzone": 0.15,
    "ds2PacketMode": "0x73",
    "replayScriptEnv": "PS2X_INPUT_SCRIPT",
    "backDedupMs": 180,
    "exitToastMs": 2200,
    "vmcSuperblockReadOnly": true,
    "vmcSync": "three_way_conflict_preserving"
  }
}
```

## Related

- [Chaos VR Architecture](/chaos/vr/architecture)
- [Chaos VR Navigation, Diagnostics & Test Pyramid](/chaos/agents/chaos-vr-navigation-diagnostics-and-test-pyramid)
- [Chaos VR Omni Experiences & Minecraft Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Chaos VR Realtime Cinema Media Core](/chaos/agents/chaos-vr-realtime-cinema-media-core)
