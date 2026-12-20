---
id: verifications
title: SHAFT.Verifications — Java 25 API Reference
description: Soft fluent verifications (verifyThat) aggregating failures cleanly at test teardown.
keywords: [SHAFT.Verifications, Soft Assertions, Java 25, SHAFT Engine]
---

# SHAFT.Verifications

Soft fluent verifications (verifyThat) aggregating failures cleanly at test teardown.

- **Surface:** Soft Assertions
- **JavaDoc:** [SHAFT.Verifications JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.Validations.html#verifyThat())

## Public methods

- `file()`
- `forceFail()`
- `image()`
- `number()`
- `object()`

## Usage example

```java
SHAFT.Validations.verifyThat()
    .object("SHAFT Engine")
    .contains("SHAFT");
SHAFT.Validations.verifyThat()
    .number(200)
    .isEqualTo(200);
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
