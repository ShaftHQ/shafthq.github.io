# Model weights and three-axis SPDX compliance

Mandatory code_spdx, weights_spdx, and tokenizer_spdx commercial compliance gates for voice, vision, and local AI assets across ChaosEngine, ChaosCut, and SHAFT.

Canonical HTML: https://docs.automatest.org/chaos/governance/model-weights-spdx
Hub Index: https://docs.automatest.org/llms.txt

# Model weights and three-axis SPDX compliance

Open-source inference code often carries a permissive license (`MIT` or `Apache-2.0`) while pretrained checkpoints, acoustic tokenizers, or training datasets impose non-commercial or share-alike restrictions (`RDW10-DOC-E1`). Every voice, vision, or media model adopted across **Chaos Engine**, **Chaos Cut**, and **SHAFT** must clear **all three SPDX axes independently**.

## Mandatory three-axis compliance table

| Axis | Artifact Audited | Commercial-Clean Allowlist | Firewalled / Rejected Examples |
| :--- | :--- | :--- | :--- |
| **`code_spdx`** | Inference wrapper, runner, and Python/JS/Java bindings | `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC`, `MPL-2.0` (unmodified) | `AGPL-3.0`, `GPL-3.0-or-later`, `Elastic-2.0` (`ELv2`), `FSL-1.1-ALv2`, `NOASSERTION` |
| **`weights_spdx`** | Model checkpoints (`.safetensors`, `.onnx`, `.gguf`, `.pt`) | `MIT`, `Apache-2.0`, `CC-BY-4.0`, `CC0-1.0` | `CC-BY-NC-*`, `CC-BY-SA-*`, revenue-capped community licenses (`< USD 500k`), `NOASSERTION` |
| **`tokenizer_spdx`** | Tokenizers, vocoders, phonemizers, and VAD/aligner sidecars | `MIT`, `Apache-2.0`, `BSD-*`, `CC-BY-4.0`, `CC0-1.0` | Copyleft phonemizers, restricted voice-bank datasets, unattributed cloned speakers |

## Verification workflow

1. **Pin exact revisions and checksums:** Record the immutable upstream commit SHA or model revision plus SHA-256 hashes of every weight and tokenizer file before staging.
2. **Audit transitive submodules and sidecars:** Inspect nested `LICENSE*` files, CUDA/C++ submodules, and runtime binary downloads so a wrapper `MIT` badge never hides a non-commercial weight or `GPL-3.0` static binary.
3. **Quarantine unverified assets:** Keep any asset missing an explicit license or carrying `NOASSERTION` in quarantine until verified; never publish commercial deliverables built from quarantined weights.
4. **Pair with acoustic QA:** Run SHAFT's pure-JDK 25 `48 kHz` WAV/PCM, streaming-TTS TTFA, and `.srt`/`.vtt`/`FFMETADATA1` checks alongside provenance manifests.

## Verify locally

```bash
# Validate portal brand assets and 63-rule anti-slop SARIF gate
node scripts/verify_brand_manifest.mjs && node scripts/ci/ui-anti-slop-sarif.mjs --check
```

## Related

- [SHAFT audio, streaming TTS, and caption validations](/shaft/validations/audio-and-captions)
- [Local voice dubbing and provenance](/chaos/agents/local-voice-dubbing-and-provenance)
- [Commercial-safe vector and ML pipeline](/chaos/guides/commercial-safe-vector-and-ml-pipeline)
- [Open-source AI coding stack clean-room audit](/chaos/reference/open-source-ai-coding-stack-audit)
