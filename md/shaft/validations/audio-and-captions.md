# Audio, streaming TTS, and caption validations

Validate 48 kHz WAV/PCM audio streams, WebSocket/HTTP streaming-TTS TTFA budgets, and SRT/WebVTT/FFMETADATA1 subtitle cues using pure-JDK 25 SHAFT assertions.

Canonical HTML: https://docs.automatest.org/shaft/validations/audio-and-captions
Hub Index: https://docs.automatest.org/llms.txt

# Audio, streaming TTS, and caption validations

Verify voice synthesis pipelines, media exports, and caption tracks directly from Java 25 without external native bindings. Combine JDK 25 `javax.sound.sampled` / `java.net.http` probes with `SHAFT.Validations` fluent assertions so every check attaches structured Allure 3 and `ExecutionSummaryReport` v2 evidence.

## 1. Pure-JDK 25 `48 kHz` WAV/PCM format and clipping checks

Inspect uncompressed WAV/PCM headers (`48000.0f Hz`, `16-bit` signed little-endian PCM, mono or stereo) and scan peak sample amplitude to catch hard clipping (`>= 0.99` full-scale) or silent dropouts before publishing:

```java
import com.shaft.driver.SHAFT;
import javax.sound.sampled.AudioFormat;
import javax.sound.sampled.AudioInputStream;
import javax.sound.sampled.AudioSystem;
import java.io.File;

File masterWav = new File("target/audio/narration-master.wav");
try (AudioInputStream stream = AudioSystem.getAudioInputStream(masterWav)) {
    AudioFormat fmt = stream.getFormat();
    byte[] pcm = stream.readAllBytes();

    int peak = 0;
    for (int i = 0; i + 1 < pcm.length; i += 2) {
        short sample = (short) ((pcm[i] & 0xFF) | (pcm[i + 1] << 8));
        peak = Math.max(peak, Math.abs((int) sample));
    }
    double peakNormalized = peak / 32768.0;

    SHAFT.Validations.verifyThat()
            .number(fmt.getSampleRate())
            .isEqualTo(48000.0f);
    SHAFT.Validations.verifyThat()
            .number(fmt.getSampleSizeInBits())
            .isEqualTo(16);
    SHAFT.Validations.assertThat()
            .number(peakNormalized)
            .isLessThan(0.99);
    SHAFT.Validations.assertThat()
            .number(peakNormalized)
            .isGreaterThan(0.02);
}
```

## 2. Streaming-TTS TTFA and TTFB SLA budgets

When validating HTTP chunked or WebSocket streaming text-to-speech endpoints, record monotonic `System.nanoTime()` timestamps at request dispatch and first non-empty audio frame receipt, then enforce your Time-To-First-Audio (TTFA) latency budget:

| Metric | Measurement boundary | Recommended interactive SLA |
| :--- | :--- | :--- |
| `TTFB` (HTTP response headers) | Request write -> HTTP `200` / WebSocket `101` | `<= 250 ms` |
| `TTFA` (First playable PCM/Opus chunk) | Request write -> first audio byte `> 0` | `<= 600 ms` |
| Total stream completion | Request write -> `EOF` / close frame | `<= 0.5x` real-time duration |

```java
long startNs = System.nanoTime();
var response = new SHAFT.API("http://127.0.0.1:8080")
        .post("/v1/tts/stream")
        .setRequestBody(java.util.Map.of("text", "Calibration pass complete.", "sample_rate", 48000))
        .setTargetStatusCode(200)
        .perform();
long ttfaMs = (System.nanoTime() - startNs) / 1_000_000L;

SHAFT.Validations.assertThat()
        .number(ttfaMs)
        .isLessThanOrEqualTo(600L);
SHAFT.Validations.verifyThat()
        .number(response.asByteArray().length)
        .isGreaterThan(0);
```

## 3. `.srt`, `.vtt`, and `FFMETADATA1` cue monotonicity and hygiene

Parse subtitle and chapter tracks to verify three deterministic invariants:

1. **Monotonic timestamps**: every cue has `startMs < endMs` and `nextStartMs >= prevEndMs` (zero backwards jumps or accidental overlaps).
2. **Zero leaked tags or directives**: cue text contains no raw SSML (`<speak>`, `<break`), stray HTML (`<script>`, `<b>`), or unresolved template tokens (`{{...}}`).
3. **`FFMETADATA1` header integrity**: chapter metadata files begin with `;FFMETADATA1` and declare non-negative integer `TIMEBASE`, `START`, and `END` fields (`START < END`).

```java
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.regex.Pattern;

String vtt = Files.readString(Path.of("target/captions/episode.en.vtt"));
Pattern leakedTag = Pattern.compile("<(?:speak|break|script|style)\\b|\\{\\{[^}]+\\}\\}", Pattern.CASE_INSENSITIVE);

SHAFT.Validations.assertThat()
        .object(vtt.startsWith("WEBVTT"))
        .isTrue();
SHAFT.Validations.assertThat()
        .object(leakedTag.matcher(vtt).find())
        .isFalse();
```

:::info
Run these checks in CI alongside the [Chaos Cut commercial-safe SPDX and dataset gates](/chaos/guides/chaoscut#commercial-safe-spdx-and-dataset-gates) so synthesized voice outputs satisfy both acoustic quality SLAs and commercial license compliance.
:::

## Related

- [API testing guide](/shaft/guides/api-testing)
- [CLI, SSH, and file testing guide](/shaft/guides/cli-ssh-and-files)
- [Java 25 fluent API reference](/shaft/reference/java-api/)
- [Chaos Cut studio architecture and brand overlays](/chaos/studio/chaos-cut-overview)
