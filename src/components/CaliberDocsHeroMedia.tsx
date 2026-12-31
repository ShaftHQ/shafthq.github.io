// SPDX-License-Identifier: MIT
import React, { useEffect, useState } from 'react';

export const CALIBER_DOCS_LIGHT_MATTE_HEX = '#FFFFFF' as const;
export const CALIBER_DOCS_DARK_MATTE_HEX = '#0F172A' as const;

export interface CaliberDocsHeroMediaProps {
  /** Light-mode Hero GIF or SVG URL matted on #FFFFFF Calm Canvas. */
  lightSrc: string;
  /** Dark-mode Hero GIF or SVG URL matted on #0F172A Obsidian (--target=docs, zero #0D1117 seam). */
  darkSrc: string;
  /** Optional static light-mode fallback rendered when prefers-reduced-motion: reduce is active. */
  reducedMotionLightSrc?: string;
  /** Optional static dark-mode fallback rendered when prefers-reduced-motion: reduce is active. */
  reducedMotionDarkSrc?: string;
  alt: string;
  width: number;
  height: number;
  eager?: boolean;
  className?: string;
}

/**
 * Dual-theme zero-CLS Hero media wrapper for docs.automatest.org (#1539).
 * Renders explicit width/height paired images backed by --cal-v21-docs-matte
 * (#FFFFFF light / #0F172A Obsidian dark) and respects prefers-reduced-motion.
 */
export function CaliberDocsHeroMedia({
  lightSrc,
  darkSrc,
  reducedMotionLightSrc,
  reducedMotionDarkSrc,
  alt,
  width,
  height,
  eager = false,
  className,
}: CaliberDocsHeroMediaProps): React.JSX.Element {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (): void => setPrefersReducedMotion(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    return undefined;
  }, []);

  const resolvedLight = prefersReducedMotion && reducedMotionLightSrc ? reducedMotionLightSrc : lightSrc;
  const resolvedDark = prefersReducedMotion && reducedMotionDarkSrc ? reducedMotionDarkSrc : darkSrc;
  const loading = eager ? 'eager' : 'lazy';
  const decoding = eager ? 'sync' : 'async';
  const frameClass = className ? `cal-v21-docs-hero-frame ${className}` : 'cal-v21-docs-hero-frame';

  return (
    <div
      className={frameClass}
      data-caliber-hero-matte="obsidian-0F172A"
      data-caliber-light-matte={CALIBER_DOCS_LIGHT_MATTE_HEX}
      data-caliber-dark-matte={CALIBER_DOCS_DARK_MATTE_HEX}
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
    >
      <img
        className="caliber-only-light"
        src={resolvedLight}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
      />
      <img
        className="caliber-only-dark"
        src={resolvedDark}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
      />
    </div>
  );
}

export default CaliberDocsHeroMedia;
