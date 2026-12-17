# First test to Allure report

Write a 3-line fluent Java 25 SHAFT test, run mvn test, and inspect ExecutionSummaryReport v2 and Allure 3 evidence.

Canonical HTML: https://docs.automatest.org/shaft/walkthroughs/first-test-to-allure-report
Hub Index: https://docs.automatest.org/llms.txt

# First test to Allure report

Write three lines of fluent Java 25, run `mvn test`, and inspect your automatic screenshots, BiDi network logs, and Allure 3 report.

![SHAFT 3-line Java 25 test to Allure 3 walkthrough](/img/walkthroughs/shaft-3line-to-allure-animated.svg)

## Step 1: Import the BOM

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

## Step 2: Write a 3-line test

```java
import com.shaft.driver.SHAFT;
import org.testng.annotations.Test;

public class QuickStartTest {
  @Test
  public void verifyPortalTitle() {
    var driver = new SHAFT.GUI.WebDriver();
    driver.browser().navigateToURL("https://docs.automatest.org/");
    driver.verifyThat().browser().title().contains("Automatest");
    driver.quit();
  }
}
```

## Step 3: Run and inspect evidence

```bash
mvn test
```

Open `target/ExecutionSummaryReport.html` or run `allure serve target/allure-results` to review step screenshots, video, and network traces.

## Related

- [Upgrade an existing Selenium suite](/shaft/walkthroughs/upgrade-existing-selenium-suite)
- [Maven and JDK 25 installation](/shaft/install/maven-and-jdk25)
- [Web testing guide](/shaft/guides/web-testing)
- [20-facade Java 25 API reference](/shaft/reference/java-api/)
