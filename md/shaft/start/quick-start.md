# Quick start

Choose the right SHAFT setup path, then run a first test.

Canonical HTML: https://shafthq.github.io/shaft/start/quick-start
Hub Index: https://shafthq.github.io/llms.txt

# Quick start

Start with the path that matches your repository. New projects should be
generated, existing projects should be upgraded, MCP should be connected only
after the project runs, and manual setup is the fallback for constrained repos.

## Choose your path

<div className="doc-card-grid">
  <a className="doc-card" href="#new-project-generation">
    <strong>1. New project generation</strong>
    <span>Use the SHAFT Project Generator to create a ready-to-run Maven project.</span>
  </a>
  <a className="doc-card" href="#existing-project-upgrade">
    <strong>2. Existing project upgrade</strong>
    <span>Run the transactional upgrader for Selenium, Appium, REST Assured, Cucumber, or older SHAFT projects.</span>
  </a>
  <a className="doc-card" href="#mcp-integration">
    <strong>3. MCP integration</strong>
    <span>Connect agents, Capture, Doctor, and reviewed repair workflows after the project compiles.</span>
  </a>
  <a className="doc-card" href="#manual-creation">
    <strong>4. Manual creation</strong>
    <span>Add dependencies, create folders, and copy one runner sample when generation is not possible.</span>
  </a>
</div>

## Workflow map

```mermaid
flowchart TD
    Goal{"What are you starting from?"}
    Goal --> New["New repository"]
    Goal --> Existing["Existing automation project"]
    Goal --> Agent["Agent or MCP workflow"]
    Goal --> Manual["Constrained manual setup"]
    New --> Generator["Project Generator"]
    Existing --> Upgrade["Upgrade guide"]
    Agent --> IntelliJ["IntelliJ plugin"]
    Agent --> MCP["MCP guide"]
    IntelliJ --> MCP
    Manual --> Dependencies["Add BOM and shaft-engine"]
    Generator --> Run["mvn test"]
    Upgrade --> Run
    MCP --> Review["Review generated changes"]
    Dependencies --> Sample["Copy one runner sample"]
    Sample --> Run
```

## Watch the technical walkthrough

A 3.5-minute tour of the API, synchronization, evidence, scale options,
the upgrader, and the optional agentic tools, using real SHAFT code and real
runs. English captions are on by default.

<video
  controls
  preload="none"
  poster="/video/shaft-feature/shaft-technical-v2-poster.jpg"
  aria-label="SHAFT technical walkthrough video"
  style={{width: '100%', borderRadius: '8px', border: '1px solid var(--ifm-color-emphasis-300)'}}
>
  <source src="/video/shaft-feature/shaft-technical-v2.mp4" type="video/mp4" />
  <track
    kind="captions"
    src="/video/shaft-feature/shaft-technical-v2.en.vtt"
    srcLang="en"
    label="English"
    default
  />
</video>

- **0:00** SHAFT in three lines, and the plumbing it replaces
- **0:29** One API
- **0:59** Reliability
- **1:31** Evidence
- **1:54** Scale
- **2:25** Migrate
- **2:50** Agentic, optional
- **3:16** Start

