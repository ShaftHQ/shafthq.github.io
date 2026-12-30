# Two-tier docs discovery, 6-host mounts, ephemeral auth, and calibrated triage

Operator guide for docs.automatest.org Link/X-Llms-Txt headers and Accept text/markdown negotiation, 6-host plus .agents workspace mounts, ChaosControl ephemeral token minting, ChaosTerminal Live WS safety, and SHAFT deterministic failure triage.

Canonical HTML: https://docs.automatest.org/chaos/guides/docs-discovery-ephemeral-auth-and-triage
Hub Index: https://docs.automatest.org/llms.txt

The `[GMS-*]` layer standardizes how coding agents discover `docs.automatest.org` without `.mcp.json` context bloat, mount Chaos Engine across six plugin channels and remote `.agents` workspaces, mint short-lived credentials safely in **Chaos Control**, bridge server-mediated Live audio in **Chaos Terminal**, and classify failures deterministically in **SHAFT** (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/gms-discovery-auth-triage-light.svg"
    alt="Two-Tier Docs Discovery, 6-Host Mounts, Ephemeral Auth and Calibrated Triage Architecture (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/gms-discovery-auth-triage-dark.svg"
    alt="Two-Tier Docs Discovery, 6-Host Mounts, Ephemeral Auth and Calibrated Triage Architecture (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Two-tier `Docs-MCP -> llms.txt` edge discovery

Do not commit unpinned third-party documentation MCP servers into `.mcp.json` when HTTP discovery headers and static Markdown mirrors deliver clean context at `0 B` baseline token overhead.

`docs.automatest.org` emits discovery headers in both `static/_headers` and the Cloudflare Worker (`worker/index.js`, wired via `wrangler.toml` `run_worker_first = ["/api/*", "/chaos", "/chaos/*", "/shaft", "/shaft/*", "/docs/maintainers", "/docs/maintainers/*"]`):

- **HTML discovery headers:** Every `/shaft/*` and `/chaos/*` HTML response attaches:
  - `Link: </shaft/llms.txt>; rel="llms-txt", </chaos/llms.txt>; rel="llms-txt"`
  - `X-Llms-Txt: https://docs.automatest.org/llms.txt`
  - `Vary: Accept`
- **`Accept: text/markdown` content negotiation:** When a coding agent requests a canonical `/shaft/*` or `/chaos/*` route with `Accept: text/markdown` (at a higher or equal `q`-weight than `text/html`), `worker/index.js` serves the matching `/md/<route>.md` mirror with `Content-Type: text/markdown; charset=utf-8` and `Vary: Accept`. Browser requests sending `Accept: text/html, */*;q=0.8` continue to receive HTML unchanged.

```bash
# 1. Inspect Link and X-Llms-Txt discovery headers on any canonical docs route
curl -sSI https://docs.automatest.org/chaos/install/quickstart \
  | grep -iE '^(content-type|link|x-llms-txt|vary):'

# 2. Negotiate the clean Markdown mirror directly without scraping HTML
curl -sS -H "Accept: text/markdown" \
  https://docs.automatest.org/chaos/install/quickstart | head -n 20
```

## 2. Six-host plugin marketplace and `.agents` workspace mount matrix

Chaos Engine (`2.20261226.20`, `src/data/chaos-surface-snapshot.json`) keeps always-loaded context at `7,086 B` (`<= 9,500 B` cap) with `0 B` mandatory `.mcp.json` bloat across six distribution channels plus remote managed-agent mounts:

| Channel / Host | Entry surface | L1 budget & hook model |
| :--- | :--- | :--- |
| **Claude Code** | `.claude-plugin/marketplace.json` + `CLAUDE.md` thin pointer | Native `SessionStart` / `PreToolUse` / `PostToolUse` / `Stop` / `SubagentStop` hooks (`7,086 B` L1) |
| **OpenAI Codex** | `AGENTS.md` thin pointer + Codex hook profile | Native hook lifecycle + repo-scoped skill discovery |
| **Cursor** | `.cursor/rules/` thin pointer + Cursor hook config | Native hook lifecycle + thin pointer |
| **Antigravity (`agy`)** | `agy plugin` + native Antigravity hook integration | Native hook lifecycle + `GEMINI.md` / thin pointer |
| **Vercel `skills` / Context7 `ctx7`** | Portable `agentskills.io` `SKILL.md` frontmatter | On-demand skill loading (`+0 B` idle context) |
| **Remote Managed-Agent `.agents` mount** | Mounted `.agents/` workspace directory | Read-only thin pointer + `/llms.txt` two-tier fallback (`0 B` `.mcp.json`) |

For the full 12-host adapter table (including `crush`, `goose`, `openbot`, `aider`, `grok-bot`, `muse-code`, and `muse-cloud`), see [AI host configurations and thin pointers](/chaos/agents/host-configs).

## 3. Chaos Control ephemeral auth broker and billing-stop teardown

In `AutomatestHQ/chaos-control`, `core/ephemeral_token_broker.py` mints short-lived interaction-scoped tokens without exposing long-lived API keys to remote workers or logs:

- **Hard TTL ceiling:** `MAX_TOKEN_TTL_MS = 900_000` (15 minutes maximum).
- **Header-only credential transport:** Sends `x-goog-api-key` in request headers and raises `RuntimeError` if `key=` ever appears in the mint URL query string.
- **Private ledger permissions:** Writes the local token ledger atomically with `LEDGER_MODE = 0o600`.
- **Mandatory `finally:` teardown:** Always close media tracks and streaming sessions inside a `finally:` block rather than relying on `detach()` or `track.enabled = false`, which leaves zombie streams billing upstream.

## 4. Chaos Terminal server-mediated Live WS voice companion

In `AutomatestHQ/chaos-terminal`, `protocol-core/.../LiveCompanionConfig.java` and `chaos-server/.../LiveCompanionSessionBridge.java` enforce the zero-AAR companion contract (originally frozen at `versionCode = 27` during `#144`, now shipping on `v4.3.5` / `versionCode = 31`):

- **Bounded frame budget:** `MAX_FRAME_BYTES = 48 * 1024` (`48 KiB`) rejects oversized audio/image frames before transmission.
- **Zero-data-retention (ZDR) resumption guard:** `mayPersistResumption(boolean zdrMode)` returns `false` whenever `zdrMode` is enabled so session resumption tokens are never persisted under ZDR.
- **Surface-specific `thinking_level` normalization:** Emits lowercase (`minimal`/`low`/`medium`/`high`) on `LiveInteractions` and uppercase on `BidiGenerateContent`.
- **PCM prefix hygiene:** `stripLeadingZeroPcm()` removes up to `MAX_ZERO_PCM_PREFIX = 4` dead-silence preamble frames while sending `KEEPALIVE_INTERVAL_MS = 250` ms keepalives (`audio/pcm;rate=16000`).

## 5. SHAFT deterministic failure triage and 7-class error scrubbing

- **Zero-token deterministic trust scoring (`AutomatestHQ/shaft`, `shaft-doctor`):** `DeterministicTrustScorer` ranks root causes in a clamped `5..95` band from rule confidence (`HIGH = 75`, `MEDIUM = 55`, `LOW = 35`), cited evidence bonuses (`+5` per item, capped at `+15`), precedence position, and disjoint contradiction penalties (`-10` per contradiction) with zero LLM tokens or network calls.
- **Layered gateway triage (`GatewayTriageTable`):** Classifies HTTP/MCP gateway failures deterministically into `TLS_SPKI_MISMATCH`, `DPOP_JTI_REPLAY`, `TOOL_TIMEOUT_120S`, `AUTH_BEARER_OR_DPOP`, `POLICY_OR_ALLOWLIST_DENIED`, and `RATE_LIMITED`. Remaining consolidated `AutomatestHQ/shaft#8571` items stay tracked/open on `AutomatestHQ/shaft`.
- **7-class error scrubber (`AutomatestHQ/chaos-engine`, `harness/runtime/error_scrubber.py`):** `scrub_sensitive_error()` collapses HTML error pages to a 240-char summary and redacts authorization/cookie/API-key headers, `AIza*` keys, `AQ.*` session tokens, `ya29.*` OAuth tokens, `Bearer`/`Basic` credentials, secret query parameters, and RFC 1918 / `.internal` hostnames before any error reaches an agent prompt.

## Related

- [AI host configurations and thin pointers](/chaos/agents/host-configs)
- [Prompt, hook, and tool surface reference](/chaos/reference/prompt-and-tool-surface)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
- [SHAFT Doctor failure triage guide](/shaft/agentic/doctor)
