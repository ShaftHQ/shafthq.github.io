# Reporting

Learn about SHAFT Engine's built-in reports — Allure and Execution Summary — how to configure video recording and report behavior via properties, and how to add custom report messages and SHAFT.Report attachments.

Canonical HTML: https://shafthq.github.io/shaft/reference/reporting
Hub Index: https://shafthq.github.io/llms.txt

SHAFT Engine ships with two complementary report formats, each suited to a
different audience and workflow. You can enable or disable them independently
using [properties](/shaft/reference/properties/PropertyTypes).

---

## Report Types at a Glance

| Report | Best For | Default State |
|---|---|---|
| **Allure Report** | Deep debugging — step-by-step logs, screenshots, videos | ✅ Opens automatically after execution |
| **Execution Summary** | Quick supplemental feedback — fast, portable, no setup | ⚙️ Opt-in via property |

SHAFT-generated HTML report attachments use a shared SHAFT report theme across
execution summaries, performance reports, accessibility reports, locator health,
failure briefs, failure traces, and flake profiles. The same theme gives each
surface consistent headers, status chips, metric cards, table wrapping, and
dark-mode behavior whether opened directly or from Allure. The SHAFT offline
HTML theme and the injected Allure theme share one unified brand palette (light
and dark modes) to ensure consistent SHAFT branding across both standalone
reports and the Allure report.

---

## Allure Report

The **Allure Report** is the primary report in SHAFT. It opens automatically in your default browser at the end of every test run and provides a rich, single-file HTML report with:

- Step-by-step action logs with failure screenshots attached by default
- Video recordings (when enabled)
- Animated GIFs of browser sessions
- Test history and trend graphs across multiple runs
- Environment information and categories

### Source code attachments

Set `whenToAttachSourceCode` to attach the Java call site directly to an action
or validation step. The default is `Never`. Each enabled attachment shows the
relative source path, method, and up to five numbered lines: the executed line
plus two lines above and below. An arrow and a highlighted background identify
the active line. The surrounding lines provide context; they are not marked as
executed.

Choose one configuration method:

<Tabs groupId="PropertyTypes">
  <TabItem value="file-based" label="Properties file">

```properties title="src/main/resources/properties/Reporting.properties"
whenToAttachSourceCode=FailuresOnly
```

  </TabItem>
  <TabItem value="cli-based" label="Maven">

```bash
mvn test -DwhenToAttachSourceCode=FailuresOnly -Dallure.automaticallyOpen=false -DheadlessExecution=true
```

  </TabItem>
  <TabItem value="code-based" label="Java">

```java
SHAFT.Properties.reporting.set().whenToAttachSourceCode("FailuresOnly");
```

  </TabItem>
</Tabs>

| Value | Steps that receive an attachment |
| --- | --- |
| `Never` | None, including failures. This feature does not resolve source files. |
| `FailuresOnly` | Failed or broken actions and validations. Earlier successful steps remain unchanged if the test later fails. |
| `ValidationPointsOnly` | Successful and failed assertions/verifications, plus failed or broken actions. |
| `Always` | Every eligible executed action and validation, whether it passes or fails. |

Run the tests, open the Allure report, and expand an action or validation step.
Select its **Source code** attachment to preview the HTML or download the file.
The attachment contains selectable text and works without external assets.
Skipped steps, internal logging, and attachment-helper steps do not receive
source attachments.

This setting is independent of `evidenceLevel`: you do not need `CUSTOM`, and
profiles such as `FAST` or `FULL` do not override your choice. It is also separate
from `shaft.trace.includeCodeContext`, which controls source evidence inside
the failure trace. Setting `whenToAttachSourceCode=Never` does not remove code
context from other enabled artifacts.

Keep the matching Java source files on the test runner in standard Maven
source roots. The call site can be in a test, page object, or helper. When source
or line metadata is unavailable, the attachment shows the known location and
an explanation instead of failing the test. Several calls on one line share
that line number, and the fixed context window may not include an entire
multiline statement.

:::danger Source disclosure
Enable this attachment only when the report may include your source code.
SHAFT applies its existing source-secret redaction, but arbitrary hardcoded
secrets in surrounding lines may not be detected. Review the code and report
before sharing it.
:::

![Allure validation step showing five numbered Java source lines, with the executed line marked by an arrow and a yellow highlight.](/img/evidence/allure-source-code-attachment.png)

*A passing validation with `whenToAttachSourceCode=Always`, rendered in Allure Report 3.22.1.*

### Failure trace viewer

When a test fails, SHAFT attaches a failure trace viewer to Allure by default.
The viewer collects the ordered Selenium action timeline, exception and
stacktrace, source-code frame fallback, available page or native source
snapshot, locator health summary, and related artifacts without generating
heavy trace artifacts for passing tests.

Allure receives two complementary SHAFT trace attachments on failed tests:

- `shaft-trace.html`, a self-contained one-click viewer that embeds the trace
  data and references no sibling files
- `shaft-trace.zip`, the full-fidelity offline archive containing
  `shaft-trace.json`, `SHAFT Trace Report.html`, `shaft-network.har`, per-action
  screenshots, and the native Playwright trace ZIP when Playwright tracing is
  enabled and available

Open the direct HTML attachment for in-report debugging, or open `SHAFT Trace
Report.html` from the archive for the downloadable offline workflow. Neither
viewer needs an upload or sibling resource. The shared navigator combines two
range controls, **Show all**, and an action screenshot filmstrip. Select an
action from the filmstrip or action list to update the URL deep link and inspect
the same action and time range across the detail panels. Use Arrow Left and
Arrow Right while the filmstrip has focus to move between actions.

Use **Timeline** to review actions, validations, network exchanges, and console
messages in chronological order. Use **Comparison** to inspect the available
before-action DOM, action screenshot, and after-action DOM together. The
selected action also owns its exception, DOM snapshot, screenshot, and detail
data such as locator, parameters, result, and metadata. Trace-level **Source**,
**Snapshot**, **Locator Health**, **Observability**, **Environment**,
**Attachments**, **Test Log**, and **JSON** panels remain available beside that
selection. Missing screenshots or snapshots produce explicit empty states
instead of fabricated evidence.

