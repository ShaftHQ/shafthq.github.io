# Non-root Android 14-16 VirtualDisplay and chunked Binder IPC

Progressive API 31-36 VirtualDisplay flag negotiation, detached client-death orphan reaping, 256 KiB framed Binder IPC, FLAG_SECURE classification, and PG16 compatibility governance.

Canonical HTML: https://docs.automatest.org/chaos/guides/android-offscreen-virtualdisplay-architecture
Hub Index: https://docs.automatest.org/llms.txt

The `[SCS-*]` off-screen mobile architecture enables non-root background Android 14–16 automation across **ChaosControl**, **SHAFT**, **ChaosHub**, and **ChaosEngine** (`0` upstream source lines copied). It neutralizes API 34–36 `ADD_TRUSTED_DISPLAY` exceptions, orphaned virtual displays after `SIGKILL`, `1 MB` Binder `TransactionTooLargeException` drops, and `FLAG_SECURE` blackout misclassifications.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/scs-android-virtualdisplay-binder-light.svg"
    alt="SCS Non-Root Android 14-16 Off-Screen VirtualDisplay, Watchdog Reaping, and 256 KiB Chunked Binder IPC (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/scs-android-virtualdisplay-binder-dark.svg"
    alt="SCS Non-Root Android 14-16 Off-Screen VirtualDisplay, Watchdog Reaping, and 256 KiB Chunked Binder IPC (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Progressive API 31–36 VirtualDisplay Flag Ladder

Android 14 (`API 34`) retired `SurfaceControl.createDisplay` in favor of `DisplayManager.createVirtualDisplay`, while Android 15–16 tightened `ADD_TRUSTED_DISPLAY` checks on trusted and own-display-group flags. `AutomatestHQ/chaos-control` handles this cleanly in `android-app/src/main/java/org/automatest/chaoscontrol/VirtualDisplayFlagNegotiator.java`:

| Ladder Rung | SDK Eligibility | Flag Combination | Fallback Trigger |
| :---: | :---: | :--- | :--- |
| `0` | `API >= 34` | `baseFlags(sdk) \| FLAG_TRUSTED \| FLAG_OWN_DISPLAY_GROUP \| FLAG_ALWAYS_UNLOCKED \| FLAG_OWN_FOCUS \| FLAG_STEAL_TOP_FOCUS_DISABLED` | `SecurityException` (`TRUSTED_DISPLAY_DENIED` / `SECURITY_DENIED`) |
| `1` | `API >= 33` | `baseFlags(sdk) \| FLAG_TRUSTED \| FLAG_OWN_DISPLAY_GROUP \| FLAG_ALWAYS_UNLOCKED` | `SecurityException` |
| `2` | `API >= 33` | `baseFlags(sdk) \| FLAG_TRUSTED` | `SecurityException` |
| `3` | `API >= 31` | `FLAG_PUBLIC \| FLAG_OWN_CONTENT_ONLY \| FLAG_SUPPORTS_TOUCH \| FLAG_ROTATES_WITH_CONTENT \| FLAG_DESTROY_CONTENT_ON_REMOVAL` (`+ FLAG_TOUCH_FEEDBACK_DISABLED` on `API >= 33`) | Raises `NegotiationException(NO_VIRTUAL_DISPLAY)` |

- **Android 16 idle-display keepalive**: `needsIdleKeepalive(sdk, trusted)` returns `true` for `sdk >= 36 || trusted` so untrusted Android 16 virtual displays do not stall on idle frames.
- **`FLAG_SECURE` blackout classification (zero Display 0 fallback)**: `classifyFrame(argb, width, height)` samples the frame and returns `SECURE_SURFACE_PROTECTED` when all sampled pixels are near-black (`<= 8` per RGB channel) rather than silently stealing foreground Display 0.

## 2. Detached Client-Death Watchdog and SHAFT Preflight Doctor

Because the Shizuku `uid 2000` user service outlives the client app process, an abrupt `SIGKILL` or ADB disconnect can strand `chaos-vd-*` virtual displays and modified IME settings. Two layers close that lifecycle gap:

- **`VirtualDisplayWatchdog.java` (`AutomatestHQ/chaos-control`)**:
  - Names managed displays with `NAME_PREFIX = "chaos-vd-"` and detects leaked peer displays on startup via `orphanSweep(displays, owned)`.
  - Tracks the active requesting PID via `noteClient(pid)` and probes liveness (`Os.kill(pid, 0)`) on every `tick(hasDisplays)`.
  - When the client dies, `onClientEof()` runs atomically once: restores the IME policy inside a `try` block and unconditionally releases every virtual display inside `finally`.
