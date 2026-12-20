---
id: db
title: SHAFT.DB — Java 25 API Reference
description: Parameterized JDBC select/insert/update/delete, transactions, snapshots, and ResultSet assertions across Postgres, MySQL, Oracle, SQL Server, Db2, and H2.
keywords: [SHAFT.DB, Database, Java 25, SHAFT Engine]
---

# SHAFT.DB

Parameterized JDBC select/insert/update/delete, transactions, snapshots, and ResultSet assertions across Postgres, MySQL, Oracle, SQL Server, Db2, and H2.

- **Surface:** Database
- **JavaDoc:** [SHAFT.DB JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/db/DatabaseActions.html)

## Public methods

- `cleanup()`
- `execute()`
- `executeDDLStatement()`
- `executeDeleteQuery()`
- `executeInsertQuery()`
- `executeSelectQuery()`
- `executeUpdateQuery()`
- `fromDataSource()`
- `fromJdbcUrl()`
- `getColumn()`
- `getInstance()`
- `getResult()`
- `getRow()`
- `getRowCount()`
- `queryForList()`
- `queryForMapList()`
- `queryForScalar()`
- `select()`

## Usage example

```java
var db = SHAFT.DB.fromJdbcUrl("jdbc:h2:mem:demo", "sa", "");
db.executeDDLStatement("CREATE TABLE users(id INT PRIMARY KEY, name VARCHAR(40))");
db.executeInsertQuery("INSERT INTO users VALUES (1, 'SHAFT')");
var name = db.queryForScalar("SELECT name FROM users WHERE id = 1", String.class);
db.cleanup();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
