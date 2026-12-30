# Zero-token cached AI self-healing and generation-fenced ARIA snapshots

Operator guide for SHAFT .shaft/act-cache zero-LLM CI replay, execution-only %secret:key% isolation, generation-fenced g<gen>:f<ord>-e<seq> ARIA snapshots with 48 KiB spill, and compound modal/loopback security guards.

Canonical HTML: https://docs.automatest.org/shaft/guides/cached-ai-self-healing-and-aria-snapshots
Hub Index: https://docs.automatest.org/llms.txt

The `[PSM-*]` architecture (shipped on `AutomatestHQ/shaft` `main` via closed epic [#8559](https://github.com/AutomatestHQ/shaft/issues/8559) with `+0` Maven runtime dependencies) turns interactive `shaft-mcp` exploration into deterministic, **zero-LLM-token CI execution** via local `.shaft/act-cache/` JSON files, execution-only `%secret:key%` / `%SECRET_KEY%` binding, generation-fenced ARIA YAML snapshots, and non-blocking compound modal queues.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/psm-shaft-actcache-aria-light.svg"
    alt="SHAFT Zero-Token Act Cache, Generation-Fenced ARIA Snapshots, and Secret Isolation (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/psm-shaft-actcache-aria-dark.svg"
    alt="SHAFT Zero-Token Act Cache, Generation-Fenced ARIA Snapshots, and Secret Isolation (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

:::info Upstream tracking status
`McpActionCache`, `ActCacheStore`, `McpAriaSnapshotFencer`, `GenerationFencedAriaSnapshot`, and `McpBrowserSecurityGuard` are shipped on `AutomatestHQ/shaft` `main` (`#8559` closed). Adjacent consolidated waves ([AutomatestHQ/shaft#8537](https://github.com/AutomatestHQ/shaft/issues/8537), [#8541](https://github.com/AutomatestHQ/shaft/issues/8541), [#8569](https://github.com/AutomatestHQ/shaft/issues/8569), and [#8571](https://github.com/AutomatestHQ/shaft/issues/8571)) remain tracked/open for their broader cross-module deliverables.
:::

## 1. Compile-once `.shaft/act-cache/` and zero-LLM CI replay

Two complementary classes implement local zero-LLM caching in `AutomatestHQ/shaft`:

- **Suite-level Git-versionable cache (`shaft-mcp/.../McpActionCache.java`):** Stores confirmed locator chains (`ShaftLocatorChain` JSON + generated SHAFT Java code) in `.shaft/act-cache/<suite>.json`, keyed by `SHA-256(normalizedUrl \0 actionVerb \0 instructionHash \0 scopeHash)`. `normalizeUrl()` strips tracking parameters (`utm_*`, `fbclid`, `gclid`, `dclid`, `msclkid`, `mc_cid`, `mc_eid`, `_ga`, `_gl`), drops `userinfo@`/fragments, and redacts OAuth tokens. Once `confirmationCount >= confirmationThreshold`, `lookup()` returns `CacheStatus.HIT` with `llmCallsUsed = 0`. When a UI change breaks a cached selector, `healStaleEntry()` atomically replaces the stale entry after bounded healing.
- **Engine-level content-addressed store (`shaft-engine/.../ActCacheStore.java`):** Persists individual `<keyHex>.json` files under `.shaft/act-cache/` with atomic `0600` POSIX permissions, UTC `expiresAtEpochSeconds` TTL eviction, and structural AXTree hash keying (`SHA-256(urlOrigin \0 intent \0 axStructuralHash)`).
- **Optional team cache sync (self-hosted Chaos Hub control plane):** Sync verified entries across CI runners via `PUT /api/v1/act-cache/{project_id}` (tenant-scoped PostgreSQL 16 action-cache store). Chaos Hub requires **distinct confirming principals** (`threshold >= 2`) before promoting an entry to `HIT` and rejects any payload containing `%SECRET%` or inline credential keys (`HTTP 422`).

```java
// Zero-LLM lookup and execution-only secret binding (+0 Maven runtime deps)
var cache = new com.shaft.mcp.McpActionCache(java.nio.file.Path.of("."), "checkout", 2);
var result = cache.lookup(
    "https://shop.example.com/cart?utm_source=ci",
    "click",
    "Proceed to checkout",
    null,
    null
);
// Confirmed entries return CacheStatus.HIT with llmCallsUsed() == 0
String secretValue = com.shaft.gui.internal.actcache.ActCacheStore.resolveSecretsForExecution(
    "%secret:checkout_pin%",
    key -> System.getenv("SHAFT_VAULT_" + key.toUpperCase(java.util.Locale.ROOT))
);
```

## 2. `%secret:key%` and `%SECRET_KEY%` prompt-blind isolation

:::danger Never cache credential-bound actions or expose raw secrets to LLMs
Both `McpActionCache.lookup()` and `recordVerified()` return `CacheStatus.DISABLED` whenever any argument contains a `%SECRET_KEY%` or `%secret:key%` placeholder. `ActCacheStore.put()` throws `IllegalArgumentException` if any value in `forbiddenSecretValues` appears in `actionTemplate` or `locatorValue`.
:::

- Placeholders (`%secret:key%`, `%SECRET_KEY%`, and Chaos Engine's `%CE_SECRET:key%` in `mcp_cli_transport.py`) stay opaque in prompts, transcripts, and cache metadata.
- `resolveSecretsForExecution()` expands placeholders strictly in memory immediately before browser input and throws `IllegalStateException` if a referenced vault key is missing.
- Never enable `browser_run_code_unsafe`, `--allowed-hosts *`, or `--host 0.0.0.0` on browser MCP servers; `chaos-engine/harness/runtime/host_preflight.py` (`mcp_browser_lint`) and `harness/hooks/_secret_sandbox_guard.py` fail closed if any of those appear in `.mcp.json`.

## 3. Generation-fenced ARIA snapshots and `48 KiB` spill pagination

Small LLMs frequently drop frame prefixes or replay stale element IDs after navigation. `McpAriaSnapshotFencer.java` (`shaft-mcp`) and `GenerationFencedAriaSnapshot.java` (`shaft-engine`) close both failure modes:

| Mechanism | `McpAriaSnapshotFencer` (`shaft-mcp`) | `GenerationFencedAriaSnapshot` (`shaft-engine`) |
| :--- | :--- | :--- |
| Composite ref grammar | `g<gen>:f<frameOrd>-e<nodeSeq>` (`isCompositeRef`) | `gen=<N>:<rawRef>` (`formatRef`) |
| Stale/malformed fail-fast | `SHAFT_STALE_SNAPSHOT_REF` / `SHAFT_MALFORMED_SNAPSHOT_REF` | `IllegalStateException` on generation mismatch |
| Inline size cap & spill | `DEFAULT_MAX_INLINE_BYTES = 48 * 1024` -> `.shaft/mcp-output/page-g<gen>.yml` (confined by `Path.toRealPath()`) | `DEFAULT_MAX_INLINE_CHARS = 16_000` -> `aria-gen-<gen>-<sha12>.yaml` (`0600`) |
| Portal & iframe coverage | Traverses `<dialog>`, `[popover]`, `.cdk-overlay-container`, `.MuiModal-root`, `.MuiPopover-root`, `[data-radix-popper-content-wrapper]` + `accumulateIframeBox()` | Preserves ordered `FrameFragment(framePath, yaml, refs)` across iframes and portals |
| Token-noise stripping | `stripCursorPointerNoise()` removes `[cursor=pointer]` decorations | Bounded inline truncation with SHA-256 digest suffix |

## 4. Compound modal queue and loopback security guards

`McpBrowserSecurityGuard.java` prevents browser sessions from deadlocking or leaking tokens:

- **Non-blocking `ModalQueue`:** Enqueues stacked `ModalKind.DIALOG` and `ModalKind.FILE_CHOOSER` events and drains them FIFO via `drainAll(maxModals)` so an `alert -> filechooser` sequence never hangs the action loop.
- **Navigation scheme & OAuth redaction:** `validateNavigationUrl()` allows only `http`, `https`, and `about:blank` (`file://` is rejected unless `-Dshaft.mcp.allowFileUrls=true`); `redactUrlParams()` masks `userinfo@` and OAuth query/fragment parameters (`access_token`, `id_token`, `refresh_token`, `code`, `token`, `state`, `api_key`, `client_secret`, `password`).
- **Strict loopback cookies & settled DOM:** `isSecureLoopbackCookieHost()` validates strict RFC 3986 loopback authorities (`localhost`, `*.localhost`, `127.0.0.0/8`, `[::1]`) and `DEFAULT_SETTLED_DOM_MS = 400` sets the MutationObserver settle window.

## Related

- [Mobile spatial selectors and sub-500ms quiescence](/shaft/guides/mobile-spatial-selectors-and-quiescence)
- [Connect shaft-mcp (218 tools and tiered gateway)](/shaft/agentic/mcp)
- [Self-healing locators in SHAFT](/shaft/agentic/heal)
- [Local 7B-32B models, Architect-Editor isolation, and signed sub-recipes](/chaos/guides/local-models-and-subrecipes)
