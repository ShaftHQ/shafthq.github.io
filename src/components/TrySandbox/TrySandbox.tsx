import React, { useMemo, useState } from 'react';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import snippets from '@site/src/data/snippets.json';
import styles from './TrySandbox.module.css';

type OsTarget = 'posix' | 'windows' | 'codespaces';
type StackProfile = 'shop-shaft' | 'chaos-engine' | 'chaoshub-eval' | 'full-bundle';

const OS_OPTIONS: ReadonlyArray<{ id: OsTarget; label: string }> = [
  { id: 'posix', label: 'Linux / macOS' },
  { id: 'windows', label: 'Windows PowerShell' },
  { id: 'codespaces', label: 'Docker / Codespaces' },
];

const STACK_OPTIONS: ReadonlyArray<{ id: StackProfile; label: string; detail: string }> = [
  {
    id: 'shop-shaft',
    label: 'Demo Shop + SHAFT',
    detail: 'Boot the Java 25 automatest-shop-demo SUT and run a headless SHAFT Maven suite.',
  },
  {
    id: 'chaos-engine',
    label: 'ChaosEngine Harness',
    detail: 'Install the portable Python 3.14 SDLC harness and inspect host status.',
  },
  {
    id: 'chaoshub-eval',
    label: 'ChaosHub Eval (Loopback)',
    detail: 'Start the 127.0.0.1-only docker-compose.eval.yml sandbox (CHAOS_DEV_EVAL=1).',
  },
  {
    id: 'full-bundle',
    label: 'Full 3-Minute Bundle',
    detail: 'Demo Shop SUT + SHAFT execution + ChaosEngine harness in one guided sequence.',
  },
];

