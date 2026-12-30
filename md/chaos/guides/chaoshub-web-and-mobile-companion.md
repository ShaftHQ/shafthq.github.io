# Chaos Hub Web & Mobile Companion Overview

Public architecture guide for the self-hosted Chaos Hub web console and Android API 35 / iOS 17+ mobile companion featuring Caliber v2.0 identity, secret-free chaoshub://pair QR enrollment, TLS 1.3 SPKI pinning, ES256 hardware signing, INV-03 zero-code approvals, and universal CalVer.

Canonical HTML: https://docs.automatest.org/chaos/guides/chaoshub-web-and-mobile-companion
Hub Index: https://docs.automatest.org/llms.txt

:::note Self-hosted enterprise companion architecture
Chaos Hub is distributed as a **self-hosted enterprise companion** targeting **Android API 35** (`minSdk 28`) and **iOS 17+**. It is not published on public consumer app stores; organizations build and distribute signed binaries internally against their own pinned TLS 1.3 endpoint.
:::

<figure className="caliber-lockup-frame">
  <img className="caliber-only-dark" src="/img/chaos/chaoshub-web-mobile-companion-dark.svg" alt="Chaos Hub web console, secret-free QR pairing, TLS 1.3 SPKI pinning, ES256 mobile signing, INV-03 zero-code approvals, and AG-UI 1.0 SSE replay architecture (dark theme)" width="840" height="310" style={{width: '100%', maxWidth: '840px', height: 'auto'}} />
  <img className="caliber-only-light" src="/img/chaos/chaoshub-web-mobile-companion-light.svg" alt="Chaos Hub web console, secret-free QR pairing, TLS 1.3 SPKI pinning, ES256 mobile signing, INV-03 zero-code approvals, and AG-UI 1.0 SSE replay architecture (light theme)" width="840" height="310" style={{width: '100%', maxWidth: '840px', height: 'auto'}} />
</figure>

## Caliber v2.0 Variant 1 identity and DayNight parity

Chaos Hub shares a unified token partition across the web console, Android app, and iOS app (`0%` `#005596`, `0%` `#00335C`, and `0%` retired legacy hexes):

- **Variant 1 emblem geometry (`data-geometry="caliber-v1"`):** Swept Stealth Obsidian (`#0F172A`) wings and Anodized Titanium (`#526378`) brow bevels docking around the Cyber Garnet (`#C4162A`) Cyber-Octagon and white connector pill on a Calm Canvas (`#FFFFFF`, `rx="220"`) square plate (`1024x1024` viewBox).
- **Platform icon derivatives:** Android ships lossless adaptive VectorDrawables scaled into the `66/108dp` safe zone (with an Android 13+ monochrome themed silhouette) plus legacy mipmaps (`48`–`192 px`); iOS ships an opaque `1024x1024` square `AppIcon-1024.png` asset so the OS squircle mask introduces no transparent corners.
- **Typography:** `Caliber Display` (`600`/`700`) for headings, `Caliber Text` (`400`/`500`) for UI prose, and `JetBrains Mono` (`tabular-nums`) for fingerprints, SHAs, and countdowns.
- **Light / Dark / System DayNight parity:** The web console supports a 3-way theme toggle with flash-free pre-paint initialization and dynamic `meta[name="theme-color"]` (`#FFFFFF` light / `#0F172A` dark), mirrored by Android `values`/`values-night` resources and iOS `CaliberTheme` persistence. QR pairing plates remain opaque `#FFFFFF` with `#0F172A` modules in both themes so cameras scan reliably in dark rooms.
- **Responsive shell & WCAG 2.2 AA / SC 1.4.11:** Layouts adapt across `360px` mobile, `768px` tablet, and `1024px+` desktop viewports with `>= 44px` interactive targets and zero horizontal overflow. Decorative dividers stay subtle (`#CBD5E1` light / `#475569` dark), while interactive control borders use high-contrast `--border-control` (`#64748B` light / `#94A3B8` dark, `>= 3.0:1`), and light warning text uses `#854D0E` (`>= 4.5:1`).

## Secret-free `chaoshub://pair` QR enrollment

A QR code is shoulder-surfable, camera-cached, and exposed to OS intent handlers. Chaos Hub therefore forbids placing any bearer token, OIDC JWT, bootstrap token, password, HMAC secret, or private key inside a pairing URI.

```text
chaoshub://pair?v=1&host=https%3A%2F%2Fhub.corp.internal%3A8443&spki=<43-char-b64url-sha256>&org=<org_slug>&alg=ES256&exp=<unix_ts>
```

| Parameter | Constraint |
| :--- | :--- |
| `v` | Literal `"1"` schema version. |
| `host` | `https://` origin only; rejects `http://`, userinfo, fragments, query strings, and non-origin paths. |
| `spki` | Unpadded 43-character URL-safe Base64 SHA-256 digest of the server TLS SubjectPublicKeyInfo (`^[A-Za-z0-9_-]{43}$`). |
| `org` | Validated organization slug (`^[a-z0-9][a-z0-9._-]{1,63}$`). |
| `alg` | `"ES256"` (hardware-enforced default on Android and iOS). |
| `exp` | Short Unix expiry window (`now + 300 s`); pairing modal auto-invalidates expired codes. |