Use **Network** and **Console** to filter, search, and sort the evidence inside
the selected range. Open a row's native **View request details** or **View
message details** button to read structured details. Untimed legacy entries
remain visible as `Unknown` and are not classified as inside the selected
range. Missing sortable values stay last in both sort directions.

Use **Mobile** to filter Appium trace actions by **App**, **Context**,
**Device**, **Logs**, **Performance**, **Recording**, or **Evidence**. The
**All** category also keeps unrecognized `mobile/*` categories visible as
**Other**, which preserves older and newer trace data without claiming support
that SHAFT did not record.

Use **Artifacts** to inspect the archive-relative path, kind, media type, and
status for every schema artifact. The schema and `index.json` carry the same
artifact references. Available entries and explicit omissions remain distinct;
omission reasons distinguish unavailable, unreadable, and oversized native
trace evidence, while traces with no artifact graph show a legacy empty state.
When a native Playwright trace is available, extract its archive-relative ZIP
entry and pass that entry to Playwright `show-trace`. SHAFT's cross-backend
timeline remains the canonical view.

### Browser and provider fidelity

Read parity as one investigation workflow, not identical browser internals.
Every supported browser writes the same bounded SHAFT archive and opens in the
same offline viewer. The evidence inside that archive depends on the active
automation backend and the protocol features exposed by the browser or remote
provider.

| Route | Browser proof | Evidence in the SHAFT viewer | Expected degradation |
|---|---|---|---|
| Playwright local | Native-trace acceptance runs on Chromium, Firefox, and WebKit. Chrome and Edge channels use the Chromium engine and also run the Playwright action suite. | SHAFT actions plus imported native actions, action logs and errors, before/input/after snapshots, console and network evidence, and the original native trace ZIP when it fits the artifact budget. | Native action source is shown when the trace contains a stack sidecar. When it does not, the action records `sourceStatus: unavailable` and explains why. |
| Selenium Chrome or Edge | WebDriver capture acceptance runs on Chromium; the regular browser suite also exercises Chrome and Edge. | SHAFT actions, screenshots, structural DOM snapshots, console, network, and WebSocket evidence exposed through CDP. | No Playwright-native action or trace ZIP is advertised. |
| Selenium Firefox or another WebDriver provider | The regular browser suite exercises Firefox, while unit contracts bind BiDi and unsupported-driver states. | SHAFT actions, screenshots, structural DOM snapshots, plus console or network evidence when the session exposes the required BiDi capability. | Missing protocol features produce an explicit warning or an absent evidence namespace. They do not fall back to a different test session or claim native Playwright fidelity. |
| Appium native or mobile web | Android and iOS evidence contracts exercise the mobile action namespaces and native source path. | Mobile actions, screenshots, bounded native source, device/context metadata, performance data, recording, and provider evidence when available. | Rejected, unreadable, unsupported, and oversized provider artifacts remain explicit omissions. |

Enable native Playwright tracing before you create the driver. Select
`chromium`, `firefox`, or `webkit` as the browser engine:

```properties title="src/main/resources/properties/custom.properties"
playwright.browserName=firefox
playwright.connectionMode=local
playwright.tracing.enabled=true
playwright.tracing.screenshots=true
playwright.tracing.snapshots=true
playwright.tracing.sources=true

shaft.trace.enabled=true
shaft.trace.mode=failure
shaft.trace.includeFullPageSnapshots=true
shaft.trace.includeNativePageSource=true
shaft.trace.includeNetwork=true
shaft.trace.includeConsole=true
```

To launch an installed branded Chromium browser, keep
`playwright.browserName=chromium` and add exactly one channel:

```properties title="Chrome or Edge channel override"
# Google Chrome
playwright.channel=chrome

# Microsoft Edge (use this instead of the chrome line)
# playwright.channel=msedge
```

Run the same test with another engine by changing only
`playwright.browserName` to `chromium` or `webkit`. Review the
`environment.browser` value in `shaft-trace.json` before comparing archives.
It records the active Playwright engine instead of the WebDriver default.

