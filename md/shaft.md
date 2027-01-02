# SHAFT Engine — Unified Java 25 & Agentic E2E Test Automation

Unified Java 25 and agentic E2E test automation engine across Web, Mobile, API, Database, CLI, and Desktop with Allure 3 and ExecutionSummary v2 evidence.

Canonical HTML: https://docs.automatest.org/shaft
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT Engine overview

SHAFT Engine ([`AutomatestHQ/shaft`](https://github.com/AutomatestHQ/shaft)) is an MIT-licensed unified Java 25 and agentic E2E test automation engine maintained by [Automatest](https://www.automatest.org/) alongside [Chaos Engine](/chaos/) (`AutomatestHQ/chaos-engine`) and [Chaos Terminal](https://github.com/AutomatestHQ/chaos-terminal) (`AutomatestHQ/chaos-terminal`). It covers Web (`Selenium 4.55.0 BiDi` + `Playwright 1.66.1`), Mobile (`Appium 11.1.0` + Flutter), API (`REST`, `GraphQL`, `SSE`, `gRPC`), Database (`JDBC`), CLI/SSH, and Desktop (`UIA`, `SikuliX`, `OCR`). Every run produces Allure `3.34.1` reports and standalone dark/light `ExecutionSummaryReport` v2 evidence automatically.

![SHAFT Engine 3-line Java 25 test to Allure 3 report](/img/walkthroughs/shaft-3line-to-allure-animated.svg)

## Watch the 26-second hero clip

<video
  controls
  preload="metadata"
  width={1280}
  height={720}
  aria-label="SHAFT Engine 26-second hero demo clip"
  style={{width: '100%', height: 'auto', aspectRatio: '16 / 9', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-300)'}}
>
  <source src="/video/shaft-hero-1280x720.mp4" type="video/mp4" />
  <track
    kind="captions"
    src="/video/shaft-hero.en.vtt"
    srcLang="en"
    label="English"
    default
  />
</video>

## Current baseline

- SHAFT Engine: `10.1.20270102`
- Java: `25`
- Maven: `3.9+`

## Add SHAFT BOM to Maven

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>io.github.shafthq</groupId>
      <artifactId>shaft-bom</artifactId>
      <version>10.1.20270102</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>
```

Run your test suite or verify in 3 lines of Java 25:

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/shaft/");
driver.verifyThat().browser().title().contains("SHAFT Engine");
```

```bash
mvn test
```

## Interactive quick-start and ecosystem architecture

Switch between all six Automatest tools and compare copy-ready POSIX and Windows PowerShell diagnostic one-liners:

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-dark"
    src="/img/chaos/automatest-ecosystem-architecture-dark.svg"
    alt="Automatest ecosystem architecture connecting Chaos Engine, SHAFT Engine, Chaos Cut, Chaos Control, Chaos Terminal, and Chaos VR (dark theme)"
    width="840"
    height="320"
    decoding="async"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    className="caliber-only-light"
    src="/img/chaos/automatest-ecosystem-architecture-light.svg"
    alt="Automatest ecosystem architecture connecting Chaos Engine, SHAFT Engine, Chaos Cut, Chaos Control, Chaos Terminal, and Chaos VR (light theme)"
    width="840"
    height="320"
    decoding="async"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Related

- [Execution Dashboard guide & walkthrough video](/shaft/guides/execution-dashboard)
- [First test to Allure report walkthrough](/shaft/walkthroughs/first-test-to-allure-report)
- [Upgrade an existing suite](/shaft/start/quick-start#existing-project-upgrade)
- [20-facade Java 25 API reference](/shaft/reference/java-api/)
- [Interactive properties generator](/shaft/reference/properties/)
- [Single-page AI agent contract](/shaft/agents/)
