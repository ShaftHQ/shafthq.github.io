---
id: Playwright_Backend
title: Playwright Backend
sidebar_label: Playwright Backend
description: "Use SHAFT GUI actions and assertions through the Microsoft Playwright Java backend."
keywords: [SHAFT, Playwright, GUI, browser actions, element actions, assertions, tracing]
tags: [web, Playwright, gui]
---

SHAFT can run GUI tests through Microsoft Playwright while keeping the same
high-level SHAFT browser, element, alert, and assertion entry points.

```java title="PlaywrightTest.java"
import com.shaft.driver.SHAFT;
import org.testng.annotations.*;

public class PlaywrightTest {
    private SHAFT.GUI.Driver driver;

    @BeforeMethod
    public void openBrowser() {
        driver = new SHAFT.GUI.Playwright();
    }

    @Test
    public void search() {
        driver.browser().navigateToURL("https://example.com");
        driver.assertThat().browser().title().contains("Example");
    }

    @AfterMethod(alwaysRun = true)
    public void closeBrowser() {
        driver.quit();
    }
}
```

Use `SHAFT.GUI.WebDriver` for the Selenium/Appium backend and
`SHAFT.GUI.Playwright` for the Playwright backend. Both implement
`SHAFT.GUI.Driver`, so test classes can choose the backend at setup time.

## Configuration

Common browser settings continue to use the existing web properties:

- `targetBrowserName`
- `headlessExecution`
- `baseURL`
- `browserWindowWidth`
- `browserWindowHeight`
- `storageStatePath` — auto-loads a storage-state JSON file on driver init (see [Auto-load storage state on driver init](/shaft/reference/actions/GUI/Browser_Actions#auto-load-storage-state-on-driver-init)); `readState()` accepts both SHAFT v1.0 (`localStorage` map, `expiry` ms) and standard Playwright JSON (`{name, value}` array, `expires` seconds) since `AutomatestHQ/shaft#8490` (PR `#8493`), `peekOrigin()` falls back to `origins[].origin`, `saveStorageState()` writes SHAFT v1.0 format, and both `BrowserStorageStateManager.load()` and `PlaywrightStorageStateManager.load()` scrub raw values from runtime load errors
- mobile emulation viewport and user-agent settings

Playwright-specific properties use the `playwright.` prefix:

- `playwright.browserName`: optional override for the Playwright browser engine.
- `playwright.deviceName`: optional Playwright device descriptor for the browser context.
- `playwright.connectionMode`: `local`, `connect`, or `connectOverCDP`.
- `playwright.endpoint`: WebSocket or CDP endpoint for remote Playwright sessions.
- `playwright.channel`: optional Chromium channel.
- `playwright.slowMo`: Playwright slow motion in milliseconds.
- `playwright.launchTimeoutMilliseconds`
- `playwright.defaultTimeoutMilliseconds`
- `playwright.navigationTimeoutMilliseconds`
- `playwright.artifactsDirectory`
- `playwright.downloadsDirectory`
- `playwright.acceptDownloads`
- `playwright.tracing.enabled`
- `playwright.tracing.onRetryOnly`
- `playwright.tracing.screenshots`
- `playwright.tracing.snapshots`
- `playwright.tracing.sources`

`playwright.deviceName` accepts names from Microsoft Playwright's device
descriptor registry. SHAFT reads that registry when creating the context and
also provides current-device aliases for `Galaxy S26 Ultra` and
`iPhone 17 Pro Max`. When `playwright.browserName` is empty, SHAFT uses the
descriptor's default browser type; an explicit `playwright.browserName` still
wins.

For reviewed local browser ownership, configure `infrastructure.profile` as
`PLAYWRIGHT` and use the [managed Playwright browser setup
flow](/shaft/start/local-infrastructure/services#install-managed-playwright-browsers).
SHAFT requires a compatible receipt before local driver creation. Remote
connections, explicit browser channels, and an existing
`PLAYWRIGHT_BROWSERS_PATH` keep their caller-owned precedence.

```properties title="src/main/resources/properties/custom.properties"
targetBrowserName=chrome
headlessExecution=true
baseURL=https://example.com
browserWindowWidth=1280
browserWindowHeight=720

playwright.browserName=chromium
playwright.deviceName=
playwright.connectionMode=local
playwright.endpoint=
playwright.channel=
playwright.slowMo=0
playwright.launchTimeoutMilliseconds=30000
playwright.defaultTimeoutMilliseconds=30000
playwright.navigationTimeoutMilliseconds=30000
playwright.artifactsDirectory=target/playwright-artifacts
playwright.downloadsDirectory=
playwright.acceptDownloads=true
playwright.tracing.enabled=false
playwright.tracing.onRetryOnly=true
playwright.tracing.screenshots=true
playwright.tracing.snapshots=true
playwright.tracing.sources=true
```

The same settings are available programmatically:

```java title="PlaywrightConfig.java"
SHAFT.Properties.playwright.set()
        .browserName("chromium")
        .connectionMode("local")
        .launchTimeoutMilliseconds(30000)
        .defaultTimeoutMilliseconds(30000)
        .navigationTimeoutMilliseconds(30000)
        .artifactsDirectory("target/playwright-artifacts")
        .acceptDownloads(true)
        .tracingOnRetryOnly(true);
```

Remote sessions use `playwright.connectionMode` and `playwright.endpoint`:

```properties title="src/main/resources/properties/custom.properties"
playwright.connectionMode=connect
playwright.endpoint=ws://localhost:3000
```

Tracing is disabled by default. When SHAFT retry evidence capture is enabled,
`playwright.tracing.onRetryOnly=true` enables tracing for the retry attempt and
attaches the resulting Playwright trace zip to the SHAFT report.

### Connect to hosted Chromium over CDP

Use `connect` for a Playwright server and `connectOverCDP` for a Chromium
browser's Chrome DevTools Protocol endpoint. For a hosted browser, copy the
browser-level WebSocket URL from your provider. The
[Cloudbrowser CDP connection guide](https://cloudbrowser.tv/docs/connections)
shows where to get that URL. Set it as `REMOTE_CHROME_CDP_URL` in your test
environment so any credentials in the URL stay out of committed properties.

```java title="RemoteChromeTest.java"
import com.shaft.driver.SHAFT;

public class RemoteChromeTest {
    public static void main(String[] args) {
        SHAFT.Properties.playwright.set()
                .browserName("chromium")
                .connectionMode("connectOverCDP")
                .endpoint(System.getenv("REMOTE_CHROME_CDP_URL"));

        var driver = new SHAFT.GUI.Playwright();
        try {
            driver.getDriver().navigate("data:text/html,<title>Remote Chrome test</title>");
            System.out.println(driver.getDriver().title());
        } finally {
            driver.quit();
        }
    }
}
```

SHAFT creates a new browser context and page for the test. Cookies in the
hosted browser's existing context stay separate. Call `quit()` to close the
test context and connection, then stop the remote browser through your
provider when you no longer need it.

## Native Access

```java title="NativePlaywright.java"
SHAFT.GUI.Playwright driver = new SHAFT.GUI.Playwright();

com.microsoft.playwright.Page page = driver.getDriver();
com.microsoft.playwright.BrowserContext context = driver.getNativeContext();
com.microsoft.playwright.Playwright playwright = driver.getPlaywright();
```

Element actions accept SHAFT locators and concrete Playwright actions also
accept native `com.microsoft.playwright.Locator` objects.

```java title="NativeLocator.java"
SHAFT.GUI.Playwright driver = new SHAFT.GUI.Playwright();

var saveButton = driver.getDriver().getByRole(
        com.microsoft.playwright.options.AriaRole.BUTTON,
        new com.microsoft.playwright.Page.GetByRoleOptions().setName("Save"));

driver.element().click(saveButton);
driver.assertThat().element(saveButton).isVisible();
```

The SHAFT locator builder keeps `build()` for Selenium and adds Playwright
support:

```java title="PortableLocator.java"
var shaftLocator = SHAFT.GUI.Locator.hasTagName("button").hasText("Save").buildPortable();
var playwrightLocator = SHAFT.GUI.Locator.hasTagName("button").hasText("Save")
        .buildForPlaywright(driver.getDriver());
```

## Mapping Tree

Legend:

- `Supported`: implemented for Playwright.
- `Native`: available through a native Playwright overload or native context.
- `WebDriver-only`: intentionally remains on Selenium/Appium because the feature
  depends on Selenium, Appium, CDP wrappers, or Lighthouse.

### Driver

| WebDriver entry point | Playwright mapping |
| --- | --- |
| `new SHAFT.GUI.WebDriver()` | `new SHAFT.GUI.Playwright()` |
| `quit()` | Supported; closes page, context, browser, Playwright runtime, and trace |
| `browser()` | Supported: `com.shaft.gui.playwright.browser.BrowserActions` |
| `element()` | Supported: `com.shaft.gui.playwright.element.ElementActions` |
| `alert()` | Supported through Playwright dialog event bridge |
| `assertThat()` / `verifyThat()` | Supported through SHAFT validations |
| `getDriver()` | Supported; returns native `Page` |
| WebDriver native object | `getNativeContext()` returns `BrowserContext`; `getPlaywright()` returns runtime |
| `touch()` | WebDriver-only/Appium-only |
| `async()` | WebDriver-only |
| `act(...)` natural GUI actions | Supported through the trust-gated natural-action planner; Appium touch intents still return an unsupported touch-action reason |

### Browser Actions

| WebDriver browser action | Playwright mapping |
| --- | --- |
| `navigateToURL(url)` | Supported: `Page.navigate` |
| `navigateToURL(url, WindowType)` | Supported: new Playwright page |
| `navigateToURL(url, expectedUrl)` | Supported: navigate then wait for URL |
| `navigateToURLWithBasicAuthentication(...)` | Supported by embedding credentials in URL |
| `navigateBack()` / `navigateForward()` | Supported |
| `refreshCurrentPage()` | Supported |
| `closeCurrentWindow()` | Supported; closes current page |
| `maximizeWindow()` / `setWindowSize(w,h)` / `fullScreenWindow()` | Supported as viewport size |
| `getCurrentURL()` / `getCurrentWindowTitle()` / `getPageSource()` | Supported |
| `getWindowHandle()` / `getWindowHandles()` | Supported as page URL handles |
| `switchToWindow(nameOrHandle)` | Supported by URL, title, or index |
| `getWindowPosition()` | Supported as fixed `0,0` viewport origin |
| `getWindowSize()` / `getWindowWidth()` / `getWindowHeight()` | Supported from viewport |
| `addCookie()` / `getCookie()` / `getAllCookies()` / cookie getters | Supported through `BrowserContext.cookies()` |
| `deleteCookie()` / `deleteAllCookies()` | Supported |
| `saveStorageState(path)` / `loadStorageState(path)` | Supported; same JSON schema as WebDriver, files are interchangeable between backends |
| `captureScreenshot()` / `captureScreenshot(type)` | Supported; attached to SHAFT report |
| `capturePageSnapshot()` / `captureSnapshot()` | Supported as HTML attachment |
| `waitForLazyLoading()` | Playwright load-state wait (not the Selenium navigation DOM-quiet window) |
| `getContext()` / `setContext()` / `getContextHandles()` | Supported for the Playwright page context |
| `mock()` / `intercept()` / `interceptRequest()` / `clearNetworkInterceptors()` / contract recording and replay | Supported through Playwright `BrowserContext` routing while preserving SHAFT's Selenium HTTP request/response contract |
| `routeFromHar(harPath)` | Supported; same HAR 1.2 replay behavior as WebDriver |
| `generateLightHouseReport()` | WebDriver-only |
| `accessibility()` | Supported through bundled axe-core injection into the active Playwright page |

### Element Actions

| WebDriver element action | Playwright mapping |
| --- | --- |
| `click()` | Supported |
| `clickUsingJavascript()` | Supported with element JS evaluation |
| `hover()` / `hoverAndClick()` | Supported |
| `doubleClick()` | Supported |
| `clickAndHold()` | Supported with Playwright mouse |
| `dragAndDrop()` / `dragAndDropByOffset()` | Supported |
| `type()` / `typeAppend()` / `typeSecure()` / `clear()` | Supported |
| `typeFileLocationForUpload()` / file drop upload | Supported for input file locators |
| `select()` | Supported |
| `setValueUsingJavaScript()` / `submitFormUsingJavaScript()` | Supported |
| `scrollToElement()` | Supported |
| `captureScreenshot()` | Supported and attached to report |
| `getElementsCount()` | Supported |
| `waitUntilEnabled()` / `waitUntilDisabled()` | Supported |
| `getTableRowsData()` | Supported |
| `switchToIframe()` / `switchToDefaultContent()` / `getCurrentFrame()` | WebDriver-style frame switching is WebDriver-only; use native Playwright frame locators |
| `executeNativeMobileCommand()` | WebDriver-only/Appium-only |
| Clipboard helpers | WebDriver-only in the first Playwright backend |

### Assertions And Verifications

Playwright-backed browser and element assertions use Playwright's native
auto-waiting assertion engine where available, then report through SHAFT
validations so checkpoints, validation screenshots, and WebDriver-style
validation metadata are preserved.

| WebDriver assertion surface | Playwright mapping |
| --- | --- |
| Driver `assertThat().browser()` / `verifyThat().browser()` | Supported through SHAFT validations |
| Browser `url()` / `title()` / `text()` / `attribute(name)` | Supported |
| Driver `assertThat().element(locator)` / `verifyThat().element(locator)` | Supported for SHAFT locators and native Playwright locators |
| Element `exists()` / `doesNotExist()` | Supported |
| Element `attribute()` / `domAttribute()` / `domProperty()` / `property()` | Supported |
| Element `text()` / `textTrimmed()` / `cssProperty()` | Supported |
| Element state checks: selected, checked, visible, enabled, hidden, disabled | Supported |
| Element visual reference assertions | Supported with `shaft-visual`; captures `Locator.screenshot()` bytes |
| Standalone object/file/number/API assertions | Unchanged |

Playwright visual reference assertions use the same fluent element API:

```java title="PlaywrightVisualAssertion.java"
driver.assertThat().element(By.id("logo")).matchesReferenceImage();
driver.verifyThat().element(By.id("logo"))
      .doesNotMatchReferenceImage(ValidationEnums.VisualValidationEngine.EXACT_OPENCV);
```

The no-argument Playwright overload uses OpenCV because Selenium Shutterbug
requires a WebDriver session. Explicit OpenCV and Applitools Eyes engines compare
the Playwright screenshot bytes through `shaft-visual`; explicit Shutterbug
requests fall back to OpenCV for Playwright.

### Accessibility And Network Parity

Playwright browser actions expose the same network mocking and validation entry
points as WebDriver:

```java title="PlaywrightNetwork.java"
driver.browser()
      .mock(request -> request.getUri().contains("/inventory"), response)
      .and()
      .clearNetworkInterceptors();
```

`interceptRequest()` supports response assertions/verifications through the
existing SHAFT validation callbacks. Routes are scoped to the active Playwright
browser context and can be cleared with `clearNetworkInterceptors()`.

Contract replay uses the same route owner, so Playwright-backed tests can record
or validate live browser traffic and replay captured responses:

```java title="PlaywrightContractReplay.java"
driver.browser().startContractRecording(
        "src/test/resources/contracts/inventory.json",
        "/inventory");
driver.browser().navigateToURL("https://example.com/inventory");
SHAFT.Contracts.stopRecording();

driver.browser().replayContract("src/test/resources/contracts/inventory.json");
```

Accessibility scans run axe-core in the active Playwright page and attach the
same SHAFT accessibility artifacts used by WebDriver checks:

```java title="PlaywrightAccessibility.java"
driver.browser()
      .accessibility()
      .setPageName("checkout")
      .assertNoCriticalViolations()
      .backToBrowserContract()
      .captureScreenshot();
```

### Performance Budgets

API performance reports now include p50, p90, p95, and p99 endpoint latency
columns plus a JSON export beside the HTML report. API endpoint budgets use the
normalized endpoint names shown in the report:

```properties title="src/main/resources/properties/custom.properties"
apiEndpointPerformanceBudgets=users=500,orders/{id}=750
failOnApiPerformanceBudgetViolation=true
```

Playwright browser action timings are recorded for browser actions, element
actions, and Playwright-backed validations when performance reporting or browser
budgets are enabled. Page-load timings are recorded for Playwright navigation
and load-state waits.

```properties title="src/main/resources/properties/custom.properties"
browserActionPerformanceBudgets=playwright.element.click=750,playwright.validation.elementVisible=1000
pageLoadPerformanceBudgets=https://example.com/checkout=3000,*=5000
failOnBrowserPerformanceBudgetViolation=false
```

The browser budget report is written as `BrowserPerformanceReport_*.html` and
`BrowserPerformanceReport_*.json` in `PerformanceReportFolderPath`. Budget
metrics use p95. Set the fail flag to `true` when CI should fail on violations;
leave it `false` to report warnings only.

## Related

- [Web testing](/shaft/testing/web)
- [Browser Actions](/shaft/reference/actions/GUI/Browser_Actions)
- [Element Actions](/shaft/reference/actions/GUI/Element_Actions)
- [Element validations](/shaft/reference/actions/Validations#element-validations)
- [SHAFT Locator Builder](/shaft/reference/actions/GUI/Locators_And_Self_Healing#shaft-locator-builder)