Use the [Playwright browser guide](https://playwright.dev/java/shaft/browsers)
to install the matching browser binary. Use the
[Playwright trace viewer guide](https://playwright.dev/java/shaft/trace-viewer)
only for the native ZIP handoff; keep `SHAFT Trace Report.html` as the portable
cross-backend view. Selenium protocol evidence follows the browser's
[WebDriver BiDi support](https://www.selenium.dev/documentation/webdriver/bidi/).

The standalone viewer applies a restrictive content security policy, keeps DOM
snapshots in sandboxed frames, strips active and resource-bearing markup, and
does not make external requests. Captured evidence is bounded and redaction-aware,
not guaranteed to be free of application data.

:::danger
Treat both `shaft-trace.html` and `shaft-trace.zip` as sensitive test evidence.
The HTML embeds trace data, screenshots, and DOM snapshots. The ZIP can also
contain native source, logs, request details, console messages, metadata,
recording artifacts, and the native Playwright trace. Store and share either
attachment only with people who may inspect the tested application data.
:::

The archived `shaft-trace.json` includes an `actions` array with stable fields
for automation agents. Each action also records `caller` — the first
non-framework stack frame, tying the action back to the exact test or
page-object line — and each `network` entry carries an epoch `timestamp` for
timeline correlation:

```json
{
  "id": "action-3",
  "category": "element",
  "name": "CLICK",
  "status": "failed",
  "startTime": "2026-06-26T10:13:13.000Z",
  "durationMs": 184,
  "locator": "By.id: pay",
  "url": "https://shop.example/checkout",
  "caller": "com.example.CheckoutTest.payShouldSucceed(CheckoutTest.java:42)",
  "message": "Click \"Pay\"",
  "exception": {
    "type": "org.openqa.selenium.ElementClickInterceptedException",
    "message": "element click intercepted"
  },
  "attachments": ["screenshot - Click (48213 bytes)"],
  "metadata": {
    "elementName": "Pay"
  },
  "actionability": {
    "matchCount": 1,
    "displayed": true,
    "enabled": true,
    "rect": {"x": 42, "y": 318, "width": 120, "height": 36},
    "centerPoint": {"x": 102, "y": 336},
    "css": {"display": "block", "visibility": "visible", "pointerEvents": "auto"},
    "obscuringElement": {"selector": "div.modal-backdrop"},
    "recommendation": "Wait for or close the blocking element before retrying the action."
  }
}
```

For failed Selenium element actions, the optional `actionability` object explains
why the target was not actionable. It includes locator match count, element
state, rectangle and center point, viewport/CSS details, any center-point
blocking element found with `document.elementFromPoint`, warnings from
best-effort diagnostics, and a deterministic recommendation. SHAFT collects this
only for failed traced actions and applies the same redaction rules used by the
trace JSON.

### SHAFT Overview Report

SHAFT attaches a branded **SHAFT Overview** suite summary to the Allure report.
The overview displays:

- **Checkpoint totals** — count of total, passed, and failed checkpoints across the run
- **By-type breakdown** — a per-type table splitting **Assertion** (hard) vs **Verification** (soft), each with its own passed / failed / total
- **Pass ratio donut** — visual pass-rate indicator
- **Traces captured** — count of SHAFT traces under `target/shaft-traces/` (retry-aware: counts each failed attempt when retries are configured)
- **Fail-only filter** — a "Show failures only" toggle on the checkpoint details table that hides passing rows

The overview provides a quick snapshot of test outcomes and captured diagnostics alongside Allure's native statistics.

Alongside the HTML overview, SHAFT attaches a machine-readable **`Checkpoints`**
JSON artifact (`application/json`) so tooling — SHAFT Doctor, the MCP server, and
the IntelliJ plugin widgets — can consume structured checkpoint fields instead of
scraping the HTML. It carries the same by-type breakdown the overview shows:

```json
{
  "total": 4, "passed": 1, "failed": 3,
  "byType": {
    "assertion":    { "passed": 1, "failed": 0 },
    "verification": { "passed": 0, "failed": 3 }
  },
  "checkpoints": [
    { "id": 1, "type": "ASSERTION", "message": "...", "status": "PASS" },
    { "id": 2, "type": "VERIFICATION", "message": "...", "status": "FAIL" }
  ]
}
```

The same overview also renders as an **embedded panel** inside the generated
Allure report itself: a floating **SHAFT Overview** toggle button (bottom-right
of the report page) opens a modal with the identical Summary, By Type, and
Details view described above, without leaving the report:

![SHAFT Overview panel embedded in the Allure report](/img/allure-shaft-overview-panel.png)

Both the standalone attachment and the embedded panel render from the same
underlying data, so they always agree. The attachment stays useful as an
individually downloadable artifact for tooling that consumes Allure
attachments directly; the panel gives anyone viewing the report quick access
to the same summary without downloading anything.

### Assertion and Verification Evidence Cards

Every hard assertion (Assertion) and soft assertion (Verification) automatically
attaches a self-contained HTML evidence card as the **first attachment** on the
validation's Allure report step. The card displays:

- **Category and status** — "Assertion" or "Verification" label with PASSED/FAILED badge.
- **Data-shape badge** — JSON, Text, or Value, derived from the compared values.
- **Expected and Actual values with diffs:**
  - JSON values are pretty-printed with a line-by-line diff.
  - Multi-line or long text gets a unified line-diff view.
  - Short scalar values show compact Expected/Actual rows side-by-side.
- **Automatic redaction** — passwords, tokens, Authorization headers, and
  secret-looking JSON/attribute values are masked to `********` before rendering.
- **Dark-mode aware** — the card matches the SHAFT report theme.
- **Size-capped** — very large values are truncated with a visible marker.

The legacy plain-text "Expected Value" and "Actual Value" attachments remain
unchanged for backward compatibility. Element-state and visual (image-comparison)
validations do not receive the text card — their evidence is the screenshot or
image diff attached separately.

### Soft Verification Visibility

Soft assertions (`verifyThat`, reported as **Verification**) let a test keep
running after a failure and only fail at the end. To make them easy to follow in
the report:

- Each soft failure's outcome step is titled **`Soft failure #N — ...`** with a
  running count, so soft failures are easy to tally at a glance and are visibly
  distinct from a hard assertion's single failure step.
- When the test is force-failed at the end, a **Soft verification summary** step
  lists every accumulated verification failure in the order they occurred, giving
  one place to review them all instead of scanning the step list.

For failed Appium touch actions, the same `actions` array includes mobile
session metadata when the driver exposes it:

```json
{
  "category": "touch",
  "name": "swipeElementIntoView",
  "status": "failed",
  "locator": "By.id: checkout_list",
  "metadata": {
    "gestureParameters": "targetText=Pay now, movement=VERTICAL",
    "platformName": "Android",
    "automationName": "UiAutomator2",
    "appPackage": "com.example.checkout",
    "appActivity": ".CheckoutActivity",
    "context": "NATIVE_APP",
    "orientation": "PORTRAIT",
    "windowSize": "1080x1920",
    "nativePageSourceExcerpt": "<hierarchy password=\"********\">..."
  }
}
```

Context changes from `driver.browser().setContext(...)` and MCP
`mobile_switch_context` are also recorded as `mobile-context` trace events with
`contextBefore`, `contextAfter`, and `requestedContext`. Unsupported Appium
metadata fields use deterministic fallback text instead of surfacing raw
provider errors in the trace.

When `shaft.trace.includeNetwork=true`, Selenium browser sessions also add
redacted `network` entries to `shaft-trace.json` and a HAR-like
`shaft-network.har` file to the archive. The **Network**, **Console**, and
**Observability** panels let you inspect HTTP method, URL, status, duration,
bounded body preview, browser console logs, and unsupported-driver warnings.
Common headers, cookies, passwords, tokens, and sensitive URL values are masked
before attachment.

SHAFT also persists the archive and a local index under
`target/shaft-traces/<safe-test-id>/`:

- `shaft-trace.zip`
- `index.json`

The default `shaft.trace.mode=auto` is retry-aware: with retries configured, every failed attempt keeps a trace automatically; without retries, it behaves as `failure`. Set `failure`, `retry`, or `always` explicitly to override the default behavior.

```properties title="src/main/resources/properties/custom.properties"
shaft.trace.enabled=true
shaft.trace.mode=auto
shaft.trace.includeCodeContext=true
shaft.trace.includeFullPageSnapshots=true
shaft.trace.includeNativePageSource=true
shaft.trace.includeNetwork=true
shaft.trace.includeConsole=true
shaft.trace.maxArtifactMb=50
```

When retries are enabled and `shaft.trace.retainFailedAttempts=true` (the default), each failed attempt's trace is persisted as `shaft-trace-attempt-<n>.zip` alongside the final `shaft-trace.zip`, so passing retries never erase the failed attempt's evidence. In CI, worst-case artifact size scales roughly with the number of failed attempts multiplied by `shaft.trace.maxArtifactMb`.

### Failure diagnostics bundle

Failed and broken tests attach `shaft-diagnostics.zip` when
`shaft.diagnostics.enabled=true` (default). The zip contains `diagnostics.json`
schema version **2**:

- **correlation** — `runId` (test id), `bundleId` (hash of stable redacted
  fields), optional `captureSessionId` when a Capture session JSON was already
  attached
- **provenance** — writer adapter `shaft-engine-failure-diagnostics`
- **channels** — `framework`, `browser`, `network`, `console`, `screenshot`,
  `agent-action`, each `present` or `omitted` with a reason
- **omitted** — explicit list (`budget`, `partial-capture`,
  `unsupported-browser`, `secret-bearing`, `success-skip`, `retention`) so
  missing evidence is never treated as complete
- **cluster.fingerprint** — stable hash of exception type, top project frame,
  and redacted message shape (no timestamps or host paths). Doctor uses this
  fingerprint to cluster recurring failures without model judgment
- existing v1 fields (`test`, `failure`, `codeContext`, `logs`, `artifacts`,
  `redaction`) stay so older parsers still work

Secrets in headers, cookies, tokens, and password-like assignments are redacted
before the zip is written. Heavy artifacts stay references; they are not dumped
as raw HAR or DOM. Successful tests do not attach the zip. Open the zip from
Allure or pass `allure-results` to `shaft-doctor analyze` /
`doctor_analyze_failed_allure` — no transcript required.

```properties title="src/main/resources/properties/custom.properties"
shaft.diagnostics.enabled=true
shaft.diagnostics.maxArtifactMb=50
```

### Evidence Level Profiles

`evidenceLevel` is the profile-level evidence switch. Its default is
`FAILURE_ONLY`, so passing tests keep reports small while failed and broken
tests still get failure screenshots, page source, diagnostics, and trace
artifacts.

Profiles are applied after file, CLI, and default granular evidence properties
are loaded. The code-based setter also applies the selected profile
immediately. For `FAILURE_ONLY`, `BALANCED`, `FAST`, and `FULL`, the profile
overrides granular controls such as `screenshotParams_whenToTakeAScreenshot`,
`whenToTakePageSourceSnapshot`, `createAnimatedGif`,
`videoParams_recordVideo`, `captureWebDriverLogs`, `attachFullLog`,
`shaft.diagnostics.enabled`, and `shaft.trace.mode`. Set
`evidenceLevel=CUSTOM` when you want those granular controls to win.
In code, call `evidenceLevel(...)` after granular setters when you want a
profile to win; call `evidenceLevel("CUSTOM")` before granular setters when you
want custom values to win.

| Level | Effect |
|---|---|
| `FAILURE_ONLY` | Default. Screenshots and page source only on failures; GIF, video, WebDriver logs, and full log off; diagnostics and trace enabled for failures. |
| `BALANCED` | Validation screenshots plus failure page source, diagnostics, and trace; GIF, video, WebDriver logs, and full log off. |
| `FAST` | Minimal evidence: screenshots, page source, GIF, video, WebDriver logs, full log, diagnostics, and trace off. |
| `FULL` | Rich evidence: screenshots and page source always, GIF and video on, WebDriver logs and full log on, diagnostics on, and trace mode `always`. |
| `CUSTOM` | No profile override. Use this before setting granular evidence controls directly. |

### Allure Categories

Allure 3 runs receive a `categories.json` file in `allure-results/` with failure groupings. SHAFT provides default categories for common assertion, locator, timeout, API, accessibility, visual, and infrastructure failures, plus three SHAFT-native outcome categories:

- **SHAFT: flaky (passed on retry)** — test passed after one or more retry attempts
- **SHAFT: self-healed locator** — test passed when SHAFT Heal recovered a broken locator
- **SHAFT: soft verification failure** — soft assertion (verification) failed but test continued

These categories are plain Allure metadata and do not require a custom Allure plugin. They help you distinguish SHAFT-specific recovery outcomes from conventional failures in the Allure Categories tab.

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
evidenceLevel=FAILURE_ONLY
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -DevidenceLevel=FAST
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.reporting.set().evidenceLevel("FULL");
```

  </TabItem>
</Tabs>

### Open Allure Report Manually

SHAFT writes convenience scripts to your project root during the first run. Use them to regenerate and serve the Allure report at any time:

```bash title="Windows"
generate_allure_report.bat
```

```bash title="macOS / Linux"
./generate_allure_report.sh
```

### Disable Auto-Opening the Allure Report

The Allure report opens automatically by default (`allure.automaticallyOpen=true`). To disable this:

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
allure.automaticallyOpen=false
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -Dallure.automaticallyOpen=false
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.allure.set().automaticallyOpen(false);
```

  </TabItem>
</Tabs>

### Skip Allure Report Generation

If you only need raw `allure-results` and do not want SHAFT to create the HTML report, helper script, archive, or live watch process, disable report generation:

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
allure.generateReport=false
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -DheadlessExecution=true -Dallure.generateReport=false
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.allure.set().generateReport(false);
```

  </TabItem>
</Tabs>

### Generate an Allure Report Archive (for CI/CD)

To generate a portable ZIP archive of the Allure report that you can publish as a CI/CD artifact:

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
allure.generateArchive=true
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -Dallure.generateArchive=true
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.allure.set().generateArchive(true);
```

  </TabItem>
</Tabs>

### Customize the Allure Report

You can customize the report title and logo displayed in the generated HTML:

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
allure.customTitle=My Regression Suite
allure.customLogo=https://example.com/my-logo.png
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.allure.set()
    .customTitle("My Regression Suite")
    .customLogo("https://example.com/my-logo.png");
```

  </TabItem>
</Tabs>

### Tune Allure 3 Awesome Report Output

When SHAFT generates an Allure 3 report, it writes the corresponding `allurerc.yaml` file for the Allure Awesome plugin. In addition to the title, output directory, logo, and history settings, you can control the Awesome plugin options that affect packaging, theme mode, language, browser opening, and the hierarchy shown in the report tree. SHAFT-generated Allure 3 reports use the same light and dark color tokens as this user guide, and keep the SHAFT mark plus the User Guide and GitHub actions available while you move between report routes. Allure 2 reports keep their existing UI.

:::note
These options apply to Allure 3 report generation. `allure.automaticallyOpen` controls whether SHAFT opens the final report after test execution, while `allure.open` is passed to the Allure CLI configuration itself.
:::

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
# Generate a self-contained HTML report file (default: true)
allure.singleFile=true

# Allure 3 color mode (default: auto)
allure.theme=auto

# Allure UI language code (default: en)
allure.reportLanguage=en

# Let the Allure CLI open the report after generation (default: false)
allure.open=false

# Comma-separated Allure label hierarchy (default: package,testClass)
allure.groupBy=package,testClass
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test \
  -Dallure.singleFile=false \
  -Dallure.theme=auto \
  -Dallure.reportLanguage=fr \
  -Dallure.open=false \
  -Dallure.groupBy=package,testClass
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.allure.set()
    .singleFile(false)
    .theme("auto")
    .reportLanguage("fr")
    .open(false)
    .groupBy("package,testClass");
```

  </TabItem>
</Tabs>

### Monitor Allure 3 Results While Tests Run

When `allure.realtimeMonitoring=true` and SHAFT resolves an Allure 3 CLI, SHAFT starts native `allure watch` against `allure-results` while tests run. The watch process is stopped before final report generation and archiving. This is disabled by default, and is ignored when Allure 2 compatibility mode is active or the Allure CLI cannot be resolved.

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
allure.realtimeMonitoring=true
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -Dallure.realtimeMonitoring=true
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.allure.set().realtimeMonitoring(true);
```

  </TabItem>
</Tabs>

Common `allure.groupBy` presets include:

| Preset | Value | Best For |
|---|---|---|
| Code hierarchy | `package,testClass` | Default Java package and class navigation |
| Suite hierarchy | `parentSuite,suite,subSuite` | TestNG or suite-based organization |
| BDD hierarchy | `epic,feature,story` | Business-readable Allure annotation reports |
| Module hierarchy | `module,parentSuite,suite,subSuite` | Multi-module projects |

Full-page image attachments open at the available modal width in SHAFT-generated Allure 3 reports. Use the modal scrollbar to inspect the rest of tall screenshots.

HTML attachments created through SHAFT's attachment reporter are also fitted to
the available Allure preview width. SHAFT injects lightweight containment rules
so wide tables, preformatted blocks, and long values wrap instead of forcing a
horizontal page scroll.

### Troubleshoot Allure CLI Generation

SHAFT runs Allure report generation synchronously so the generated command, exit code, standard output, and standard error are visible in execution logs. If report generation fails, check the log entries around `Executing Allure report generation command`, `Allure generate stdout`, `Allure generate stderr`, and `Allure report generation command exited with code ...` before changing report settings.

### Accumulate History and Reports Across Runs

By default, SHAFT keeps Allure history to enable trend graphs across runs. You can control this behavior:

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
# Accumulate history to show trends across runs (default: true)
allure.accumulateHistory=true

# Keep previous HTML report files in the report directory (default: true)
allure.accumulateReports=true

# Retain at most N *_AllureReport.html files when accumulateReports=true (default: 5; <= 0 keeps all)
allure.keepLatestReports=5

# Node.js V8 heap limit in MiB for Allure 3 single-file HTML generation (default: 4096)
allure.cliMaxOldSpaceSizeMb=4096

# Clean the results directory before each run (default: true)
allure.cleanResultsDirectory=true
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.allure.set()
    .accumulateHistory(true)
    .accumulateReports(true)
    .keepLatestReports(5)
    .cliMaxOldSpaceSizeMb(4096)
    .cleanResultsDirectory(true);
```

  </TabItem>
</Tabs>

---

## Execution Summary Report

The **Execution Summary** report is a lightweight, zero-CDN interactive dashboard generated alongside Allure.

- **No extra setup required**: single offline HTML file (`latest.html`) with dark/light toggle, search, status/cause/healed filter pills, sortable columns, `p50`/`p95` test latency, inline failure forensics drawers, 1-click Maven rerun copy buttons, and healed-locator patch cards.
- **CI & agent sidecars**: emits `execution-summary.json` (schema `2.0`) and GitHub-flavored `execution-summary.md` (optionally appended to `$GITHUB_STEP_SUMMARY` when `appendGithubStepSummary=true`), plus prints a `NO_COLOR`-aware End-of-Run Triage Digest on failure or locator healing.

### Enable the Execution Summary Report

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
openExecutionSummaryReportAfterExecution=true
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -DopenExecutionSummaryReportAfterExecution=true
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.reporting.set().openExecutionSummaryReportAfterExecution(true);
```

  </TabItem>
</Tabs>

---

## Locator Health Report

The **Locator Health Report** is disabled by default. Enable it when you want to
find slow, flaky, ambiguous, stale, or healed web locators across a full run.
SHAFT records lightweight metrics during element identification and writes HTML
and JSON reports under `execution-summary/locator-health/`. The JSON export is
attached to Allure, and the HTML dashboard is attached when
`shaft.locatorHealth.attachDashboard=true`.

Recorded metrics include lookup count, unique-match, no-match, multi-match, and
stale rates, average and p95 lookup time, polling attempts, timeout count, slow
lookups, SHAFT Heal attempts, accepted recoveries, selected replacement locator,
and confidence when the provider exposes it. Each locator also gets a health
score, selector-smell labels, and plain-language recommendations for risky
patterns such as absolute XPath, index-heavy XPath, generated IDs, text-only
selectors, and deep CSS chains. When the failure trace viewer is enabled,
failed-test trace JSON also includes the current locator health snapshot.

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
shaft.locatorHealth.enabled=true
shaft.locatorHealth.warnBelowScore=70
shaft.locatorHealth.attachDashboard=true
shaft.locatorHealth.failBelowScore=-1
slowLocatorThresholdMillis=750
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -Dshaft.locatorHealth.enabled=true -Dshaft.locatorHealth.warnBelowScore=70 -Dshaft.locatorHealth.failBelowScore=-1 -DslowLocatorThresholdMillis=750
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.reporting.set()
    .locatorHealthEnabled(true)
    .locatorHealthWarnBelowScore(70)
    .locatorHealthAttachDashboard(true)
    .locatorHealthFailBelowScore(-1)
    .slowLocatorThresholdMillis(750)
    .failOnLocatorHealthWarnings(false);
```

  </TabItem>
</Tabs>

Keep `shaft.locatorHealth.failBelowScore=-1` while introducing the report. Set
it to a score threshold only after the suite has a stable locator-health
baseline. The legacy `locatorHealthReportEnabled=true` and
`failOnLocatorHealthWarnings=false` keys remain supported.

---

## Flake and Auto-Wait Profiler

The **Flake and Auto-Wait Profiler** is disabled by default. Enable it when you
want Allure attachments that explain slow element actions, assertions, retries,
wait polling, locator churn, and evidence overhead.

SHAFT attaches `flake-profile.json` and `Flake Profile` HTML for tests that
produce profiler signals. The suite-level profile is attached during engine
tear down. Element action duration excludes screenshot capture and report
attachment time; those costs are recorded separately as screenshot, page
snapshot, and report attachment evidence. Assertion and verification duration
is measured around the validation step itself.

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
shaft.flakeProfiler.enabled=true
shaft.flakeProfiler.attachPerTest=true
shaft.flakeProfiler.failOnSevereFlakeRisk=false
shaft.flakeProfiler.slowActionThresholdMs=2000
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -Dshaft.flakeProfiler.enabled=true -Dshaft.flakeProfiler.slowActionThresholdMs=2000
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.reporting.set()
    .flakeProfilerEnabled(true)
    .flakeProfilerAttachPerTest(true)
    .flakeProfilerFailOnSevereFlakeRisk(false)
    .flakeProfilerSlowActionThresholdMs(2000);
```

  </TabItem>
</Tabs>

Keep `shaft.flakeProfiler.failOnSevereFlakeRisk=false` while collecting a
baseline. Turn it on only after the suite has a realistic slow-action
threshold.

---

## Video Recording

SHAFT can record a video of every test session and automatically attach it to
the Allure report. Because `evidenceLevel=FAILURE_ONLY` is the default, set
`evidenceLevel=CUSTOM` before enabling video directly, or set
`evidenceLevel=FULL` to enable the full rich-evidence profile.

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
evidenceLevel=CUSTOM
videoParams_recordVideo=true
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -DevidenceLevel=CUSTOM -DvideoParams_recordVideo=true
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.reporting.set().evidenceLevel("CUSTOM");
SHAFT.Properties.visuals.set().videoParamsRecordVideo(true);
```

  </TabItem>
</Tabs>

### Where to Put Your Properties File

Create a `custom.properties` file under `src/main/resources/properties/` in your project. SHAFT automatically creates a `properties/` directory with some core files on first run — just add your file there:

```
your-project/
└── src/
    └── main/
        └── resources/
            └── properties/
                ├── default/               ← auto-generated by SHAFT
                └── custom.properties      ← your file
```

### Control Video Recording Scope

You can control which part of the session is recorded:

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
evidenceLevel=CUSTOM
videoParams_recordVideo=true
# Scope options: DriverSession | TestMethod
videoParams_scope=DriverSession
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -DevidenceLevel=CUSTOM -DvideoParams_recordVideo=true -DvideoParams_scope=DriverSession
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.reporting.set().evidenceLevel("CUSTOM");
SHAFT.Properties.visuals.set()
    .videoParamsRecordVideo(true)
    .videoParamsScope("DriverSession");
```

  </TabItem>
</Tabs>

| Scope | Description |
|---|---|
| `DriverSession` | Records the entire browser/driver session (default) |
| `TestMethod` | Records each test method as a separate video |

---

## Animated GIFs

Animated GIFs are disabled by default. SHAFT creates them when you explicitly
set `evidenceLevel=CUSTOM` and `createAnimatedGif=true`, and also enables them
automatically for retry attempts when
`forceCaptureSupportingEvidenceOnRetry=true`. GIF frames are captured in the
background and do not force every action screenshot to be attached to the
report. Generated GIF files are written under `video.folder` before they are
attached to Allure:

<Tabs groupId="configMethod">
  <TabItem value="file" label="File-based">

```properties title="src/main/resources/properties/custom.properties"
evidenceLevel=CUSTOM
createAnimatedGif=true
# Delay between frames in milliseconds (default: 500)
animatedGif_frameDelay=500
```

  </TabItem>
  <TabItem value="cli" label="CLI-based">

```bash
mvn test -DevidenceLevel=CUSTOM -DcreateAnimatedGif=true -DanimatedGif_frameDelay=500
```

  </TabItem>
  <TabItem value="code" label="Code-based">

```java
import com.shaft.driver.SHAFT;

SHAFT.Properties.reporting.set().evidenceLevel("CUSTOM");
SHAFT.Properties.visuals.set()
    .createAnimatedGif(true)
    .animatedGifFrameDelay(500);
```

  </TabItem>
</Tabs>

---

## OpenTelemetry spans

SHAFT emits an OpenTelemetry span for every test and every reported step, with steps nested under their test and failures marked as errors. It uses the global OpenTelemetry instance, so attach your own SDK or the OpenTelemetry Java agent to export the spans (for example to Jaeger or an OTLP collector). With no SDK configured, the spans do nothing and cost almost nothing.

## Recommended Configurations by Use Case

### CI/CD Pipeline (archive report as artifact)

```properties title="src/main/resources/properties/custom.properties"
# Do not open the browser during CI
allure.automaticallyOpen=false
# Generate a ZIP artifact to publish from the pipeline
allure.generateArchive=true
```

### Active Debugging (rich visuals)

```properties title="src/main/resources/properties/custom.properties"
# Allure opens automatically by default; add rich evidence
evidenceLevel=FULL
```

### Quick Pass/Fail Summary

```properties title="src/main/resources/properties/custom.properties"
# Enable fast portable summary alongside the Allure report
openExecutionSummaryReportAfterExecution=true
```

---

## All Reporting Properties

For the full list of reporting-related properties and their default values,
see the [Properties List](/shaft/reference/properties/PropertiesList).

Key properties quick reference:

<dl className="fact-list">
  <dt><code>allure.automaticallyOpen</code></dt>
  <dd>Default <code>true</code>. Open the Allure report in the browser automatically after the run</dd>
  <dt><code>allure.generateReport</code></dt>
  <dd>Default <code>true</code>. Generate the Allure HTML report, helper script, archive, and live watch process</dd>
  <dt><code>allure.generateArchive</code></dt>
  <dd>Default <code>false</code>. Generate a portable ZIP archive of the Allure report</dd>
  <dt><code>allure.accumulateHistory</code></dt>
  <dd>Default <code>true</code>. Accumulate history across runs for trend graphs</dd>
  <dt><code>allure.accumulateReports</code></dt>
  <dd>Default <code>true</code>. Keep previous Allure HTML report files</dd>
  <dt><code>allure.keepLatestReports</code></dt>
  <dd>Default <code>5</code>. Prune older timestamped <code>*_AllureReport.html</code> files when <code>allure.accumulateReports=true</code></dd>
  <dt><code>allure.cliMaxOldSpaceSizeMb</code></dt>
  <dd>Default <code>4096</code>. Inject <code>NODE_OPTIONS=--max-old-space-size=&lt;mb&gt;</code> when launching Allure 3 CLI</dd>
  <dt><code>allure.cleanResultsDirectory</code></dt>
  <dd>Default <code>true</code>. Clean Allure results directory before each run</dd>
  <dt><code>allure.customTitle</code></dt>
  <dd>Default <code>Test run report</code>. Custom title in the Allure report header</dd>
  <dt><code>allure.customLogo</code></dt>
  <dd>Default is the SHAFT logo. Custom logo URL for the Allure report</dd>
  <dt><code>allure.realtimeMonitoring</code></dt>
  <dd>Default <code>false</code>. Start native Allure 3 <code>allure watch</code> while tests run</dd>
  <dt><code>allure.singleFile</code></dt>
  <dd>Default <code>true</code>. Generate an Allure 3 Awesome report as a self-contained HTML file</dd>
  <dt><code>allure.theme</code></dt>
  <dd>Default <code>auto</code>. Default Allure 3 Awesome color mode: <code>auto</code>, <code>light</code>, or <code>dark</code></dd>
  <dt><code>allure.reportLanguage</code></dt>
  <dd>Default <code>en</code>. Language code used by the Allure 3 Awesome report UI</dd>
  <dt><code>allure.open</code></dt>
  <dd>Default <code>false</code>. Pass the browser-open flag to Allure 3 report generation</dd>
  <dt><code>allure.groupBy</code></dt>
  <dd>Default <code>package,testClass</code>. Comma-separated label hierarchy for the Allure 3 report tree</dd>
  <dt><code>openExecutionSummaryReportAfterExecution</code></dt>
  <dd>Default <code>false</code>. Open the Execution Summary report after the run</dd>
  <dt><code>consoleVerbosity</code></dt>
  <dd>Default <code>standard</code>. Console output tier: <code>minimal</code>, <code>standard</code>, or <code>verbose</code></dd>
  <dt><code>appendGithubStepSummary</code></dt>
  <dd>Default <code>false</code>. Append generated <code>execution-summary.md</code> to <code>$GITHUB_STEP_SUMMARY</code></dd>
  <dt><code>evidenceLevel</code></dt>
  <dd>Default <code>FAILURE_ONLY</code>. Evidence profile: <code>FAILURE_ONLY</code>, <code>BALANCED</code>, <code>FAST</code>, <code>FULL</code>, or <code>CUSTOM</code></dd>
  <dt><code>whenToAttachSourceCode</code></dt>
  <dd>Default <code>Never</code>. Per-step source-code attachment policy: <code>Never</code>, <code>FailuresOnly</code>, <code>ValidationPointsOnly</code>, or <code>Always</code>. Independent of evidence profiles and trace code context</dd>
  <dt><code>locatorHealthReportEnabled</code></dt>
  <dd>Default <code>false</code>. Generate end-of-run HTML/JSON locator health reports and Allure attachments</dd>
  <dt><code>shaft.locatorHealth.enabled</code></dt>
  <dd>Default <code>false</code>. Generate end-of-run locator health reports</dd>
  <dt><code>shaft.locatorHealth.warnBelowScore</code></dt>
  <dd>Default <code>70</code>. Mark locators below this health score as risky</dd>
  <dt><code>shaft.locatorHealth.attachDashboard</code></dt>
  <dd>Default <code>true</code>. Attach the HTML locator health dashboard to Allure</dd>
  <dt><code>shaft.locatorHealth.failBelowScore</code></dt>
  <dd>Default <code>-1</code>. Fail the run when any locator score is below this threshold; <code>-1</code> disables score-based failure</dd>
  <dt><code>slowLocatorThresholdMillis</code></dt>
  <dd>Default <code>750</code>. Lookup duration that marks a locator as slow</dd>
  <dt><code>failOnLocatorHealthWarnings</code></dt>
  <dd>Default <code>false</code>. Fail the run when locator health warnings are present</dd>
  <dt><code>shaft.flakeProfiler.enabled</code></dt>
  <dd>Default <code>false</code>. Attach opt-in flake and auto-wait timing profiles to Allure</dd>
  <dt><code>shaft.flakeProfiler.attachPerTest</code></dt>
  <dd>Default <code>true</code>. Attach each test's JSON/HTML profile when profiler signals exist</dd>
  <dt><code>shaft.flakeProfiler.failOnSevereFlakeRisk</code></dt>
  <dd>Default <code>false</code>. Fail the run when severe flake-risk actions are found</dd>
  <dt><code>shaft.flakeProfiler.slowActionThresholdMs</code></dt>
  <dd>Default <code>2000</code>. Duration threshold used to flag slow and severe-risk actions</dd>
  <dt><code>shaft.trace.enabled</code></dt>
  <dd>Default <code>true</code>. Attach the SHAFT failure trace viewer artifacts</dd>
  <dt><code>shaft.trace.mode</code></dt>
  <dd>Default <code>auto</code>. Trace mode: <code>auto</code> (retry-aware; resolves to <code>retry</code> when retryMaximumNumberOfAttempts &gt; 0, otherwise <code>failure</code>), <code>failure</code>, <code>retry</code>, or <code>always</code></dd>
  <dt><code>shaft.trace.retainFailedAttempts</code></dt>
  <dd>Default <code>true</code>. Retain failed-attempt trace archives (<code>shaft-trace-attempt-&lt;n&gt;.zip</code>) when retries are enabled</dd>
  <dt><code>shaft.trace.includeCodeContext</code></dt>
  <dd>Default <code>true</code>. Include the best matching source-code frame and snippet</dd>
  <dt><code>shaft.trace.includeFullPageSnapshots</code></dt>
  <dd>Default <code>true</code>. Include web snapshots when available</dd>
  <dt><code>shaft.trace.includeNativePageSource</code></dt>
  <dd>Default <code>true</code>. Include Appium/native page source when available</dd>
  <dt><code>shaft.trace.includeNetwork</code></dt>
  <dd>Default <code>true</code>. Capture redacted Selenium browser network evidence in the trace metadata and HAR-like export</dd>
  <dt><code>shaft.trace.includeConsole</code></dt>
  <dd>Default <code>true</code>. Capture browser console evidence in the trace metadata when the driver exposes browser logs</dd>
  <dt><code>shaft.trace.maxArtifactMb</code></dt>
  <dd>Default <code>50</code>. Maximum size for a single trace bundle entry</dd>
  <dt><code>videoParams_recordVideo</code></dt>
  <dd>Default <code>false</code>. Enable video recording of test sessions</dd>
  <dt><code>videoParams_scope</code></dt>
  <dd>Default <code>DriverSession</code>. Scope of video recording</dd>
  <dt><code>createAnimatedGif</code></dt>
  <dd>Default <code>false</code>. Create an animated GIF; retries can enable it automatically</dd>
  <dt><code>animatedGif_frameDelay</code></dt>
  <dd>Default <code>500</code>. Delay between GIF frames (milliseconds)</dd>
  <dt><code>screenshotParams_whenToTakeAScreenshot</code></dt>
  <dd>Default <code>ValidationPointsOnly</code>. Granular screenshot policy; profile levels except <code>CUSTOM</code> override it</dd>
  <dt><code>whenToTakePageSourceSnapshot</code></dt>
  <dd>Default <code>failuresOnly</code>. Granular page-source policy; profile levels except <code>CUSTOM</code> override it</dd>
</dl>

---

## Custom report messages {/* #custom-report-messages */}

Every SHAFT validation chain supports an optional `withCustomReportMessage()` call that replaces the default auto-generated step name in the Allure report with a meaningful, business-readable description. Add it after the validation condition:

```java title="CustomMessageExample.java"
driver.assertThat()
    .browser().title()
    .contains("Dashboard")
    .withCustomReportMessage("User should be redirected to the Dashboard after a successful login");
```

The same call works on element, object, number, file, and API response validations:

```java title="ElementAndApiValidationMessages.java"
import org.openqa.selenium.By;

// Element validation
driver.assertThat()
    .element(By.id("account-balance")).text()
    .contains("$1,000")
    .withCustomReportMessage("Account balance should display correctly after the deposit");

// API response validation
api.assertThatResponse()
    .extractedJsonValue("$.name")
    .isEqualTo("John Doe")
    .withCustomReportMessage("GET /users/1 must return the correct user name");
```

## SHAFT.Report programmatic API {/* #shaft-report-api */}

`SHAFT.Report` inserts custom steps, log messages, and file/image attachments directly into the Allure report timeline — independent of any validation or action chain.

```java title="ReportApi.java"
import com.shaft.driver.SHAFT;
import io.qameta.allure.model.Status;

// Mark the beginning of a logical group of steps
SHAFT.Report.log("Starting the checkout flow for a premium user");

// Add a discrete, named step entry — useful for manual verifications
SHAFT.Report.report("Verified shopping cart contains exactly 3 items");

// Render an explicit Allure Status — the step text never influences its color
SHAFT.Report.report("Custom business rule verified", Status.PASSED);
SHAFT.Report.report("Custom business rule violated", Status.FAILED);
```

The same explicit-status overload exists on the lower-level facade as `ReportManager.log(String, Status)`.

:::note Behavior change
Older SHAFT versions inferred a step's status from its text (any message containing "failed" rendered as a red step). This inference has been removed: benign messages that merely contain the word "failed" now render normally, and failure messages without that literal word no longer render green. Use the explicit-status overload whenever you need a specific step color.
:::

Attachments appear as expandable entries and can hold any content type:

```java title="ReportAttach.java"
// Attach plain text (e.g., an API response body)
SHAFT.Report.attach("text/plain", "API Response Body", api.getResponse().body().asString());

// Attach a screenshot captured as bytes
byte[] screenshotBytes = ((TakesScreenshot) driver.getDriver()).getScreenshotAs(OutputType.BYTES);
SHAFT.Report.attach("image/png", "Checkout Page Screenshot", new ByteArrayInputStream(screenshotBytes));
```

### Best practices

- **Write messages from a business perspective** — describe *what* should be true, not *how* the assertion works.
- **Keep messages concise** — one sentence is ideal; the Allure UI truncates long strings.
- **Use `log()` as section headers** — call it at the start of each logical step group to create a readable narrative.
- **Attach evidence on failures** — capture page source or API responses before a known fragile assertion to provide instant context.
- **Avoid duplicating the assertion value** — SHAFT already shows the expected vs. actual values; the message should explain the business rule.

## Related

- [Reporting and evidence](/shaft/features/reporting)
- [Validations](/shaft/reference/actions/Validations)
- [Architecture](/shaft/features/architecture)
