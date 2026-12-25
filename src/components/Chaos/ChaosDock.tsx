import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { dedupeTurnSources, linkifyChaosCitations } from '@site/shared/chaos-core.mjs';
import {
  PROVIDER_KEY_META,
  PROVIDER_LABELS,
  useChaosGoogleSession,
  type ChaosProvider,
  type ChatTurn,
} from './useChaosGoogleSession';
import styles from './ChaosDock.module.css';

const STARTERS = [
  'How do I install ChaosEngine in user scope?',
  'Write a 3-line Java 25 SHAFT Web test',
  'Difference between ChaosEngine doctor and shaft-cli doctor?',
];

const PROVIDERS: readonly ChaosProvider[] = ['gemini', 'openai', 'claude', 'grok'];

function formatModelDisplayName(model: { id: string; displayName?: string }): string {
  const label = model.displayName?.trim();
  return label || model.id;
}

export default function ChaosDock(): React.JSX.Element {
  const location = useLocation();
  const { siteConfig } = useDocusaurusContext();
  const chaosIndexUrl = useBaseUrl('/chaos-index.json');
  const chaosMarkUrl = useBaseUrl('/img/brand/chaosengine-symbol-primary.svg');
  const configuredClientId = String(siteConfig.customFields?.googleOAuthClientId || '').trim();
  const configuredQuotaMode = String(siteConfig.customFields?.googleOAuthQuotaMode || 'user-project').trim();
  const llmProxyUrl = String(
    siteConfig.customFields?.chaosLlmProxyUrl || 'https://shaft-engine.mohab-mohieeldeen.workers.dev/api/llm-proxy',
  ).trim();

  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isMobileSheet, setIsMobileSheet] = useState(false);
  const [projectDraft, setProjectDraft] = useState('');
  const [copiedTurnIdx, setCopiedTurnIdx] = useState<number | null>(null);
  const [copyAnnouncement, setCopyAnnouncement] = useState('');
  const [input, setInput] = useState('');
  const [scope, setScope] = useState<'auto' | 'chaosengine' | 'shaft_engine' | 'both'>('auto');
  const [vvOffsets, setVvOffsets] = useState({ kb: 0, left: 0, right: 0, bottom: 0 });

  const openerRef = useRef<HTMLElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const dockRef = useRef<HTMLElement | null>(null);
  const settingsBtnRef = useRef<HTMLButtonElement | null>(null);
  const settingsPanelRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const wasOpenRef = useRef(false);
  const prevAuthRef = useRef<{ isAuthenticated: boolean; provider: ChaosProvider; authMode: string } | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const session = useChaosGoogleSession({
    configuredClientId,
    configuredQuotaMode,
    chaosIndexUrl,
    llmProxyUrl,
    pathname: location.pathname,
    scope,
  });

  const providerLabel = PROVIDER_LABELS[session.provider];
  const keyMeta = PROVIDER_KEY_META[session.provider];

  useEffect(() => {
    setProjectDraft(session.quotaProject);
  }, [session.quotaProject]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    [],
  );

  const closeDock = useCallback(() => {
    setSettingsOpen(false);
    setOpen(false);
  }, []);

  useEffect(() => {
    const prev = prevAuthRef.current;
    prevAuthRef.current = {
      isAuthenticated: session.isAuthenticated,
      provider: session.provider,
      authMode: session.authMode,
    };
    if (!session.isAuthenticated) {
      setSettingsOpen(false);
      messagesRef.current?.scrollTo({ top: 0 });
      return;
    }
    if (!prev || !prev.isAuthenticated || (prev.provider === session.provider && prev.authMode !== session.authMode)) {
      setSettingsOpen(false);
    }
  }, [session.isAuthenticated, session.provider, session.authMode]);

  useEffect(() => {
    if (!open) {
      setSettingsOpen(false);
      return;
    }
    if (!dockRef.current || dockRef.current.contains(document.activeElement)) return;
    const raf = window.requestAnimationFrame(() => {
      if (!dockRef.current || dockRef.current.contains(document.activeElement)) return;
      if (session.canChat && !window.matchMedia('(pointer: coarse)').matches) {
        inputRef.current?.focus();
      } else {
        dockRef.current.focus();
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open, session.isAuthenticated, session.authMode, session.canChat]);

  useEffect(() => {
    if (!open || !settingsOpen) return undefined;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (settingsPanelRef.current?.contains(target)) return;
      if (settingsBtnRef.current?.contains(target)) return;
      setSettingsOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, settingsOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) openerRef.current = document.activeElement as HTMLElement;
          return !prev;
        });
      } else if (e.key === 'Escape' && open) {
        if (settingsOpen && session.isAuthenticated) {
          e.preventDefault();
          setSettingsOpen(false);
          window.requestAnimationFrame(() => settingsBtnRef.current?.focus());
        } else {
          closeDock();
        }
      } else if (e.key === 'Tab' && open && isMobileSheet && dockRef.current) {
        const focusables = Array.from(
          dockRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) {
          e.preventDefault();
          dockRef.current.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === dockRef.current || !dockRef.current.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !dockRef.current.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, settingsOpen, session.isAuthenticated, isMobileSheet, closeDock]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 996px)');
    const sync = () => setIsMobileSheet(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!open || !isMobileSheet) return undefined;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [open, isMobileSheet]);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const target = openerRef.current?.isConnected ? openerRef.current : launcherRef.current;
      const raf = window.requestAnimationFrame(() => target?.focus());
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const sync = () => {
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      const left = Math.max(0, vv.offsetLeft);
      const right = Math.max(0, document.documentElement.clientWidth - (vv.offsetLeft + vv.width));
      setVvOffsets({ kb, left: Math.round(left), right: Math.round(right), bottom: open ? 0 : Math.round(kb) });
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    window.addEventListener('resize', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [open]);

  const submitInput = useCallback(async () => {
    const text = input.trim();
    if (!text || !session.canChat || session.sending) return;
    await session.sendPrompt(text, { onAccepted: () => setInput('') });
  }, [input, session]);

  const announceCopy = useCallback((message: string, turnIdx: number | null) => {
    setCopiedTurnIdx(turnIdx);
    setCopyAnnouncement(message);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedTurnIdx(null);
      setCopyAnnouncement('');
    }, 2000);
  }, []);

  const copyAsAgentPrompt = useCallback(async (turnIdx: number, question: string, turn: ChatTurn) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      announceCopy('Clipboard unavailable. Select the answer text to copy.', null);
      return;
    }
    const mdLinks = (turn.sources || []).map((s) => `- https://docs.automatest.org${s.mdUrl} (${s.title})`).join('\n');
    try {
      await navigator.clipboard.writeText(
        [
          `Objective: ${question}`,
          '',
          'Read these canonical ShaftHQ Markdown specs first:',
          mdLinks || '- https://docs.automatest.org/llms.txt',
          '',
          'Chaos Architect Reference Guidance:',
          turn.text,
          '',
          'Verification Gates:',
          '- If ChaosEngine: python3 .chaos-engine/install.py doctor --project .',
          '- If SHAFT Engine: shaft-cli doctor env --stdio-ok --json && mvn test',
        ].join('\n'),
      );
      announceCopy('Copied agent prompt to clipboard.', turnIdx);
    } catch {
      announceCopy('Unable to copy automatically. Select the answer text to copy.', null);
    }
  }, [announceCopy]);

  const launcherVars = {
    ...(vvOffsets.left > 0 ? { '--vv-left': `${vvOffsets.left}px` } : {}),
    ...(vvOffsets.right > 0 ? { '--vv-right': `${vvOffsets.right}px` } : {}),
    ...(vvOffsets.bottom > 0 ? { '--vv-bottom': `${vvOffsets.bottom}px` } : {}),
    ...(open ? { visibility: 'hidden', pointerEvents: 'none' } : {}),
  } as React.CSSProperties;

  const apiKeyForm = (
    <form className={styles.authForm} onSubmit={(e) => void session.handleApiKeyConnect(e)}>
      <label className={styles.fieldLabel}>
        <span>{keyMeta.label}</span>
        <div className={styles.inlineRow}>
          <input
            type="password"
            autoComplete="off"
            className={styles.textInput}
            value={session.apiKeyDraft}
            onChange={(e) => session.setApiKeyDraft(e.target.value)}
            placeholder={keyMeta.placeholder}
          />
          <button type="submit" className={styles.pillActive} disabled={!session.apiKeyDraft.trim() || session.authBusy}>
            {session.authBusy ? 'Connecting...' : 'Connect'}
          </button>
        </div>
      </label>
    </form>
  );

  const needsGeminiAuthCard = session.provider === 'gemini' && !session.isAuthenticated;
  const selectedModelMeta = session.availableModels.find((m) => m.id === session.selectedModel);
  const selectedModelLabel = selectedModelMeta ? formatModelDisplayName(selectedModelMeta) : session.selectedModel;
  const resolveModelLabel = (modelId: string) => {
    const match = session.availableModels.find((m) => m.id === modelId);
    if (match) return formatModelDisplayName(match);
    return modelId === 'shared-gemini' ? 'Chaos Shared (Free Tier)' : modelId;
  };
  const composerPlaceholder = session.sending
    ? 'Chaos is replying...'
    : session.canChat
      ? 'Ask Chaos anything...'
      : session.isAuthenticated
        ? session.modelsLoading
          ? `Loading ${providerLabel} models...`
          : `Select a ${providerLabel} model in settings to start chatting...`
        : session.provider === 'gemini'
          ? 'Sign in with Google above to start chatting...'
          : `Connect your ${providerLabel} key to start chatting...`;

  const providerSwitcher = (
    <div className={styles.scopeGroup} role="group" aria-label="AI provider">
      {PROVIDERS.map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={session.provider === p}
          className={session.provider === p ? styles.pillActive : styles.pill}
          onClick={() => {
            session.setProvider(p);
          }}>
          {PROVIDER_LABELS[p]}
        </button>
      ))}
    </div>
  );

  const scopeSwitcher = (
    <div className={styles.scopeGroup} role="group" aria-label="Product retrieval scope">
      {(['auto', 'chaosengine', 'shaft_engine', 'both'] as const).map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={scope === s}
          className={scope === s ? styles.pillActive : styles.pill}
          onClick={() => setScope(s)}>
          {s === 'auto' ? 'Auto' : s === 'chaosengine' ? 'ChaosEngine' : s === 'shaft_engine' ? 'SHAFT' : 'Both'}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className={styles.navLauncher}
        aria-expanded={open}
        aria-hidden={open}
        tabIndex={open ? -1 : 0}
        style={launcherVars}
        title="Ask Chaos — Engineering and QA Architect (Ctrl+I)"
        onClick={(e) => {
          openerRef.current = e.currentTarget;
          setOpen((v) => !v);
        }}>
        <span className={styles.launcherIconWrap} aria-hidden="true">
          <img
            src={chaosMarkUrl}
            alt=""
            width={22}
            height={22}
            decoding="async"
            className={styles.launcherIcon}
          />
          <span className={session.isAuthenticated ? styles.coreDotReady : styles.coreDot} />
        </span>
        <span className={styles.launcherLabel}>Ask Chaos</span>
        <span className={styles.srOnly}> — Engineering and QA Architect</span>
        <kbd className={styles.kbd} aria-hidden="true">Ctrl+I</kbd>
      </button>

      {open ? (
        <>
          <div className={styles.backdrop} aria-hidden="true" onClick={closeDock} />
          <aside
            ref={dockRef}
            tabIndex={-1}
            className={styles.dock}
            role="dialog"
            aria-modal={isMobileSheet}
            aria-label="Chaos — ShaftHQ Engineering & QA Architect"
            data-product="chaos"
            style={vvOffsets.kb > 0 ? ({ '--kb-offset': `${vvOffsets.kb}px` } as React.CSSProperties) : undefined}>
            <div className={styles.sheetGrip} aria-hidden="true" />
            <div className={styles.headerWrap}>
              <header className={styles.header}>
                <div className={styles.headerTitle}>
                  <img
                    src={chaosMarkUrl}
                    alt=""
                    width={20}
                    height={20}
                    decoding="async"
                    aria-hidden="true"
                    className={styles.headerAvatar}
                  />
                  <strong>Chaos</strong>
                  <span> · Engineering &amp; QA Architect</span>
                </div>
                <div className={styles.headerActions}>
                  {session.turns.length > 0 ? (
                    <button type="button" className={styles.pill} onClick={session.clearConversation} aria-label="Clear conversation">
                      Clear
                    </button>
                  ) : null}
                  {session.isAuthenticated ? (
                    <button
                      ref={settingsBtnRef}
                      type="button"
                      className={`${settingsOpen ? styles.pillActive : styles.pill} ${styles.iconBtn}`}
                      aria-label="Chaos settings"
                      aria-expanded={settingsOpen}
                      aria-controls="chaos-settings-panel"
                      title="Chaos settings"
                      onClick={() => setSettingsOpen((prev) => !prev)}>
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                        <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="2" />
                        <path
                          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 .99-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51.99H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  ) : null}
                  {session.isAuthenticated && settingsOpen ? (
                    <div
                      ref={settingsPanelRef}
                      id="chaos-settings-panel"
                      className={styles.settingsPanel}
                      role="region"
                      aria-label="Chaos settings">
                      {providerSwitcher}
                      {scopeSwitcher}
                      <div className={styles.modelRow}>
                        <select
                          aria-label={`Available ${providerLabel} models`}
                          className={styles.modelSelect}
                          value={session.selectedModel}
                          disabled={session.modelsLoading || session.availableModels.length === 0}
                          onChange={(e) => {
                            session.setSelectedModel(e.target.value);
                          }}>
                          {session.availableModels.length === 0 ? (
                            <option value="">
                              {session.modelsLoading
                                ? `Loading your ${providerLabel} models...`
                                : `No ${providerLabel} models loaded`}
                            </option>
                          ) : (
                            session.availableModels.map((m) => (
                              <option key={m.id} value={m.id}>{formatModelDisplayName(m)}</option>
                            ))
                          )}
                        </select>
                        <button
                          type="button"
                          className={styles.pill}
                          disabled={session.modelsLoading}
                          onClick={() => void session.discoverAvailableModels()}
                          aria-label={`Refresh available ${providerLabel} models`}
                          title={`Refresh available ${providerLabel} models`}>
                          {session.modelsLoading ? '...' : '↻'}
                        </button>
                      </div>
                      <div className={styles.settingsAccountRow}>
                        <span className={styles.accountMeta} title={session.userEmail}>
                          {session.userEmail}
                          {session.provider === 'gemini' && session.authMode === 'oauth'
                            ? ' · Shared free tier'
                            : ' · Own quota'}
                        </span>
                        <button
                          type="button"
                          className={styles.pill}
                          onClick={() => {
                            setSettingsOpen(false);
                            session.handleSignOut();
                          }}>
                          Sign out
                        </button>
                      </div>
                      {session.authError ? <p className={styles.authError} role="alert">{session.authError}</p> : null}
                      <details className={styles.authDetails}>
                        <summary className={styles.authSummary}>
                          {session.provider === 'gemini' && session.authMode === 'oauth'
                            ? 'Use personal AI Studio key'
                            : `Switch ${providerLabel} API key`}
                        </summary>
                        {apiKeyForm}
                      </details>
                    </div>
                  ) : null}
                  <button type="button" className={styles.closeBtn} onClick={closeDock} aria-label="Close Chaos">✕</button>
                </div>
              </header>
            </div>

            {!session.isAuthenticated ? (
              <div className={styles.toolbar}>
                {providerSwitcher}
                {scopeSwitcher}
              </div>
            ) : null}

            <div ref={messagesRef} className={styles.messages}>
              {session.authError && !(session.isAuthenticated && settingsOpen) ? (
                <p className={styles.authError} role="alert">{session.authError}</p>
              ) : null}
              {needsGeminiAuthCard ? (
                <section className={styles.authCard} aria-label="Google authentication required">
                  <h2 className={styles.authTitle}>Sign in with Google to start chatting</h2>
                  <p className={styles.authLead}>
                    Chaos uses basic Google identity only (name and email, no access to your files or Drive) to let you
                    chat immediately on the shared free daily Gemini quota. Prefer your own quota? Paste an AI Studio key below.
                  </p>
                  {!session.isAuthenticated ? (
                    <>
                      <button
                        type="button"
                        className={styles.googleBtn}
                        disabled={session.authBusy || !session.effectiveClientId}
                        onClick={() => void session.handleGoogleSignIn()}>
                        {session.authBusy ? 'Connecting to Google...' : 'Sign in with Google'}
                      </button>
                      {!session.effectiveClientId ? (
                        <>
                          <p className={styles.authLead}>
                            Site Google OAuth Client ID is not configured yet. Connect with your Google AI Studio key below,
                            or supply a custom OAuth Client ID in Advanced settings.
                          </p>
                          {apiKeyForm}
                        </>
                      ) : null}
                    </>
                  ) : null}
                  {session.authMode === 'oauth' && session.quotaMode === 'user-project' ? (
                    <form
                      className={styles.authForm}
                      onSubmit={(e) => {
                        e.preventDefault();
                        const trimmed = projectDraft.trim();
                        if (!trimmed) return;
                        session.setQuotaProject(trimmed);
                        void session.discoverAvailableModels({ targetProvider: 'gemini', project: trimmed, mode: 'oauth' });
                      }}>
                      <label className={styles.fieldLabel}>
                        <span>Your Google Cloud / AI Studio Project ID (x-goog-user-project)</span>
                        <div className={styles.inlineRow}>
                          <input
                            type="text"
                            className={styles.textInput}
                            value={projectDraft}
                            onChange={(e) => setProjectDraft(e.target.value)}
                            placeholder="gen-lang-client-0123456789"
                          />
                          <button type="submit" className={styles.pillActive} disabled={!projectDraft.trim() || session.modelsLoading}>
                            Load Models
                          </button>
                        </div>
                      </label>
                    </form>
                  ) : null}

                  <details
                    className={styles.authDetails}
                    open={session.showAdvancedAuth}
                    onToggle={(e) => session.setShowAdvancedAuth((e.currentTarget as HTMLDetailsElement).open)}>
                    <summary className={styles.authSummary}>
                      {session.effectiveClientId ? 'Use Google AI Studio key or custom OAuth Client ID' : 'Advanced: custom Google OAuth Client ID'}
                    </summary>
                    {session.effectiveClientId ? apiKeyForm : null}
                    <div className={styles.authForm}>
                      <label className={styles.fieldLabel}>
                        <span>Google OAuth Web Client ID (*.apps.googleusercontent.com)</span>
                        <input
                          type="text"
                          className={styles.textInput}
                          value={session.customClientId}
                          onChange={(e) => session.setCustomClientId(e.target.value)}
                          placeholder={configuredClientId || '1234567890-abc.apps.googleusercontent.com'}
                        />
                      </label>
                      <label className={styles.fieldLabel}>
                        <span>OAuth Quota Billing Header</span>
                        <select
                          className={styles.projectSelect}
                          value={session.quotaMode}
                          onChange={(e) => session.setQuotaMode(e.target.value === 'peruserquota' ? 'peruserquota' : 'user-project')}>
                          <option value="user-project">User Project Quota (generative-language.retriever + x-goog-user-project)</option>
                          <option value="peruserquota">Allowlisted Personal Quota (generative-language.peruserquota)</option>
                        </select>
                      </label>
                    </div>
                  </details>
                </section>
              ) : session.provider !== 'gemini' && !session.isAuthenticated ? (
                <section className={styles.authCard} aria-label={`${providerLabel} authentication required`}>
                  <h2 className={styles.authTitle}>{`Connect your ${providerLabel} session key`}</h2>
                  <p className={styles.authLead}>
                    Your {providerLabel} API key is held strictly in volatile memory for this tab (never written to
                    localStorage or sessionStorage) and streams grounded documentation answers through the stateless
                    Cloudflare Worker proxy without logging or storing keys.
                  </p>
                  {apiKeyForm}
                </section>
              ) : session.turns.length === 0 && session.availableModels.length > 0 ? (
                <section className={styles.emptyCard} aria-label="Starter questions">
                  <p className={styles.authLead}>
                    Connected to <strong>{selectedModelLabel}</strong> ({session.availableModels.length} {providerLabel} models available on your quota).
                    Ask anything about ChaosEngine or SHAFT Engine:
                  </p>
                  <div className={styles.starterGrid}>
                    {STARTERS.map((q) => (
                      <button key={q} type="button" className={styles.starterBtn} onClick={() => void session.sendPrompt(q)}>{q}</button>
                    ))}
                  </div>
                </section>
              ) : session.turns.length === 0 ? (
                <section className={styles.emptyCard} aria-label="Model discovery status">
                  <p className={styles.authLead}>
                    {session.modelsLoading
                      ? `Loading available ${providerLabel} models on your quota...`
                      : `No ${providerLabel} models loaded yet. Refresh models in settings or check your key permissions.`}
                  </p>
                </section>
              ) : null}

              {session.turns.map((turn, idx) => {
                const isActiveStreamingTurn = session.sending && idx === session.turns.length - 1;
                if (isActiveStreamingTurn && turn.role === 'model' && !turn.text.trim() && !turn.isError) {
                  return null;
                }
                const uniqueSources =
                  turn.role === 'model' && !isActiveStreamingTurn && !turn.isError && Boolean(turn.text.trim())
                    ? dedupeTurnSources(turn.text, turn.sources)
                    : [];
                const showFooter =
                  turn.role === 'model' &&
                  !isActiveStreamingTurn &&
                  !turn.isError &&
                  Boolean(turn.text.trim()) &&
                  uniqueSources.length > 0;

                return (
                  <div key={idx} className={turn.role === 'user' ? styles.userTurn : styles.modelTurn}>
                    {turn.role === 'model' && turn.model ? (
                      <div className={styles.turnHeader}><span>Chaos · {resolveModelLabel(turn.model)}</span></div>
                    ) : null}
                    {turn.role === 'model' ? (
                      <div className={styles.turnBodyMarkdown}>
                        {turn.text ? (
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
                              table: ({ children }) => (
                                <div
                                  className={styles.tableScroll}
                                  role="region"
                                  aria-label="Scrollable table"
                                  tabIndex={0}>
                                  <table>{children}</table>
                                </div>
                              ),
                              a: ({ href, children }) => {
                                const target = typeof href === 'string' ? href : '';
                                if (target.startsWith('/') && !/^[/\\]{2}/.test(target)) {
                                  return <Link to={target}>{children}</Link>;
                                }
                                if (target.startsWith('https://') || target.startsWith('http://')) {
                                  return (
                                    <a href={target} target="_blank" rel="noopener noreferrer">
                                      {children}
                                    </a>
                                  );
                                }
                                return <span>{children}</span>;
                              },
                            }}>
                            {linkifyChaosCitations(turn.text, turn.sources)}
                          </ReactMarkdown>
                        ) : null}
                      </div>
                    ) : (
                      <div className={styles.turnBody}>{turn.text}</div>
                    )}
                    {showFooter ? (
                      <div className={styles.turnFooter}>
                        <details className={styles.refsDropdown}>
                          <summary className={styles.refsSummary}>References ({uniqueSources.length})</summary>
                          <ul className={styles.refsList}>
                            {uniqueSources.map((s) => {
                              const productLabel =
                                s.product === 'chaosengine'
                                  ? 'ChaosEngine'
                                  : s.product === 'shaft_engine'
                                    ? 'SHAFT'
                                    : 'Shared';
                              return (
                                <li key={s.ref} className={styles.refsItem}>
                                  <Link to={s.url} className={styles.refsLink} data-src-product={s.product}>
                                    [{s.ref}] {productLabel} · {s.title}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </details>
                        <button
                          type="button"
                          className={styles.handoffBtn}
                          onClick={() =>
                            void copyAsAgentPrompt(idx, session.turns[idx - 1]?.text || '', {
                              ...turn,
                              sources: uniqueSources,
                            })
                          }>
                          {copiedTurnIdx === idx ? 'Copied' : 'Copy as Agent Prompt'}
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
              {session.status ? <div className={styles.statusLine} role="status" aria-live="polite">{session.status}</div> : null}
              <span className={styles.srOnly} role="status" aria-live="polite">{copyAnnouncement}</span>
            </div>

            <form
              className={styles.composer}
              onSubmit={(e) => {
                e.preventDefault();
                void submitInput();
              }}>
              <textarea
                ref={inputRef}
                rows={2}
                value={input}
                disabled={!session.canChat}
                aria-label="Ask Chaos a question"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === 'Enter' &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing &&
                    e.keyCode !== 229 &&
                    !window.matchMedia('(pointer: coarse)').matches
                  ) {
                    e.preventDefault();
                    void submitInput();
                  }
                }}
                placeholder={composerPlaceholder}
                className={styles.textarea}
              />
              {session.sending ? (
                <button
                  type="button"
                  className={styles.pill}
                  onClick={session.cancelRequest}
                  aria-label="Stop generating">
                  Stop
                </button>
              ) : (
                <button type="submit" className={styles.sendBtn} disabled={!session.canChat || !input.trim()}>Send</button>
              )}
            </form>
          </aside>
        </>
      ) : null}
    </>
  );
}
