// @ts-check
/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
module.exports = {
  guidesSidebar: [
    'index',
    {
      type: 'category',
      label: 'Visual Setup Walkthroughs',
      collapsed: false,
      items: [
        'walkthroughs/first-5-minutes',
        'walkthroughs/ecosystem-60s-onboarding',
        'walkthroughs/project-vs-user-scope',
        'walkthroughs/ide-and-host-tour',
      ],
    },
    {
      type: 'category',
      label: 'Installation & Lifecycle',
      items: [
        'install/quickstart',
        'install/airgapped-and-bundles',
        'install/upgrade-repair-uninstall',
      ],
    },
    {
      type: 'category',
      label: 'Role & SDLC Usage Guides',
      items: [
        'guides/developers-and-architects',
        'guides/testers-and-sdet',
        'guides/product-owners',
        'guides/scrum-masters-and-leads',
        'guides/addons',
        'guides/chaoshub-agui-streaming',
        'guides/live-desktop-runbooks',
        'guides/offline-zero-vram-voice-ptt',
        'guides/chaosterminal',
        'guides/chaoscut',
        'guides/sfx-sync-and-av-verification',
        'guides/collage-explainer-and-plugin-firewall',
        'studio/chaos-cut-overview',
      ],
    },
    {
      type: 'category',
      label: 'Agentic Hosts, Local Models & Eval CI',
      items: [
        'guides/opencode-v2-acp-and-hardening',
        'guides/codex-gemini-cli-and-ci-triage',
        'guides/chaosterminal-vt-and-escape-security',
        'guides/local-models-and-subrecipes',
        'guides/llm-gateway-episodic-dicl-and-eval-ci',
      ],
    },
    {
      type: 'category',
      label: 'PG16 ChaosHub & Agent Architecture',
      items: [
        'guides/postgres-durable-agent-workflows',
        'guides/event-sourced-agents-and-stuck-detection',
        'guides/multi-agent-state-lineage',
        'guides/agent-memory-and-prompt-compilation',
        'guides/docs-discovery-ephemeral-auth-and-triage',
      ],
    },
    {
      type: 'category',
      label: 'Agentic Security & Sandboxing',
      items: [
        'guides/daemonless-mcp-policy-and-code-intel',
        'guides/daemonless-kernel-process-sandboxing',
        'guides/agentic-harness-security-architecture',
        'guides/coding-agent-permissions-and-checkpoints',
        'guides/policy-ast-bitemporal-memory',
      ],
    },
    {
      type: 'category',
      label: 'Visual, Mobile & Media Architecture',
      items: [
        'guides/oculix-webgl-3d-qc-and-shot-routing',
        'guides/android-offscreen-virtualdisplay-architecture',
        'guides/frame-exact-otio-and-ctc-alignment',
        'guides/commercial-safe-vector-and-ml-pipeline',
      ],
    },
    'troubleshooting/index',
  ],
  referenceSidebar: [
    'reference/installer-cli',
    'reference/runtime-tool-cli',
    'reference/hooks-and-lifecycle',
    'reference/prompt-and-tool-surface',
    'reference/configuration-and-env',
    'reference/skills-catalog',
    'reference/desktop-architecture-and-safety',
    'reference/security-crosswalk',
    'reference/multi-agent-gateway-security-and-mobile-leases',
  ],
  agentsSidebar: [
    'agents/index',
    'agents/host-configs',
    'hosts/meta-muse',
    'agents/skill-authoring-and-sync',
    'agents/skill-forge-and-overlays',
    'agents/skill-invocation-and-verification',
  ],
};
