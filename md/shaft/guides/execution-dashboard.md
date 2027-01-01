# Execution Dashboard (Caliber v2.1)

Launch the local-first SHAFT Execution Dashboard for zero-config suite discovery, live SSE logs, one-click Allure ZIP archive export, Properties Studio, and native custom branding/theming.

Canonical HTML: https://docs.automatest.org/shaft/guides/execution-dashboard
Hub Index: https://docs.automatest.org/llms.txt

# Execution Dashboard

The **SHAFT Execution Dashboard** (`shaft-dashboard`) is a local-first web workspace, failure-intelligence studio, and CI/CD hub built into SHAFT Engine. It complies with **Caliber Design System v2.1** (Sapphire light mode + Obsidian-First `#0F172A` dark mode, WCAG 2.2 AA contrast, and SC 1.4.11 dual-ring focus indicators) and runs locally on loopback by default with zero external infrastructure.

## Watch the 20-second dashboard walkthrough

<video
  controls
  preload="metadata"
  width={1280}
  height={720}
  aria-label="SHAFT Execution Dashboard 20-second walkthrough covering Light Mode, Suite Discovery, One-Click Allure ZIP Export, Obsidian Dark Mode, Properties Studio, and Custom Theming"
  style={{width: '100%', height: 'auto', aspectRatio: '16 / 9', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-300)'}}
>
  <source src="/video/shaft-dashboard-1280x720.mp4" type="video/mp4" />
  <track
    kind="captions"
    src="/video/shaft-dashboard.en.vtt"
    srcLang="en"
    label="English"
    default
  />
</video>

## Quickstart

Launch the dashboard from any SHAFT Maven or Gradle repository using `shaft-cli`, the Maven plugin, or the standalone executable JAR:

### `shaft-cli` (recommended)

```bash
shaft-cli dashboard
```

Common flags:

```bash
# Start headlessly on a custom loopback port without opening a browser
shaft-cli dashboard --no-open --port 18765

# Launch with an external custom brand/theme JSON bundle
shaft-cli dashboard --theme-config branding/acme-theme.json

# Run isolated security, config, secrets, scheduler, and diff self-checks
shaft-cli dashboard --self-test --json

# Generate a single-file branded Allure HTML report headlessly
shaft-cli dashboard --generate-allure --json
```

### Maven plugin (`shaft-dashboard-maven-plugin`)

```bash
# Start the local dashboard server
mvn io.github.shafthq:shaft-dashboard-maven-plugin:start

# Start with a custom theme JSON file
mvn io.github.shafthq:shaft-dashboard-maven-plugin:start \
  -Dshaft.dashboard.themeConfig=branding/acme-theme.json

# Generate a standalone Allure HTML report or run a scheduled pipeline in CI
mvn io.github.shafthq:shaft-dashboard-maven-plugin:generate-allure
mvn io.github.shafthq:shaft-dashboard-maven-plugin:run-schedule -Dshaft.dashboard.scheduleId=nightly-smoke
```

### Standalone JAR & headless CI schedules

```bash
java -jar shaft-dashboard-standalone.jar --repo . --port 18765 --no-open

# List or execute persisted pipelines from .shaft-dashboard/schedules.json
java -jar shaft-dashboard-standalone.jar --list-schedules --json
java -jar shaft-dashboard-standalone.jar --run-schedule nightly-smoke --json
```

## Core features

- **Zero-config suite discovery & matrix runner:** Automatically discovers TestNG XML suites, TestNG/JUnit 6 test classes and `@Tag`/group annotations, Cucumber `.feature` files, and Maven/Gradle wrappers, then previews the exact validated non-shell `argv` command before execution.
- **Live Console & SSE telemetry:** Streams redacted execution logs over Server-Sent Events (`/api/logs/stream`) with `Last-Event-ID` reconnection, elapsed progress tracking, and floating run controls.
- **Results Inspector & one-click Allure `.zip` export:** Inspects live and archived `allure-results/` and `target/surefire-reports/`, runs side-by-side regression diffs across `target/run-archive/`, and exports a self-contained Allure archive via **Export Allure (.zip)** (`GET /api/results/allure-export`). Exports use canonical path containment, reject symlinks, enforce streaming size caps (`maxZipBytes`), and automatically apply active `--theme-config` branding.
- **Properties Studio & POSIX `0600` secrets hygiene:** Edit SHAFT `.properties` profiles safely through a structured UI and store masked write-only secrets in `secrets.properties` with POSIX `0600` permissions.
- **Doctor analytics & workstation probes:** Stack-aware diagnostics verify JDK 25, Maven/Gradle, Playwright browsers, Appium, Android SDK/ADB/AVDs, iOS Simulators, Docker, and Selenium Grid with guided remediation actions.
- **Fail-closed team RBAC & OIDC:** Loopback (`127.0.0.1`) is the default. Binding a non-loopback address (`--bind`) fails closed unless `--auth-mode` (`token`, `basic`, or `oidc`) and an external `--auth-config` file are explicitly configured with role-based permissions (`VIEWER`, `RUNNER`, `ADMIN`).

## Native custom logos & theming

Brand the dashboard and exported Allure reports for any organization without forking SHAFT. Overrides resolve from highest to lowest precedence:

1. **JVM `-D` system properties** (`-Dshaft.dashboard.*`)
2. **`--theme-config <path>` JSON** (CLI flag or `-Dshaft.dashboard.themeConfig`)
3. **`shaft-dashboard.yaml`** in the repository root
4. **Built-in Caliber v2.1 defaults** (`#005596` Sapphire accent, `#0F172A` Obsidian dark canvas)

All asset paths (`logo`, `darkLogo`, `favicon`, `allureCss`) are validated via canonical `toRealPath()` containment inside the repository root (no absolute paths, symlinks escaping root, or `..` traversal). Color tokens require strict `#RRGGBB` hex values.

### `shaft-dashboard.yaml`

Place an optional `shaft-dashboard.yaml` file at the repository root to declare branding, local mobile discovery and build hooks, managed loopback services, preflight hooks, reusable presets, overview documentation cards, secrets schema overlays, runner restore paths, target overrides, and execution parameters. All asset and file paths are validated for canonical containment inside the repository root (or configured sibling directories where allowed).

```yaml
version: 1
project:
  name: "Acme Shop Quality Hub"
  buildTool: auto # auto | maven | gradle
  frameworks: auto # auto | [testng, junit, cucumber]
  platforms: auto # auto | [web, mobile, api]
  siblingRepos:
    - "../acme-mobile-app"
brand:
  title: "Acme Shop Quality Hub"
  subtitle: "Quality Engineering Hub"
  accentColor: "#0F766E"
  accentHoverColor: "#115E59"
  accentDarkColor: "#2DD4BF"
  headerStartColor: "#134E4A"
  headerEndColor: "#0F766E"
  highlightColor: "#99F6E4"
  logo: "branding/acme-logo-light.svg"
  darkLogo: "branding/acme-logo-dark.svg"
  favicon: "branding/acme-favicon.svg"
  allureCss: "branding/allure-theme.css"
  direction: "ltr" # ltr | rtl | auto
  defaultTheme: "system" # system | light | dark

mobile:
  androidAppPaths:
    - "../acme-mobile-app/android/app/build/outputs/apk/debug/app-debug.apk"
  androidPackageId: "com.acme.shop.qa"
  forbiddenPackageIds:
    - "com.acme.shop.prod"
  iosSimAppPaths:
    - "../acme-mobile-app/ios/build/Build/Products/Debug-iphonesimulator/AcmeShop.app"
  iosBundleId: "com.acme.shop.qa"
  iosDerivedDataPrefix: "~/Library/Developer/Xcode/DerivedData/WebDriverAgent"
  iosBuildWorkspace: "../acme-mobile-app/ios/AcmeShop.xcworkspace"
  iosBuildSchemes:
    - "AcmeShopQA"
  androidBuildDir: "../acme-mobile-app/android"
  androidBuildTask: ":app:assembleDebug"

services:
  - id: appium-local
    label: "Local Appium Server"
    tcpPort: 4723
    startCommand: ["npx", "appium", "--port", "4723"]
    stopCommand: ["pkill", "-f", "appium"]

hooks:
  preflight:
    - id: refresh-api-session
      type: http-session-refresh
      method: POST
      urlProperty: "auth.refresh.url"
      urlTemplate: "${prop:api.baseUrl}/auth/refresh?token=${token}"
      timeoutSeconds: 10
      severity: error
      targetJsonFile: "src/test/resources/session/auth-session.json"
      activeField: "data.status"
      extractPath: "data.auth.accessToken"
      writeTargetField: "token"
      headersFromProperties: "X-Tenant-Id=tenant.id"
      headersFromSecrets: "Authorization=Bearer ${token},X-Api-Key=api.refreshKey"
      bodyTemplate: '{"refreshToken":"${token}","clientId":"${prop:auth.clientId}"}'

presets:
  - id: smoke-ios
    label: "iOS Smoke Suite"
    scope: suite
    scopeId: "src/test/resources/suites/mobile-smoke.xml"
    groups: ["smoke", "ios"]
    runType: immediate
    parameters:
      platform: "ios"
      env: "staging"

overview:
  docs:
    - id: coverage-matrix
      title: "Feature Coverage Matrix"
      path: "docs/coverage-matrix.md"
      type: markdown-table # markdown-table | issues-digest

secrets:
  sessionFiles:
    - path: "src/test/resources/session/auth-session.json"
      label: "QA API Session"
      field: "token"
  keys:
    - key: "api.refreshKey"
      category: "auth"
      label: "Session Refresh API Key"

runner:
  postRunRestorePaths:
    - "src/test/resources/session/auth-session.json"
    - "src/main/resources/properties/custom.properties"

targets:
  ios-local:
    mavenProfile: "ios-sim"
    systemProperties:
      executionAddress: "localhost:4723"
      targetOperatingSystem: "iOS"
  grid:
    mavenProfile: "grid"
    systemProperties:
      executionAddress: "http://selenium-hub:4444"

parameters:
  - key: env
    label: "Target Environment"
    type: select # select | boolean | text
    options: ["staging", "qa", "dev"]
    default: "staging"
    injectAs: systemProperty # systemProperty | suiteParameter | testParameter | testFilter | includeGroups | excludeGroups
    propertyName: "target.env"
  - key: locale
    label: "Test Locale"
    type: select
    options: ["en", "ar"]
    default: "en"
    injectAs: testParameter
    propertyName: "locale"
  - key: platform
    label: "Mobile Platform Filter"
    type: select
    options: ["both", "android", "ios"]
    default: "both"
    injectAs: testFilter
    propertyName: "platformName"
```

### Declarative schema reference (SHAFT 10.1.20270101)

| Section | Keys | Behavior and validation |
| --- | --- | --- |
| `mobile` | `androidAppPaths`, `androidPackageId`, `forbiddenPackageIds`, `iosSimAppPaths`, `iosBundleId`, `iosDerivedDataPrefix`, `iosBuildWorkspace`, `iosBuildSchemes`, `androidBuildDir`, `androidBuildTask` | Configures Android/iOS app discovery, safety blocklists (`forbiddenPackageIds`), prebuilt WebDriverAgent lookup, and local Gradle/Xcode builds. Paths enforce repo or sibling containment; schemes and Gradle tasks use strict character allowlists. |
| `services` | `id`, `label`, `tcpPort`, `startCommand`, `stopCommand` | Monitors local loopback services on `tcpPort` (`1..65535`) and controls lifecycle via non-shell `argv` arrays validated by `DashboardRunValidator.areCliArgsSafe`. |
| `hooks.preflight` | `id`, `type`, `url`, `command`/`argv`, `timeoutSeconds`, `severity`, plus hook options | Executes preflight checks prior to test runs (`timeoutSeconds` clamped to `1..60`, default `5`; `severity` defaults to `warn`). Supports `http-session-refresh` (`HttpSessionRefreshHook`) alongside HTTP, command, JWT expiry, and cloud app checks. |
| `presets` | `id`, `label`, `scope`, `scopeId`, `groups`, `runType`, `parameters` | Defines reusable one-click execution presets combining normalized scope (`all`, `suite`, `group`, `class`, etc.), optional `scopeId`, TestNG/JUnit groups, run type, and parameter defaults. |
| `overview.docs` | `id`, `title`, `path`, `type` | Renders declarative Markdown cards on the dashboard overview from repo-contained files. Supported `type` values: `markdown-table` (default) and `issues-digest`. |
| `secrets` | `sessionFiles[]` (`path`, `label`, `field`), `keys[]` (`key`, `category`, `label`) | Declares repo-contained `.json` session token files (default `field: "token"`) and secret key metadata tracked by `SecretsStore`. Never stores secret values in YAML. |
| `runner` | `postRunRestorePaths[]` | Lists repo-relative file paths restored via `git checkout -- <path>` after run completion, failure, or stop. Rejects absolute paths, leading `-`, `..`, backslashes, NUL bytes, and any symlink in the path chain. |
| `targets` | `<key>.mavenProfile`, `<key>.systemProperties` | Applies optional Maven profiles and validated `-D` system properties via `DefaultExecutionPlanBuilder` in lookup order `<platform>`, `<target>`, `<platform>-<target>` (platforms: `web`, `api`, `android`, `ios`, `desktop`; targets: `local`, `browserstack`, `saucelabs`, `lambdatest`, `grid`). |
| `parameters` | `key`, `label`, `type`, `options`, `default`, `injectAs`, `propertyName` | Declares typed UI/CLI inputs (`select`, `boolean`, `text`). Supports 6 injection modes: `systemProperty`, `suiteParameter`, `testParameter`, `testFilter`, `includeGroups`, and `excludeGroups`. |

### `LocalMobileLifecycle` and macOS proxy diagnostics

For local Android and iOS runs, `TestRunner` invokes `LocalMobileLifecycle` before and after execution to keep simulators, emulators, and Appium clean:

- **Auto-Prepare coordination (`waitForActiveAutoPrepare`):** Waits up to 180 seconds (polling every 1 second) for any active `Auto-Prepare` setup task to finish before launching the mobile run.
- **Orphan Appium session cleanup (`cleanupOrphanAppiumSessions`):** Queries `GET /appium/sessions` (falling back to `GET /sessions` on HTTP 404/405) at `http://127.0.0.1:4723` and sends `DELETE /session/<encodedId>` for every validated orphan session. Fails soft when Appium is offline.
- **Stale macOS WebDriverAgent port cleanup (`cleanupStaleWdaPort`):** Runs only on macOS when `activeAppiumSessions == 0`. Inspects TCP `:8100` via `/usr/sbin/lsof` and terminates only allowlisted executables (`xcodebuild`, `iproxy`, or basenames containing `webdriveragent`).
- **Prebuilt WDA SDK guard (`hasPrebuiltWda`):** Verifies that `derivedDataPath/Build/Products` contains both `WebDriverAgentRunner-Runner.app` and an `*.xctestrun` manifest whose `iphonesimulator<major>` tag matches the target simulator iOS major version.
- **iOS Simulator reuse (`ensureIosSimulatorReady`):** Reuses an already-booted iPhone simulator matching the requested device/OS (`xcrun simctl list devices booted --json`), or boots an available simulator (`xcrun simctl boot` + `bootstatus -b`), and installs the configured `.app` bundle via `xcrun simctl install`.
- **Workspace restoration (`restorePostRunPaths`):** Restores every validated path in `runner.postRunRestorePaths` via `git checkout -- <path>` on completion, failure, or cancellation.
- **macOS `scutil --proxy` probe (`SystemProbe`):** On macOS hosts, Doctor probes `scutil --proxy` for enabled HTTP, HTTPS, and SOCKS proxies targeting loopback addresses. If a configured loopback proxy port is unreachable, Doctor surfaces the `host_proxy_stale` warning with the guided `reset-host-proxy` action (requiring explicit `RESET` confirmation) so stale local proxies do not break Maven, Appium, or browser sessions.

### `HttpSessionRefreshHook` (`type: http-session-refresh`)

Configure a generic session-refresh preflight hook under `hooks.preflight` without hardcoding vendor endpoints or credentials:

- **URL resolution:** Resolves `urlProperty` first, then `urlTemplate`, then `url`. Rejects non-HTTP(S) schemes and control characters.
- **Context-safe interpolation:** Supports `${token}` (loaded from `targetJsonFile` or `SecretsStore`) and `${prop:<key>}` across `urlTemplate` (URL-encoded unless `${prop:...}` supplies the full `http(s)://` prefix), `bodyTemplate` (JSON-escaped), and `headersFromProperties` / `headersFromSecrets` (`Header=propOrTemplate` comma-separated pairs with CRLF/NUL rejection).
- **Property overlay precedence:** Resolves keys from `src/main/resources/properties/secrets.properties`, then `src/main/resources/properties/custom.properties`, then `src/test/resources/properties/custom.properties`, and finally `SecretsStore` / environment variables. Ignores placeholder values starting with `YOUR_` or containing `PASTE`.
- **Dot-path extraction and secure write:** Validates optional `activeField` (accepting `ACTIVE` or `true`), extracts the refreshed token via `extractPath` (or `tokenField`, supporting nested dot paths like `data.auth.accessToken`), and writes `writeTargetField` into `targetJsonFile` with owner-only `0600` permissions after canonical root containment and symlink checks.
- **Retries and redaction:** Retries transient errors up to 3 attempts, fails fast on HTTP 401/403, redacts active tokens from error output, and skips cleanly when the run context sets `refreshSessions=false`.

### `TransientSuiteXmlBuilder` (`testParameter` and `testFilter`)

When a TestNG suite run uses `suiteParameter`, `testParameter`, `testFilter`, `includeGroups`, or `excludeGroups` parameters, `TransientSuiteXmlBuilder` clones and transforms the source XML in memory with an XXE-hardened DOM parser (external entities, external DTDs, and XInclude disabled) and writes the transient file exclusively under `target/shaft-dashboard/suites/suite-<8hex>.xml` without modifying `src/test/resources/`:

- **`injectAs: testParameter`:** Upserts `<parameter name="..." value="..."/>` onto every retained `<test>` element in the transient suite.
- **`injectAs: testFilter`:** Filters `<test>` nodes inside `<suite>`, retaining only nodes that have a matching child `<parameter>` (`name` and `value`) or whose `name` attribute contains the filter value. Values `both` and `all` act as pass-through filters and keep all `<test>` nodes.

### `ReportMailer` SMTP configuration and `mail.smtp.*` fallbacks

`ReportMailer` sends branded HTML execution summaries and optional zipped Allure HTML attachments over pure-JDK RFC SMTP (STARTTLS on `587`, SSL/SMTPS on `465`, or plain on `25`) using credentials exclusively from `SecretsStore` or environment variables:

| Setting | Lookup order (highest to lowest) | Default / Notes |
| --- | --- | --- |
| SMTP host | `SHAFT_SMTP_HOST`, `SMTP_HOST`, `mail.smtp.host` | Required for direct SMTP delivery |
| SMTP port | `SHAFT_SMTP_PORT`, `SMTP_PORT`, `mail.smtp.port` | `587` |
| SMTP username | `SHAFT_SMTP_USER`, `SMTP_USER`, `SHAFT_SMTP_USERNAME`, `mail.smtp.user` | Optional (enables `AUTH LOGIN` / `AUTH PLAIN` when paired with password) |
| SMTP password | `SHAFT_SMTP_PASSWORD`, `SMTP_PASSWORD`, `SHAFT_SMTP_PASS`, `mail.smtp.password` | Never logged or returned by `GET` status endpoints |
| Sender (`From`) | `SHAFT_SMTP_FROM`, `SMTP_FROM`, `mail.from` | Falls back to SMTP username if it contains `@` |
| Default recipient (`To`) | `SHAFT_SMTP_TO`, `SMTP_TO`, `mail.to` | Used when request `to` is blank |
| TLS mode | `SHAFT_SMTP_TLS`, `SMTP_TLS` | `ssl`/`smtps`, `starttls`/`tls`, `plain`/`none`; inferred from port (`465` -> SSL, `25` -> PLAIN, else STARTTLS) |

Security and resilience guarantees: rejects CR/LF/NUL control characters in `from`, `to`, and `subject` headers, enforces a 20-second connect/read socket timeout, caps zipped Allure HTML attachments at 15 MB (`MAX_ATTACHMENT_BYTES`), writes a local preview at `target/shaft-dashboard/email-report/summary.html`, and returns `dryRun` previews or a `mailto:` URI fallback when SMTP is unconfigured.

### `--theme-config` JSON schema (`BrandPack`)

Pass a local JSON file via `shaft-cli dashboard --theme-config branding/acme-theme.json` (keys may sit at the top level or nested under `"brand"`):

```json
{
  "title": "Acme Shop Quality Hub",
  "subtitle": "Quality Engineering Hub",
  "accentColor": "#0F766E",
  "accentHoverColor": "#115E59",
  "accentDarkColor": "#2DD4BF",
  "headerStartColor": "#134E4A",
  "headerEndColor": "#0F766E",
  "highlightColor": "#99F6E4",
  "logo": "branding/acme-logo-light.svg",
  "darkLogo": "branding/acme-logo-dark.svg",
  "favicon": "branding/acme-favicon.svg",
  "allureCss": "branding/allure-theme.css",
  "direction": "ltr",
  "defaultTheme": "system"
}
```

### System property overrides

| Property | Purpose | Example |
| --- | --- | --- |
| `shaft.dashboard.themeConfig` | Path to external theme JSON file | `-Dshaft.dashboard.themeConfig=branding/acme-theme.json` |
| `shaft.dashboard.brandTitle` | Override header & document brand title | `-Dshaft.dashboard.brandTitle="Acme QA"` |
| `shaft.dashboard.brandLogo` | Override repo-contained logo path | `-Dshaft.dashboard.brandLogo=branding/logo.svg` |
| `shaft.dashboard.brandAccent` | Override primary accent (`#RRGGBB`) | `-Dshaft.dashboard.brandAccent=#0F766E` |

### Theme behavior & endpoints

- **Automatic light/dark logo swap & favicon:** The UI loads `GET /api/brand/logo` in light mode, `GET /api/brand/logo?mode=dark` when switching to Obsidian Dark Mode (`#dashboard-theme-select`), and `GET /api/brand/favicon` (plus `/favicon.ico`) for browser tabs.
- **RTL & localization:** Setting `"direction": "rtl"` mirrors logical CSS layouts (`margin-inline`, `padding-inline`, `border-inline`) while preserving bidirectional readability for test IDs, stack traces, and metrics.
- **Caliber v2.1 accessibility:** Dual-ring focus indicators (`>= 3:1` SC 1.4.11), `>= 4.5:1` WCAG 2.2 AA text contrast across light/dark surfaces, `prefers-reduced-motion` support, and 4-phase async button feedback (`Exporting ZIP...` -> `Exported ZIP`).
- **Runtime inspection:** Verify active brand settings at `GET /api/config` (`brand.title`, `brand.accentColor`, `brand.hasLogo`, `brand.hasDarkLogo`, `brand.hasFavicon`, `brand.direction`, `brand.defaultTheme`).

## Agentic delivery

For turnkey branded dashboard handovers, invoke the **`$shaft-developer`** skill and route to the **`dashboard-delivery`** specialist (`shaft-skills/shaft-developer/references/specialists/dashboard-delivery.md`). It automates public brand token extraction, `shaft-dashboard.yaml` / `--theme-config` generation, WCAG 2.2 AA light/dark/RTL verification, one-click `GET /api/results/allure-export` ZIP integrity checks, and secret-hygiene scanning prior to delivery.

## Related

- [Live Dashboard & Unified Test Observability](/shaft/reporting/shaft-live-dashboard-and-observability)
- [Architecture and reporting (Allure 3 & ExecutionSummary v2)](/shaft/guides/architecture-and-reporting)
- [SHAFT CLI command reference](/shaft/reference/cli-commands)
- [Properties & configuration reference](/shaft/reference/properties/)
- [AI agent skills & routing](/shaft/agentic/skills)
