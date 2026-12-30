# Chaos VR Quick Start, Android APK and Zero-Xcode iOS xtool Install

Step-by-step setup for Chaos VR using scripts/install_and_sign.py across Linux, macOS, and Windows/WSL2 for the Workstation Companion Baker, signed Android APK, and zero-Xcode iOS .ipa via xtool.

Canonical HTML: https://docs.automatest.org/chaos/vr/quickstart
Hub Index: https://docs.automatest.org/llms.txt

# Chaos VR quick start and signing

Chaos VR ships a single interactive and scriptable installer at `scripts/install_and_sign.py` that provisions the Workstation Companion Baker, builds or signs the Android APK (`adb install -r`), and installs the SHA-256-verified iOS 17+ `.ipa` via `xtool` (`xtool auth && xtool install <ipa>`) with zero Apple `Xcode.xip` requirement.

## Prerequisites

- **Git** and **Python 3.10+** on Linux, macOS, or Windows (native PowerShell or WSL2).
- **Android target**: USB debugging enabled and `adb` available in `PATH` (`API 29-35`, `arm64-v8a`).
- **iOS 17+ target (`xtool`)**: `xtool` installed on Linux, macOS, or WSL2. On Windows with WSL2, attach the iPhone over USB with `usbipd-win` (`usbipd attach --wsl --busid <ID>`) or forward `USBMUXD_SOCKET_ADDRESS`.
- **Workstation Companion Baker (optional)**: GPU workstation with FFmpeg and Python virtual environment for offline `.cvr3d` depth-mesh sidecars.

## Step 1: Dry-run environment preflight

Run `--dry-run --json` first so the script checks tool availability and reports missing prerequisites without writing files or touching connected phones:

```bash
git clone https://github.com/AutomatestHQ/chaos-vr.git
cd chaos-vr
python3 scripts/install_and_sign.py --dry-run --json
```

On Windows PowerShell:

```powershell
$ErrorActionPreference = 'Stop'
git clone https://github.com/AutomatestHQ/chaos-vr.git
if ($LASTEXITCODE -eq 0) {
  Set-Location chaos-vr
  if (Get-Command py -ErrorAction SilentlyContinue) {
    py -3 scripts/install_and_sign.py --dry-run --json
  } else {
    python scripts/install_and_sign.py --dry-run --json
  }
}
```

## Step 2: Interactive or scripted installation

Launch the interactive menu (or pass `--non-interactive` for automated provisioning):

```bash
python3 scripts/install_and_sign.py
```

| Menu Option | Target Component | Transport / Tool |
| :---: | :--- | :--- |
| `[1]` | **Workstation Companion Baker** | Local Python environment + FFmpeg `.cvr3d` depth sidecar encoder |
| `[2]` | **Signed Android APK** | Gradle / release signing + `adb install -r` |
| `[3]` | **Signed iOS `.ipa` (`ios-player/`)** | `xtool auth` + SHA-256 verification + `xtool install <ipa>` (zero `Xcode.xip`) |
| `[4]` | **Companion Baker + Android APK** | Combined desktop baker and Android headset setup |
| `[5]` | **All Targets** | Companion Baker + Android APK + iOS `.ipa` |

Wrapper scripts `./scripts/install_companion_and_mobile.sh` (POSIX) and `.\scripts\install_companion_and_mobile.ps1` (PowerShell) forward arguments directly to `scripts/install_and_sign.py`.

## Step 3: Verify iOS zero-Xcode sideload contract

The SwiftPM `ios-player/` package builds native `DTPlatformName=iphoneos` `.ipa` artifacts without requiring `Xcode.xip`:

```bash
xtool auth
xtool install dist/chaos-vr-ios.ipa
```

Keystore passwords, signing keys, and Apple developer session tokens stay strictly local on the operator machine and are never written into git-tracked files.

## Related

- [Chaos VR Overview](/chaos/vr/)
- [Chaos VR Architecture (`ADR-001`..`ADR-007`)](/chaos/vr/architecture)
- [Chaos VR COPPA Kid Safety and Dad Co-Pilot](/chaos/vr/kid-safety-and-copilot)
- [iOS and macOS Fleet and Zero-Mac CI](/chaos/guides/ios-and-macos-fleet-and-zeromac-ci)
