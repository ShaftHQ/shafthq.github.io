# Byte-Capped Video Shrink & SHAFT Evidence Pipeline

Clean-room Wave VSK two-pipeline architecture pairing Chaos Cut zero-copy GPU byte-cap proxies with SHAFT failure-window [-5s, +2s] test evidence compaction and ChaosByteCapBench 5-gate validation.

Canonical HTML: https://docs.automatest.org/chaos/agents/byte-capped-video-shrink-and-evidence-pipeline
Hub Index: https://docs.automatest.org/llms.txt

# Byte-Capped Video Shrink & SHAFT Evidence Pipeline

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/byte-capped-video-shrink-pipeline-light.svg"
    alt="Wave VSK Byte-Capped Video Shrink and SHAFT Evidence Pipeline (Light theme)"
    width="840"
    height="310"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/byte-capped-video-shrink-pipeline-dark.svg"
    alt="Wave VSK Byte-Capped Video Shrink and SHAFT Evidence Pipeline (Dark theme)"
    width="840"
    height="310"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

> **Provenance:** Clean-room Wave `VSK` design (`0` copied lines, `+0` third-party dependencies). Architectural inspiration from `KingMrock/video-shrink` (`MIT`, `v1.1.2` commit `bcdc27b291690ace5270cbf6fd3e10a4c6a51823`, `v1.1.1` commit `7a354d7947e86e6823813da6fb0e2b5dcb31e893`). `codeforreal1/compressO` (`AGPL-3.0`, commit `541e4ae02284de37f1cd74308040e4e3dadcb294`) is hard-firewalled and never copied.

## 1. Two-Pipeline Architecture

1. **Chaos Cut Studio Master -> Social & Preview Proxy:** Preserves audio (`-c:a copy`), normalizes frame timing to CFR (`-fps_mode cfr`), and writes the `moov` atom at head (`-movflags +faststart`) for instant browser playback.
2. **SHAFT Failure-Window Evidence Compaction:** Keeps native `1.0x` CFR clarity (`bppf >= 0.055`) across `[-5.0s, +2.0s]` around `failureTimestampMs` while accelerating green setup and idle waits, emitting an `evidence-time-map/v1` JSON remap manifest.

## 2. Channel Byte-Cap Profiles

| Channel Profile | Byte Cap | Target Resolution | FPS |
| :--- | :--- | :--- | :--- |
| Allure HTML Archive | `<= 15 MiB` | `1280x720` | `30` |
| GitHub PR / Check-Run Summary | `<= 9.5 MiB` | `1280x720` | `24` |
| Slack / Google Chat / Jira Webhook | `<= 7.5 MiB` | `960x540` | `24` |
| Mobile / Chaos Control Drive-Queue Relay | `<= 4.5 MiB` | `854x480` | `20` |

## 3. ChaosByteCapBench 5-Gate Receipt

```json
{
  "schema": "agui-bytecap-cas/v1",
  "gates": {
    "byte_cap_ok": true,
    "vmaf_ok": true,
    "ocr_recall_ok": true,
    "lufs_drift_ok": true,
    "codec_compat_ok": true
  }
}
```

## Related

- [Chaos Cut Overview](/chaos/studio/chaos-cut-overview)
- [Mobile Reference-Reel Video Task Pipeline](/chaos/guides/mobile-reference-reel-video-task-pipeline)
- [Caliber v2.1 Motion, 12-Component Kit & Chaos VR Marks](/chaos/guides/caliber-v2-1-motion-and-components)
