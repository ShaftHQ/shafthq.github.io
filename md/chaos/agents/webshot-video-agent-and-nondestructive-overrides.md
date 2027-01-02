# WebShot Video Agent & Non-Destructive Overrides (Wave OPF)

Clean-room Wave OPF WebShot protocol governing integer frame snapping, fleet memory governors, two-pass shuffled determinism, Arabic-safe overrides, .cube LUT scopes, loudness mastering, and single-approval loopback security.

Canonical HTML: https://docs.automatest.org/chaos/agents/webshot-video-agent-and-nondestructive-overrides
Hub Index: https://docs.automatest.org/llms.txt

# WebShot Video Agent & Non-Destructive Overrides

Wave `OPF` adopts deterministic frame-level HTML/Web rendering patterns under the clean-room **WebShot** protocol audited from `openfilm/openfilm` (`v0.6.4 @ ac2db1e1910b` / `main @ 1fb1b90e7dac`, `0` copied lines). It enforces a 9-axis SPDX and trademark firewall, integer frame snapping, bounded fleet memory budgets, Arabic-safe semantic overrides, `.cube` Rec.709 color scopes, `-1.5 dBTP` loudness mastering, and single-approval loopback security (`MAX_APPROVALS = 1`) with `+0 B` growth to `src/css/tokens.css` (`2,965 B`) and `+0 B` L1 budget growth (`7,083 B`).

