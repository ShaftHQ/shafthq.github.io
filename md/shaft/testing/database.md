# Database testing

Connect, query, and validate databases through SHAFT.

Canonical HTML: https://docs.automatest.org/shaft/testing/database
Hub Index: https://docs.automatest.org/llms.txt

# Database testing

Use SHAFT database actions to open a JDBC connection, execute statements, and
attach query evidence to the test report.

## Prerequisites

- A SHAFT Maven project. [Install SHAFT](/shaft/start/installation) walks
  through generating one.
- The JDBC driver dependency for the database you connect to, on the test
  classpath. See [connection strings](/shaft/reference/actions/DB/Connection_Strings)
  and, for Oracle, the [Oracle setup](/shaft/reference/actions/DB/Oracle_JDBC_Setup).
- A reachable, disposable database or schema with read permission. Keep
  credentials outside source control.

```mermaid
flowchart LR
    Test --> Config["Connection string"]
    Config --> JDBC["SHAFT database action"]
    JDBC --> Query["Query / update"]
    Query --> Result["Result validation + report"]
```

See [database actions](/shaft/reference/actions/DB/DB_Actions),
[connection strings](/shaft/reference/actions/DB/Connection_Strings), and the
[Oracle setup](/shaft/reference/actions/DB/Oracle_JDBC_Setup).

## First useful query test

Start with a read-only query against a disposable schema, containerized
database, or in-memory database. Keep credentials outside source control and
validate a small result before adding write operations.

```java
SHAFT.DB database = new SHAFT.DB("jdbc:h2:mem:test");
ResultSet rows = database.executeSelectQuery("SELECT 1");

SHAFT.Validations.assertThat().object(rows).isNotNull();
```

Run the test with Maven:

```bash
mvn test
```

The query, connection target, and validation result are attached to the test
report. If the connection fails, verify the JDBC URL, driver dependency,
network route, schema permissions, and whether CI has the required secret
values.

## Verify

- Maven reports the test as run and passed.
- The report for the test shows the query, the connection target, and the
  validation result.
- If the connection fails, work through the checks above in order: JDBC URL,
  driver dependency, network route, schema permissions, CI secrets.

## Choose the next reference

| Need | Start with |
|---|---|
| Build a JDBC URL | [Connection Strings](/shaft/reference/actions/DB/Connection_Strings) |
| Run selects, updates, or result validation | [DB Actions](/shaft/reference/actions/DB/DB_Actions) |
| Connect to Oracle | [Oracle JDBC Setup](/shaft/reference/actions/DB/Oracle_JDBC_Setup) |

## Related

- [DB Actions](/shaft/reference/actions/DB/DB_Actions)
- [Connection Strings](/shaft/reference/actions/DB/Connection_Strings)
- [Oracle Jdbc Setup](/shaft/reference/actions/DB/Oracle_JDBC_Setup)
