# Pillars of successful test automation

How SHAFT helps teams build scalable, reliable, and maintainable test automation frameworks.

Canonical HTML: https://docs.automatest.org/shaft/features/test-automation-pillars
Hub Index: https://docs.automatest.org/llms.txt

# Pillars of successful test automation

The **Pillars of successful test automation** are **Scalability**,
**Reliability**, and **Maintainability**. SHAFT supports them by keeping test
intent in the test code and moving browser, mobile, API, evidence,
configuration, and recovery mechanics into one engine.

```mermaid
flowchart LR
    Suite["SHAFT test automation framework"]

    subgraph Scalability["Scalability"]
        direction TB
        ScaleGoal["Run more useful coverage without duplicating test logic"]
        Parallel["Parallel execution"]
        Surfaces["Web, mobile, API, CLI, DB"]
        Remote["Grid, Docker, BrowserStack"]
        Config["Property-driven environments"]
        ScaleGoal --> Parallel --> Surfaces --> Remote --> Config
    end

    subgraph Reliability["Reliability"]
        direction TB
        ReliableGoal["Make failures deterministic, observable, and actionable"]
        Sync["Built-in synchronization"]
        Evidence["Allure logs, screenshots, video, traces"]
        Retry["Small retry budgets with retry evidence"]
        Checks["Fluent assertions and validations"]
        ReliableGoal --> Sync --> Evidence --> Retry --> Checks
    end

    subgraph Maintainability["Maintainability"]
        direction TB
        MaintainGoal["Keep tests readable as products and platforms change"]
        Facade["One SHAFT facade"]
        Locators["Smart and fluent locators"]
        Data["External test data"]
        Recovery["Optional Heal recovery"]
        MaintainGoal --> Facade --> Locators --> Data --> Recovery
    end

    Suite --> ScaleGoal
    Suite --> ReliableGoal
    Suite --> MaintainGoal
```

## Scalability

Scalability means the framework can add browsers, devices, environments, and
test volume without forcing every test class to fork. SHAFT does this by
putting execution choice behind configuration and keeping the test body on the
same facade.

| SHAFT support | What it enables |
| --- | --- |
| WebDriver and Playwright backends | Choose Selenium/Appium WebDriver or Playwright per test setup while keeping SHAFT GUI actions. |
| Web, mobile, API, CLI, database, and test data namespaces | Keep different test surfaces in one framework instead of separate helper stacks. |
| TestNG, JUnit, and Cucumber integration | Use the runner that fits the project and CI pipeline. |
| TestNG parallel settings and ThreadLocal driver pattern | Run independent test methods, classes, suites, or data providers in parallel without sharing a driver instance. |
| `SHAFT.CrossBrowserMode` | Run the same browser test class against Chrome, Firefox, and Safari sequentially or in parallel when Docker is available. |
| `executionAddress` | Move the same test code from local execution to Docker, Selenium Grid, BrowserStack, Appium, or another remote WebDriver endpoint. |
| `headlessExecution` and `maximumPerformanceMode` | Reduce desktop browser overhead when the suite needs faster CI feedback. |
| `shaft-bom` and optional modules | Add heavy capabilities such as Visual, Video, SikuliX, Heal, BrowserStack SDK, Capture, Doctor, MCP, or AI providers only when the project needs them. |

```properties title="src/main/resources/properties/custom.properties"
executionAddress=localhost:4444
targetOperatingSystem=Linux
targetBrowserName=chrome
headlessExecution=true
SHAFT.CrossBrowserMode=parallelized
```

## Reliability

Reliability means a passing test represents a real pass and a failing test
carries enough evidence to explain the failure. SHAFT reduces accidental
flakiness by centralizing waits, retries, reports, and validation behavior.

| SHAFT support | What it protects |
| --- | --- |
| Element lookup timeout and fluent waits | Element actions retry until the element is available instead of relying on sleeps in every test. |
| Browser lazy-loading waits | Browser actions can wait for document readiness, network quiet time, jQuery, and Angular signals when the page exposes them. |
| Explicit condition waits | Tests can wait for business states such as a status value, count, URL, title, or spinner state. |
| Fluent assertions and verifications | UI, API, file, number, object, and schema checks use one reporting path. |
| Retry analyzer and JUnit extension | Retries are opt-in and bounded by `retryMaximumNumberOfAttempts`. |
| Retry evidence capture | `forceCaptureSupportingEvidenceOnRetry=true` enables richer evidence on retry attempts. |
| Allure report integration | Actions, logs, screenshots, request/command evidence, and attachments are grouped with the test result. |
| SHAFT Doctor | Failed-run evidence can be packaged and diagnosed without relying on a live provider by default. |

