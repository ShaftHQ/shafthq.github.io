# Add a test surface

Add web, API, mobile, Flutter, database, CLI, or contract checks to a project that already runs SHAFT.

Canonical HTML: https://docs.automatest.org/shaft/journeys/add-a-surface
Hub Index: https://docs.automatest.org/llms.txt

# Add a test surface

For a project that already has a green `mvn test`. Pick one surface, follow that page's sample, and stop when that sample is part of the same run.

| Surface | Page |
|---|---|
| Browser | [Web testing](/shaft/testing/web) |
| HTTP API | [API testing](/shaft/testing/api) |
| Android, iOS, or mobile web | [Mobile and Flutter testing](/shaft/testing/mobile) |
| Flutter locators | [Flutter testing](/shaft/testing/flutter) |
| JDBC | [Database testing](/shaft/testing/database) |
| Local, Docker, or SSH commands | [CLI testing](/shaft/testing/cli) |
| Recorded HTTP or browser contracts | [UI and API contract replay](/shaft/testing/contracts) |

Generate the extra surface from [Install SHAFT](/shaft/start/installation) when you would rather start a new module than edit the POM by hand. Device and browser installs are [Install local infrastructure](/shaft/start/local-infrastructure), after the sample compiles.

```bash
mvn test
```

Why a locator flake happens is background: [How SHAFT reduces flakiness](/shaft/testing/flakiness).

## Related

- [Web testing](/shaft/testing/web)
