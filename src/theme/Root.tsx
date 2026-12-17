import { useLocation } from '@docusaurus/router';
import Head from '@docusaurus/Head';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import ProductJsonLd from './ProductJsonLd';

const LazyChaosDock = React.lazy(() => import('@site/src/components/Chaos/ChaosDock'));

const HASH_SCROLL_RETRY_DELAYS_MS = [0, 150, 450, 900];
const HASH_SCROLL_OBSERVER_MAX_MS = 6000;
const USER_SCROLL_INTENT_EVENTS = ['wheel', 'touchmove', 'keydown'] as const;

interface ChaosDockOpenDetail {
  prompt?: string;
}

function findFloatingChaosLauncher(): HTMLElement | null {
  const buttons = document.querySelectorAll('button');
  for (let i = 0; i < buttons.length; i += 1) {
    const btn = buttons[i];
    if (!btn.closest('main') && /Ask Chaos/i.test(`${btn.textContent || ''} ${btn.getAttribute('aria-label') || ''}`)) {
      return btn;
    }
  }
  return null;
}

function applyComposerPrompt(dock: Element, prompt: string): boolean {
  const textarea = dock.querySelector('textarea');
  if (!(textarea instanceof HTMLTextAreaElement)) return false;
  const wasDisabled = textarea.disabled;
  if (wasDisabled) textarea.disabled = false;
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
  if (setter) {
    setter.call(textarea, prompt);
  } else {
    textarea.value = prompt;
  }
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  if (wasDisabled) {
    textarea.disabled = true;
  } else {
    textarea.focus();
  }
  return true;
}

function DeferredChaosDock(): React.JSX.Element | null {
  const DEFER_TIMEOUT_MS = 2500;
  const [shouldRender, setShouldRender] = useState(false);
  const [openTicket, setOpenTicket] = useState<{ seq: number; prompt: string } | null>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    try {
      if (window.self !== window.top) return;
    } catch {
      return;
    }

    let idleId = 0;
    const hydrate = () => setShouldRender(true);
    const onOpenEvent = (event: Event) => {
      const custom = event as CustomEvent<ChaosDockOpenDetail | undefined>;
      const prompt = typeof custom.detail?.prompt === 'string' ? custom.detail.prompt.trim() : '';
      seqRef.current += 1;
      setShouldRender(true);
      setOpenTicket({ seq: seqRef.current, prompt });
    };

    window.addEventListener('pointerdown', hydrate, { once: true, passive: true });
    window.addEventListener('keydown', hydrate, { once: true });
    window.addEventListener('scroll', hydrate, { once: true, passive: true });
    window.addEventListener('chaosdock:open', onOpenEvent);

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
        window.removeEventListener('chaosdock:open', onOpenEvent);
        browserWindow.cancelIdleCallback?.(idleId);
      };
    }

    const timeoutId = globalThis.setTimeout(hydrate, DEFER_TIMEOUT_MS);
    return () => {
      window.removeEventListener('pointerdown', hydrate);
      window.removeEventListener('keydown', hydrate);
      window.removeEventListener('scroll', hydrate);
      window.removeEventListener('chaosdock:open', onOpenEvent);
      globalThis.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    if (!openTicket) return undefined;
    let attempts = 0;
    let timerId = 0;
    let clickedLauncher = false;

    const step = () => {
      attempts += 1;
      const dock = document.querySelector('aside[role="dialog"][data-product="chaos"]');
      if (dock) {
        if (openTicket.prompt) {
          applyComposerPrompt(dock, openTicket.prompt);
        }
        return;
      }
      const launcher = findFloatingChaosLauncher();
      if (launcher && !clickedLauncher) {
        clickedLauncher = true;
        launcher.click();
      }
      if (attempts < 60) {
        timerId = window.setTimeout(step, 50);
      }
    };

    step();
    return () => window.clearTimeout(timerId);
  }, [openTicket]);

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