:::info Status
Wave `OPF` WebShot protocol contracts, fleet memory governors, shuffled determinism checks, Arabic-safe semantic overrides, LUT scopes, and loopback security fences are tracked in upstream epics [`AutomatestHQ/chaos-engine#1571`](https://github.com/AutomatestHQ/chaos-engine/issues/1571), [`AutomatestHQ/chaos-cut#202`](https://github.com/AutomatestHQ/chaos-cut/issues/202), [`AutomatestHQ/chaos-cut#203`](https://github.com/AutomatestHQ/chaos-cut/issues/203), [`AutomatestHQ/chaos-cut#204`](https://github.com/AutomatestHQ/chaos-cut/issues/204), [`AutomatestHQ/chaos-control#466`](https://github.com/AutomatestHQ/chaos-control/issues/466), [`AutomatestHQ/shaft#8938`](https://github.com/AutomatestHQ/shaft/issues/8938), [`AutomatestHQ/chaos-terminal#414`](https://github.com/AutomatestHQ/chaos-terminal/issues/414), [`AutomatestHQ/automatest-brain#233`](https://github.com/AutomatestHQ/automatest-brain/issues/233), [`AutomatestHQ/omg-brain#139`](https://github.com/AutomatestHQ/omg-brain/issues/139), and [`AutomatestHQ/chaos-vr#180`](https://github.com/AutomatestHQ/chaos-vr/issues/180). Private control-plane (`Chaos Hub`) and storefront (`Automatest Web`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/webshot-video-agent-architecture-light.svg"
    alt="Wave OPF Clean-Room WebShot Video Agent Architecture (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/webshot-video-agent-architecture-dark.svg"
    alt="Wave OPF Clean-Room WebShot Video Agent Architecture (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave OPF 9-axis SPDX firewall, integer frame snapping and fleet governor, Arabic-safe non-destructive overrides, Rec.709 LUT scopes, and single-approval loopback security (CLS = 0.000).</figcaption>
</figure>

## 1. Nine-Axis SPDX, Trademark & Supply-Chain Firewall

| Axis | Upstream Component / Evidence | License / Risk | Wave `OPF` Disposition |
| :--- | :--- | :--- | :--- |
| 1 | `LICENSE:1-21` (core repo) | `MIT` | Protocol concepts studied clean-room; `0` lines copied. |
| 2 | `TRADEMARK.md:15-21` (OpenFilm brand/domain) | Reserved trademark | **HARD-FIREWALLED**: renamed internally to `WebShot` / `Wave OPF`. |
| 3 | `@blocknote/*` `0.57.0` | `MPL-2.0` copyleft | **HARD-FIREWALLED**: `+0` runtime dependencies added. |
| 4 | `elkjs` `0.12.2` | `EPL-2.0` copyleft | **HARD-FIREWALLED**: `+0` runtime dependencies added. |
| 5 | `library/voices/` & `library/pairs/` | Uncleared bundled media | **HARD-FIREWALLED**: excluded completely. |
| 6 | `SenseVoiceSmall` | `FunASR Model License v1.1` | **HARD-FIREWALLED**: not adopted. |
| 7 | `@anthropic-ai/claude-agent-sdk` | Vendor SDK lock-in | **HARD-FIREWALLED**: provider-neutral runtime enforced. |
| 8 | Community Registry & CJK font bundles (`Smiley Sans`, `ZCOOL KuaiLe`) | Unverified code / font drift | **HARD-FIREWALLED**: `Caliber Duo v1.0.0` locked. |
| 9 | Unpinned `npx -y openfilm@latest` & `openfilm.dev` telemetry | Supply-chain & egress leak | **HARD-FIREWALLED**: SSRF/telemetry fence active. |

## 2. Core Engineering Contracts (`#964`, `#966`, `#970`, `#982`, `#1002`)

1. **Integer Frame Snapping (`#964`)**: Replaces IEEE-754 floating-point cuts with `round(t * fps)` to eliminate `1 ms` black-frame gaps across clip concatenation boundaries.
2. **Fleet Memory Governor (`#1002`)**: Caps `cloud_vm_cpu` to `2` workers and `0` WebGL contexts, and caps the shared 6 GB GPU workstation (`shared_gpu_workstation`) to `<= 4,740 MiB` VRAM, `>= 7,680 MiB` RAM headroom, and `<= 8` WebGL contexts to prevent `earlyoom` starvation.
3. **Two-Pass Shuffled Determinism Prover (`#966`) & 6 QA Gates**: Awaits full media readiness across two shuffled frame passes, then checks WCAG AA contrast (`>= 4.5:1`), clause hold (`>= round(0.40 * fps)`), symmetric safe zone `[72..1008]x[339..1581]`, companion right-rail clearance (`x <= 772`), persistent cut-text, and WebGL black-frame absence.
4. **Arabic-Safe Non-Destructive Overrides**: Eliminates UTF-16 slicing defects with Arabic cursive word locking, harakat grapheme clustering, `<bdi dir="ltr">` BiDi isolation, and SHA-256 semantic anchor drift detection (fail-closed on text node reordering).
5. **Trilinear `.cube` 3D LUT, Rec.709 Scopes & Loudness (`#970`, `#982`)**: Computes trilinear `.cube` grading with Luma Waveform, RGB Parade, and CbCr Vectorscope diagnostics; preserves FCPXML `1.10` `adjust-blend` opacity; masters audio to `-14.0 +/- 0.25 LUFS` and `<= -1.5 dBTP` via `sidechaincompress` and `-protocol_whitelist file,pipe`.
6. **OS Keychain, Header-Only HMAC Auth & `MAX_APPROVALS = 1`**: Bans plaintext `providers.json` and `?key=` URL query secrets; requires OS keychain storage, header-only constant-time `hmac.compare_digest` loopback auth, SSRF/telemetry fencing, and single-use `MAX_APPROVALS = 1` leases for paid generation.

## 3. Ecosystem Spoke Matrix (11 Components, 13 Tickets, 35-Edge DAG)

| Slot | Ticket | Component / Repository | Enforced Wave `OPF` Contract |
| :--- | :--- | :--- | :--- |
| `01/11` | `OPF-CE-E1` | `AutomatestHQ/chaos-engine` | `round(t * fps)` snapping (`#964`), fleet memory governor (`#1002`), 9-axis SPDX firewall |
| `02/11` | `OPF-CUT-E1` | `AutomatestHQ/chaos-cut` | Two-pass shuffled determinism prover (`#966`) + 6 visual QA gates |
| `02a/11` | `OPF-CUT-S1` | `AutomatestHQ/chaos-cut` | Arabic cursive word lock, harakat clustering, `<bdi dir="ltr">`, SHA-256 anchor drift |
| `02b/11` | `OPF-CUT-S2` | `AutomatestHQ/chaos-cut` | Trilinear `.cube` 3D LUT, Rec.709 scopes, FCPXML `1.10` `adjust-blend`, `-14.0 LUFS` / `-1.5 dBTP` |
| `03/11` | `OPF-CTL-E1` | `AutomatestHQ/chaos-control` | OS keychain policy, header-only `hmac.compare_digest` auth, SSRF fence, `MAX_APPROVALS = 1` |
| `04/11` | `OPF-SHF-E1` | `AutomatestHQ/shaft` | Pure-JDK 17 WebShot determinism, safe-zone, and Arabic override oracle |
| `05/11` | `OPF-CT-E1` | `AutomatestHQ/chaos-terminal` | Fleet memory and lease status HUD projection |
| `06/11` | `OPF-ATB-E1` | `AutomatestHQ/automatest-brain` | Course slide safe-zone and Arabic override integration |
| `07/11` | `OPF-OMG-E1` | `AutomatestHQ/omg-brain` | Short safe-zone (`x <= 772`), LUT scope, and loudness integration |
| `08/11` | `OPF-HUB-E1` | Chaos Hub (private control plane) | CAS pointer streaming and sealed WebShot telemetry events |
| `09/11` | `OPF-CVR-E1` | `AutomatestHQ/chaos-vr` | Spatial preview framing within `<= 4,740 MiB` VRAM fence |
| `10/11` | `OPF-WEB-E1` | Automatest Web (public storefront) | Zero-CLS hero stage and `Caliber Duo v1.0.0` font lock |
| `11/11` | `OPF-DOC-E1` | `AutomatestHQ/docs` | Canonical MDX guide + dual-theme Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 4. Wave OPF Contract Example

```json
{
  "wave": "OPF",
  "protocol": "WebShot",
  "upstreamAudit": {
    "repo": "openfilm/openfilm",
    "tag": "v0.6.4",
    "tagCommit": "ac2db1e1910bd7066c45641f7ca7911e53d52171",
    "mainCommit": "1fb1b90e7dac3e56f49f4c701f853b3d2a97fe21",
    "copiedLines": 0,
    "spdxAxes": 9
  },
  "frameSnapping": "round(t * fps)",
  "fleetGovernor": {
    "cloud_vm_cpu": { "maxWorkers": 2, "maxWebglContexts": 0 },
    "shared_gpu_workstation": { "maxVramMiB": 4740, "minRamHeadroomMiB": 7680, "maxWebglContexts": 8 }
  },
  "qaGates": {
    "shuffledTwoPassDeterminism": true,
    "minContrastRatio": 4.5,
    "minHoldFramesFormula": "round(0.40 * fps)",
    "safeZone": { "x": [72, 1008], "y": [339, 1581], "companionMaxX": 772 },
    "persistentCutText": true,
    "webglBlackFrameCheck": true
  },
  "arabicOverrides": {
    "cursiveWordLock": true,
    "harakatClustering": true,
    "bidiTag": "<bdi dir=\"ltr\">",
    "semanticAnchorHash": "SHA-256"
  },
  "colorAndAudio": {
    "lut": "trilinear .cube 3D",
    "scopes": ["Rec.709 Luma Waveform", "RGB Parade", "CbCr Vectorscope"],
    "fcpxmlVersion": "1.10",
    "fcpxmlOpacityElement": "adjust-blend",
    "targetLufs": -14.0,
    "toleranceLufs": 0.25,
    "maxTruePeakDbtp": -1.5,
    "duckFilter": "sidechaincompress",
    "protocolWhitelist": "file,pipe"
  },
  "security": {
    "secretStorage": "OS keychain",
    "loopbackAuth": "header-only hmac.compare_digest",
    "ssrfTelemetryFence": true,
    "maxApprovals": 1
  }
}
```

## Related

- [Chaos Cut Studio Overview](/chaos/studio/chaos-cut-overview)
- [Queryable Render Gates & Review Loop](/chaos/agents/queryable-render-gates-and-review-loop)
- [SFX Sync & AV Verification](/chaos/guides/sfx-sync-and-av-verification)
- [Chaos Control Fleet Mesh & Shared Remote UI](/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui)
- [Chaos Terminal Guide](/chaos/guides/chaosterminal)
