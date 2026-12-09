import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from '@docusaurus/router';
import styles from './ChaosDock.module.css';

interface SourceItem {
  ref: string;
  product: 'chaosengine' | 'shaft_engine' | 'ecosystem_shared';
  title: string;
  heading: string;
  url: string;
  mdUrl: string;
  excerpt?: string;
}

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
  sources?: SourceItem[];
  model?: string;
}

const WORKER_ENDPOINT = 'https://shaft-engine.mohab-mohieeldeen.workers.dev/api/chaos-chat';

export default function ChaosDock(): React.JSX.Element {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [scope, setScope] = useState<'auto' | 'chaosengine' | 'shaft_engine' | 'both'>('auto');
  const [mode, setMode] = useState<'fast' | 'architect'>('fast');
  const [status, setStatus] = useState<string>('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [kbOffset, setKbOffset] = useState(0);
  const openerRef = useRef<HTMLElement | null>(null);
  const dockRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) openerRef.current = document.activeElement as HTMLElement;
          return !prev;
        });
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
        openerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (window.matchMedia('(pointer: coarse)').matches) {
      dockRef.current?.focus();
    } else {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const onResize = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKbOffset(offset);
    };
    onResize();
    vv.addEventListener('resize', onResize);
    vv.addEventListener('scroll', onResize);
    return () => {
      vv.removeEventListener('resize', onResize);
      vv.removeEventListener('scroll', onResize);
    };
  }, [open]);

  const sendQuery = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    const priorHistory = turns.slice(-8).map(({ role, text }) => ({ role, text }));
    setTurns((prev) => [...prev, { role: 'user', text: trimmed }, { role: 'model', text: '', sources: [] }]);
    setInput('');
    setStatus('Retrieving verified docs...');

    try {
      const res = await fetch(WORKER_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: priorHistory,
          currentRoute: location.pathname,
          productScope: scope,
          mode,
        }),
      });
      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let activeEvent = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (line.startsWith('event:')) {
            activeEvent = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const payload = JSON.parse(line.slice(5).trim());
            if (activeEvent === 'sources') {
              setStatus(`Synthesizing (${payload.model})...`);
              setTurns((prev) => {
                const copy = [...prev];
                const last = copy[copy.length - 1];
                if (last) {
                  last.sources = payload.sources;
                  last.model = payload.model;
                }
                return copy;
              });
            } else if (activeEvent === 'status') {
              setStatus('Reasoning over architecture...');
            } else if (activeEvent === 'delta') {
              setTurns((prev) => {
                const copy = [...prev];
                const last = copy[copy.length - 1];
                if (last) last.text += payload.text;
                return copy;
              });
            } else if (activeEvent === 'done') {
              setStatus('');
            }
          }
        }
      }
    } catch (err) {
      setStatus('');
      setTurns((prev) => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        if (last) last.text = `Unable to reach Chaos Worker (${err instanceof Error ? err.message : 'network error'}).`;
        return copy;
      });
    }
  }, [input, turns, location.pathname, scope, mode]);

  const copyAsAgentPrompt = useCallback((question: string, turn: ChatTurn) => {
    const mdLinks = (turn.sources || []).map((s) => `- https://shafthq.github.io${s.mdUrl} (${s.title})`).join('\n');
    const packet = [
      `Objective: ${question}`,
      '',
      'Read these canonical ShaftHQ Markdown specs first:',
      mdLinks || '- https://shafthq.github.io/llms.txt',
      '',
      'Chaos Architect Reference Guidance:',
      turn.text,
      '',
      'Verification Gates:',
      '- If ChaosEngine: python3 .chaos-engine/install.py doctor --project .',
      '- If SHAFT Engine: shaft-cli --stateless doctor && mvn test',
    ].join('\n');
    void navigator.clipboard.writeText(packet);
  }, []);

  return (
    <>
      <button
        type="button"
        className={styles.navLauncher}
        aria-expanded={open}
        aria-hidden={open}
        tabIndex={open ? -1 : 0}
        style={open ? { visibility: 'hidden', pointerEvents: 'none' } : undefined}
        title="Ask Chaos — Engineering and QA Architect (Ctrl+I)"
        onClick={(e) => {
          openerRef.current = e.currentTarget;
          setOpen((v) => !v);
        }}>
        <span className={styles.coreDot} aria-hidden="true" />
        <span>Ask Chaos</span>
        <span className={styles.srOnly}> — Engineering and QA Architect (</span>
        <kbd className={styles.kbd}>Ctrl+I</kbd>
        <span className={styles.srOnly}>)</span>
      </button>

      {open ? (
        <aside
          ref={dockRef}
          tabIndex={-1}
          className={styles.dock}
          role="dialog"
          aria-modal="false"
          aria-label="Chaos — ShaftHQ Engineering & QA Architect"
          data-product="chaos"
          style={kbOffset > 0 ? ({ '--kb-offset': `${kbOffset}px` } as React.CSSProperties) : undefined}>
          <header className={styles.header}>
            <div>
              <strong className={styles.brandTitle}>Chaos</strong>
              <span className={styles.brandSub}> · Engineering &amp; QA Architect</span>
            </div>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => {
                setOpen(false);
                openerRef.current?.focus();
              }}
              aria-label="Close Chaos">
              ✕
            </button>
          </header>

          <div className={styles.toolbar}>
            <div className={styles.scopeGroup} role="group" aria-label="Product retrieval scope">
              {(['auto', 'chaosengine', 'shaft_engine', 'both'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={scope === s ? styles.pillActive : styles.pill}
                  onClick={() => setScope(s)}>
                  {s === 'auto' ? 'Auto' : s === 'chaosengine' ? 'ChaosEngine' : s === 'shaft_engine' ? 'SHAFT' : 'Both'}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={mode === 'architect' ? styles.pillActive : styles.pill}
              onClick={() => setMode((m) => (m === 'fast' ? 'architect' : 'fast'))}>
              {mode === 'architect' ? 'Neon · Architect' : 'Hydrogen · Fast'}
            </button>
          </div>

          <div className={styles.messages}>
            {turns.map((turn, idx) => (
              <div key={idx} className={turn.role === 'user' ? styles.userTurn : styles.modelTurn}>
                <div className={styles.turnBody}>{turn.text}</div>
                {turn.role === 'model' && turn.sources && turn.sources.length > 0 ? (
                  <div className={styles.sourceList}>
                    {turn.sources.map((s) => (
                      <a key={s.ref} href={s.url} className={styles.sourceChip} data-src-product={s.product}>
                        [{s.ref}] {s.product === 'chaosengine' ? 'ChaosEngine' : 'SHAFT'} · {s.title}
                      </a>
                    ))}
                    <button
                      type="button"
                      className={styles.handoffBtn}
                      onClick={() => copyAsAgentPrompt(turns[idx - 1]?.text || '', turn)}>
                      Copy as Agent Prompt
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
            {status ? <div className={styles.statusLine}>{status}</div> : null}
          </div>

          <form
            className={styles.composer}
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuery();
            }}>
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ChaosEngine or SHAFT..."
              className={styles.textarea}
            />
            <button type="submit" className={styles.sendBtn}>
              Send
            </button>
          </form>
        </aside>
      ) : null}
    </>
  );
}
