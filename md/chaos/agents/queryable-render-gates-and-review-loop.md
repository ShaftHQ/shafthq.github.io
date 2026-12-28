# Queryable Render Gates & Clean-Room Review Loop

Clean-room 9-repository architecture for two-stage render goal gates, FSL-1.1-ALv2 & SA-1.0 firewalls, pure-JDK 17 scene-frame defect oracles, and 48 KiB mTLS mobile markup.

Canonical HTML: https://docs.automatest.org/chaos/agents/queryable-render-gates-and-review-loop
Hub Index: https://docs.automatest.org/llms.txt

# Queryable Render Gates & Clean-Room Review Loop

Status: **tracked** 9-repository clean-room architecture across Chaos Engine, Chaos Cut, Chaos Control, SHAFT Engine, Chaos Terminal, Automatest Brain, OMG Brain, Chaos Hub, and the documentation portal (`[RAE-CE-E1]`, `[RAE-CUT-E1]`, `[RAE-CTL-E1]`, `[RAE-SHF-E1]`, `[RAE-CT-E1]`, `[RAE-ATB-E1]`, `[RAE-OMG-E1]`, `[RAE-HUB-E1]`, `[RAE-DOC-E1]`). Contains `0` copied source lines from `FSL-1.1-ALv2` `shinyobjectz/raea`.

<figure className="caliber-lockup-frame">
  <img className="caliber-only-dark" src="/img/chaos/queryable-render-review-loop-dark.svg" alt="Clean-room queryable render gates and review loop architecture (dark theme)" width="840" height="310" style={{width: '100%', maxWidth: '840px', height: 'auto'}} />
  <img className="caliber-only-light" src="/img/chaos/queryable-render-review-loop-light.svg" alt="Clean-room queryable render gates and review loop architecture (light theme)" width="840" height="310" style={{width: '100%', maxWidth: '840px', height: 'auto'}} />
</figure>

## Two-Stage Goal Gates & Provenance Firewall (`[RAE-CE-E1]`, `[RAE-CUT-E1]`)

- **License & Weight Firewall**: Hard-blocks `FSL-1.1-ALv2` (`shinyobjectz/raea`), `raea.io` cloud/bug/swipe/proxy endpoints, `~/.claude/skills/raea` global injection, and non-commercial `stabilityai/stable-audio-open-small` (`SA-1.0`) audio weights.
- **Queryable Scene Manifests & Paper-Edit Cutting**: Exports per-frame bounding boxes, WCAG 2.2 AA contrast, Arabic `<bdi dir="ltr">` isolation, `(540.0, 960.0)` `[72..1008]` stage symmetry, `x <= 772` companion clearance, and `-58 dBFS` breath-padded word-cue cuts identically across workstation GPU and Cloud-VM CPU failover.

## Single-Approval Workstation Lease & JDK 17 Oracles (`[RAE-CTL-E1]`, `[RAE-SHF-E1]`, `[RAE-CT-E1]`)

- **`RenderReviewFeedLease`**: Enforces `MAX_APPROVALS = 1`, `<= 4,740 MiB` shared workstation VRAM cap, `90 C` throttle / `95 C` abort thermal gates, and `0700` / `0600` `O_NOFOLLOW` local media shot indexing.
- **`QueryableSceneFrameAndDefectOracle`**: Pure-JDK 17 (`+0` Maven dependencies) `shaft-mcp` visual/Canvas/WebGL/video frame defect oracle with `0.10s` short-utterance reading grace.
- **`RenderFeedReviewMarkupFrame`**: Bounded `<= 48 KiB` UTF-8 mTLS 1.3 mobile companion review pins (`[0.0..1.0]`) using Caliber v2.0 tokens (`0%` `#005596`).

```json
{
  "schema": "shaft-mcp/queryable-scene-frame-audit/v1",
  "passed": false,
  "framesAudited": 3,
  "defectCount": 1,
  "defects": [
    {
      "severity": "P0",
      "code": "CONTRAST_BELOW_THRESHOLD",
      "frameIndex": 0,
      "targetId": "brand-wordmark",
      "measured": "3.10:1",
      "threshold": ">= 8.0:1 (COLD_OPEN_WORDMARK)",
      "remediation": "Adjust foreground or background sRGB hex to satisfy WCAG 2.2 AA."
    }
  ]
}
```

## Related

- [Chaos Control](/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui)
- [Chaos Terminal](/chaos/guides/chaosterminal)
