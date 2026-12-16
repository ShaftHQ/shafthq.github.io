# Reference

Detailed SHAFT actions, properties, validations, and practices.

Canonical HTML: https://docs.automatest.org/shaft/reference/overview
Hub Index: https://docs.automatest.org/llms.txt

# Reference

Use this section after completing the [quick start](/shaft/start/quick-start).
It contains the detailed action, property, validation, reporting, and design
guides.

## I want to...

| Task | Start here |
|---|---|
| Open a browser, click, type, wait, and assert | [Web testing](/shaft/testing/web) |
| Choose resilient web locators | [Web locator strategy](/shaft/testing/web#locator-strategy) |
| Send REST requests and validate responses | [API testing](/shaft/testing/api) |
| Configure browser, API, mobile, retry, or reporting behavior | [Property Types](/shaft/reference/properties/PropertyTypes) |
| Generate a custom `.properties` file | [Config Generator tab](/shaft/reference/properties/PropertiesList?PropertyTypes=generator) on the Properties Reference |
| Attach evidence and understand reports | [Reporting](/shaft/reference/reporting/) |
| Diagnose flaky or failed runs | [How SHAFT reduces flakiness](/shaft/testing/flakiness) |
| Query a database or run a terminal command | [Database testing](/shaft/testing/database) and [CLI testing](/shaft/testing/cli) |

## Reference areas

| Area | Reference |
|---|---|
| Browser and element actions | [GUI Actions](/shaft/reference/actions/GUI/Browser_Actions) |
| REST API | [API request builder](/shaft/reference/actions/API/Request_Builder) |
| CLI | [CLI Actions](/shaft/reference/actions/CLI/Terminal_Actions) |
| Database | [Database Actions](/shaft/reference/actions/DB/DB_Actions) |
| Configuration | [Property types](/shaft/reference/properties/PropertyTypes) |
| Assertions | [Validations](/shaft/reference/actions/Validations) |
| Engineering practices | [Solution design](/shaft/reference/guides/Solution_Design) |

Start from the facade namespace for the surface you are testing:

```java
SHAFT.API api = new SHAFT.API("https://jsonplaceholder.typicode.com");

api.get("/todos/1");
api.assertThatResponse().extractedJsonValue("id").isEqualTo("1");
```

## Related

- [Quick start](/shaft/start/quick-start)
- [API request builder](/shaft/reference/actions/API/Request_Builder)
- [Validations](/shaft/reference/actions/Validations)