- **`AndroidVirtualDisplayDoctor.java` (`AutomatestHQ/shaft`)**:
  - Pure-Java 25 preflight utility in `com.shaft.gui.internal.mobile` (broader Wave `SH-W6` integration tracked in open issue `AutomatestHQ/shaft#8569`).
  - `findOrphanVirtualDisplays(dumpsysDisplay)` extracts orphaned `mDisplayId=<id>` virtual display IDs from `adb shell dumpsys display`.
  - `negotiateFlags(int apiLevel)` returns an API-level `DisplayFlagPlan` dropping `VIRTUAL_DISPLAY_FLAG_PUBLIC` on `API >= 34` in favor of `VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY|VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR`.
  - `isFlagSecureBlackFrame(BufferedImage, dumpsysWindow)` correlates `FLAG_SECURE` window declarations with uniformly black captured frames.

```java
import com.shaft.gui.internal.mobile.AndroidVirtualDisplayDoctor;

var plan = AndroidVirtualDisplayDoctor.negotiateFlags(35);
// plan.recommendedFlags() => "VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY|VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR"

var orphans = AndroidVirtualDisplayDoctor.findOrphanVirtualDisplays(dumpsysDisplayOutput);
boolean secureBlank = AndroidVirtualDisplayDoctor.isFlagSecureBlackFrame(frameImage, dumpsysWindowOutput);
```

## 3. 256 KiB Chunked Binder IPC and Rebind Backoff

Android Binder enforces a shared `1 MB` per-process transaction buffer; sending an unchunked accessibility hierarchy or PNG screenshot throws `TransactionTooLargeException`. `ShizukuBinderTransport.java` (`AutomatestHQ/chaos-control`) frames every large payload:

| Parameter / Symbol | Contract Value | Purpose |
| :--- | :--- | :--- |
| `MAX_DATA_BYTES` | `262,144` (`256 KiB`) | Keeps each Binder transaction well below the `1 MB` process buffer |
| `HEADER_BYTES` / `MAGIC` / `VERSION` | `20 B` / `0x4342` (`CB`) / `1` | Carries `msgId`, `seq`, `total`, `len`, and whole-payload `CRC32` |
| `MAX_FRAMES` | `64` (`<= 16 MiB` total) | Bounds memory per reassembled message in `Reassembler` |
| `backoffMs(attempt)` | `250 ms * 2^attempt`, cap `4,000 ms` | Rebinds via `RebindState` strictly below Shizuku's `5 s` `CountDownLatch` timeout (`#475`) |
| `classifyError(Throwable)` | `TRANSACTION_TOO_LARGE`, `BINDER_DIED`, `SELINUX_DENIED`, `SHIZUKU_TIMEOUT` | Surfaces Android 16 SELinux `UserService` denials (`#2633`) explicitly |

## 4. PG16 Compatibility Matrix and Supply-Chain Pins

- **Control-plane compatibility registry (`MohabMohie/chaos-hub`)**: migration `017_browser_sandbox_selector_mobile_registries.sql` creates `mobile_bridge_compat_entries` (`FORCE ROW LEVEL SECURITY` scoped by `org_id`) storing verified per-OEM `(sdk_int, manufacturer, rom_family)` combinations with `CHECK (sdk_int BETWEEN 31 AND 40)`, `CHECK (binder_chunk_bytes > 0 AND binder_chunk_bytes <= 262144)`, and a 64-hex `helper_apk_sha256` digest pin.
- **Static security rules (`AutomatestHQ/chaos-engine`)**: `scripts/security/ce_sc12_supply_chain_lint.py` blocks `FLAG_SECURE` bypass attempts (`SC12-FLAG-SECURE`), rejects unofficial `shizuku*.apk` / `scrcpy-server*` download mirrors (`SC12-MOBILE-MIRROR`, allowing only `RikkaApps/Shizuku/releases/` and `Genymobile/scrcpy/releases/`), and requires a 64-hex SHA-256 digest pin alongside every release URL (`SC12-MOBILE-PIN`).

## Related

- [OculiX 4.0 WebGL visual gates, 3D QC, and 7-engine shot routing](/chaos/guides/oculix-webgl-3d-qc-and-shot-routing)
- [Multi-agent gateway security and mobile leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [Live desktop runbooks](/chaos/guides/live-desktop-runbooks)
- [SHAFT mobile testing reference](/shaft/testing/mobile)
