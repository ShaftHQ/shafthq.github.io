# Web testing (Selenium BiDi, Playwright, and self-healing locators)

Automate modern web apps with SHAFT.GUI.WebDriver or SHAFT.GUI.Playwright, 3-tier ARIA locators, BiDi network mocking, and self-healing.

Canonical HTML: https://docs.automatest.org/shaft/guides/web-testing
Hub Index: https://docs.automatest.org/llms.txt

# Web testing

SHAFT unifies Selenium 4.55.0 WebDriver BiDi and Playwright 1.65.2 behind one fluent Java 25 API with automatic synchronization, 3-tier ARIA locators, and Allure evidence.

## Fluent browser and element actions

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
var cta = SHAFT.GUI.Locator.hasRole(Role.LINK).and().hasAccessibleName("Explore SHAFT Docs ->").build();
driver.element().click(cta);
driver.verifyThat().browser().url().contains("/shaft");
driver.quit();
```

## Self-healing locators

Enable explainable locator recovery when UI markup shifts:

```bash
mvn test '-Dhealing.strategy=shaft-heal'
```

## Deep-dive references

- [BrowserActions Java API](/shaft/reference/java-api/browser-actions)
- [ElementActions Java API](/shaft/reference/java-api/element-actions)
- [NetworkActions BiDi API](/shaft/reference/java-api/network-actions)
- [Playwright backend guide](/shaft/reference/actions/GUI/Playwright_Backend)
- [Locators and self-healing reference](/shaft/reference/actions/GUI/Locators_And_Self_Healing)

## Related

- [First test to Allure report](/shaft/walkthroughs/first-test-to-allure-report)
- [Mobile and Flutter testing](/shaft/guides/mobile-and-flutter)
- [Troubleshooting](/shaft/troubleshooting/)