The narration uses a synthetic voice. The full-quality master, captions, and
sources are on the [SHAFT feature video release](https://github.com/ShaftHQ/SHAFT_ENGINE/releases/tag/shaft-feature-video-v2-20261009).

## Three-minute useful test

The fastest useful evaluation is: generate a project, run the included sample,
open the evidence, then decide whether SHAFT removed enough setup work to keep.

1. Create a generated project from [Installation](/shaft/start/installation).
2. Run the project from its root:

```bash
mvn test
```

3. Confirm Maven reports passing tests.
4. Open the generated evidence under <AllureReportPath />. See
   [Reporting and evidence](/shaft/features/reporting) for what each report
   contains and how to configure it.
5. If the sample test, screenshots, logs, and report match what you expected,
   <GitHubStarLink /> so you can find the project again and track releases.

For a browser-first smoke run, keep the generated defaults or use this minimal
configuration:

```properties
targetBrowserName=CHROME
headlessExecution=true
createAnimatedGif=true
allure.singleFile=true
```

Once the local run looks right, wire the same command into your pipeline with
[CI/CD Integration](/shaft/reference/guides/CI_CD_Integration).

## New project generation

Use this when you are creating a SHAFT project from scratch.

:::tip Default path
The [SHAFT Project Generator](/shaft/start/installation) is the recommended way
to create a new project.
:::

1. Open the [Project Generator](/shaft/start/installation).
2. Choose the test runner: TestNG, JUnit, or Cucumber.
3. Choose the test surface: Web, Mobile, or API.
4. Download and extract the generated project.
5. Run the first build from the project root:

```bash
mvn test
```

Generated projects include matching sample tests, reporting setup, optional
GitHub Actions and Dependabot files, and shared IntelliJ IDEA run templates
configured with `@argFiles`.

## Existing project upgrade

Use this when you already have Selenium, Appium, REST Assured, Cucumber, legacy
SHAFT, or modular SHAFT code.

:::tip Safe migration path
The [automated upgrade tool](/shaft/start/upgrade) updates Maven dependencies,
validates the result, and rolls changes back if compilation fails.
:::

Open the [automated upgrade and rollback guide](/shaft/start/upgrade/run#download-and-run)
from the existing project and run its canonical upgrade command. That page owns
the script download, OS-neutral invocation, flags, rollback behavior, and
optional repair flow.

## MCP integration

Use this after a generated, upgraded, or manual project already compiles. MCP is
for agent operations around a working SHAFT project, not a replacement for
project setup.

1. If you work in IntelliJ IDEA, start with the
   [SHAFT IntelliJ plugin](/shaft/agentic/intellij); it wraps the same MCP tools
   for recording, coding-partner planning, Doctor, Healer, and guide search.
2. For other clients, connect from the
   [SHAFT MCP guide](/shaft/agentic/mcp#applications).
3. Keep model credentials in the MCP client or provider configuration, not in
   source files.
4. Use Capture and Doctor output as evidence, then review generated code before
   committing it.

The IntelliJ plugin's first-run wizard has five steps: this project,
prerequisites, one recommended agent, install and check, then a first success
action. The install step copies a command and pre-types it in the terminal.
Review it and press Enter yourself. The plugin does not execute the installer.
**Open the Assistant** or **Record a sample flow** finishes setup.

![SHAFT IntelliJ first-run wizard on the project step, with Continue under the detected facts](/img/agentic/intellij-plugin-first-run-wizard.png)

See the [IntelliJ plugin guide](/shaft/agentic/intellij) for the copied command,
what a setup report contains, and what happens on a failed check.

Use the [MCP command reference](/shaft/agentic/mcp#mcp-command-reference) for
Capture, Doctor, and remote-server commands. Use the
[manual configuration section](/shaft/agentic/mcp#manual-configuration) only
when the installer cannot update your selected client.

## Manual creation

Use this only when the Project Generator or upgrader cannot be used, such as a
locked enterprise repository where you must edit files by hand.

### Add SHAFT dependencies

Add the BOM and required engine dependency to `pom.xml`:

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>io.github.shafthq</groupId>
      <artifactId>shaft-bom</artifactId>
      <version>10.4.20261127</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>
```

Add optional modules only when a test uses that capability. For example,
reference-image assertions need `shaft-visual`; ordinary browser, mobile, API,
database, CLI, screenshots, reporting, and test data workflows use
`shaft-engine`.

### Create the test skeleton

1. Create `src/test/java/testPackage`.
2. Create `src/test/resources/testDataFiles/simpleJSON.json`.
3. Copy this test data:

```json
{
  "searchQuery": "SHAFT_Engine",
  "expectedTitle": "DuckDuckGo",
  "expectedResultTitle": "SHAFT Engine",
  "expectedResultText": "SHAFT Engine"
}
```

4. Pick one runner sample below.
5. Run the selected test from your IDE or with Maven.

On the first test run, SHAFT creates `src/main/resources/properties`, generates
default properties, runs in `minimalistic test run` mode, and self-configures
listeners under `src/test/resources/META-INF/services`. On later runs, the
Allure execution report opens automatically in your default browser.

:::note IDE run templates
Project Generator projects already include shared IntelliJ IDEA run templates.
For older or manually created projects, open **Run > Edit Configurations > Edit
configuration templates** and set **Shorten command line** to
`@argFiles (Java 9+)` for the Java, JUnit, TestNG, and Cucumber Java templates
you use. Delete stale temporary runs created before changing the template.
:::

<details>
<summary>TestNG sample</summary>

Create `src/test/java/testPackage/TestClass.java`:

```java
package testPackage;

import com.shaft.driver.SHAFT;
import com.shaft.gui.internal.locator.Locator;
import org.openqa.selenium.By;
import org.openqa.selenium.Keys;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

public class TestClass {
  SHAFT.GUI.WebDriver driver;
  SHAFT.TestData.JSON testData;

  String targetUrl = "https://duckduckgo.com/";

  By logo = By.xpath("//div[contains(@class,'container_fullWidth__1H_L8')]//img");
  By searchBox = Locator.hasAnyTagName().hasAttribute("name", "q").build();
  By firstSearchResult = By.xpath(
          "(//article[@data-testid='result'])[1]//a[@data-testid='result-title-a']");

  @Test
  public void navigateToDuckDuckGoAndAssertBrowserTitleIsDisplayedCorrectly() {
    driver.browser().navigateToURL(targetUrl)
            .and().assertThat().title().contains(testData.get("expectedTitle"));
  }

  @Test
  public void navigateToDuckDuckGoAndAssertLogoIsDisplayedCorrectly() {
    driver.browser().navigateToURL(targetUrl)
            .and().element().assertThat(logo).isVisible();
  }

  @Test
  public void searchForQueryAndOpenFirstResultAndAssertTitleAndText() {
    driver.browser().navigateToURL(targetUrl)
            .and().element().type(searchBox, testData.get("searchQuery") + Keys.ENTER)
            .and().element().click(firstSearchResult)
            .and().assertThat().title().contains(testData.get("expectedResultTitle"))
            .and().element().assertThat(By.tagName("body")).text().contains(testData.get("expectedResultText"));
  }

  @BeforeClass
  public void beforeClass() {
    testData = new SHAFT.TestData.JSON("simpleJSON.json");
  }

  @BeforeMethod
  public void beforeMethod() {
    driver = new SHAFT.GUI.WebDriver();
  }

  @AfterMethod
  public void afterMethod() {
    driver.quit();
  }
}
```

</details>

<details>
<summary>JUnit sample</summary>

Generated JUnit projects enable the SHAFT listener and extension through
`src/test/resources/junit-platform.properties`. Existing projects should keep
`junit.jupiter.extensions.autodetection.enabled=true` in that file.

Create `src/test/java/testPackage/TestClass.java`:

```java
package testPackage;

import com.shaft.driver.SHAFT;
import com.shaft.gui.internal.locator.Locator;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.Keys;

public class TestClass {
  private SHAFT.GUI.WebDriver driver;
  private static SHAFT.TestData.JSON testData;

  String targetUrl = "https://duckduckgo.com/";

  By logo = By.xpath("//div[contains(@class,'container_fullWidth__1H_L8')]//img");
  By searchBox = Locator.hasAnyTagName().hasAttribute("name", "q").build();
  By firstSearchResult = By.xpath(
          "(//article[@data-testid='result'])[1]//a[@data-testid='result-title-a']");

  @Test
  public void navigateToDuckDuckGoAndAssertBrowserTitleIsDisplayedCorrectly() {
    driver.browser().navigateToURL(targetUrl)
            .and().assertThat().title().contains(testData.get("expectedTitle"));
  }

  @Test
  public void navigateToDuckDuckGoAndAssertLogoIsDisplayedCorrectly() {
    driver.browser().navigateToURL(targetUrl)
            .and().element().assertThat(logo).isVisible();
  }

  @Test
  public void searchForQueryAndOpenFirstResultAndAssertTitleAndText() {
    driver.browser().navigateToURL(targetUrl)
            .and().element().type(searchBox, testData.get("searchQuery") + Keys.ENTER)
            .and().element().click(firstSearchResult)
            .and().assertThat().title().contains(testData.get("expectedResultTitle"))
            .and().element().assertThat(By.tagName("body")).text().contains(testData.get("expectedResultText"));
  }

  @BeforeAll
  public static void beforeAll() {
    testData = new SHAFT.TestData.JSON("simpleJSON.json");
  }

  @BeforeEach
  public void beforeEach() {
    driver = new SHAFT.GUI.WebDriver();
  }

  @AfterEach
  public void afterEach() {
    driver.quit();
  }
}
```

</details>

<details>
<summary>Cucumber sample</summary>

Create `src/test/java/cucumberTestRunner/CucumberTests.java`:

```java
package cucumberTestRunner;

import io.cucumber.testng.AbstractTestNGCucumberTests;
import org.testng.annotations.Listeners;

@Listeners({com.shaft.listeners.TestNGListener.class})
public class CucumberTests extends AbstractTestNGCucumberTests {
}
```

Create `src/test/java/customCucumberSteps/StepDefinitions.java`:

```java
package customCucumberSteps;

import com.shaft.driver.SHAFT;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.openqa.selenium.By;
import org.openqa.selenium.Keys;

public class StepDefinitions {
  private SHAFT.GUI.WebDriver driver;
  private SHAFT.TestData.JSON testData;

  @Given("I open the target browser")
  public void i_open_the_target_browser() {
    driver = new SHAFT.GUI.WebDriver();
    testData = new SHAFT.TestData.JSON("simpleJSON.json");
  }

  @When("I navigate to {string}")
  public void i_navigate_to(String url) {
    driver.browser().navigateToURL(url);
  }

  @When("I search for {string}")
  public void i_search_for(String query) {
    By searchBox = By.name("q");
    driver.element().type(searchBox, query + Keys.ENTER);
  }

  @Then("I should see the page title contains {string}")
  public void i_should_see_the_page_title_contains(String expectedTitle) {
    driver.assertThat().browser().title().contains(expectedTitle);
  }

  @Then("I open the first result")
  public void i_open_the_first_result() {
    driver.element().click(
            By.xpath("(//article[@data-testid='result'])[1]//a[@data-testid='result-title-a']"));
  }

  @Then("I should see the page text contains {string}")
  public void i_should_see_the_page_text_contains(String expectedText) {
    driver.element().assertThat(By.tagName("body")).text().contains(expectedText);
  }

  @Then("I close the browser")
  public void i_close_the_browser() {
    driver.quit();
  }
}
```

Create `src/test/resources/features/search.feature`:

```gherkin
Feature: Search functionality

  Scenario: Verify DuckDuckGo search
    Given I open the target browser
    When I navigate to "https://duckduckgo.com/"
    Then I should see the page title contains "DuckDuckGo"
    When I search for "SHAFT_Engine"
    Then I open the first result
    Then I should see the page title contains "SHAFT Engine"
    And I should see the page text contains "SHAFT Engine"
    Then I close the browser
```

For manually created Cucumber projects, edit the Cucumber Java run configuration
template and add:

```bash
--plugin com.shaft.listeners.CucumberFeatureListener
```

</details>

### Run and configure

Use the [properties reference](/shaft/reference/properties/PropertiesList) to
configure SHAFT. After upgrading to a new major release, it is sometimes
recommended to delete `src/main/resources/properties` and allow SHAFT to
regenerate the defaults by running any test method.

Join our ![GitHub Repo stars](https://img.shields.io/github/stars/shafthq/shaft_engine?logoColor=black&style=social)
to get notified by email when a new release is pushed out.

## Optional modular integrations

Use `shaft-engine` first. Add optional modules only when a test calls their
capability.

| Capability | Add this module |
|---|---|
| Reference-image assertions, negative reference-image assertions, image-path touch actions | `shaft-visual` |
| BrowserStack SDK interception and YAML orchestration | `shaft-browserstack` |
| Local non-headless desktop recording | `shaft-video` |
| SikuliX image-based desktop automation | `shaft-sikulix` |
| Deterministic web locator recovery | `shaft-heal` plus `healing.strategy=shaft-heal` |

Reference-image assertions require `shaft-visual`:

```java
driver.browser().navigateToURL(targetUrl)
        .and().element().assertThat(logo).matchesReferenceImage();
```

Ordinary screenshots, highlighted report screenshots, API tests, Appium locator
actions, database tests, CLI tests, direct BrowserStack sessions, and
Appium-native recording need only `shaft-engine`.

Windows desktop Appium sessions also stay in `shaft-engine`; use
`shaft-sikulix` only when the test needs SikuliX image matching.

Use the [module selection and migration guide](/shaft/start/upgrade) for the
complete method matrix.

## Related

- [Installation](/shaft/start/installation)
- [Reporting and evidence](/shaft/features/reporting)
- [CI/CD Integration](/shaft/reference/guides/CI_CD_Integration)
- [Upgrade](/shaft/start/upgrade)
- [SHAFT MCP](/shaft/agentic/mcp)
- [Modules](/shaft/features/modules)
