# SHAFT.API — Java 25 API Reference

Fluent REST, GraphQL (GraphQlRequestBuilder), SSE (SseEvent), multipart, OAuth2, and JSON Schema contract assertions.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/api
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT.API

Fluent REST, GraphQL (GraphQlRequestBuilder), SSE (SseEvent), multipart, OAuth2, and JSON Schema contract assertions.

- **Surface:** API
- **JavaDoc:** [SHAFT.API JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.API.html)

## Public methods

- `addCookie()`
- `addHeader()`
- `assertThatResponse()`
- `delete()`
- `exportCookiesTo()`
- `get()`
- `getBodyAs()`
- `getCookies()`
- `getHeaders()`
- `getInstance()`
- `getResponse()`
- `getResponseAs()`
- `getResponseAsList()`
- `getResponseBody()`
- `getResponseJSONValue()`
- `getResponseJSONValueAsList()`
- `getResponseStatusCode()`
- `getResponseTime()`
- `getResponseXMLValue()`
- `getResponseXMLValueAsList()`
- `graphql()`
- `grpc()`
- `head()`
- `importCookiesFrom()`
- `options()`
- `patch()`
- `post()`
- `put()`
- `sendGraphQlRequest()`
- `verifyThatResponse()`

## Usage example

```java
var api = new SHAFT.API("https://httpbin.org");
api.get("/get").addHeader("Accept", "application/json").setTargetStatusCode(200).executeRequest();
api.assertThatResponse().extractedJsonValue("$.url").isEqualTo("https://httpbin.org/get");
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
