# Event-sourced agent state, stuck-loop breakers, and session ownership isolation

Architecture guide for deterministic 5-pattern stuck-loop detection, monotonic edit-test progress exemptions, PG16 FIFO resource leases, SHAFT MCP oscillation guards, and immutable sandbox-session ownership pins.

Canonical HTML: https://docs.automatest.org/chaos/guides/event-sourced-agents-and-stuck-detection
Hub Index: https://docs.automatest.org/llms.txt

The `[OHS-*]` architecture pairs append-only execution logs with a deterministic five-pattern stuck-loop breaker and immutable sandbox-session ownership pins across **ChaosEngine**, **ChaosHub**, **ChaosControl**, **SHAFT**, and **ChaosTerminal** (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/ohs-event-sourced-stuck-breakers-light.svg"
    alt="Event-Sourced Agent State and 5-Pattern Stuck-Loop Breakers Architecture (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/ohs-event-sourced-stuck-breakers-dark.svg"
    alt="Event-Sourced Agent State and 5-Pattern Stuck-Loop Breakers Architecture (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Five deterministic stuck-loop signatures

In `AutomatestHQ/chaos-engine`, `scripts/orchestration/stuck_loop_detector.py` evaluates trailing `EventRecord` entries against five cycle signatures using losslessly serialized `StuckThresholds` (`to_json` / `from_json`, preventing silent threshold loss across API boundaries as seen in `#6242`):

| Pattern | Default threshold | Trigger condition |
| :--- | :---: | :--- |
| Identical action-observation repeat | `identical_repeat_limit = 3` | Same action and `observation_hash` repeated consecutively with zero state delta |
| Repeating error streak | `error_streak_limit = 3` | Same `error_class` repeated consecutively without a productive intermediate step |
| Assistant monologue | `monologue_limit = 3` | Consecutive assistant messages with `tool_calls == 0` |
| `A-B-A-B` ping-pong cycle | `ping_pong_cycles = 2` | Alternating two-action oscillation across four trailing events |
| Condensation stall | `condensation_stall_limit = 2` | Repeated context compaction events with zero productive work between them (`#6105`/`#6215`) |

### Monotonic edit-test progress exemption

Legitimate debugging loops edit code and re-run tests several times in a row. When `exempt_monotonic_edit_test` is `true`, `_is_edit_test_progress` checks that `diff_hash` values advance and `failing_assertions` drop monotonically across the window, exempting genuine convergence from false-positive loop halts. Before issuing a hard halt, the breaker permits at most `max_recovery_nudges = 1` diagnostic pivot.

```python
from scripts.orchestration.stuck_loop_detector import EventRecord, StuckThresholds

thresholds = StuckThresholds.from_json(StuckThresholds().to_json())
window = [
    EventRecord(kind="tool", action="edit", diff_hash="d1", failing_assertions=4, tool_calls=1),
    EventRecord(kind="tool", action="test", diff_hash="d2", failing_assertions=1, tool_calls=1),
]
print(thresholds.to_dict(), len(window))
```

## 2. PG16 FIFO resource leases and WORM loop alerts

In `MohabMohie/chaos-hub`, event-sourced concurrency and telemetry are backed by PostgreSQL 16 tables with zero pickle state:

- **`resource_fifo_leases` (migration `018`):** `POST /api/v1/locks/fifo` acquires named resource locks in strict lexicographic order (up to `MAX_FIFO_RESOURCES = 64`) to prevent deadlocks across parallel subagents.
- **`loop_breaker_alerts` (migration `019`):** Persists stuck-loop and token-burn verdicts behind a PostgreSQL `forbid_loop_breaker_alerts_mutation` trigger so alert history remains append-only (WORM).
- **Per-workflow `stuck_thresholds`:** Stored inside `durable_workflow_status` (`durable_workflow.v1.json`) so custom thresholds survive worker restarts and API round-trips.

## 3. Sandbox-session ownership firewall (`GHSA-f55r-3mcp-7vvh`)

:::danger Never downgrade a sandbox-owned session onto the outer host
Resuming a session that was created inside a sandbox directly on the outer host breaks isolation (`GHSA-f55r-3mcp-7vvh`), and routing new gateway sessions around the sandbox creates an immediate host-escape path (`GHSA-h7m4-392w-vpjj`). Similarly, binding an agent server to `0.0.0.0` without mandatory session credentials exposes unauthenticated root RCE (`CVE-2026-112346`).
:::

In `AutomatestHQ/chaos-control`, `desktop-agent/session_resurrection.py` pins every session record in SQLite (`sessions`) with an immutable isolation tier and an HMAC integrity tag (`tier_mac`):

| Tier | Rank | Resume rule |
| :--- | :---: | :--- |
| `host` | `0` | May be upgraded to `sandbox` or `kernel_sandbox`; never used to resume a sandbox-owned session |
| `sandbox` | `1` | Default tier (`DEFAULT_ISOLATION_TIER`); blocks downgrade to `host` |
| `kernel_sandbox` | `2` | Strongest tier; blocks downgrade to `sandbox` or `host` |

Any attempt to tamper with `isolation_tier` in SQLite fails `tier_mac` verification before process resurrection, and `ChaosTerminal` displays live state via `CompanionHudAlerts.PILL_STUCK` and `PILL_TIER`.

## 4. SHAFT MCP oscillation guard and advisory ATR taint tagging

In `AutomatestHQ/shaft` (`shaft-mcp`, shipped via PR `#8602`; consolidated `AutomatestHQ/shaft#8571` tracks remaining Wave SH-W7 items), two pure-Java 25 guards protect browser and API automation loops with `+0` Maven runtime dependencies:

- **`McpSessionStuckDetector`:** Maintains a 12-slot `ArrayDeque` ring buffer of `StepSignature(tool, argsHash, axDigest)`. Detects 3x identical dead-clicks and `A-B-A-B` redirect oscillation while allowing monotonic pagination where `axDigest` changes.
- **`ObservationTaintTagger`:** Marks external observations `untrustedSource = true` and records deterministic advisory matches (`ATR_IGNORE_INSTRUCTIONS`, `ATR_SYSTEM_OVERRIDE`, `ATR_EXFIL_CMD`) without ever replacing deterministic policy gates.

```java
McpSessionStuckDetector detector = new McpSessionStuckDetector();
var step = new McpSessionStuckDetector.StepSignature("browser_click", "h1", "ax_001");
boolean stuck = detector.recordAndCheckStuck(step)
    || detector.recordAndCheckStuck(step)
    || detector.recordAndCheckStuck(step); // true on 3rd identical dead-click
```

## 5. Firewalled upstream patterns

ChaosEngine's `CE-SC12` supply-chain linter (`SC12-HOSTED-TRACE`) rejects hosted SaaS cloud condensers (`app.all-hands.dev`) and external OTLP trace exporters (`LMNR_PROJECT_API_KEY`). All event logs, loop-breaker alerts, and session indices stay local or inside tenant-controlled PG16.

## Related

- [PG16 JSONB durable agent workflows and typed state graphs](/chaos/guides/postgres-durable-agent-workflows)
- [Multi-agent gateway security and mobile leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [Desktop control architecture and safety invariants](/chaos/reference/desktop-architecture-and-safety)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
