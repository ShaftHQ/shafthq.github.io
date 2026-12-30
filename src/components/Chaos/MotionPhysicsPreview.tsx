import React, { useState } from 'react';
import styles from './MotionPhysicsPreview.module.css';

type MotionPreset = 'spring' | 'squash' | 'reduced';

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
];

export default function MotionPhysicsPreview(): React.JSX.Element {
  const [preset, setPreset] = useState<MotionPreset>('spring');
  const [active, setActive] = useState(false);

  const current = PRESETS.find((item) => item.id === preset) ?? PRESETS[0];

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
                  onClick={() => setPreset(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className={styles.toggleBtn}
            aria-pressed={active}
            data-testid="dmp-motion-toggle"
            onClick={() => setActive((prev) => !prev)}
          >
            Preview Transition
          </button>
        </div>
      </div>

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

      <div className={styles.telemetry} aria-live="polite" data-testid="dmp-motion-telemetry">
        {`mode=${current.id} | visualDuration=${current.visualDurationMs}ms | bounce=${current.bounce.toFixed(2)} | ${current.exitRatio} | ${current.invariant}`}
      </div>
    </section>
  );
}