Any unknown query parameter or token-like value fails closed on web, Android, and iOS parsers. The web console renders pairing codes via a zero-dependency inline SVG QR encoder (ISO/IEC 18004 byte mode, ECC-M), compatible with strict Content Security Policy (`default-src 'self'; img-src 'self' data:`) and air-gapped networks.

**Enrollment sequence:**

1. Scan the QR code (or paste the `chaoshub://pair` URI) and validate schema, HTTPS origin, SPKI format, `alg=ES256`, and expiry.
2. Connect over TLS 1.3 pinned to `spki` and authenticate the operator (`ADMIN` or `SECURITY_AUDITOR`) interactively via OIDC PKCE or a volatile credential stored strictly in hardware-backed Keystore/Keychain.
3. Generate a non-exportable `ES256` keypair on device and register only the public key (up to `20` active devices per principal).

## Transport security and `ES256` hardware signing

| Layer | Android API 35 (`minSdk 28`) | iOS 17+ |
| :--- | :--- | :--- |
| **Transport & pinning** | TLS 1.3, `cleartextTrafficPermitted="false"`, `allowBackup="false"`, isolated `AndroidCAStore` trust manager, constant-time SPKI SHA-256 pin check. | Ephemeral `URLSession` (`httpCookieStorage = nil`, `urlCache = nil`), `tlsMinimumSupportedProtocolVersion = .TLSv13`, ASN.1 SPKI prefix + constant-time SHA-256 pin check. |
| **Hardware signer** | `AndroidKeyStore` EC `secp256r1` (`ES256`) with StrongBox preference and TEE fallback; biometric/device-credential gating. Hardware-backed `Ed25519` is unavailable in `AndroidKeyStore`, so `ES256` is the universal mobile algorithm. | `CryptoKit` `SecureEnclave.P256.Signing.PrivateKey` (`ES256`) with biometry or user-presence access control and `WhenUnlockedThisDeviceOnly` key handle storage. |
| **Public key export** | SPKI DER bytes encoded as unpadded URL-safe Base64. | Uncompressed 65-byte SEC1 (`x963Representation`) encoded as unpadded URL-safe Base64. |
| **Offline diagnostics** | Redacted exception-class labels only (no tokens, URIs, or secrets). | Redacted error labels only (no tokens, URIs, or secrets). |

### Two distinct signing envelopes

The companion supports two hardware-signed envelopes whose Base64 encodings differ by design:

- **Gate approval decision envelope:** Signs the ASCII bytes of the unpadded URL-safe Base64 (`RFC 4648 §5`) `payload_b64` string and submits unpadded URL-safe Base64 `sig_b64` (accepting 64-byte IEEE P1363 `r||s` or ASN.1 DER). Freshness enforces a `300 s` TTL and `<= 30 s` future clock skew; server verification checks signature first, then expiry, revocation, and atomic single-use nonce consumption.
- **AG-UI interrupt resume envelope:** Signs the UTF-8 canonical pipe-delimited `chaoshub-agui-resume-v1|...` preimage and submits **standard padded Base64 (`RFC 4648 §4`)** `signatureB64` with a `<= 300 s` TTL.

## Zero-code approvals (`INV-03`) and AG-UI SSE streaming

- **Diff-free approval surface (`INV-03`):** Cards show only `gate_type` (`TWO_STRIKE`, `RELEASE_GATE`, `BUDGET_OVERRIDE`), `repo_slug`, 8-character `commit_sha`, sanitized zero-code `summary_text`, live countdown, and approval ID copy action. Raw source diffs, code previews, and stdout/stderr logs never appear in the approval UI.
- **Single-approval lock (`MAX_APPROVALS = 1`):** `MID_RUN_APPROVALS_ALLOWED = 0`. Once a resume or approval decision is in flight, duplicate submit controls lock immediately until the server responds.
- **Hardened SSE streaming:** Streams run over `fetch()` / native byte streams with `Authorization: Bearer` headers (never `?token=` query parameters), `15 s` keepalive tolerance, `256 KiB` maximum frame cap, bounded exponential backoff reconnect using `Last-Event-ID`, and automatic `STATE_SNAPSHOT` resync on `ETag` mismatch.

## Seven-screen mobile parity

Both native companions expose identical workflows across seven screens:

