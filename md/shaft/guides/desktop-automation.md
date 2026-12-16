# Desktop automation (Windows UIA, SikuliX, and OCR)

Automate Windows UIA desktop controls, SikuliX visual targets, and local OCR verification in SHAFT Engine.

Canonical HTML: https://docs.automatest.org/shaft/guides/desktop-automation
Hub Index: https://docs.automatest.org/llms.txt

# Desktop automation

Automate native Windows applications via Appium Windows UIA driver, cross-platform visual image targets via SikuliX, and text extraction via OCR.

## Launch a Windows desktop session

```java
SHAFT.Properties.platform.set()
  .targetPlatform("Windows")
  .executionAddress("http://127.0.0.1:4723");
var driver = new SHAFT.GUI.WebDriver();
driver.element().click(By.name("Calculator"));
driver.quit();
```

## Deep-dive references

- [Desktop and video integrations](/shaft/integrations/desktop-and-video)
- [OCR integration guide](/shaft/integrations/ocr)
- [Visual testing guide](/shaft/integrations/visual)

## Related

- [Mobile and Flutter testing](/shaft/guides/mobile-and-flutter)
- [Web testing](/shaft/guides/web-testing)
- [Local and cloud infrastructure](/shaft/install/local-and-cloud-infra)
