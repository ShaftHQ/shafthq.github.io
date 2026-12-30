# Offline zero-VRAM push-to-talk voice guide

Run CPU-pinned offline voice dictation with 0 MiB GPU VRAM overhead, physical push-to-talk gating, and silent-mic quota guards in ChaosControl and ChaosTerminal.

Canonical HTML: https://docs.automatest.org/chaos/guides/offline-zero-vram-voice-ptt
Hub Index: https://docs.automatest.org/llms.txt

# Offline zero-VRAM push-to-talk voice guide

On 6 GiB GPU workstations running a resident local coding model or video pipeline, speech recognition must never compete for GPU memory. Chaos Control and Chaos Terminal keep voice dictation **CPU-pinned (`0 MiB` GPU VRAM)** so 100% of the shared workstation GPU budget (`<= 4,740 MiB` benchmark gate ceiling) remains reserved for primary workloads.

## Zero-VRAM speech stack and license boundaries

| Stage | Model / Component | Compute Device | License | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Voice Activity Detection | `Silero VAD v6.2` | CPU (`0 MiB` VRAM) | `MIT` | Gates speech frames before ASR decode |
| Offline Speech-to-Text | `Parakeet TDT 0.6B v3` | CPU (`0 MiB` VRAM) | `CC-BY-4.0` | Commercial-safe offline transcription; replaces non-commercial legacy Moonshine weights |
| Full-Duplex Session Guard | `desktop-agent/voice_duplex.py` (`VoiceDuplexSession`) | CPU (`stdlib`) | `Apache-2.0` | Silent-mic zero-packet guard, `<= 150 ms` barge-in, 3 s self-echo suppression, 45 s idle mute |

## Physical push-to-talk gating and approval law

Voice input never bypasses Automatest's execution-safety contracts (`ADR-003` + `ADR-005` approval law and `ADR-006` Chaos Terminal handoff):

1. **Explicit physical push-to-talk (PTT):** Android Chaos Terminal gates microphone capture behind runtime `RECORD_AUDIO` permission and explicit physical hold/tap activation.
2. **Staged PTY composer preview:** Transcribed commands populate the Chaos Terminal composer for review before execution rather than firing raw shell commands directly from audio.
3. **Silent-mic and barge-in protection:** `VoiceDuplexSession` (`desktop-agent/voice_duplex.py`) emits `0` packets when both microphone and screen are unchanged, aborts active TTS and queued motor actions within `150 ms` on user speech (`on_user_speech`), suppresses 3-second self-echo windows (`suppress_self_echo`), and auto-mutes after `45 s` of silence (`idle_should_mute`).

```python
from voice_duplex import VoiceDuplexSession

session = VoiceDuplexSession(
    offline_strict=True,
    barge_in_budget_ms=150.0,
    idle_mute_s=45.0,
)
# Zero packets sent while mic is silent and screen has not changed
assert session.maybe_transmit(mic_silent=True, screen_unchanged=True)["packets"] == 0
```

## Workstation VRAM budget check

Verify Chaos Control desktop health and confirm local VRAM headroom stays within the `4,740 MiB` ceiling before enabling voice sessions alongside heavy renders:

```bash
./chaos-control doctor --json
python3 .chaos-engine/tool.py bench --help
```

:::info Upstream status
`VoiceDuplexSession` (`desktop-agent/voice_duplex.py`), Android `RECORD_AUDIO` PTT permission gating, and `bench_gate.py` (`<= 4,740 MiB` VRAM ceiling) are shipped today. End-to-end packaged `Silero VAD v6.2` + `Parakeet TDT 0.6B v3` offline PTT daemon wiring is tracked in the Wave RD-W11 Chaos Control and Chaos Terminal epics ([AutomatestHQ/chaos-control#183](https://github.com/AutomatestHQ/chaos-control/issues/183) and [AutomatestHQ/chaos-terminal#179](https://github.com/AutomatestHQ/chaos-terminal/issues/179)).
:::

## Related

- [Desktop architecture, safety, and privacy](/chaos/reference/desktop-architecture-and-safety)
- [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
- [Security crosswalk](/chaos/reference/security-crosswalk)
