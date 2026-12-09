import React from 'react';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';

export default function ProductModeSwitcher(): React.JSX.Element {
  const { pathname } = useLocation();
  const isShaft = pathname.startsWith('/shaft');
  const base = isShaft ? '/shaft' : '/chaos';
  const isRef = pathname.includes('/reference');
  const isAgents = pathname.includes('/agents') || pathname.includes('/agentic');

  return (
    <div style={{ padding: '0.65rem', borderBottom: '1px solid var(--b-line)', display: 'grid', gap: '0.45rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem' }} role="group" aria-label="Switch Product">
        <Link
          to="/chaos/"
          style={{
            minHeight: '2.75rem',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '8px',
            fontWeight: 700,
            textDecoration: 'none',
            border: '1px solid var(--b-line)',
            background: !isShaft ? 'var(--b-accent)' : 'var(--b-surf)',
            color: !isShaft ? 'var(--b-on-accent, #FFFFFF)' : 'var(--b-fg)',
          }}>
          ChaosEngine
        </Link>
        <Link
          to="/shaft/"
          style={{
            minHeight: '2.75rem',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '8px',
            fontWeight: 700,
            textDecoration: 'none',
            border: '1px solid var(--b-line)',
            background: isShaft ? 'var(--b-accent)' : 'var(--b-surf)',
            color: isShaft ? 'var(--b-on-accent, #FFFFFF)' : 'var(--b-fg)',
          }}>
          SHAFT Engine
        </Link>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.25rem' }} role="navigation" aria-label="Documentation Tree Mode">
        <Link to={`${base}/`} style={{ minHeight: '2.75rem', display: 'grid', placeItems: 'center', fontSize: '0.78rem', fontWeight: !isRef && !isAgents ? 800 : 500 }}>
          Guides
        </Link>
        <Link to={isShaft ? '/shaft/reference/java-api/' : '/chaos/reference/installer-cli'} style={{ minHeight: '2.75rem', display: 'grid', placeItems: 'center', fontSize: '0.78rem', fontWeight: isRef ? 800 : 500 }}>
          Reference
        </Link>
        <Link to={`${base}/agents/`} style={{ minHeight: '2.75rem', display: 'grid', placeItems: 'center', fontSize: '0.78rem', fontWeight: isAgents ? 800 : 500 }}>
          AI Agents
        </Link>
      </div>
    </div>
  );
}
