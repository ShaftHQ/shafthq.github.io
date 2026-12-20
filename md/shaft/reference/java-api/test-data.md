# SHAFT.TestData — Java 25 API Reference

Typed readers for JSON (JSONPath), YAML, Excel (.xlsx), CSV, and Properties fixtures.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/test-data
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT.TestData

Typed readers for JSON (JSONPath), YAML, Excel (.xlsx), CSV, and Properties fixtures.

- **Surface:** Test Data
- **JavaDoc:** [SHAFT.TestData JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.TestData.html)

## Public methods

- `SHAFT.TestData.JSON.get()`
- `SHAFT.TestData.JSON.getTestData()`
- `SHAFT.TestData.JSON.getTestDataAsJson()`
- `SHAFT.TestData.JSON.getTestDataAsList()`
- `SHAFT.TestData.JSON.getTestDataAsMap()`
- `SHAFT.TestData.YAML.get()`
- `SHAFT.TestData.YAML.getAs()`
- `SHAFT.TestData.YAML.getBoolean()`
- `SHAFT.TestData.YAML.getDate()`
- `SHAFT.TestData.YAML.getDouble()`
- `SHAFT.TestData.YAML.getInteger()`
- `SHAFT.TestData.YAML.getListAs()`
- `SHAFT.TestData.YAML.getLong()`
- `SHAFT.TestData.YAML.getMapAs()`
- `SHAFT.TestData.YAML.getString()`
- `SHAFT.TestData.YAML.getTestData()`
- `SHAFT.TestData.EXCEL.getCellData()`
- `SHAFT.TestData.EXCEL.getColumnNameUsingRowNameAndCellData()`
- `SHAFT.TestData.EXCEL.getLastColumnNumber()`
- `SHAFT.TestData.CSV.getCellCount()`
- `SHAFT.TestData.CSV.getCellData()`
- `SHAFT.TestData.CSV.getColumns()`
- `SHAFT.TestData.CSV.getColumnsWithData()`
- `SHAFT.TestData.CSV.getFirstColumn()`
- `SHAFT.TestData.CSV.getLastColumn()`
- `SHAFT.TestData.CSV.getMaxCellValue()`
- `SHAFT.TestData.CSV.getMinCellValue()`
- `SHAFT.TestData.CSV.getRows()`
- `SHAFT.TestData.CSV.getSpecificColumnData()`
- `SHAFT.TestData.CSV.getSpecificColumnName()`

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
