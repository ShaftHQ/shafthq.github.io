import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import styles from './styles.module.css';

type PlatformId = 'posix' | 'windows';

interface HostCard {
  id: string;
  label: string;
  tier: 'hooked' | 'instruction';
  icon?: string;
  darkTile?: boolean;
}

const HOSTS: readonly HostCard[] = [
  {id: 'claude', label: 'Claude Code', tier: 'hooked', icon: '/img/mcp-clients/claude.svg'},
  {id: 'codex', label: 'Codex CLI', tier: 'hooked', icon: '/img/mcp-clients/openai.svg'},
  {id: 'grok', label: 'Grok CLI', tier: 'hooked', icon: '/img/mcp-clients/grok.svg'},
  {id: 'gemini', label: 'Gemini CLI', tier: 'hooked', icon: '/img/mcp-clients/gemini-cli.svg'},
  {id: 'copilot', label: 'GitHub Copilot', tier: 'hooked', icon: '/img/mcp-clients/github-copilot.svg'},
  {id: 'opencode', label: 'OpenCode', tier: 'hooked', icon: '/img/mcp-clients/opencode.svg', darkTile: true},
  {id: 'cursor', label: 'Cursor', tier: 'hooked', icon: '/img/mcp-clients/cursor.svg'},
  {id: 'antigravity', label: 'Antigravity', tier: 'hooked', icon: '/img/mcp-clients/antigravity.svg'},
  {id: 'grok-bot', label: 'Grok-Bot', tier: 'instruction', icon: '/img/mcp-clients/grok.svg'},
  {id: 'openbot', label: 'OpenBot', tier: 'instruction'},
];

const INSTALL_URL = 'https://docs.automatest.org/install';

function buildCommand(hostId: string, platform: PlatformId): string {
  if (platform === 'windows') {
    return `& ([scriptblock]::Create((irm "${INSTALL_URL}"))) -Hosts ${hostId}`;
  }
  return `curl -fsSL "${INSTALL_URL}" | sh -s -- --hosts ${hostId}`;
}

function legacyCopy(text: string): boolean {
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
  }
}

