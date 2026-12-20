---
id: test-data
title: SHAFT.TestData — Java 25 API Reference
description: Typed readers for JSON (JSONPath), YAML, Excel (.xlsx), CSV, and Properties fixtures.
keywords: [SHAFT.TestData, Test Data, Java 25, SHAFT Engine]
---

# SHAFT.TestData

Typed readers for JSON (JSONPath), YAML, Excel (.xlsx), CSV, and Properties fixtures.

- **Surface:** Test Data
- **JavaDoc:** [SHAFT.TestData JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.TestData.html)

## Usage example

```java
var json = new SHAFT.TestData.JSON("src/test/resources/testDataFiles/sample.json");
var value = json.getTestData("key");
SHAFT.Validations.assertThat().object(value).isNotNull();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
