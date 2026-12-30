# Torn-paper collage explainer and SPDX plugin firewall

Clean-room architecture for the 14-arc collage explainer engine, per-directory SPDX plugin firewall, TokenWeather telemetry, style bake-off QC, and bilingual N-pill stepper HUD.

Canonical HTML: https://docs.automatest.org/chaos/guides/collage-explainer-and-plugin-firewall
Hub Index: https://docs.automatest.org/llms.txt

The `[VXD-*]` program delivers a clean-room, zero-vendor-lock-in explainer pipeline paired with a per-directory SPDX plugin firewall across **Chaos Engine**, **Chaos Cut**, **SHAFT**, **Chaos Control**, and `docs.automatest.org` (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/vxd-collage-plugin-firewall-light.svg"
    alt="VXD Clean-Room Collage Explainer and SPDX Plugin Firewall Architecture (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/vxd-collage-plugin-firewall-dark.svg"
    alt="VXD Clean-Room Collage Explainer and SPDX Plugin Firewall Architecture (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Per-Directory SPDX Plugin Firewall

Upstream repositories are audited at directory granularity in `AutomatestHQ/chaos-engine` by `harness/runtime/plugin_intake_firewall.py` (`scan_subtree_licenses`, `audit_plugin_manifest_tree`), `harness/skills/security-audit/verify.py` (`audit_plugin_intake`), and `scripts/security/ce_sc13_content_plugin_firewall.py` (`scan_text`, `scan_paths`):

| Pin | License | Status |
| :--- | :--- | :--- |
| `Alisa0808/vox-director @ 6a85a7c34161` | `MIT` | Allowed study pin (Atlas Cloud API, billable retries, watermark, `volume=1.4` clipping firewalled) |
| `anthropics/claude-code-playground @ 569c5283d9a0` | `Apache-2.0` | Allowed study pin (`replay-theater`, `blast-radius`, `TokenWeather`) |
| `anthropics/claude-plugins-official @ c9308d8f85c0` | `Apache-2.0` root | **RED firewall** on `plugins/claude-security/LICENSE` (proprietary terms) |
| `anthropics/knowledge-work-plugins @ cda82fc85302` | `Apache-2.0` + `MIT` | Allowed study pin (BYO-tenant `"url": ""` `.mcp.json` convention) |
| `anthropics/skills @ 719bc4d77075` | `Apache-2.0` (`frontend-design`) | **AMBER firewall** on unlicensed `doc-coauthoring` |
| `anthropics/launch-your-agent @ d5d0ffbca3ab` | `Apache-2.0` | Allowed study pin |
| `anthropics/claude-quickstarts @ 9089c6a3c9ce` | `MIT` | Allowed study pin |
| `anthropics/prompt-eng-interactive-tutorial @ 277b2b93f2c1` | `MIT-0` (`AmazonBedrock/`) | **AMBER firewall** on root `Anthropic 1P/` |

`scan_subtree_licenses` fails closed on `PROPRIETARY_ALL_RIGHTS_RESERVED`, `COMPETITOR_USE_FORBIDDEN`, `HOST_EXCLUSIVE_LOCK`, `COPYLEFT_AGPL`, `COPYLEFT_GPL`, `NON_COMMERCIAL_CC`, and `ORPHAN_SKILL_UNLICENSED` subtrees. `audit_plugin_manifest_tree` quarantines `command` marketplace sources (`MARKETPLACE_COMMAND_SOURCE_QUARANTINED`), programmatic ESM hook modules (`HOOK_ESM_MODULE_QUARANTINED`), unpinned `@latest` / `git+https://` launchers (`MCP_UNPINNED_LAUNCHER`), hardcoded OAuth `clientId` literals (`MCP_HARDCODED_OAUTH_CLIENT_ID`), and non-loopback remote MCP URLs (`MCP_REMOTE_URL_NOT_BYO_TENANT`). Alongside it, `scripts/security/ce_sc13_content_plugin_firewall.py` scans content skill packs and render templates for the six `CE-SC13` supply-chain, privacy, and live-CDN rules.

## 2. TokenWeather, Finding-Proof Gate, and MCP Tenant Endpoint Guard

- **`TokenWeather` telemetry (live in `chaos-engine`):** `compute_token_weather(used_tokens, limit_tokens, history_ratios)` renders a zero-LLM-cost 12-turn context pressure sparkline across five bands (`Clear`, `Cloudy`, `Showers`, `Storm`, `Compact-Soon`) and sets `ce_epoch_compaction_alert: true` at `>= 90%` context utilization.
- **`verify_finding_proof` (live in `chaos-engine`):** enforces deterministic `repro_test_cmd` argv lists, `failed_before_fix == True`, `passed_after_fix == True`, and bounded iterations (`1..3`).
- **`McpTenantEndpointGuard` (tracked in `AutomatestHQ/shaft#8614`, `shaft-mcp`, `+0` Maven deps):** mirrors the intake contract in pure Java 25, rejecting unpinned `@latest` / `git+https://` launchers, diagnosing empty BYO-tenant `"url": ""` placeholders before connect time, and blocking hardcoded OAuth `clientId` literals.

```bash
# Audit subtree licenses and plugin/MCP manifests in ChaosEngine
python3 harness/runtime/plugin_intake_firewall.py scan-licenses ./vendor-plugin
python3 harness/runtime/plugin_intake_firewall.py audit-manifests ./vendor-plugin

# Run CE-SC13 content-plugin firewall scan
python3 scripts/security/ce_sc13_content_plugin_firewall.py addons/design-skills

# Inspect zero-cost TokenWeather context pressure
python3 harness/runtime/plugin_intake_firewall.py token-weather --used 92000 --limit 100000
```

## 3. 14-Arc Torn-Paper Collage Explainer Engine and Bake-Off QC

- **Storyboard and 4-axis bake-off QC (live in `chaos-engine`):** `addons/design-skills/scripts/collage_bakeoff_qc.py` (`+0 B` L1 budget growth) enforces all **14 narrative arcs** (`hook_payoff`, `pas`, `bab`, `aida`, `storybrand`, `how_it_works`, `timeline`, `man_in_hole`, `story_spine`, `origin`, `myth_buster`, `listicle`, `three_act`, `story_circle`), 9 hook tokens (`HOOK_TOKENS_9`), `<= 3.0 s` hooks (`MAX_HOOK_SECONDS = 3.0`), single canonical `style_world` selection (rejecting conflicting `theme` vs `collage_style`), non-repeating adjacent camera moves, `static` reserved for payoff beats, C-roll `anchor_freeze`, zero dropped `expected_a_roll_ids`, WCAG `>= 4.5:1` contrast (`MIN_WCAG_CONTRAST`), luminance delta `>= 0.25` (`MIN_DELTA_L`), clutter `<= 0.35` (`MAX_SAFE_ZONE_CLUTTER`), and the 5-cliche anti-slop rubric (`check-storyboard` / `rank-bakeoff`).
- **Host audio chain (live in `chaos-cut`):** `shared/scripts/podcast_voice_isolator.py --studio-dereverb`, `skills/bgm-vocal-pocket-mix`, and two-pass `skills/loudness-mastering/scripts/master_linear.sh` (`-14.0 +/- 1.0 LUFS`, `TP <= -1.5 dBTP` per `shared/house-standards.json`).
- **Collage renderer contract (tracked in `AutomatestHQ/chaos-cut#37`):** `shared/scripts/collage_explainer_engine.py` defines 10 single-key `style_world` presets (`PAPER_STYLE_WORLDS_10`), seeded 1D midpoint-displacement deckle masks (`generate_torn_paper_mask`) with once-per-layer `ShadowCache` (`O(1)` per layer), `12fps`-on-`30fps` CFR stop-motion holds (`quantize_stop_motion_time`), and `#00B140` chroma key + green despill (`build_dual_plate_host_filtergraph`).
- **SHAFT QC gate (tracked in `AutomatestHQ/shaft#8614`):** `CollageExplainerQcValidator` verifies `<= 3.0 s` hooks, non-repeating adjacent camera moves, zero dropped A-roll beats, C-roll `anchor_freeze`, and `|lipSyncLagMs| <= 120.0`.

## 4. Bilingual RTL+LTR `N`-Pill Stepper HUD

Tracked in `AutomatestHQ/chaos-cut#37`, `compute_bilingual_stepper_hud` places `01..N` stepper pills (`2..9` steps) and Unicode-isolated (`U+2067` / `U+2066`) RTL Arabic badges beside LTR technical identifiers strictly inside `1080x1920` safe zones (`x in [64, 1016]`, `y >= 220`), preventing right-rail UI collisions on Shorts and Reels.

## Related

- [Perceptual SFX sync-point and AV cue verification](/chaos/guides/sfx-sync-and-av-verification)
- [Chaos Cut operator guide](/chaos/guides/chaoscut)
- [Chaos Cut studio architecture and brand overlays](/chaos/studio/chaos-cut-overview)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
