---
name: "chaos-control"
description: "Canonical ChaosControl v4.1 multi-device execution contract enforcing ChaosEnvelope v3 and Two-Gate approval (MAX_APPROVALS = 1)."
license: "MIT"
---

# ChaosControl v4.1 Router

Canonical source: `https://github.com/AutomatestHQ/chaos-control` (`skills/chaos-control/SKILL.md`).
Enforces `MAX_APPROVALS = 1`, `ChaosEnvelope v3`, `core/verification_harness_guard.py`, and zero-telemetry pre-seal capability checks.

- **Cloud-VM Drive Queue Bus / Release Compatibility:** Keep `# X-ChaosControl-Managed: v4` with `0600` `gdrive-queue.env`, pair `CHAOS_EXPECTED_OWNER_HASH` with `CHAOS_OWNER_PBKDF2_SALT_B64`, sync `files["registry.json"]` in place on the 12-key sealer vault (vs. 1-file `export-vault-bundle`), and verify Linux `gi` AT-SPI2 availability.