export function ChaosInstallerGrid(): React.JSX.Element {
  const [selectedHost, setSelectedHost] = useState<string>('claude');
  const [platform, setPlatform] = useState<PlatformId>('posix');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const [pillStyle, setPillStyle] = useState<{x: number; w: number}>({x: 0, w: 0});
  const toggleRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<PlatformId, HTMLButtonElement | null>>({posix: null, windows: null});
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetCopy = useCallback(() => {
    clearTimer();
    setCopyState('idle');
  }, [clearTimer]);

  const syncPill = useCallback((target: PlatformId) => {
    const btn = btnRefs.current[target];
    if (!btn) return;
    setPillStyle({x: btn.offsetLeft, w: btn.offsetWidth});
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  useLayoutEffect(() => {
    syncPill(platform);
    const bar = toggleRef.current;
    const onResize = () => syncPill(platform);
    window.addEventListener('resize', onResize);
    const ro = typeof ResizeObserver !== 'undefined' && bar ? new ResizeObserver(onResize) : null;
    if (ro && bar) ro.observe(bar);
    let active = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) syncPill(platform);
      });
    }
    return () => {
      active = false;
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
    };
  }, [platform, syncPill]);

  const command = buildCommand(selectedHost, platform);
  const activeHost = HOSTS.find((h) => h.id === selectedHost) ?? HOSTS[0];

  const handleCopy = useCallback(async () => {
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(command);
        ok = true;
      } else {
        ok = legacyCopy(command);
      }
    } catch {
      ok = legacyCopy(command);
    }
    clearTimer();
    if (!ok) {
      setCopyState('error');
      timerRef.current = window.setTimeout(() => setCopyState('idle'), 2600);
      return;
    }
    setCopyState('copied');
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 1800);
  }, [clearTimer, command]);

  const copied = copyState === 'copied';

  return (
    <section className={styles.wrapper} data-product="chaos" aria-label="Chaos Engine 10-host installer">
      <div className={styles.headerRow}>
        <div
          ref={toggleRef}
          className={styles.toggleGroup}
          role="group"
          aria-label="Operating system">
          <span
            aria-hidden="true"
            className={styles.selectionHop}
            style={{
              width: pillStyle.w > 0 ? `${pillStyle.w}px` : undefined,
              transform: `translate3d(${pillStyle.x}px, 0, 0)`,
              opacity: pillStyle.w > 0 ? 1 : 0,
            }}
          />
          <button
            ref={(el) => {
              btnRefs.current.posix = el;
            }}
            type="button"
            aria-pressed={platform === 'posix'}
            className={`${styles.osBtn} ${platform === 'posix' ? styles.osActive : ''}`}
            onClick={() => {
              setPlatform('posix');
              resetCopy();
            }}>
            macOS / Linux
          </button>
          <button
            ref={(el) => {
              btnRefs.current.windows = el;
            }}
            type="button"
            aria-pressed={platform === 'windows'}
            className={`${styles.osBtn} ${platform === 'windows' ? styles.osActive : ''}`}
            onClick={() => {
              setPlatform('windows');
              resetCopy();
            }}>
            Windows PowerShell
          </button>
        </div>
        <span className={styles.selectedMeta}>
          Target: <strong>{activeHost.label}</strong> ({activeHost.tier === 'hooked' ? 'hook-integrated' : 'instruction-only'})
        </span>
      </div>

      <div className={styles.grid} role="group" aria-label="Select AI host">
        {HOSTS.map((host) => {
          const isActive = host.id === selectedHost;
          return (
            <button
              key={host.id}
              type="button"
              aria-pressed={isActive}
              className={`${styles.card} ce-brackets ${isActive ? styles.cardActive : ''}`}
              onClick={() => {
                setSelectedHost(host.id);
                resetCopy();
              }}>
              <span className={`${styles.cardIcon} ${host.darkTile ? styles.cardIconDark : ''}`}>
                {host.icon ? (
                  <img src={host.icon} alt="" width={20} height={20} decoding="async" />
                ) : (
                  <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 8V4H8" />
                    <rect width={16} height={12} x={4} y={8} rx={2} />
                    <path d="M2 14h2" />
                    <path d="M20 14h2" />
                    <path d="M15 13v2" />
                    <path d="M9 13v2" />
                  </svg>
                )}
              </span>
              <span className={styles.cardText}>
                <span className={styles.cardTitle}>{host.label}</span>
                <span className={styles.cardSub}>{host.tier === 'hooked' ? 'Hooks' : 'Bot'}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.commandBar}>
        <pre className={styles.code} dir="ltr">
          <span className={styles.terminalIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="4 17 10 11 4 5" />
              <line x1={12} x2={20} y1={19} y2={19} />
            </svg>
          </span>
          <code>{command}</code>
        </pre>
        <button
          type="button"
          className={`${styles.copyBtn} ${copied ? styles.copyDone : ''}`}
          onClick={handleCopy}
          aria-label={copied ? 'Copied install command' : `Copy install command for ${activeHost.label}`}>
          <span className={styles.copyStack}>
            <span className={styles.copyLabelDefault} aria-hidden={copied}>
              <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect width={14} height={14} x={8} y={8} rx={2} ry={2} />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
              Copy
            </span>
            <span className={styles.copyLabelDone} aria-hidden={!copied}>
              <svg className={styles.checkSvg} viewBox="0 0 24 24" width={14} height={14} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path className={styles.checkPath} d="M20 6 9 17l-5-5" />
              </svg>
              Copied
            </span>
          </span>
        </button>
      </div>
      <span className={styles.srOnly} role="status" aria-live="polite">
        {copyState === 'copied'
          ? `Copied install command for ${activeHost.label}`
          : copyState === 'error'
            ? 'Copy failed; select the command manually.'
            : ''}
      </span>
    </section>
  );
}

export default ChaosInstallerGrid;
