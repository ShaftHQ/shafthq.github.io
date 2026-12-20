# RequestBuilder — Java 25 API Reference

Chainable HTTP request configurator with RetryPolicy, headers, query/form params, and cURL evidence.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/request-builder
Hub Index: https://docs.automatest.org/llms.txt

# RequestBuilder

Chainable HTTP request configurator with RetryPolicy, headers, query/form params, and cURL evidence.

- **Surface:** API
- **JavaDoc:** [RequestBuilder JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/api/RequestBuilder.html)

## Public methods

- `addCookie()`
- `addCookies()`
- `addHeader()`
- `addHeaders()`
- `appendDefaultContentCharsetToContentTypeIfUndefined()`
- `enableUrlEncoding()`
- `executeRequest()`
- `perform()`
- `performRequest()`
- `performStream()`
- `setAuthentication()`
- `setContentType()`
- `setFollowRedirects()`
- `setParameters()`
- `setPathParameters()`
- `setRequestBody()`
- `setRequestBodyFromFile()`
- `setTargetStatusCode()`
- `setUrlArguments()`
- `useRelaxedHTTPSValidation()`
- `withRetry()`

## Usage example

```java
var api = new SHAFT.API("https://httpbin.org");
api.get("/get")
    .addHeader("Accept", "application/json")
    .setTargetStatusCode(200)
    .executeRequest();
api.assertThatResponse().body().contains("httpbin.org");
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