```properties title="src/main/resources/properties/custom.properties"
defaultElementIdentificationTimeout=10
waitForUiStateTimeout=600
retryMaximumNumberOfAttempts=1
forceCaptureSupportingEvidenceOnRetry=true
evidenceLevel=CUSTOM
screenshotParams_whenToTakeAScreenshot=ValidationPointsOnly
attachFullLog=true
```

Use explicit waits for application states that the browser cannot infer:

```java title="ReliableStateWait.java"
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;

driver.browser().navigateToURL("https://example.test/orders");
driver.element().click("Refresh orders");
driver.element().waitUntil(ExpectedConditions.textToBePresentInElementLocated(
    By.id("sync-status"), "Complete"));
driver.assertThat(By.id("order-count")).text().isEqualTo("25");
```

## Maintainability

Maintainability means product changes require small, obvious test updates.
SHAFT helps by making tests describe user intent, keeping configuration outside
test logic, and supporting common automation design patterns.

| SHAFT support | What it keeps maintainable |
| --- | --- |
| `SHAFT` facade | Test code uses one entry point for GUI, API, CLI, DB, test data, properties, reporting, and validations. |
| Fluent action chains | Tests and page objects read as workflows instead of low-level WebDriver calls. |
| Page Object Model and thin base-class patterns | Locators, page actions, and lifecycle setup stay in predictable places. |
| Locator Builder | Generated and repository locators use `hasAnyTagName().hasId(...)`, then `hasRole(...)`, then native relative `By.xpath(...)` only. |
| Smart Locators | `inputField(...)` and `clickableField(...)` stay for human exploration only; generated code must not emit them. |
| Native WebDriver access | Teams can drop to Selenium/Appium APIs only when a specialized case needs it. |
| External test data | JSON, CSV, Excel, YAML, and properties files keep data and environment values out of test methods. |
| Programmatic and file-based properties | Environment changes can be made through properties or Maven `-D` overrides. |
| Optional SHAFT Heal | Web locator recovery is explicit, trust-gated, reported, and kept separate from normal test code. |

```java title="MaintainableLoginTest.java"
import com.shaft.driver.SHAFT;
import com.shaft.enums.internal.Role;

public class LoginTest {
    private SHAFT.GUI.WebDriver driver;
    private SHAFT.TestData.JSON users;

    @BeforeMethod
    public void setUp() {
        driver = new SHAFT.GUI.WebDriver();
        users = new SHAFT.TestData.JSON("testData/users.json");
    }

    @Test
    public void userCanLogIn() {
        driver.browser().navigateToURL("/login");
        driver.element()
                .type(SHAFT.GUI.Locator.hasAnyTagName().hasId("email").build(), users.getTestData("valid.email"))
                .type(SHAFT.GUI.Locator.hasAnyTagName().hasId("password").build(), users.getTestData("valid.password"))
                .click(SHAFT.GUI.Locator.hasRole(Role.BUTTON).hasNormalizedText("Log in").build());
        driver.assertThat().browser().url().contains("/dashboard");
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown() {
        driver.quit();
    }
}
```

## Choosing Features By Pillar

| If the team needs... | Start with... |
| --- | --- |
| Faster CI feedback | TestNG/JUnit parallel execution, ThreadLocal drivers, headless execution, and remote Grid capacity. |
| Wider platform coverage | `executionAddress`, `targetOperatingSystem`, `targetBrowserName`, BrowserStack, Appium, and CrossBrowserMode. |
| Less UI timing noise | Built-in synchronization, explicit waits, and a low retry budget with retry evidence. |
| Better failure triage | Allure evidence, screenshots, full logs, retry artifacts, Doctor, video, and Playwright tracing where used. |
| Lower selector churn | Author-written ids via the locator builder, ARIA roles, Page Objects, and optional SHAFT Heal. |
| Cleaner test data changes | `SHAFT.TestData` with JSON, CSV, Excel, YAML, or properties files. |
| Smaller dependency footprint | `shaft-engine` plus only the optional SHAFT modules the project actually uses. |

## Related

- [Architecture](/shaft/features/architecture)
- [Features and modules](/shaft/features/modules)
- [Web testing](/shaft/testing/web)
- [How SHAFT reduces flakiness](/shaft/testing/flakiness)
- [Parallel Execution](/shaft/reference/configuration/parallelExecution)
- [Solution Design](/shaft/reference/guides/Solution_Design)
- [Generated locator policy](/shaft/reference/actions/GUI/Locators_And_Self_Healing#generated-locator-policy)
- [Smart Locators](/shaft/reference/actions/GUI/Locators_And_Self_Healing#smart-locators)
- [Reporting and evidence](/shaft/features/reporting)
- [SHAFT Heal](/shaft/agentic/heal)