function buildQuickstartCommand(os: OsTarget, stack: StackProfile): { title: string; command: string; guard: string } {
  const chaosInstall = os === 'windows' ? snippets.chaosEngineInstall.windows : snippets.chaosEngineInstall.posix;
  const chaosStatus =
    os === 'windows'
      ? 'py -3 .chaos-engine/install.py status --project . --json'
      : 'python3 .chaos-engine/install.py status --project . --json';
  const shaftRun = snippets.firstRunNoOpenCommand;

  if (stack === 'shop-shaft') {
    if (os === 'codespaces') {
      return {
        title: 'Docker / Codespaces — Automatest Demo Shop + SHAFT Headless Run',
        command: [
          'git clone https://github.com/AutomatestHQ/automatest-shop-demo.git',
          'cd automatest-shop-demo',
          'docker build -t automatest-shop-demo .',
          'docker run -d --rm --name demo-app -p 127.0.0.1:8080:8080 automatest-shop-demo',
          'curl -fsS http://127.0.0.1:8080/health',
          `# In your SHAFT Maven project (or generate one at /project-generator):`,
          `${shaftRun} -DheadlessExecution=true`,
        ].join('\n'),
        guard:
          'Binds the demo shop strictly to 127.0.0.1:8080 and verifies /health before executing headless SHAFT tests.',
      };
    }
    if (os === 'windows') {
      return {
        title: 'Windows PowerShell — Automatest Demo Shop (Java 25) + SHAFT Run',
        command: [
          'Invoke-WebRequest -Uri "https://github.com/AutomatestHQ/automatest-shop-demo/releases/download/v1.0.0/automatest-shop-demo.jar" -OutFile "automatest-shop-demo.jar"',
          'Start-Process -NoNewWindow java -ArgumentList "-jar","automatest-shop-demo.jar"',
          'Invoke-RestMethod http://127.0.0.1:8080/health',
          '# In your SHAFT Maven project directory:',
          `${shaftRun} -DheadlessExecution=true`,
        ].join('\n'),
        guard: 'Requires JDK 25+ and Maven 3.9+. Test credentials: student@automatest.org / Selenium2026!.',
      };
    }
    return {
      title: 'Linux / macOS — Automatest Demo Shop (Java 25) + SHAFT Run',
      command: [
        'curl -fL -o automatest-shop-demo.jar \\',
        '  https://github.com/AutomatestHQ/automatest-shop-demo/releases/download/v1.0.0/automatest-shop-demo.jar',
        'java -jar automatest-shop-demo.jar &',
        'curl -fsS http://127.0.0.1:8080/health',
        '# In your SHAFT Maven project directory:',
        `${shaftRun} -DheadlessExecution=true`,
      ].join('\n'),
      guard: 'Requires JDK 25+ and Maven 3.9+. Demo shop runs 100% locally with zero external runtime dependencies.',
    };
  }

  if (stack === 'chaos-engine') {
    return {
      title: `${OS_OPTIONS.find((item) => item.id === os)?.label} — ChaosEngine Quickstart`,
      command: [chaosInstall, chaosStatus].join('\n'),
      guard: 'Installs ChaosEngine hooks, skills, and local brain tooling with upfront approval guardrails.',
    };
  }

  if (stack === 'chaoshub-eval') {
    if (os === 'windows') {
      return {
        title: 'Windows PowerShell — ChaosHub Loopback Evaluation Sandbox (docker-compose.eval.yml)',
        command: [
          '$env:CHAOS_DEV_EVAL = "1"',
          '$env:CHAOSHUB_EVAL_DB_PASSWORD = [Convert]::ToBase64String((1..24 | ForEach-Object { Get-Random -Maximum 256 }))',
          '$env:CHAOSHUB_EVAL_HMAC_KEY = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))',
          'docker compose -f docker-compose.eval.yml up -d',
          'Invoke-RestMethod http://127.0.0.1:18080/health',
        ].join('\n'),
        guard:
          'Strictly 127.0.0.1 loopback-only (API on 127.0.0.1:18080, Postgres on 127.0.0.1:55433). Never expose eval-db or eval-core to shared or public networks.',
      };
    }
    return {
      title: `${OS_OPTIONS.find((item) => item.id === os)?.label} — ChaosHub Loopback Evaluation Sandbox`,
      command: [
        'export CHAOS_DEV_EVAL=1',
        'export CHAOSHUB_EVAL_DB_PASSWORD="$(openssl rand -hex 24)"',
        'export CHAOSHUB_EVAL_HMAC_KEY="$(openssl rand -hex 32)"',
        'docker compose -f docker-compose.eval.yml up -d',
        'curl -fsS http://127.0.0.1:18080/health',
      ].join('\n'),
      guard:
        'Strictly 127.0.0.1 loopback-only (API on 127.0.0.1:18080, Postgres on 127.0.0.1:55433). Guarded by CHAOS_DEV_EVAL=1; never deploy on shared or public networks.',
    };
  }

  if (os === 'windows') {
    return {
      title: 'Windows PowerShell — Full 3-Minute Local Stack',
      command: [
        '# 1. Install ChaosEngine harness',
        chaosInstall,
        chaosStatus,
        '',
        '# 2. Start Automatest Demo Shop (Java 25) on 127.0.0.1:8080',
        'Invoke-WebRequest -Uri "https://github.com/AutomatestHQ/automatest-shop-demo/releases/download/v1.0.0/automatest-shop-demo.jar" -OutFile "automatest-shop-demo.jar"',
        'Start-Process -NoNewWindow java -ArgumentList "-jar","automatest-shop-demo.jar"',
        '',
        '# 3. Run headless SHAFT suite (generate starter project at /project-generator)',
        `${shaftRun} -DheadlessExecution=true`,
      ].join('\n'),
      guard: 'All services stay strictly local. Generate a ready-to-run Maven starter zip in /project-generator.',
    };
  }

  return {
    title: `${OS_OPTIONS.find((item) => item.id === os)?.label} — Full 3-Minute Local Stack`,
    command: [
      '# 1. Install ChaosEngine harness',
      chaosInstall,
      chaosStatus,
      '',
      '# 2. Start Automatest Demo Shop (Java 25) on 127.0.0.1:8080',
      'curl -fL -o automatest-shop-demo.jar \\',
      '  https://github.com/AutomatestHQ/automatest-shop-demo/releases/download/v1.0.0/automatest-shop-demo.jar',
      'java -jar automatest-shop-demo.jar &',
      'curl -fsS http://127.0.0.1:8080/health',
      '',
      '# 3. Run headless SHAFT suite (generate starter project at /project-generator)',
      `${shaftRun} -DheadlessExecution=true`,
    ].join('\n'),
    guard: 'All services stay strictly local. Optionally add docker-compose.eval.yml from ChaosHub for local governance evaluation.',
  };
}

