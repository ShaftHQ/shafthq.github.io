---
id: index
title: SHAFT Engine — Complete 20-Facade Fluent Java 25 API Guide
description: Complete 20-facade Java 25 API reference for SHAFT Engine linked 1-to-1 to official JavaDocs.
keywords: [SHAFT.GUI.WebDriver, SHAFT.GUI.Playwright, SHAFT.GUI.Locator, SHAFT.API, SHAFT.DB, SHAFT.CLI, SHAFT.Validations]
---

# Complete SHAFT Fluent Java 25 API Reference

| Facade / Entry Point | Surface | Capabilities | Aggregated JavaDoc |
| :--- | :--- | :--- | :--- |
| [`SHAFT.GUI.WebDriver`](/shaft/reference/java-api/web-driver) | Web & Mobile | Primary W3C WebDriver & BiDi session facade exposing browser() (incl. browser().network()), element(), alert(), touch(), mobile(), async(), and assertThat()/verifyThat(). | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.GUI.WebDriver.html) |
| [`SHAFT.GUI.Playwright`](/shaft/reference/java-api/playwright) | Web (Playwright) | Playwright 1.66.0 backend sharing SHAFT fluent navigation, locator, and Allure 3 reporting contracts. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.GUI.Playwright.html) |
| [`SHAFT.GUI.Locator`](/shaft/reference/java-api/locator) | Locators | 3-tier ARIA role, accessible name, semantic ID, shadow-DOM, and relative structural locator builder returning ShaftLocator. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/driver/ShaftLocator.html) |
| [`BrowserActions`](/shaft/reference/java-api/browser-actions) | Web | Navigation, tabs/windows, cookies, storage, viewport, BiDi network/console capture, and browser assertions. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/browser/BrowserActions.html) |
| [`ElementActions`](/shaft/reference/java-api/element-actions) | Web & Mobile | Auto-synchronized click, type, select, hover, dragAndDrop, clipboard, shadow-DOM, and iframe actions. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/ElementActions.html) |
| [`TouchActions`](/shaft/reference/java-api/touch-actions) | Mobile & Flutter | Appium 11.1.0 tap, doubleTap, longTap, performLongPress, swipeElementIntoView, and pinchToZoom gestures. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/TouchActions.html) |
| [`AlertActions`](/shaft/reference/java-api/alert-actions) | Web | Native JavaScript alert, confirm, and prompt inspection and dismissal. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/AlertActions.html) |
| [`AsyncElementActions`](/shaft/reference/java-api/async-element-actions) | Web | Non-blocking parallel DOM actions and event-driven synchronization. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/AsyncElementActions.html) |
| [`NetworkActions`](/shaft/reference/java-api/network-actions) | Web BiDi | BiDi request/response mocking, throttling, blocking, HAR capture, and NetworkTransaction assertions. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/browser/NetworkActions.html) |
| [`SHAFT.API`](/shaft/reference/java-api/api) | API | Fluent REST, GraphQL (GraphQlRequestBuilder), SSE (SseEvent), multipart, OAuth2, and JSON Schema contract assertions. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.API.html) |
| [`RequestBuilder`](/shaft/reference/java-api/request-builder) | API | Chainable HTTP request configurator with RetryPolicy, headers, query/form params, and cURL evidence. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/api/RequestBuilder.html) |
| [`SHAFT.DB`](/shaft/reference/java-api/db) | Database | Parameterized JDBC select/insert/update/delete queries and ResultSet assertions across Postgres, MySQL, Oracle, SQL Server, Db2, and H2. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/db/DatabaseActions.html) |
| [`SHAFT.CLI`](/shaft/reference/java-api/cli) | CLI & Files | Local process and remote SSH command execution plus FileActions for PDF, Excel, CSV, ZIP, and JSON verification. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.CLI.html) |
| [`TerminalActions`](/shaft/reference/java-api/terminal-actions) | CLI & SSH | Local shell and authenticated SSH session runner with exit-code and stream evidence. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/cli/TerminalActions.html) |
| [`FileActions`](/shaft/reference/java-api/file-actions) | Files | Cross-OS file IO, SHA-256 hashing, archive extraction, PDF text extraction, and directory diffs. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/cli/FileActions.html) |
| [`SHAFT.Validations`](/shaft/reference/java-api/validations) | Assertions | Hard fluent assertions (assertThat) for objects, numbers, strings, collections, files, responses, browsers, and elements with automatic screenshots. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.Validations.html) |
| [`SHAFT.Verifications`](/shaft/reference/java-api/verifications) | Soft Assertions | Soft fluent verifications (verifyThat) aggregating failures cleanly at test teardown. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.Validations.html#verifyThat()) |
| [`SHAFT.TestData`](/shaft/reference/java-api/test-data) | Test Data | Typed readers for JSON (JSONPath), YAML, Excel (.xlsx), CSV, and Properties fixtures. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.TestData.html) |
| [`SHAFT.Properties`](/shaft/reference/java-api/properties) | Configuration | Strongly typed runtime access and fluent overrides for Platform, Web, Mobile, API, Reporting, Timeouts, Visuals, and Healenium/Heal. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/properties/internal/Properties.html) |
| [`SHAFT.Report`](/shaft/reference/java-api/report) | Reporting | Custom Allure 3.34.1 step logging, attachments, ExecutionSummaryReport v2 annotations, and masked diagnostics. | [JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.Report.html) |

## Quick usage example

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.verifyThat().browser().title().contains("Automatest");
driver.quit();
```

## Related

- [Properties reference and generator](/shaft/reference/properties/)
- [MCP tools reference](/shaft/reference/mcp-tools)
- [SHAFT CLI reference](/shaft/reference/cli-commands)
