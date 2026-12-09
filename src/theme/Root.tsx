import { useLocation } from '@docusaurus/router';
import Head from '@docusaurus/Head';
import React, { Suspense, useEffect, useState } from 'react';
import ProductJsonLd from './ProductJsonLd';

const LazyChaosDock = React.lazy(() => import('@site/src/components/Chaos/ChaosDock'));

const HASH_SCROLL_RETRY_DELAYS_MS = [0, 150, 450, 900];
const HASH_SCROLL_OBSERVER_MAX_MS = 6000;
const USER_SCROLL_INTENT_EVENTS = ['wheel', 'touchmove', 'keydown'] as const;

function DeferredChaosDock(): React.JSX.Element | null {
  const DEFER_TIMEOUT_MS = 2500;
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    try {
      if (window.self !== window.top) return;
    } catch {
      return;
    }

    let idleId = 0;
    const hydrate = () => setShouldRender(true);

    window.addEventListener('pointerdown', hydrate, { once: true, passive: true });
    window.addEventListener('keydown', hydrate, { once: true });
    window.addEventListener('scroll', hydrate, { once: true, passive: true });

    const browserWindow = window as Window & {
      requestIdleCallback?: (callback: IdleRequestCallback, options?: IdleRequestOptions) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (typeof browserWindow.requestIdleCallback === 'function') {
      idleId = browserWindow.requestIdleCallback(hydrate, { timeout: DEFER_TIMEOUT_MS });
      return () => {
        window.removeEventListener('pointerdown', hydrate);
        window.removeEventListener('keydown', hydrate);
        window.removeEventListener('scroll', hydrate);
        browserWindow.cancelIdleCallback?.(idleId);
      };
    }

    const timeoutId = globalThis.setTimeout(hydrate, DEFER_TIMEOUT_MS);
    return () => {
      window.removeEventListener('pointerdown', hydrate);
      window.removeEventListener('keydown', hydrate);
      window.removeEventListener('scroll', hydrate);
      globalThis.clearTimeout(timeoutId);
    };
  }, []);

  if (!shouldRender) return null;
  return (
    <Suspense fallback={null}>
      <LazyChaosDock />
    </Suspense>
  );
}

function HashTargetScrollSync(): React.JSX.Element | null {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    let targetId: string;
    try {
      targetId = decodeURIComponent(location.hash.slice(1));
    } catch {
      targetId = location.hash.slice(1);
    }

    if (!targetId) return;

    let userTookOver = false;
    const markUserTookOver = () => {
      userTookOver = true;
      window.scrollTo({ top: window.scrollY, left: window.scrollX, behavior: 'auto' });
    };
    USER_SCROLL_INTENT_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, markUserTookOver, { passive: true, once: true });
    });

    const frameIds: number[] = [];
    const scrollToTarget = () => {
      if (userTookOver) return;
      const target = document.getElementById(targetId);
      if (!target) return;
      target.scrollIntoView({ block: 'start', inline: 'nearest' });
    };

    const timeoutIds = HASH_SCROLL_RETRY_DELAYS_MS.map((delay) =>
      window.setTimeout(() => {
        frameIds.push(window.requestAnimationFrame(scrollToTarget));
      }, delay),
    );

    let correctionScheduled = false;
    const scheduleCorrection = () => {
      if (userTookOver || correctionScheduled) return;
      correctionScheduled = true;
      frameIds.push(
        window.requestAnimationFrame(() => {
          correctionScheduled = false;
          scrollToTarget();
        }),
      );
    };

    let mutationObserver: MutationObserver | undefined;
    let observerCapId = 0;
    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(scheduleCorrection);
      mutationObserver.observe(document.body, { childList: true, subtree: true });
      observerCapId = window.setTimeout(() => {
        mutationObserver?.disconnect();
      }, HASH_SCROLL_OBSERVER_MAX_MS);
    }

    return () => {
      USER_SCROLL_INTENT_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, markUserTookOver);
      });
      timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
      frameIds.forEach((frameId) => window.cancelAnimationFrame(frameId));
      mutationObserver?.disconnect();
      window.clearTimeout(observerCapId);
    };
  }, [location.hash, location.pathname]);

  return null;
}

export default function Root({ children }: React.PropsWithChildren): React.JSX.Element {
  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, interactive-widget=resizes-content"
        />
      </Head>
      <ProductJsonLd />
      <HashTargetScrollSync />
      {children}
      <DeferredChaosDock />
    </>
  );
}