export default function TrySandbox(): React.JSX.Element {
  const [osTarget, setOsTarget] = useState<OsTarget>('posix');
  const [stackProfile, setStackProfile] = useState<StackProfile>('full-bundle');
  const [copyStatus, setCopyStatus] = useState<string>('');

  const recipe = useMemo(() => buildQuickstartCommand(osTarget, stackProfile), [osTarget, stackProfile]);
  const activeStack = STACK_OPTIONS.find((item) => item.id === stackProfile) ?? STACK_OPTIONS[0];

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(recipe.command);
        setCopyStatus('Copied quickstart command to clipboard.');
        return;
      }
      setCopyStatus('Clipboard API unavailable in this browser; select and copy the command block manually.');
    } catch {
      setCopyStatus('Clipboard write was denied; select and copy the command block manually.');
    }
  };

  return (
    <main className={styles.shell} data-testid="try-sandbox-main" data-product="shaft">
      <section className={styles.hero}>
        <div className={styles.brandRow}>
          <span className={styles.brandPlate}>
            <img src="/img/brand/automatest-a-primary.svg" alt="Automatest" width={28} height={28} />
          </span>
          <span className={styles.eyebrow}>3-Minute Local Evaluation Sandbox</span>
        </div>
        <Heading as="h1">Try Automatest Locally in 3 Minutes</Heading>
        <p className={styles.lead}>
          Pick your operating system and evaluation stack to generate a verified, loopback-only local command sequence
          for Automatest Demo Shop, SHAFT Engine, ChaosEngine, and optional ChaosHub evaluation compose.
        </p>
      </section>

      <div className={styles.controlsGrid}>
        <section className={styles.panel} aria-labelledby="os-selector-heading">
          <Heading as="h2" id="os-selector-heading" className={styles.panelTitle}>
            1. Select Environment
          </Heading>
          <p className={styles.panelSub}>Commands adapt automatically to your shell or container runtime.</p>
          <div className={styles.pillGroup} role="group" aria-label="Target operating system">
            {OS_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`${styles.choiceBtn} ${osTarget === opt.id ? styles.choiceBtnActive : ''}`}
                aria-pressed={osTarget === opt.id}
                onClick={() => {
                  setOsTarget(opt.id);
                  setCopyStatus('');
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.panel} aria-labelledby="stack-selector-heading">
          <Heading as="h2" id="stack-selector-heading" className={styles.panelTitle}>
            2. Select Stack Profile
          </Heading>
          <p className={styles.panelSub}>{activeStack.detail}</p>
          <div className={styles.pillGroup} role="group" aria-label="Evaluation stack profile">
            {STACK_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`${styles.choiceBtn} ${stackProfile === opt.id ? styles.choiceBtnActive : ''}`}
                aria-pressed={stackProfile === opt.id}
                onClick={() => {
                  setStackProfile(opt.id);
                  setCopyStatus('');
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className={styles.panel} aria-labelledby="generated-cmd-heading">
        <div className={styles.codeHeader}>
          <Heading as="h2" id="generated-cmd-heading" className={styles.panelTitle}>
            {recipe.title}
          </Heading>
          <button type="button" className={styles.copyBtn} onClick={handleCopy}>
            Copy Command
          </button>
        </div>
        <pre className={styles.commandBlock}>
          <code data-testid="try-command-output">{recipe.command}</code>
        </pre>
        <p className={styles.liveStatus} role="status" aria-live="polite">
          {copyStatus}
        </p>
        <div className={styles.guardBox}>
          <strong>Safety &amp; Isolation Boundary:</strong> {recipe.guard}
        </div>
      </section>

      <section aria-labelledby="three-min-steps-heading">
        <Heading as="h2" id="three-min-steps-heading" className={styles.panelTitle}>
          What Happens During the 3-Minute Check
        </Heading>
        <div className={styles.stepGrid}>
          <div className={styles.stepCard}>
            <span className={styles.stepNum} aria-hidden="true">
              1
            </span>
            <Heading as="h3" className={styles.panelTitle}>
              Deterministic SUT
            </Heading>
            <p className={styles.panelSub}>
              <code>automatest-shop-demo</code> starts on <code>127.0.0.1:8080</code> with pure browser{' '}
              <code>localStorage</code> state and optional <code>D1</code>–<code>D6</code> mutation flags.
            </p>
          </div>
          <div className={styles.stepCard}>
            <span className={styles.stepNum} aria-hidden="true">
              2
            </span>
            <Heading as="h3" className={styles.panelTitle}>
              Headless SHAFT Evidence
            </Heading>
            <p className={styles.panelSub}>
              Maven executes SHAFT Engine in headless mode and emits structured Allure artifacts with zero manual wait
              boilerplate.
            </p>
          </div>
          <div className={styles.stepCard}>
            <span className={styles.stepNum} aria-hidden="true">
              3
            </span>
            <Heading as="h3" className={styles.panelTitle}>
              Portable Harness &amp; Governance
            </Heading>
            <p className={styles.panelSub}>
              ChaosEngine installs host-portable skills and hooks; optional ChaosHub eval runs loopback-only Postgres +
              Gatekeeper checks.
            </p>
          </div>
        </div>

        <div className={styles.linkRow}>
          <Link className={styles.navLink} to="/project-generator">
            Open SHAFT Project Generator
          </Link>
          <Link className={styles.navLink} to="/maturity-assessment">
            Run QA Maturity Diagnostic
          </Link>
          <Link className={styles.navLink} to="/benchmarks">
            Inspect AutomatestBench Schema
          </Link>
          <Link className={styles.navLink} to="/chaos/install/quickstart">
            ChaosEngine Docs
          </Link>
        </div>
      </section>
    </main>
  );
}
