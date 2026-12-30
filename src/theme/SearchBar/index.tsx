import React, { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { translate } from '@docusaurus/Translate';

interface SearchBarProps {
  handleSearchBarToggle?: (expanded: boolean) => void;
  hidden?: boolean;
  [key: string]: unknown;
}

const loadOriginalSearchBar = () =>
  import('@theme-original/SearchBar') as Promise<{ default: React.ComponentType<SearchBarProps> }>;

const LazyOriginalSearchBar = React.lazy(loadOriginalSearchBar);

class SearchBarErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render(): React.ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function FocusHandoff({
  containerRef,
  placeholderInputRef,
  wantsFocusRef,
  pendingValueRef,
  onMounted,
  onHandoffComplete,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  placeholderInputRef: React.RefObject<HTMLInputElement | null>;
  wantsFocusRef: React.MutableRefObject<boolean>;
  pendingValueRef: React.MutableRefObject<string>;
  onMounted: () => void;
  onHandoffComplete: () => void;
}): null {
  useEffect(() => {
    onMounted();
    let timerId = 0;
    // Wait one frame plus macrotask so OriginalSearchBar finishes its passive searchContext
    // effect and re-renders with the active docs context before focus() invokes loadIndex().
    const rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(() => {
        const input = containerRef.current?.querySelector<HTMLInputElement>('.navbar__search-input');
        if (!input || input === placeholderInputRef.current) return;
        if (pendingValueRef.current) {
          const pending = pendingValueRef.current;
          pendingValueRef.current = '';
          if (!input.value) {
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
            if (setter) {
              setter.call(input, pending);
            } else {
              input.value = pending;
            }
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
        const active = document.activeElement;
        if (
          wantsFocusRef.current &&
          (!active || active === document.body || active === placeholderInputRef.current)
        ) {
          wantsFocusRef.current = false;
          input.focus();
        } else {
          wantsFocusRef.current = false;
        }
        onHandoffComplete();
      }, 0);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [containerRef, placeholderInputRef, wantsFocusRef, pendingValueRef, onMounted, onHandoffComplete]);

  return null;
}

/**
 * Lazy-load @easyops-cn/docusaurus-search-local SearchBar + Comlink worker bridge
 * on first hover, focus, pointer interaction, or Cmd/Ctrl+K shortcut to keep
 * main.*.js under the 195 KiB gzip primary JS budget while preserving SSR box metrics.
 */
export default function SearchBarWrapper(props: SearchBarProps): React.JSX.Element {
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [handoffComplete, setHandoffComplete] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const placeholderInputRef = useRef<HTMLInputElement | null>(null);
  const wantsFocusRef = useRef(false);
  const pendingValueRef = useRef('');
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const handleMounted = useCallback(() => {
    setIsMounted(true);
  }, []);

  const handleHandoffComplete = useCallback(() => {
    setHandoffComplete(true);
  }, []);

  // [P01]..[P04] Cold-start waterfall elimination: warm the async SearchBar chunk
  // during browser idle without blocking initial hydration or enlarging main.*.js,
  // keeping first Ctrl/Cmd+K open latency well below the 400ms Doherty budget.
  useEffect(() => {
    if (props.hidden || shouldLoad) return undefined;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(() => {
        void loadOriginalSearchBar();
      }, { timeout: 250 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timerId = window.setTimeout(() => {
      void loadOriginalSearchBar();
    }, 150);
    return () => window.clearTimeout(timerId);
  }, [props.hidden, shouldLoad]);

  // Escape dismisses CaliberSearchCommandBar cleanly and restores prior focus
  // when opened via keyboard shortcut without trapping focus inside the navbar.
  useEffect(() => {
    if (props.hidden) return undefined;
    const isInsideSearch = (node: Node | null): boolean =>
      Boolean(
        node &&
          (node === placeholderInputRef.current ||
            (containerRef.current && containerRef.current.contains(node))),
      );
    const onCaptureShortcut = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== 'k' ||
        isEditableTarget(event.target)
      ) {
        return;
      }
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body && !isInsideSearch(active)) {
        returnFocusRef.current = active;
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const active = document.activeElement;
      if (!isInsideSearch(active)) return;
      // Cancel any in-flight lazy FocusHandoff so Escape during load never steals focus back.
      wantsFocusRef.current = false;
      pendingValueRef.current = '';
      if (active instanceof HTMLElement) {
        active.blur();
      }
      const prev = returnFocusRef.current;
      returnFocusRef.current = null;
      if (prev && prev.isConnected && prev !== active) {
        prev.focus();
      }
    };
    const onFocusOut = (event: FocusEvent) => {
      const from = event.target instanceof Node ? event.target : null;
      const to = event.relatedTarget instanceof Node ? event.relatedTarget : null;
      if (isInsideSearch(from) && !isInsideSearch(to)) {
        returnFocusRef.current = null;
      }
    };
    document.addEventListener('keydown', onCaptureShortcut, true);
    document.addEventListener('keydown', onEscape);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('keydown', onCaptureShortcut, true);
      document.removeEventListener('keydown', onEscape);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, [props.hidden]);

  useEffect(() => {
    if (handoffComplete || props.hidden) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        isMounted ||
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== 'k' ||
        isEditableTarget(event.target)
      ) {
        return;
      }
      event.preventDefault();
      if (
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== document.body &&
        document.activeElement !== placeholderInputRef.current
      ) {
        returnFocusRef.current = document.activeElement;
      }
      placeholderInputRef.current?.focus();
      wantsFocusRef.current = true;
      setShouldLoad(true);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (wantsFocusRef.current && event.target !== placeholderInputRef.current && event.target !== document.body) {
        wantsFocusRef.current = false;
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [isMounted, handoffComplete, props.hidden]);

  const label = translate({
    id: 'theme.SearchBar.label',
    message: 'Search',
    description: 'The ARIA label and placeholder for search button',
  });

  const placeholder = (
    <div
      className="navbar__search cal-v21-freq-zero"
      data-caliber-kit="CaliberSearchCommandBar"
      hidden={props.hidden}
      dir="ltr"
    >
      <input
        ref={placeholderInputRef}
        placeholder={label}
        aria-label={label}
        className="navbar__search-input cal-v21-freq-zero"
        onMouseEnter={() => setShouldLoad(true)}
        onPointerDown={() => {
          returnFocusRef.current = null;
          wantsFocusRef.current = true;
          setShouldLoad(true);
        }}
        onFocus={() => {
          wantsFocusRef.current = true;
          setShouldLoad(true);
        }}
        onChange={(event) => {
          pendingValueRef.current = event.currentTarget.value;
          wantsFocusRef.current = true;
          setShouldLoad(true);
        }}
      />
    </div>
  );

  const errorFallback = (
    <div className="navbar__search" hidden={props.hidden} dir="ltr">
      <input
        placeholder={label}
        aria-label={label}
        className="navbar__search-input"
        disabled
      />
    </div>
  );

  if (props.hidden || !shouldLoad) {
    return placeholder;
  }

  return (
    <div
      ref={containerRef}
      className="cal-v21-freq-zero"
      data-caliber-kit="CaliberSearchCommandBar"
      style={{ display: 'contents' }}
    >
      <SearchBarErrorBoundary fallback={errorFallback}>
        <Suspense fallback={placeholder}>
          <LazyOriginalSearchBar {...props} />
          <FocusHandoff
            containerRef={containerRef}
            placeholderInputRef={placeholderInputRef}
            wantsFocusRef={wantsFocusRef}
            pendingValueRef={pendingValueRef}
            onMounted={handleMounted}
            onHandoffComplete={handleHandoffComplete}
          />
        </Suspense>
      </SearchBarErrorBoundary>
    </div>
  );
}
