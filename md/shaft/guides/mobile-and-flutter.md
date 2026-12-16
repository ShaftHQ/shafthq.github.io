# Mobile and Flutter testing (Appium 11.1.0)

Automate native Android, iOS, and Flutter apps with TouchActions, Appium 11.1.0 gestures, and managed emulator provisioning.

Canonical HTML: https://docs.automatest.org/shaft/guides/mobile-and-flutter
Hub Index: https://docs.automatest.org/llms.txt

# Mobile and Flutter testing

Run Android, iOS, and Flutter suites using `SHAFT.GUI.WebDriver`, `TouchActions`, and `SHAFT.GUI.Locator.flutter*` factories with automatic screenshots and device logs.

## Touch gestures and assertions

```java
var driver = new SHAFT.GUI.WebDriver();
driver.touch().tap(SHAFT.GUI.Locator.accessibilityId("Views"));
driver.touch().swipeElementIntoView(By.id("list"), By.text("WebView"), TouchActions.SwipeDirection.DOWN);
driver.verifyThat().element(By.text("WebView")).isVisible();
driver.quit();
```

## Deep-dive references

- [TouchActions Java API](/shaft/reference/java-api/touch-actions)
- [Mobile configuration properties](/shaft/reference/configuration/mobileConfig)
- [Managed Android and Appium setup](/shaft/start/local-infrastructure/mobile)
- [Flutter testing details](/shaft/testing/flutter)

## Related

- [Local and cloud infrastructure](/shaft/install/local-and-cloud-infra)
- [Web testing](/shaft/guides/web-testing)
- [Desktop automation](/shaft/guides/desktop-automation)
