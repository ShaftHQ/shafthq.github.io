# SHAFT Live Dashboard and Unified Test Observability

Zero-extra-dependency local live test cockpit, flake analytics, hybrid quarantine, bilingual EN/AR RTL cohort matrix, and agent-native inspection for SHAFT.

Canonical HTML: https://docs.automatest.org/shaft/reporting/shaft-live-dashboard-and-observability
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT Live Dashboard and Unified Test Observability

The **SHAFT Live Dashboard** delivers real-time test observability directly from your project root with zero external SaaS dependencies and zero cloud telemetry egress. It pairs structured `events.ndjson` streaming and `quality-gate.json` verdicts with flake probability math, Pareto failure clustering, bilingual EN/AR RTL cohort matrices, and agent-native CLI inspection.

:::info Status
The Wave SDB live-cockpit contracts documented on this page (`SHAFT.Properties.dashboard()`, `ZeroDepLiveCockpitServer`, `events.ndjson`, `quality-gate.json`, `SELF_HEAL_RECEIPT`, and `shaft-cli dashboard inspect`) are tracked in upstream `AutomatestHQ/shaft` epics [`#8862`](https://github.com/AutomatestHQ/shaft/issues/8862)–[`#8865`](https://github.com/AutomatestHQ/shaft/issues/8865). For the currently shipped `shaft-dashboard` workspace and `shaft-dashboard.yaml` schema on `10.1.20270101`, see [Execution Dashboard (Caliber v2.1)](/shaft/guides/execution-dashboard).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    src="/img/shaft/shaft-live-dashboard-architecture-light.svg"
    alt="SHAFT Live Dashboard and Unified Test Observability Architecture (Light Theme)"
    className="caliber-only-light"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    src="/img/shaft/shaft-live-dashboard-architecture-dark.svg"
    alt="SHAFT Live Dashboard and Unified Test Observability Architecture (Dark Theme)"
    className="caliber-only-dark"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
</figure>

## 1. Configuration via `SHAFT.Properties.dashboard()`

All live dashboard settings live under `SHAFT.Properties.dashboard()` and can be configured via `src/main/resources/properties/dashboard.properties`, `-D` JVM flags, or `SHAFT_DASHBOARD_*` environment variables:

| Property | Default | Description |
| :--- | :--- | :--- |
| `dashboard.enabled` | `false` | Opt-in toggle for structured `events.ndjson` emission and live cockpit auto-start during test runs. |
| `dashboard.port` | `18765` | Local HTTP/SSE loopback port for `ZeroDepLiveCockpitServer` (`0` selects an ephemeral port recorded in `.shaft-dashboard/live-endpoint.json`). |
| `dashboard.bind` | `127.0.0.1` | Strict loopback bind address with `Host: <bind>:<actualPort>` validation (`HTTP 403` on port mismatch). |
| `dashboard.openBrowser` | `true` (`false` in CI) | Open the local dashboard automatically in the default browser on launch (`CI=true` forces `false`). |
| `dashboard.forceOpenInCi` | `false` | Explicit override to permit browser launch even when `CI=true` is detected. |
| `dashboard.liveStream` | `true` | Stream live test lifecycle events over Server-Sent Events (SSE) backed by a 4096-slot gap-signaling ring buffer. |
| `dashboard.keepAliveSeconds` | `120` (`0` in CI) | Keep the cockpit alive after suite completion for post-run inspection. |
| `dashboard.retentionRuns` | `30` | Bounded LRU count of historical run bundles retained locally for trend charts. |
| `dashboard.qualityGateEnabled` | `false` | Enforce `quality-gate.json` pass/fail verdict evaluation (fails closed on `executedTests == 0`). |
| `dashboard.quarantineEnabled` | `false` | Enable hybrid quarantine state transitions for confirmed flaky tests. |

## 2. Zero-Extra-Dependency Single-Command Launchers

Launch the dashboard from your project root using whichever workflow matches your environment:

```bash
# 1. Run tests with live dashboard enabled
mvn test -Ddashboard.enabled=true

# 2. Launch the zero-dependency cockpit server directly via Maven Exec
mvn test-compile org.codehaus.mojo:exec-maven-plugin:3.5.0:java \
  -Dexec.mainClass=com.shaft.dashboard.live.ZeroDepLiveCockpitServer

# 3. Start via the SHAFT Dashboard Maven plugin
mvn io.github.shafthq:shaft-dashboard-maven-plugin:start

# 4. Launch via SHAFT CLI
shaft-cli dashboard
```

## 3. Bilingual EN/AR RTL Cohort Matrix, `TOOL-001` Mobile Pre-Flight & `cid:` Digest Export

- **EN/AR RTL Cohort Matrix**: Aggregates pass/fail metrics side by side for `en-US` (`dir="ltr"`) and `ar-EG` (`dir="rtl"`) runs, normalizing Arabic-Indic (`U+0660..U+0669`) and Extended Arabic (`U+06F0..U+06F9`) counts while surfacing layout drift or mixed-script caption bounce issues (`bounce <= 0.08`).
- **`TOOL-001` Mobile Pre-Flight**: Validates `.apk`/`.aab` vs `ANDROID` and `.ipa`/`.app` vs `IOS` targets alongside connected Android VirtualDisplay readiness (canonical mobile alias `phone` and local workstation host) before consuming cloud seats, enforcing `MAX_APPROVALS = 1`.
- **Stakeholder `cid:` Email Export**: Generates offline HTML executive digests embedding charts and failure screenshots as `CWE-93`-sanitized inline `cid:` attachments (`90 MB` raw skip / `20 MB` SMTP trim cap) with zero external image URLs or tracking pixels.

## 4. Failure Clustering, Flake Math, Defect Rules & Hybrid Quarantine

### `errorFp` Pareto Clustering
Failures are normalized in O(L) time (stripping timestamps, UUIDs, and dynamic addresses) and hashed into deterministic 16-hex `errorFp` fingerprints (`SHA256(exceptionClass + "|" + scrubbedMsg + "|" + topUserFrames[0..4])[0:16]`). The cockpit ranks clusters in Pareto order so engineers fix the top recurring root cause first.

### Outage-Discounted EWMA + Beta(1, 19) Flake Probability
Flake probability combines two complementary signals:

- **Beta-Binomial Posterior**: Uses a conservative `Beta(1, 19)` prior (5% baseline prior mean):
  `p_flake = (1 + F_discounted) / (20 + N_discounted)`
- **Outage-Discounted EWMA**: Exponentially weights recent flip transitions (`alpha = 0.25`) while assigning `w_k = 0` (`INFRA_BURST_SUSPECTED`) when `N_k >= 10` and `F_k / N_k >= 0.40` so infrastructure outages do not artificially inflate test flakiness.

### Defect Classification Rules (`PB / AB / SI / ND / TI`)

| Code | Category | Typical Signal |
| :--- | :--- | :--- |
| `PB` | Product Bug | Deterministic assertion mismatch across retries and shards. |
| `AB` | Automation Bug | Locator drift, invalid test data, or unreviewed self-heal failure. |
| `SI` | System Issue | `INFRA_BURST_SUSPECTED`, network timeout, or container OOM. |
| `ND` | No Defect | Expected skip, gated feature flag, or approved maintenance window. |
| `TI` | To Investigate | New `errorFp` cluster awaiting first-line triage. |

### Hybrid Quarantine & LPT Shard Balancer
Tests exceeding flake thresholds transition automatically into `QUARANTINED` state (tracked in `quality-gate.json` and content-addressed via `cas://sha256/<64hex>`), with `10` consecutive clean passes driving auto-unquarantine to avoid quarantine rot. Shard scheduling uses **Longest Processing Time (LPT)** bin-packing to balance historical runtimes across parallel workers.

## 5. Time-Travel Step Trace Scrubber, `SELF_HEAL_RECEIPT` Audit Badges & Agent CLI

- **Time-Travel Step Trace Scrubber**: Step backward and forward through captured screenshots, DOM snapshots, Appium XML bounding boxes, HAR waterfalls, and `OperatingSystemMXBean` resource sparklines directly inside the local cockpit.
- **`SELF_HEAL_RECEIPT` Audit Badges**: Every autonomous locator or retry recovery emits an amber `SELF_HEAL_RECEIPT` badge. Unreviewed heals or assertions weakened below the Wave SKY 6-tier assertion floor block `PASS` verdicts until reviewed.
- **Agent-Native Inspection**: AI coding agents and CI gates inspect run state directly from disk without scraping HTML:

```bash
shaft-cli dashboard inspect --format json
shaft-cli dashboard inspect --cluster-top 5
shaft-cli dashboard inspect --unreviewed-heals
```

## Related

- [Execution Dashboard (Caliber v2.1)](/shaft/guides/execution-dashboard)
- [Architecture and reporting (Allure 3 & ExecutionSummary v2)](/shaft/guides/architecture-and-reporting)
- [SHAFT CLI command reference](/shaft/reference/cli-commands)
- [Properties & configuration reference](/shaft/reference/properties/)
