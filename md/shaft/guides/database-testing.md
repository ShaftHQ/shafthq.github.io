# Database testing (JDBC)

Query and assert PostgreSQL, MySQL, Oracle, SQL Server, Db2, and H2 databases with SHAFT.DB.

Canonical HTML: https://docs.automatest.org/shaft/guides/database-testing
Hub Index: https://docs.automatest.org/llms.txt

# Database testing

Execute parameterized queries, updates, and `ResultSet` assertions against relational databases with `SHAFT.DB`.

## Query and validate results

```java
var db = new SHAFT.DB("jdbc:h2:mem:test");
db.executeDDLStatement("CREATE TABLE users (id INT, name VARCHAR(64))");
db.executeInsertQuery("INSERT INTO users VALUES (1, 'Alice')");
var rows = db.executeSelectQuery("SELECT name FROM users WHERE id = 1");
SHAFT.Validations.assertThat().object(db.getRow(rows, 0)).isNotNull();
```

## Deep-dive references

- [SHAFT.DB Java API](/shaft/reference/java-api/db)
- [Database connection strings](/shaft/reference/actions/DB/Connection_Strings)
- [Oracle JDBC setup](/shaft/reference/actions/DB/Oracle_JDBC_Setup)

## Related

- [API testing](/shaft/guides/api-testing)
- [CLI, SSH, and files](/shaft/guides/cli-ssh-and-files)
- [Properties reference](/shaft/reference/properties/)
