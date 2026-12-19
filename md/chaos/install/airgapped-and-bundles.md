# Air-gapped installs and offline bundles

Build deterministic offline ChaosEngine install bundles and verify supply-chain digests in restricted environments.

Canonical HTML: https://docs.automatest.org/chaos/install/airgapped-and-bundles
Hub Index: https://docs.automatest.org/llms.txt

# Air-gapped installs and offline bundles

Build a self-contained offline archive on a connected machine, transfer it to an air-gapped workstation, and verify its digest before installing.

## Build an offline bundle

```bash
python3 .chaos-engine/install.py bundle --source <dir> --commit <40-hex> --output chaosengine-offline-bundle.tar.gz
```

## Verify provenance and install from cache

```bash
python3 .chaos-engine/tool.py supply-chain pin chaosengine-offline-bundle.tar.gz <sha256-hex>
python3 .chaos-engine/install.py cache status --component downloads
```

## Related

- [Install quickstart](/chaos/install/quickstart)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
- [Installer CLI reference](/chaos/reference/installer-cli)
