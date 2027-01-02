# Six-Course Agentic Eval, Memory, and Sandbox Architecture (Wave CFC)

Clean-room architecture reference covering ADR-CFC-CE-001 through ADR-CFC-DOC-011 across evals, tenant-isolated memory, sandboxing, duplex voice guardrails, and MinBPE token fertility.

Canonical HTML: https://docs.automatest.org/chaos/agents/six-course-agentic-eval-memory-and-sandbox-architecture
Hub Index: https://docs.automatest.org/llms.txt

# Six-Course Agentic Eval, Memory, and Sandbox Architecture

Wave `CFC` (`ADR-CFC-CE-001` through `ADR-CFC-DOC-011`) synthesizes nine audited upstream AI, agent, and ML repositories into a clean-room architecture spanning eleven components across the Chaos ecosystem, One More Game (`@OMG-OneMoreGame`), and Automatest documentation with zero copied `NOASSERTION` or `CC-BY-NC` lines, `+0` third-party runtime dependencies, and `+0 B` growth to `src/css/tokens.css` (`2,965 B`).

:::info Status
The Wave `CFC` skill-registry firewall, duplex voice and MinBPE fertility budgeter, CodeAct subprocess isolation fence, pure-JDK 17 GAIA oracle, and spatial tutor saturation diagnostics documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1584`](https://github.com/AutomatestHQ/chaos-engine/issues/1584), [`AutomatestHQ/chaos-cut#208`](https://github.com/AutomatestHQ/chaos-cut/issues/208), [`AutomatestHQ/chaos-control#473`](https://github.com/AutomatestHQ/chaos-control/issues/473), [`AutomatestHQ/shaft#8953`](https://github.com/AutomatestHQ/shaft/issues/8953), [`AutomatestHQ/chaos-terminal#422`](https://github.com/AutomatestHQ/chaos-terminal/issues/422), [`AutomatestHQ/automatest-brain#238`](https://github.com/AutomatestHQ/automatest-brain/issues/238), [`AutomatestHQ/omg-brain#142`](https://github.com/AutomatestHQ/omg-brain/issues/142), and [`AutomatestHQ/chaos-vr#183`](https://github.com/AutomatestHQ/chaos-vr/issues/183). Private control-plane (`Chaos Hub`) and storefront (`Automatest Web`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/cfc-six-course-agentic-architecture-light.svg"
    alt="Wave CFC Four-Tier Eleven-Repository Agentic Architecture (Light)"
    width="920"
    height="400"
    style={{aspectRatio: '920 / 400', width: '100%', maxWidth: '920px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/cfc-six-course-agentic-architecture-dark.svg"
    alt="Wave CFC Four-Tier Eleven-Repository Agentic Architecture (Dark)"
    width="920"
    height="400"
    style={{aspectRatio: '920 / 400', width: '100%', maxWidth: '920px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave CFC 4-tier, 11-component, 26-edge acyclic DAG spanning ADR-CFC-CE-001 through ADR-CFC-DOC-011 with clean-room SPDX firewalls (CLS = 0.000).</figcaption>
</figure>

## 1. ADR Coverage Matrix (`ADR-CFC-CE-001` .. `ADR-CFC-DOC-011`)

| # | Epic Code | Component / Repository | ADR | Base Commit | Clean-Room Responsibility |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `CFC-CE-E1` | `AutomatestHQ/chaos-engine` | `ADR-CFC-CE-001` | `main @ 1e1397581ba6` | 6-key skill-registry zip-slip firewall, nanodollar cache-disjoint Pareto hold gate, micrograd + Dream-RSI trajectory credit, and loopback sleep-memory BPE governor |
| `02` | `CFC-CUT-E1` | `AutomatestHQ/chaos-cut` | `ADR-CFC-CUT-002` | `main @ 535549d3aeaf` | Timestamp-locked duplex voice guardrail, `50.0 ms` silence-gated PCM16LE release, and bilingual Egyptian-Arabic MinBPE caption fertility budgeter |
| `03` | `CFC-CTL-E1` | `AutomatestHQ/chaos-control` | `ADR-CFC-CTL-003` | `main @ 3d23a0c0c983` | Anti-self-approval `MAX_APPROVALS = 1` action fence, isolated `python3 -I -S` CodeAct subprocess contract, and dynamic loopback SLM preflight |
| `04` | `CFC-SHF-E1` | `AutomatestHQ/shaft` | `ADR-CFC-SHF-004` | `main @ d1faf0982859` | Pure-JDK 17 `GaiaExactMatchAndHarnessStabilityOracle` for Unit-4 wrapper-leak detection, multi-trial flip-rate, and zero-groundedness-regression release gating |
| `05` | `CFC-CT-E1` | `AutomatestHQ/chaos-terminal` | `ADR-CFC-CT-005` | `main @ 559a72efefc1` | SIGWINCH-free DEC-2026 Harmony multi-channel, nanodollar cost-per-pass, and local-SLM retirement pocket HUD formatter |
| `06` | `CFC-ATB-E1` | `AutomatestHQ/automatest-brain` | `ADR-CFC-ATB-006` | `main @ 1a433e469c99` | Commercial `$199.99` 5-stage AI-SDET curriculum ladder, `NOASSERTION`/`CC-BY-NC` firewall, and Day-1 Selenium to Day-2 SHAFT Engine 3-tier lab grader |
| `07` | `CFC-OMG-E1` | `AutomatestHQ/omg-brain` | `ADR-CFC-OMG-007` | `main @ 809ffbdb57d2` | One More Game (`@OMG-OneMoreGame`) Formula v9.3 dissent-preserving Lore/Mechanics/Showrunner synthesizer and Egyptian-Arabic MinBPE overlay |
| `08` | `CFC-HUB-E1` | Chaos Hub (private control plane) | `ADR-CFC-HUB-008` | `private` | Zero-Postgres CAS skill/eval ledger, AEAD Control-1 tenant scope validator, non-masking SARIF 2.1.0 `0/2/1` projector, and AG-UI canary SSE bridge |
| `09` | `CFC-CVR-E1` | `AutomatestHQ/chaos-vr` | `ADR-CFC-CVR-009` | `main @ 5351e12be810` | Meta Quest 3 spatial AI-tutor Makemore activation-saturation diagnostics, `50.0 ms` silence-gated duplex audio ceiling, and `4,740 MiB` workstation VRAM fence |
| `10` | `CFC-WEB-E1` | Automatest Web (public storefront) | `ADR-CFC-WEB-010` | `internal` | Microsoft Lesson-12 AI UX trust/overtrust-mitigation controls and zero-CLS GAIA Certificate-of-Excellence CAS showcase gate |
| `11` | `CFC-DOC-E1` | `AutomatestHQ/docs` | `ADR-CFC-DOC-011` | `main @ f772812e9412` | Official `docs.automatest.org` Six-Course Agentic Eval, Memory & Sandbox Architecture Guide and dual-theme Caliber v2.1 SVGs |

## 2. Upstream Provenance & SPDX Firewall Matrix (9 Verified Repositories)

Every upstream reference is tracked strictly for clean-room architectural verification; zero copyleft, `NOASSERTION`, or `CC-BY-NC` source lines are copied into Chaos repositories.

| # | Upstream Repository | Verified 40-Hex HEAD SHA | Commit Date | Stars | SPDX License & Firewall Disposition |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `microsoft/generative-ai-for-beginners` | `899f0de456385848e639b37ec639ad6ea097f97a` | `2026-12-18` | `126,345` | `MIT` (clean-room reference; Lesson-12 AI UX trust & Lesson-17/19 SLM patterns) |
| 2 | `anthropics/prompt-eng-interactive-tutorial` | `277b2b93f2c19c7da0523486c7cf62b60862d946` | `2026-12-21` | `41,072` | Deprecated Dec 21, 2026; `AmazonBedrock/` `MIT-0`, `Anthropic 1P/` `NOASSERTION` **HARD-FIREWALLED**, `0` copied lines |
| 3 | `GoogleCloudPlatform/generative-ai` | `69017b795d60521d5e404b2c2d87efc7726e3bce` | `2026-12-28` | `18,192` | `Apache-2.0` + `gemini/agents/always-on-memory-agent` `MIT` (clean-room reference) |
| 4 | `openai/openai-cookbook` | `8ec11bf2d4377382ce3b6e9ccb51209c19a794cb` | `2026-12-30` | `78,909` | `MIT` (clean-room reference; eval harness, Harmony channels, duplex guardrails) |
| 5 | `huggingface/agents-course` | `f967b01a97f740acca371ff15ec94987ba88bb02` | `2026-12-30` | `37,555` | `Apache-2.0` (clean-room reference; Unit-4 GAIA oracle & certificate showcase) |
| 6 | `huggingface/smolagents` | `e31bf18292d54d7708759a6b026f88f7cf06b6cc` | `2026-12-24` | Verified | `Apache-2.0` (clean-room reference; hardened CodeAct isolation boundary) |
| 7 | `karpathy/nn-zero-to-hero` | `73c3fcc741f0ec104ca850b1fb0df90e7e8d4cde` | `2024-02-20` | `26,928` | `MIT` (clean-room reference; Micrograd credit attribution & Makemore diagnostics) |
| 8 | `karpathy/minbpe` | `1acefe89412b20245db5a22d2a02001e547dc602` | `2024-04-22` | Verified | `MIT` (clean-room reference; special-token firewall & `arz`/EN fertility) |
| 9 | `karpathy/nanoGPT` | `3adf61e154c3fe3fca428ad6bc3818b27a3b8291` | `2025-11-12` | Verified | `MIT` (clean-room reference; compact transformer cost & training dynamics) |

## 3. Four-Tier Wave CFC DAG (11 Components, 26 Dependency Edges)

```text
Tier 0 (Root):        [CE-001]  Chaos Engine
Tier 1 (Execution):   [CUT-002] Chaos Cut          [CTL-003] Chaos Control
Tier 2 (Oracles/HUD): [SHF-004] SHAFT Engine       [CT-005]  Chaos Terminal
Tier 3 (Surfaces):    [ATB-006] Automatest Course  [OMG-007] One More Game
                      [HUB-008] Chaos Hub          [CVR-009] Chaos VR
                      [WEB-010] Automatest Web
Tier 4 (Synthesis):   [DOC-011] AutomatestHQ/docs (depends on all 10 upstream Wave CFC epics)
```

## 4. Six Core Engineering Contracts

1. **6-Key Skill-Registry & Zip-Slip Firewall (`CFC-CE-E1`)**: Reject any skill archive missing required 6-key frontmatter, containing path traversal (`..` or absolute paths), symlinks, or unsafe `extractall()` targets before staging, and replace `%H%m%S` month-for-minute timestamp bugs with `%H%M%S`.
2. **Nanodollar Cache-Disjoint Pareto Hold Gate (`CFC-CE-E1`, `CFC-CT-E1`)**: Measure uncached input tokens, prompt-cache reads, and output tokens strictly in integer nanodollars (`1 USD = 1e9 nUSD`) so floating-point rounding drift never masks cost regressions.
3. **Anti-Self-Approval `MAX_APPROVALS = 1` & `python3 -I -S` CodeAct Isolation (`CFC-CTL-E1`)**: Prohibit topology mutation or arbitrary code execution without an external owner-signed lease (`proposer != approver`), fail closed on unknown policy classes, ban `approval_mode="never_require"` and `trust_remote_code=True`, and isolate CodeAct workloads inside `python3 -I -S` subprocesses (no in-process `exec()` or `--api_key` CLI flags).
4. **Loopback `127.0.0.1` Sleep-Memory & Zero-Postgres CAS (`CFC-CE-E1`, `CFC-HUB-E1`)**: Bind local sleep-memory consolidation strictly to `127.0.0.1` (never `0.0.0.0`) with empty `IN ()` guards, retry preservation instead of failed-ingest tombstones, authenticated tenant scopes, AEAD Control-1 framing, and immutable `cas://sha256/<64hex>` object pointers.
5. **50ms Silence-Gated Duplex Voice & Bilingual MinBPE Fertility (`CFC-CUT-E1`, `CFC-OMG-E1`, `CFC-CVR-E1`)**: Enforce `50.0 ms` silence-gated PCM16LE turn release, `<= 82.0 dBA` / `<= -1.0 dBTP` ceilings, balanced `U+2068`/`U+2069` FSI/PDI bidi markers, `arz`/EN MinBPE token-fertility budgeting, and fail-closed rejection of `allowed_special="all"`.
6. **Non-Masking SARIF 2.1.0, Zero-CLS Showcase & `4,740 MiB` VRAM Fence (`CFC-SHF-E1`, `CFC-HUB-E1`, `CFC-CVR-E1`, `CFC-WEB-E1`)**: Project policy verdicts deterministically to exit codes `0` (pass), `2` (policy block), or `1` (runtime error), require `cls == 0.0` plus `min_target_px >= 24.0` on public web showcases, and fence shared 6 GB GPU workstation workloads at `4,740 MiB` VRAM while flagging retired model sunsets (`claude-3-sonnet-20240229`, Phi-4 `2027-01-17`).

## 5. Wave CFC Contract Example

```json
{
  "wave": "CFC",
  "adrRange": ["ADR-CFC-CE-001", "ADR-CFC-DOC-011"],
  "skillRegistry": {
    "requiredFrontmatterKeys": 6,
    "rejectSymlinks": true,
    "rejectTraversal": true
  },
  "economics": {
    "unit": "nanodollar",
    "scalePerUsd": 1000000000,
    "cacheDisjointParetoHold": true
  },
  "sandboxFence": {
    "maxApprovals": 1,
    "codeActCommand": ["python3", "-I", "-S"],
    "memoryBindHost": "127.0.0.1",
    "casScheme": "cas://sha256/<64hex>",
    "sharedVramCapMiB": 4740
  },
  "voiceAndTokenizer": {
    "silenceGateMs": 50.0,
    "maxSplDba": 82.0,
    "maxTruePeakDbtp": -1.0,
    "bidiMarkers": ["U+2068", "U+2069"],
    "rejectAllowedSpecialAll": true
  },
  "sarifExitCodes": {
    "pass": 0,
    "policyBlock": 2,
    "runtimeError": 1
  },
  "showcase": {
    "cls": 0.0,
    "minTargetPx": 24.0
  }
}
```

## Related

- [Elastic Looped Intelligence, Last-Loop KV Caching & Self-Speculative Decoding](/chaos/agents/dory2-elastic-looped-intelligence)
- [Self-Improving Agent Trajectories & Evals](/chaos/agents/self-improving-agent-trajectories-and-evals)
- [Full-Duplex Voice, Visual ASR & Disentangled TTS](/chaos/agents/full-duplex-voice-visual-asr-and-disentangled-tts)
- [Model Weights SPDX Governance](/chaos/governance/model-weights-spdx)
