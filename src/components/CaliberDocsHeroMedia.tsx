// SPDX-License-Identifier: MIT
import React from 'react';

export const CALIBER_DOCS_LIGHT_MATTE_HEX = '#FFFFFF' as const;
export const CALIBER_DOCS_DARK_MATTE_HEX = '#0F172A' as const;

export interface CaliberDocsHeroMediaProps {
  /** Light-mode Hero GIF or SVG URL matted on #FFFFFF Calm Canvas. */
  lightSrc: string;
  /** Dark-mode Hero GIF or SVG URL matted on #0F172A Obsidian (--target=docs, zero #0D1117 seam). */
  darkSrc: string;
  /** Optional static light-mode fallback rendered natively via <picture> when prefers-reduced-motion: reduce is active. */
  reducedMotionLightSrc?: string;
  /** Optional static dark-mode fallback rendered natively via <picture> when prefers-reduced-motion: reduce is active. */
  reducedMotionDarkSrc?: string;
  alt: string;
  width: number;
  height: number;
  eager?: boolean;
  className?: string;
}

/**
 * Dual-theme zero-CLS Hero media wrapper for docs.automatest.org (#1539, #1561).
 * Renders native <picture><source media="(prefers-reduced-motion: reduce)" /> pairs
 * during SSR so reduced-motion and no-JS users never fetch animated GIFs before hydration,
 * backed by --cal-v21-docs-matte (#FFFFFF light / #0F172A Obsidian dark).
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
  const loading = eager ? 'eager' : 'lazy';
  const decoding = eager ? 'sync' : 'async';
  const frameClass = className ? `cal-v21-docs-hero-frame ${className}` : 'cal-v21-docs-hero-frame';

  return (
    <div
      className={frameClass}
      data-caliber-hero-matte="obsidian-0F172A"
      data-caliber-light-matte={CALIBER_DOCS_LIGHT_MATTE_HEX}
      data-caliber-dark-matte={CALIBER_DOCS_DARK_MATTE_HEX}
      data-reduced-motion="media"
    >
      <picture className="caliber-only-light">
        {reducedMotionLightSrc ? (
          <source media="(prefers-reduced-motion: reduce)" srcSet={reducedMotionLightSrc} />
        ) : null}
        <img
          src={lightSrc}
          alt={alt}
          width={width}
          height={height}
          className="caliber-only-light"
          loading={loading}
          decoding={decoding}
        />
      </picture>
      <picture className="caliber-only-dark">
        {reducedMotionDarkSrc ? (
          <source media="(prefers-reduced-motion: reduce)" srcSet={reducedMotionDarkSrc} />
        ) : null}
        <img
          src={darkSrc}
          alt={alt}
          width={width}
          height={height}
          className="caliber-only-dark"
          loading={loading}
          decoding={decoding}
        />
      </picture>
    </div>
  );
}

export default CaliberDocsHeroMedia;
