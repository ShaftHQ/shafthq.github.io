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

```yaml
version: 1
project:
  name: "Acme Shop Quality Hub"
  buildTool: auto # auto | maven | gradle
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
```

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

- [Architecture and reporting (Allure 3 & ExecutionSummary v2)](/shaft/guides/architecture-and-reporting)
- [SHAFT CLI command reference](/shaft/reference/cli-commands)
- [Properties & configuration reference](/shaft/reference/properties/)
- [AI agent skills & routing](/shaft/agentic/skills)
