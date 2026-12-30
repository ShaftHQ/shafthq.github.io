import React, { useEffect, useRef, useState } from 'react';
import styles from './MotionPhysicsPreview.module.css';

type MotionPreset = 'spring' | 'squash' | 'reduced' | 'async';
type AsyncPhase = 'idle' | 'loading' | 'success' | 'error';
type AsyncOutcome = 'success' | 'error';
type HapticCue = 'NONE' | 'LIGHT' | 'CONFIRM' | 'REJECT';

interface PresetSpec {
  readonly id: MotionPreset;
  readonly label: string;
  readonly shortLabel: string;
  readonly visualDurationMs: number;
  readonly bounce: number;
  readonly exitRatio: string;
  readonly invariant: string;
}

const PRESETS: readonly PresetSpec[] = [
  {
    id: 'spring',
    label: 'Spring',
    shortLabel: 'Spring',
    visualDurationMs: 280,
    bounce: 0.12,
    exitRatio: '0.75x asymmetric exit',
    invariant: 'compositor-only transform/opacity',
  },
  {
    id: 'squash',
    label: 'Squash & Stretch',
    shortLabel: 'Squash',
    visualDurationMs: 220,
    bounce: 0.08,
    exitRatio: 'scaleX(1.06) * scaleY(0.943) = 1.00',
    invariant: 'area-conserving GPU transform',
  },
  {
    id: 'reduced',
    label: 'Reduced Motion',
    shortLabel: 'Reduced',
    visualDurationMs: 120,
    bounce: 0.0,
    exitRatio: '0px spatial travel',
    invariant: 'prefers-reduced-motion opacity dissolve',
  },
  {
    id: 'async',
    label: '4-Phase Refresh',
    shortLabel: 'Async',
    visualDurationMs: 220,
    bounce: 0.0,
    exitRatio: '180ms swap / 220ms pulse / 1200ms reset',
    invariant: 'CaliberAsyncAction deduped K03 CLS=0',
  },
];

const SIMULATED_IO_MS = 240;
const AUTO_RESET_MS = 1200;

