# Contrastive creative seeding and deterministic SVG QC

Clean-room anti-mode-collapse seeding, lock-safe 0600 JSONL history, ADR-005 Two-Gate thin-prompt leases, and stdlib-only SVG legibility validation.

Canonical HTML: https://docs.automatest.org/chaos/agents/contrastive-creative-qc
Hub Index: https://docs.automatest.org/llms.txt

# Contrastive creative seeding and deterministic SVG QC

Automated test-data generation and agent-authored diagrams often collapse onto repetitive defaults (`Jane Doe`, `test@example.com`, `Acme Corp`, or clipped monochrome layouts). This clean-room architecture adapts anti-mode-collapse axis seeding and visual QC across SHAFT and Chaos without introducing `LGPL-3.0` (`cairosvg`) dependencies or breaking `MAX_APPROVALS = 1`.

<figure style={{margin: '1.5rem 0'}}>
  <img
    src="/img/chaos/contrastive-creative-qc.svg"
    alt="Contrastive creative seeding and deterministic SVG QC pipeline showing Two-Gate lease, locked 0600 seed ledger, axis-seeded draft, and legibility gate."
    width="780"
    height="268"
    style={{width: '100%', maxWidth: '780px', height: 'auto', display: 'block'}}
  />
</figure>

## Architecture components

| Repository | Module | Responsibility | Runtime dependencies |
| --- | --- | --- | --- |
| `AutomatestHQ/chaos-engine` | `addons/design-skills/scripts/creative_divergence_qc.py` | Anti-slop cliche-swap checks (`CLICHE_SWAP_PATTERNS`), locked brand marker protection (`EXIT_BRAND_PROTECTED`), and SVG weight enforcement (`SVG_MAX_BYTES`) | Python stdlib |
| `AutomatestHQ/shaft` | `scripts/ci/svg_visual_legibility_gate.py` | Deterministic SVG edge-clip, text-under-shape occlusion, halo-ring WCAG contrast, `< 200 KB` default weight cap (`SVG_MAX_BYTES_DEFAULT`), `shaft-2tone` / `chaos-strict` profile checks (`VALID_BRAND_PROFILES`), and `ContrastiveSeedLedger` | Python stdlib (`+0` Maven deps) |
| `AutomatestHQ/chaos-control` | `core/exploratory_seed_guard.py` | Concurrency-safe `0600` `O_NOFOLLOW` JSONL anti-repeat history via `core.safe_fs`, full critical-section `fcntl.flock(LOCK_EX)`, fail-visible `.quarantine` handling, and `ADR-005` Two-Gate `CampaignApprovalLease` / `TwoGatePlan` | Python stdlib + `core.safe_fs` |
| `AutomatestHQ/chaos-cut` | `shared/scripts/creative_move_gate.py` | Cross-episode hook and thumbnail legibility gate for Shorts (`SHORT_WIDTH` / `SHORT_HEIGHT`) and thumbnails (`THUMB_WIDTH` / `THUMB_HEIGHT`) with `LOCKED_TOKENS` and `EXIT_BRAND_PROTECTED` | Python stdlib |
| `ShaftHQ/shafthq.github.io` | `static/img/chaos/contrastive-creative-qc.svg` | Zero-CLS dual-theme Caliber v2.0 diagram (`780x268`, `< 3.5 KB`, `prefers-reduced-motion: reduce`, `0%` `#005596`) | Static SVG |

## Security and concurrency fixes over upstream `history.py`

1. **Private atomic writes (`0600`)**: Replaces default-umask temporary writes with `core.safe_fs.atomic_write_regular_file(self.state_path, payload, mode=0o600, parent_mode=0o700)`.
2. **Full critical-section locking**: Replaces lockless reads and stale-mtime lockfile unlinking with a sidecar lock protected by `fcntl.flock(LOCK_EX)` spanning the read-avoid-append-rename sequence.
3. **Fail-visible quarantine**: Replaces silent JSON corruption skipping with a sibling `.quarantine` log (`0600`) and an explicit quarantined-line counter.

## ADR-005 Two-Gate thin-prompt contract

- **Gate 1 (optional)**: Emits at most `MAX_GATE1_QUESTIONS` scope confirmation question only when ambiguity materially affects cost or irreversibility.
- **Gate 2 (`MAX_APPROVALS = 1`)**: Seals the campaign plan under a SHA-256 `CampaignApprovalLease` with zero mid-run and post-run prompts.

## Run the SVG legibility gate

Run `AutomatestHQ/shaft`'s gate script against a static Chaos diagram in `ShaftHQ/shafthq.github.io` using the `chaos-strict` Caliber v2.0 profile and a `3,584 B` ceiling:

```bash
python3 /path/to/shaft/scripts/ci/svg_visual_legibility_gate.py --brand-profile chaos-strict --max-bytes 3584 --json static/img/chaos/contrastive-creative-qc.svg
```

## Related

- [ICM filesystem architecture](/chaos/agents/icm-filesystem-architecture)
- [NVMe KV tiering and CRAQ](/chaos/agents/nvme-kv-tiering-and-craq)
- [Local voice and dubbing](/chaos/agents/local-voice-dubbing-and-provenance)
