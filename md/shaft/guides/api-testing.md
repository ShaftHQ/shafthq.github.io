# API testing (REST, GraphQL, SSE, and gRPC)

Test REST, GraphQL, Server-Sent Events, gRPC, and JSON Schema contracts with SHAFT.API and RequestBuilder.

Canonical HTML: https://docs.automatest.org/shaft/guides/api-testing
Hub Index: https://docs.automatest.org/llms.txt

# API testing

Use `SHAFT.API` and `RequestBuilder` to execute REST, GraphQL, SSE, and gRPC calls with automatic request/response attachments and schema assertions.

## Fluent REST and JSON Schema validation

```java
var api = new SHAFT.API("https://jsonplaceholder.typicode.com");
api.get("/posts/1").setTargetStatusCode(200).perform();
api.verifyThatResponse().extractedJsonValue("userId").isEqualTo("1");
```

## Deep-dive references

- [SHAFT.API Java API](/shaft/reference/java-api/api)
- [RequestBuilder Java API](/shaft/reference/java-api/request-builder)
- [API authentication](/shaft/reference/actions/API/API_Authentication)
- [GraphQL testing](/shaft/reference/actions/API/GraphQL_Testing)
- [gRPC testing](/shaft/reference/actions/API/gRPC_Testing)

## Related

- [Database testing](/shaft/guides/database-testing)
- [Architecture and reporting](/shaft/guides/architecture-and-reporting)
- [20-facade Java API](/shaft/reference/java-api/)
