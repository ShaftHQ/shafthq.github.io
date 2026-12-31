// SPDX-License-Identifier: MIT
import React, {useCallback, useEffect, useId, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import styles from './QuickStartSwitcher.module.css';

export type ProductId =
  | 'shaft'
  | 'chaos-engine'
  | 'chaos-control'
  | 'chaos-terminal'
  | 'chaos-vr'
  | 'chaos-cut';

export type OsId = 'posix' | 'windows';

export interface QuickStartProduct {
  readonly id: ProductId;
  readonly label: string;
  readonly index: string;
  readonly prereq: string;
  readonly summary: string;
  readonly guideTo: string;
  readonly guideLabel: string;
  readonly commands: Readonly<Record<OsId, string>>;
}

export const OS_PLATFORMS: readonly {readonly id: OsId; readonly label: string}[] = [
  {id: 'posix', label: 'Linux / macOS / WSL2'},
  {id: 'windows', label: 'Windows PowerShell'},
];

export const QUICK_START_PRODUCTS: readonly QuickStartProduct[] = [
  {
    id: 'shaft',
    label: 'SHAFT Engine',
    index: '01',
    prereq: 'Java 25 + Maven',
    summary:
      'Run a generated SHAFT Engine Maven suite headless and verify local toolchains with shaft-cli doctor.',
    guideTo: '/shaft/start/quick-start',
    guideLabel: 'SHAFT Quick Start Guide',
    commands: {
      posix: 'mvn test -Dallure.automaticallyOpen=false -Dallure.open=false && shaft-cli doctor env --stdio-ok --json',
      windows: 'mvn test "-Dallure.automaticallyOpen=false" "-Dallure.open=false"; if ($LASTEXITCODE -eq 0) { shaft-cli doctor env --stdio-ok --json }',
    },
  },
  {
    id: 'chaos-engine',
    label: 'Chaos Engine',
    index: '02',
    prereq: 'Rootless uv + Python 3.14',
    summary:
      'Install Chaos Engine across 10 AI hosts (8 hook-integrated, 2 instruction-only) and verify with doctor.',
    guideTo: '/chaos/install/quickstart',
    guideLabel: 'Chaos Engine Install Guide',
    commands: {
      posix: 'curl -fsSL "https://docs.automatest.org/install" | sh -s -- --scope project && python3 .chaos-engine/install.py doctor --project . --json',
      windows: '$ErrorActionPreference = "Stop"; & ([scriptblock]::Create((irm "https://docs.automatest.org/install"))) -Scope project; py -3 .chaos-engine/install.py doctor --project . --json',
    },
  },
  {
    id: 'chaos-control',
    label: 'Chaos Control',
    index: '03',
    prereq: 'Python 3.10+ / Android 12+',
    summary:
      'Clone Chaos Control and run the cross-OS desktop and mobile fleet readiness probe in JSON mode.',
    guideTo: '/chaos/guides/live-desktop-runbooks',
    guideLabel: 'Chaos Control Runbooks',
    commands: {
      posix: 'git clone https://github.com/AutomatestHQ/chaos-control.git && cd chaos-control && ./chaos-control doctor --json',
      windows: 'git clone https://github.com/AutomatestHQ/chaos-control.git; if ($LASTEXITCODE -eq 0) { Set-Location chaos-control; python scripts/chaos_control.py doctor --json }',
    },
  },
  {
    id: 'chaos-terminal',
    label: 'Chaos Terminal',
    index: '04',
    prereq: 'Java 17+ + Maven',
    summary:
      'Build the shaded Chaos Terminal daemon and execute the 7-gate offline hardware and mTLS self-test.',
    guideTo: '/chaos/guides/chaosterminal',
    guideLabel: 'Chaos Terminal Guide',
    commands: {
      posix: 'git clone https://github.com/AutomatestHQ/chaos-terminal.git && cd chaos-terminal && mvn -B -ntp clean package && java -jar chaos-server/target/chaos-terminal-daemon.jar --doctor --offline',
      windows: 'git clone https://github.com/AutomatestHQ/chaos-terminal.git; if ($LASTEXITCODE -eq 0) { Set-Location chaos-terminal; mvn -B -ntp clean package; if ($LASTEXITCODE -eq 0) { java -jar chaos-server\\target\\chaos-terminal-daemon.jar --doctor --offline } }',
    },
  },
  {
    id: 'chaos-vr',
    label: 'Chaos VR',
    index: '05',
    prereq: 'Python 3.10+ / adb / xtool',
    summary:
      'Run the Chaos VR preflight dry-run for Companion Baker, Android APK signing, and zero-Xcode iOS xtool.',
    guideTo: '/chaos/vr/quickstart',
    guideLabel: 'Chaos VR Quick Start',
    commands: {
      posix: 'git clone https://github.com/AutomatestHQ/chaos-vr.git && cd chaos-vr && python3 scripts/install_and_sign.py --dry-run --json',
      windows: 'git clone https://github.com/AutomatestHQ/chaos-vr.git; if ($LASTEXITCODE -eq 0) { Set-Location chaos-vr; python scripts/install_and_sign.py --dry-run --json }',
    },
  },
  {
    id: 'chaos-cut',
    label: 'Chaos Cut',
    index: '06',
    prereq: 'Python 3.10+ / FFmpeg / 6 GB VRAM',
    summary:
      'Clone the brand-neutral Chaos Cut studio engine and check minimal local video pipeline dependencies.',
    guideTo: '/chaos/studio/chaos-cut-overview',
    guideLabel: 'Chaos Cut Studio Guide',
    commands: {
      posix: 'git clone https://github.com/AutomatestHQ/chaos-cut.git && cd chaos-cut && python3 scripts/setup/doctor.py --profile minimal',
      windows: 'git clone https://github.com/AutomatestHQ/chaos-cut.git; if ($LASTEXITCODE -eq 0) { Set-Location chaos-cut; python scripts/setup/doctor.py --profile minimal }',
    },
  },
];

function legacyCopy(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const prevActive = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const el = document.createElement('textarea');
  try {
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.top = '0';
    el.style.opacity = '0';
    el.style.insetInlineStart = '-9999px';
    document.body.appendChild(el);
    el.focus();
    el.select();
    el.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    if (el.parentNode) el.parentNode.removeChild(el);
    prevActive?.focus();
  }
}

export interface QuickStartSwitcherProps {
  readonly defaultProduct?: ProductId;
}

export function QuickStartSwitcher({
  defaultProduct = 'chaos-engine',
}: QuickStartSwitcherProps): React.ReactElement {
  const baseId = useId();
  const [productId, setProductId] = useState<ProductId>(defaultProduct);
  const [osId, setOsId] = useState<OsId>('posix');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const copyReqIdRef = useRef(0);
  const productTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const osTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      copyReqIdRef.current += 1;
      clearTimer();
    };
  }, [clearTimer]);

  const resetCopy = useCallback(() => {
    copyReqIdRef.current += 1;
    clearTimer();
    setCopyState('idle');
  }, [clearTimer]);

  const activeProduct =
    QUICK_START_PRODUCTS.find((p) => p.id === productId) ?? QUICK_START_PRODUCTS[0];
  const activeOs = OS_PLATFORMS.find((o) => o.id === osId) ?? OS_PLATFORMS[0];
  const activeCommand = activeProduct.commands[activeOs.id];
  const panelId = `${baseId}-panel`;

  const handleProductKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = QUICK_START_PRODUCTS.length;
    let next = -1;
    if (event.key === 'ArrowRight') next = (idx + 1) % count;
    else if (event.key === 'ArrowLeft') next = (idx - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    if (next >= 0) {
      event.preventDefault();
      setProductId(QUICK_START_PRODUCTS[next].id);
      resetCopy();
      productTabRefs.current[next]?.focus();
    }
  };

  const handleOsKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = OS_PLATFORMS.length;
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (idx + 1) % count;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (idx - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    if (next >= 0) {
      event.preventDefault();
      setOsId(OS_PLATFORMS[next].id);
      resetCopy();
      osTabRefs.current[next]?.focus();
    }
  };

  const handleCopy = useCallback(async () => {
    const reqId = ++copyReqIdRef.current;
    let ok = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(activeCommand);
        ok = true;
      } else {
        ok = legacyCopy(activeCommand);
      }
    } catch {
      ok = legacyCopy(activeCommand);
    }
    if (!mountedRef.current || reqId !== copyReqIdRef.current) {
      return;
    }
    clearTimer();
    if (!ok) {
      setCopyState('error');
      timerRef.current = window.setTimeout(() => {
        if (mountedRef.current && reqId === copyReqIdRef.current) {
          setCopyState('idle');
        }
      }, 2400);
      return;
    }
    setCopyState('copied');
    timerRef.current = window.setTimeout(() => {
      if (mountedRef.current && reqId === copyReqIdRef.current) {
        setCopyState('idle');
      }
    }, 1800);
  }, [activeCommand, clearTimer]);

  const copied = copyState === 'copied';

  return (
    <section
      className={styles.shell}
      data-testid="quick-start-switcher"
      data-caliber-kit="CaliberQuickStartSwitcher"
      aria-label="Interactive Quick-Start Diagnostics Switcher"
    >
      <div className={styles.header}>
        <h3 className={styles.heading}>Interactive Quick-Start &amp; Diagnostics Switcher</h3>
        <span className={styles.meta} data-testid="qs-step-meta">
          {activeProduct.index} / {String(QUICK_START_PRODUCTS.length).padStart(2, '0')} · {activeProduct.label}
        </span>
      </div>

      <div
        className={styles.productList}
        role="tablist"
        aria-label="Automatest product"
        data-testid="qs-product-tablist"
      >
        {QUICK_START_PRODUCTS.map((product, idx) => {
          const isActive = product.id === activeProduct.id;
          return (
            <button
              key={product.id}
              ref={(el) => {
                productTabRefs.current[idx] = el;
              }}
              id={`${baseId}-prod-${product.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              data-testid={`qs-product-${product.id}`}
              className={`${styles.productTab} ${isActive ? styles.tabActive : ''}`}
              onClick={() => {
                setProductId(product.id);
                resetCopy();
              }}
              onKeyDown={(e) => handleProductKeyDown(e, idx)}
            >
              {product.label}
            </button>
          );
        })}
      </div>

      <div className={styles.osRow}>
        <div
          className={styles.osList}
          role="radiogroup"
          aria-label="Operating system"
          data-testid="qs-os-tablist"
        >
          {OS_PLATFORMS.map((os, idx) => {
            const isActive = os.id === activeOs.id;
            return (
              <button
                key={os.id}
                ref={(el) => {
                  osTabRefs.current[idx] = el;
                }}
                id={`${baseId}-os-${os.id}`}
                type="button"
                role="radio"
                aria-checked={isActive}
                tabIndex={isActive ? 0 : -1}
                data-testid={`qs-os-${os.id}`}
                className={`${styles.osTab} ${isActive ? styles.tabActive : ''}`}
                onClick={() => {
                  setOsId(os.id);
                  resetCopy();
                }}
                onKeyDown={(e) => handleOsKeyDown(e, idx)}
              >
                {os.label}
              </button>
            );
          })}
        </div>
        <span className={styles.prereq}>{activeProduct.prereq}</span>
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`${baseId}-prod-${activeProduct.id}`}
        className={styles.panel}
        data-testid="qs-panel"
        data-product={activeProduct.id}
        data-os={activeOs.id}
      >
        <p className={styles.summary}>{activeProduct.summary}</p>
        <div className={styles.commandBar}>
          <pre
            className={styles.codeBlock}
            dir="ltr"
            tabIndex={0}
            aria-label={`${activeProduct.label} ${activeOs.label} command`}
            data-testid="qs-command"
          >
            <code>{activeCommand}</code>
          </pre>
          <button
            type="button"
            className={styles.copyBtn}
            data-testid="qs-copy-btn"
            data-copied={copied ? 'true' : 'false'}
            onClick={handleCopy}
            aria-label={
              copied
                ? `Copied ${activeProduct.label} command for ${activeOs.label}`
                : `Copy ${activeProduct.label} command for ${activeOs.label}`
            }
          >
            <span className={styles.copyStack}>
              <span className={`${styles.copyLabel} ${copied ? styles.copyHidden : ''}`} aria-hidden={copied}>
                Copy
              </span>
              <span className={`${styles.copyLabel} ${copied ? '' : styles.copyHidden}`} aria-hidden={!copied}>
                ✓ Copied
              </span>
            </span>
          </button>
        </div>

        <div className={styles.footerRow}>
          <span>Zero-telemetry local verification command</span>
          <Link className={styles.guideLink} to={activeProduct.guideTo}>
            {activeProduct.guideLabel}
          </Link>
        </div>
      </div>

      <span className={styles.srOnly} role="status" aria-live="polite" data-testid="qs-status">
        {copyState === 'copied'
          ? `Copied ${activeProduct.label} quick-start command for ${activeOs.label}.`
          : copyState === 'error'
            ? 'Copy failed; select the command manually.'
            : ''}
      </span>
    </section>
  );
}

export default QuickStartSwitcher;
