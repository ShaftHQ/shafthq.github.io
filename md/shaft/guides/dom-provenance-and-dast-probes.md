# DOM-to-source provenance and PoC-verified DAST probes

Attribute failed UI locators to componentFile:line:col with zero DOM mutation and run allowlisted, PoC-verified SARIF 2.1.0 security probes in SHAFT suites.

Canonical HTML: https://docs.automatest.org/shaft/guides/dom-provenance-and-dast-probes
Hub Index: https://docs.automatest.org/llms.txt

# DOM-to-source provenance and PoC-verified DAST probes

Debugging a failing UI selector often stalls between the rendered DOM and the React or Vue component file that emitted it. Pairing read-only DOM-to-source provenance with allowlisted, proof-of-concept security checks keeps both failure root-cause analysis and application security inside standard SHAFT TestNG/WebDriver suites with **zero extra Maven dependencies** (`+0` transitive artifacts).

<img
  src="/img/architecture/rdw11-cleanroom-stack.svg"
  alt="Wave RD-W11 clean-room AI coding stack architecture and license, telemetry, and 19-GHSA firewall"
  width="880"
  height="260"
/>

## Read-only DOM-to-source AST provenance (`+0` DOM mutation)

When a UI locator fails, read-only source-attribution hooks inspect framework metadata already attached in development/staging builds without modifying the page DOM:

| Frontend Runtime | Read-Only Source Hook | Resolved Output |
| :--- | :--- | :--- |
| Instrumented JSX / Vite | `data-oid` attribute | `componentFile:line:col` |
| React development fiber | `_debugSource` (`fileName`, `lineNumber`, `columnNumber`) | `componentFile:line:col` |
| Vue development runtime | `__file` component metadata | `componentFile` |

Because extraction is strictly read-only, it does not mutate attributes, alter hydration trees, or disturb visual regression baselines. Combine source attribution with SHAFT's shipped failure diagnostics (`shaft-diagnostics.zip` and `shaft-cli triage`) to route locator breaks straight to the owning component:

```bash
# Cluster failing tests and healed-locator diffs offline without booting shaft-mcp
shaft-cli triage --dir target --json

# Inspect a recorded trace archive for failing locator steps
shaft-cli doctor analyze-trace tracePath=target/shaft-traces/latest/shaft-trace.json --stdio-ok --json
```

## Opt-in allowlisted PoC-verified DAST and SARIF 2.1.0 assertions

Security checks inside automated test suites must never fuzz arbitrary external origins or emit unverified noise. SHAFT's security-testing contract requires three strict guardrails:

1. **Explicit target allowlist:** Probes execute only against configured test origins (loopback or explicitly allowlisted staging hosts), failing closed on private-network SSRF redirects or out-of-scope hosts.
2. **Proof-of-concept (PoC) verification:** Every reported finding (for example, broken object-level authorization across tenant roles) must include a reproducible, redacted request/response diff rather than heuristic banner matching.
3. **SARIF 2.1.0 output:** Findings emit standard SARIF 2.1.0 JSON so GitHub Code Scanning and local CI gates consume them directly without privileged root containers.

```properties title="src/test/resources/properties/custom.properties"
# Shipped SHAFT failure evidence and locator health signals
shaft.diagnostics.enabled=true
shaft.locatorHealth.enabled=true
shaft.oculix.webgl.failOnCopyleftStudioLeak=true
```

:::info Upstream delivery status (`AutomatestHQ/shaft#8611`)
SHAFT currently ships OculiX visual/WebGL diagnostics (`WebGlDiagnosticsGate`), `shaft-diagnostics.zip`, locator health reports, and offline `shaft-cli triage`. Dedicated read-only `data-oid` / `_debugSource` / Vue `__file` AST provenance extraction and the opt-in `BolaRoleMatrixProbe` SARIF 2.1.0 DAST assertions are tracked under [AutomatestHQ/shaft#8611](https://github.com/AutomatestHQ/shaft/issues/8611) (`[RDW11-SH-E1]`).
:::

## Related

- [Security crosswalk](/chaos/reference/security-crosswalk)
- [Reporting and evidence](/shaft/features/reporting)
- [Live desktop capture and benchmark verification](/shaft/guides/desktop-live-capture)
- [SHAFT CLI v2 command reference](/shaft/reference/cli-commands)
