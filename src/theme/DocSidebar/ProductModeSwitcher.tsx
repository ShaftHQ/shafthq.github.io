import React from 'react';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import styles from './ProductModeSwitcher.module.css';

export default function ProductModeSwitcher(): React.JSX.Element {
  const { pathname } = useLocation();
  const isShaft = pathname.startsWith('/shaft');
  const base = isShaft ? '/shaft' : '/chaos';
  const isRef = pathname.includes('/reference');
  const isAgents = pathname.includes('/agents') || pathname.includes('/agentic');

  return (
    <div className={styles.root}>
      <div className={styles.productGroup} role="group" aria-label="Switch Product">
        <Link
          to="/chaos/"
          className={`${styles.productBtn} ${!isShaft ? styles.productBtnActive : ''}`}>
          ChaosEngine
        </Link>
        <Link
          to="/shaft/"
          className={`${styles.productBtn} ${isShaft ? styles.productBtnActive : ''}`}>
          SHAFT Engine
        </Link>
      </div>
      <div className={styles.modeGroup} role="navigation" aria-label="Documentation Tree Mode">
        <Link
          to={`${base}/`}
          aria-current={!isRef && !isAgents ? 'page' : undefined}
          className={`${styles.modeBtn} ${!isRef && !isAgents ? styles.modeBtnActive : ''}`}>
          Guides
        </Link>
        <Link
          to={isShaft ? '/shaft/reference/java-api/' : '/chaos/reference/installer-cli'}
          aria-current={isRef ? 'page' : undefined}
          className={`${styles.modeBtn} ${isRef ? styles.modeBtnActive : ''}`}>
          Reference
        </Link>
        <Link
          to={`${base}/agents/`}
          aria-current={isAgents ? 'page' : undefined}
          className={`${styles.modeBtn} ${isAgents ? styles.modeBtnActive : ''}`}>
          AI Agents
        </Link>
      </div>
    </div>
  );
}