| # | Screen | Responsibility |
| :--- | :--- | :--- |
| 1 | **Pair & Enroll** | QR scan or manual `chaoshub://pair` URI paste, strict secret rejection, SPKI display, interactive auth, `ES256` registration. |
| 2 | **Overview & License** | Control-plane health, license mode badge (`ACTIVE`/`GRACE`/`READ_ONLY`), 30-day active human seats, pending count. |
| 3 | **Pending Approvals Queue** | Paginated zero-code queue with gate-type pills, `INV-03` badge, and live `300 s` countdowns. |
| 4 | **Approval Detail & Sign** | Diff-free `INV-03` summary and biometric-gated `ALLOW` / `REJECT` signing under `MAX_APPROVALS = 1`. |
| 5 | **Live AG-UI Stream** | SSE event feed, `Last-Event-ID` reconnect indicator, and hardware-signed interrupt resume sheet. |
| 6 | **Registered Devices** | Active/revoked device list with truncated SHA-256 `pubkey_fp` and two-step revoke confirmation. |
| 7 | **Settings & Diagnostics** | Light/Dark/System DayNight selector, pinned SPKI fingerprint, StrongBox/TEE or Secure Enclave status, CalVer version, redacted diagnostics. |

## Universal CalVer (`MAJOR = 1`) and platform verification

Both companions adopt Universal CalVer with `MAJOR = 1`:

- **Version string:** `1.<YYYYMMDD>.<INDEX>` using the UTC commit date and a 0-based daily index (`.0` for the first release commit of the day).
- **Monotonic build code:** `1 * 100_000_000 + (date - 2026-01-01).days * 1_000 + INDEX` (invertible and strictly `<= 2_100_000_000`).
- **Build verification:** Android packaging validates package ID, `versionCode`, `versionName`, and `targetSdkVersion` (`35`) with `aapt2 dump badging` before returning success. On Linux CI runners without a macOS toolchain, iOS runs an explicit structural, token, icon, and contract parity gate (never faking Swift compilation); full `swift test` and XcodeGen builds run opt-in on macOS runners.

## Public product walkthrough showcase

This public showcase summarizes the end-to-end operator journey across the self-hosted web console and native mobile companion without exposing private deployment endpoints, pinned SPKI digests, personal device names, or internal sealing procedures.

<RedactedVideoShowcase
  title="Chaos Hub Web Console & Mobile Companion Walkthrough"
  subtitle="End-to-end Caliber v2.0 tour covering DayNight parity, secret-free chaoshub://pair QR enrollment, TLS 1.3 SPKI pinning, biometric ES256 hardware signing, INV-03 zero-code approvals, and AG-UI 1.0 SSE replay."
  redactionStatus="pending-owner-signoff"
  captionsNote="Closed captions and structured stage summaries cover every operator decision point. All hostnames, fingerprints, and device labels shown in public materials are synthetic placeholders."
  boundaryNote="Internal operations runbooks, sealing checklists, and deployment procedures remain strictly private to the self-hosted Chaos Hub repository and are never linked or excerpted on docs.automatest.org."
  chapters={[
    {
      timecode: '01',
      title: 'Web Console & DayNight Shell',
      summary: 'Light, Dark, and System theme parity with Stealth Obsidian (#0F172A) dark surfaces, Calm Canvas (#FFFFFF) light plates, and WCAG 2.2 SC 1.4.11 interactive borders.',
    },
    {
      timecode: '02',
      title: 'Secret-Free QR Enrollment',
      summary: 'Inline SVG QR rendering of chaoshub://pair?v=1 URIs carrying only HTTPS origin, SPKI pin, org slug, ES256 algorithm, and 300 s expiry with zero bearer tokens.',
    },
    {
      timecode: '03',
      title: 'TLS 1.3 SPKI Pinning & Hardware Key Registration',
      summary: 'Pinned TLS 1.3 handshake followed by non-exportable Android Keystore or Apple Secure Enclave P-256 key generation and public-key enrollment.',
    },
    {
      timecode: '04',
      title: 'Zero-Code Approval Queue (INV-03)',
      summary: 'Diff-free approval cards displaying gate type, repository slug, 8-character commit SHA, sanitized summary, and live 300 s countdown.',
    },
    {
      timecode: '05',
      title: 'Biometric ES256 Decision Signing (MAX_APPROVALS = 1)',
      summary: 'Hardware-gated ALLOW/REJECT signing with immediate single-approval lock, replay-safe nonce verification, and zero raw source diffs.',
    },
    {
      timecode: '06',
      title: 'Live AG-UI 1.0 SSE Stream & Interrupt Resume',
      summary: 'Header-authenticated SSE feed with Last-Event-ID reconnect, 256 KiB frame cap, ETag STATE_SNAPSHOT resync, and signed interrupt resume.',
    },
    {
      timecode: '07',
      title: 'Device Revocation & Redacted Diagnostics',
      summary: 'Two-step hardware key revocation, truncated SHA-256 key fingerprints, CalVer build identity, and exception-class-only offline diagnostics.',
    },
  ]}
/>

## Related

- [Chaos Hub On-Prem v1.4 AG-UI 1.0 streaming guide](/chaos/guides/chaoshub-agui-streaming)
- [Multi-agent gateway security and mobile device leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [SHAFT Pulse Chaos Hub integration](/shaft/integrations/chaoshub-pulse)