export default function MotionPhysicsPreview(): React.JSX.Element {
  const [preset, setPreset] = useState<MotionPreset>('spring');
  const [active, setActive] = useState(false);

  const [outcomeMode, setOutcomeMode] = useState<AsyncOutcome>('success');
  const [phase, setPhase] = useState<AsyncPhase>('idle');
  const [hapticCue, setHapticCue] = useState<HapticCue>('NONE');
  const [inFlightCount, setInFlightCount] = useState(0);
  const [dedupedCount, setDedupedCount] = useState(0);
  const [stalenessLabel, setStalenessLabel] = useState('Synced 12s ago');
  const [isStale, setIsStale] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const tokenRef = useRef(0);
  const inFlightRef = useRef(false);
  const loadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelAsyncTimers = () => {
    if (loadTimerRef.current) {
      clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    tokenRef.current += 1;
    inFlightRef.current = false;
  };

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => {
      mq.removeEventListener?.('change', sync);
    };
  }, []);

  useEffect(() => {
    return () => {
      cancelAsyncTimers();
    };
  }, []);

  const handleSelectPreset = (nextPreset: MotionPreset) => {
    if (preset === 'async' && nextPreset !== 'async') {
      cancelAsyncTimers();
      setPhase('idle');
      setHapticCue('NONE');
      setErrorCode(null);
    }
    setPreset(nextPreset);
  };

  const triggerAsyncAction = (forceSuccess = false) => {
    if (inFlightRef.current) {
      setDedupedCount((prev) => prev + 1);
      return;
    }

    cancelAsyncTimers();
    const token = tokenRef.current;
    inFlightRef.current = true;
    setInFlightCount((prev) => prev + 1);
    setPhase('loading');
    setHapticCue('LIGHT');
    setErrorCode(null);

    const shouldFail = !forceSuccess && outcomeMode === 'error';

    loadTimerRef.current = setTimeout(() => {
      if (token !== tokenRef.current) return;
      loadTimerRef.current = null;
      inFlightRef.current = false;

      if (shouldFail) {
        setPhase('error');
        setHapticCue('REJECT');
        setErrorCode('[HTTP 503]');
        setStalenessLabel('Offline · 31m ago');
        setIsStale(true);
        return;
      }

      setPhase('success');
      setHapticCue('CONFIRM');
      setErrorCode(null);
      setStalenessLabel('Updated 0s ago');
      setIsStale(false);

      resetTimerRef.current = setTimeout(() => {
        if (token !== tokenRef.current) return;
        resetTimerRef.current = null;
        setPhase('idle');
        setHapticCue('NONE');
      }, AUTO_RESET_MS);
    }, SIMULATED_IO_MS);
  };

  const selectOutcome = (nextOutcome: AsyncOutcome) => {
    cancelAsyncTimers();
    setOutcomeMode(nextOutcome);
    setPhase('idle');
    setHapticCue('NONE');
    setErrorCode(null);
    setStalenessLabel(nextOutcome === 'error' ? 'Offline · 31m ago' : 'Synced 12s ago');
    setIsStale(nextOutcome === 'error');
  };

  const current = PRESETS.find((item) => item.id === preset) ?? PRESETS[0];
  const isAsync = preset === 'async';
  const refreshLabel =
    phase === 'loading' ? 'Syncing...' : phase === 'success' ? 'Updated' : 'Refresh';

  return (
    <section
      className={styles.shell}
      aria-label="Interactive UI Motion Physics Preview"
      data-caliber-kit="CaliberMotionPhysicsPreview"
    >
      <div className={styles.header}>
        <span className={styles.title}>Caliber v2.1 Motion Physics Preview</span>
        <div className={styles.actionsRow}>
          <div className={styles.controls} role="group" aria-label="Motion preset controls">
            {PRESETS.map((item) => {
              const isSelected = item.id === preset;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.presetBtn} ${isSelected ? styles.presetActive : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectPreset(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          {!isAsync ? (
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={active}
              data-testid="dmp-motion-toggle"
              onClick={() => setActive((prev) => !prev)}
            >
              Preview Transition
            </button>
          ) : null}
        </div>
      </div>

      {!isAsync ? (
        <div className={styles.stage} data-testid="dmp-motion-stage" data-state={active ? 'active' : 'rest'}>
          <div
            className={styles.puck}
            data-testid="dmp-motion-puck"
            data-mode={preset}
            data-active={active ? 'true' : 'false'}
          >
            <span className={styles.puckDot} aria-hidden="true" />
            <span>{active ? `${current.shortLabel}: settled` : `${current.shortLabel}: ready`}</span>
          </div>
        </div>
      ) : (
        <div
          className={styles.asyncStage}
          data-testid="dmp-async-stage"
          data-phase={phase}
          data-reduced-motion={reducedMotion ? 'true' : 'false'}
        >
          <div className={styles.asyncTopBar}>
            <div className={styles.asyncMeta}>
              <span className={styles.asyncPeerTitle}>Fleet Peer Sync</span>
              <span
                className={styles.asyncStaleness}
                data-testid="async-staleness"
                data-stale={isStale ? 'true' : 'false'}
              >
                {stalenessLabel}
              </span>
            </div>

            <div className={styles.asyncControls}>
              <div className={styles.asyncOutcomeGroup} role="group" aria-label="Simulated sync outcome">
                <button
                  type="button"
                  className={`${styles.asyncModeBtn} ${outcomeMode === 'success' ? styles.asyncModeActive : ''}`}
                  aria-pressed={outcomeMode === 'success'}
                  data-testid="async-outcome-success"
                  onClick={() => selectOutcome('success')}
                >
                  Simulate Success
                </button>
                <button
                  type="button"
                  className={`${styles.asyncModeBtn} ${outcomeMode === 'error' ? styles.asyncModeActive : ''}`}
                  aria-pressed={outcomeMode === 'error'}
                  data-testid="async-outcome-error"
                  onClick={() => selectOutcome('error')}
                >
                  Simulate Error
                </button>
              </div>

              <button
                type="button"
                className={styles.asyncRefreshBtn}
                data-testid="async-refresh-btn"
                data-phase={phase}
                data-chrome="K03"
                aria-busy={phase === 'loading'}
                onClick={() => triggerAsyncAction(false)}
              >
                <span className={styles.asyncIcon} data-testid="async-refresh-icon" data-phase={phase} aria-hidden="true">
                  {phase === 'loading' ? '◌' : phase === 'success' ? '✓' : '↻'}
                </span>
                {' '}
                <span className={styles.asyncBtnLabel}>{refreshLabel}</span>
              </button>
            </div>
          </div>

          <div
            className={styles.asyncBanner}
            data-testid="async-status-banner"
            data-phase={phase}
          >
            <div
              className={styles.asyncErrorRow}
              role="alert"
              aria-live="assertive"
              data-testid="async-alert-region"
              hidden={phase !== 'error'}
            >
              {phase === 'error' ? (
                <>
                  <span className={styles.asyncErrorText} data-testid="async-error-text">
                    Sync failed {errorCode ?? '[SYNC_FAILED]'}. Peer may be in Android Doze; exempt battery optimization or retry.
                  </span>
                  <button
                    type="button"
                    className={styles.asyncRetryBtn}
                    data-testid="async-retry-btn"
                    onClick={() => triggerAsyncAction(true)}
                  >
                    Retry
                  </button>
                </>
              ) : null}
            </div>
            <div
              role="status"
              aria-live="polite"
              data-testid="async-status-region"
              hidden={phase === 'error'}
            >
              {phase === 'success' ? (
                <span className={styles.asyncSuccessText}>
                  Sync confirmed (220ms pulse); peer state fresh, auto-reset in 1.2s.
                </span>
              ) : phase === 'loading' ? (
                <span className={styles.asyncInfoText}>
                  Sync in flight (180ms icon swap); duplicate taps are coalesced.
                </span>
              ) : phase === 'idle' ? (
                <span className={styles.asyncInfoText}>
                  Quiet K03 secondary control ready; tap rapidly to verify dedup.
                </span>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <div
        className={styles.telemetry}
        aria-live={isAsync ? 'off' : 'polite'}
        data-testid="dmp-motion-telemetry"
      >
        {isAsync
          ? `mode=async | phase=${phase} | haptic=${hapticCue} | executed=${inFlightCount} | deduped=${dedupedCount} | motion=${reducedMotion ? '0ms (reduced)' : '180ms/220ms'} | CLS=0`
          : `mode=${current.id} | visualDuration=${current.visualDurationMs}ms | bounce=${current.bounce.toFixed(2)} | ${current.exitRatio} | ${current.invariant}`}
      </div>
    </section>
  );
}
