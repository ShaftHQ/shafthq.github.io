---
id: desktop-and-video
title: Desktop and video
description: Optional local desktop recording and SikuliX image-based desktop automation.
slug: /integrations/desktop-and-video
keywords: [SHAFT, video recording, shaft-video, desktop recording, FFmpeg, SikuliX, shaft-sikulix, image automation, desktop automation]
tags: [video, recording, sikulix, desktop, image-automation]
---

Two optional modules extend SHAFT to the local desktop: `shaft-video` records the session, and `shaft-sikulix` drives desktop apps that have no DOM or Appium locators.

## Video recording {/* #video-recording */}

`io.github.shafthq:shaft-video` supplies SHAFT's optional local desktop recording
provider, including Automation Remarks and the platform-specific JAVE/FFmpeg
payload.

```mermaid
flowchart TD
    Record["videoParamsRecordVideo=true"] --> Mobile{"Appium native driver?"}
    Mobile -- Yes --> Engine["shaft-engine<br/>driver-native recording"]
    Mobile -- No --> Desktop{"Local + non-headless desktop?"}
    Desktop -- Yes --> Video["shaft-video<br/>desktop provider"]
    Desktop -- No --> Remote["Remote/provider video<br/>configured by capabilities"]
```

Add the module only for local, non-headless desktop recording:

```xml
<dependency>
    <groupId>io.github.shafthq</groupId>
    <artifactId>shaft-video</artifactId>
</dependency>
```

`RecordManager.startVideoRecording()` requires the desktop provider when those
conditions are met. `RecordManager.startVideoRecording(WebDriver)` keeps Appium
Android/iOS recording in `shaft-engine` through driver-native
`startRecordingScreen()`/`stopRecordingScreen()` calls.

Remote BrowserStack, LambdaTest, Selenium Grid, Selenoid, or Moon video options
are capabilities of those remote providers and do not require `shaft-video`.

### Evidence contact sheets and VDC receipts

For low-token AI failure triage over local recordings, Chaos Control ships zero-shell `desktop.capture_look` (`3x2` / `4x3` up to `1280px` contact sheets) and lease-gated `desktop.capture_trim` bound to `{size}:{mtime_ns}` `output_identity` receipts (see [Desktop architecture, safety, and privacy](/chaos/reference/desktop-architecture-and-safety)). Opt-in `shaft-video` post-processing (`shaft.video.evidencePostProcess.enabled=true`, `FailureVideoEvidencePostProcessor`, `vdc-evidence.json`, and offline mark-and-copy `evidence-review.html`) is tracked in [AutomatestHQ/shaft#8612](https://github.com/AutomatestHQ/shaft/issues/8612).

## SikuliX desktop automation {/* #sikulix */}

`io.github.shafthq:shaft-sikulix` adds optional SikuliX image matching for
desktop workflows that cannot be reached through DOM or Appium locators.

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>io.github.shafthq</groupId>
            <artifactId>shaft-bom</artifactId>
            <version>${shaft.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>io.github.shafthq</groupId>
        <artifactId>shaft-engine</artifactId>
    </dependency>
    <dependency>
        <groupId>io.github.shafthq</groupId>
        <artifactId>shaft-sikulix</artifactId>
    </dependency>
</dependencies>
```

```java title="SikuliXActions.java"
new SHAFT.GUI.SikuliX().element()
        .click("src/test/resources/images/save-button.png")
        .type("src/test/resources/images/name-field.png", "SHAFT");
```

Attach actions to an already open application window when the match should be
scoped to that desktop app:

```java title="SikuliXScopedToWindow.java"
SHAFT.GUI.SikuliX calculator = SHAFT.GUI.SikuliX.getInstance("Calculator");
calculator.element()
        .click("src/test/resources/images/one.png")
        .click("src/test/resources/images/plus.png");
calculator.quit();
```

If `shaft-sikulix` is missing, `SHAFT.GUI.SikuliX` reports the missing optional
dependency and tells you to add it instead of surfacing a generic class loading
error.

:::tip
Use `shaft-engine` alone for Appium-backed Windows desktop sessions. Add `shaft-sikulix` only for image matching.
:::

## Related

- [Modules](/shaft/features/modules)
- [Mobile and Appium testing](/shaft/testing/mobile)
- [Visual testing](/shaft/integrations/visual)
- [Upgrade](/shaft/start/upgrade)
- [BrowserStack](/shaft/integrations/browserstack)
