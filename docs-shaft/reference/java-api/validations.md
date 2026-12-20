---
id: validations
title: SHAFT.Validations — Java 25 API Reference
description: Hard fluent assertions (assertThat) for objects, numbers, strings, collections, files, responses, browsers, and elements with automatic screenshots.
keywords: [SHAFT.Validations, Assertions, Java 25, SHAFT Engine]
---

# SHAFT.Validations

Hard fluent assertions (assertThat) for objects, numbers, strings, collections, files, responses, browsers, and elements with automatic screenshots.

- **Surface:** Assertions
- **JavaDoc:** [SHAFT.Validations JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.Validations.html)

## Public methods

- `file()`
- `forceFail()`
- `image()`
- `number()`
- `object()`

## Usage example

```java
SHAFT.Validations.assertThat()
    .object("SHAFT Engine")
    .contains("SHAFT");
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
