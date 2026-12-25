import React, { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { translate } from '@docusaurus/Translate';

interface SearchBarProps {
  handleSearchBarToggle?: (expanded: boolean) => void;
  hidden?: boolean;
  [key: string]: unknown;
}

const LazyOriginalSearchBar = React.lazy(
  () => import('@theme-original/SearchBar') as Promise<{ default: React.ComponentType<SearchBarProps> }>,
);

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
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  placeholderInputRef: React.RefObject<HTMLInputElement | null>;
  wantsFocusRef: React.MutableRefObject<boolean>;
  pendingValueRef: React.MutableRefObject<string>;
  onMounted: () => void;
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
      }, 0);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [containerRef, placeholderInputRef, wantsFocusRef, pendingValueRef, onMounted]);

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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const placeholderInputRef = useRef<HTMLInputElement | null>(null);
  const wantsFocusRef = useRef(false);
  const pendingValueRef = useRef('');

  const handleMounted = useCallback(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted || props.hidden) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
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
      event.preventDefault();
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
  }, [isMounted, props.hidden]);

  const label = translate({
    id: 'theme.SearchBar.label',
    message: 'Search',
    description: 'The ARIA label and placeholder for search button',
  });

  const placeholder = (
    <div className="navbar__search" hidden={props.hidden} dir="ltr" style={{ marginLeft: '16px' }}>
      <input
        ref={placeholderInputRef}
        placeholder={label}
        aria-label={label}
        className="navbar__search-input"
        onMouseEnter={() => setShouldLoad(true)}
        onPointerDown={() => {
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
    <div className="navbar__search" hidden={props.hidden} dir="ltr" style={{ marginLeft: '16px' }}>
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
    <div ref={containerRef} hidden={props.hidden} style={{ display: 'contents' }}>
      <SearchBarErrorBoundary fallback={errorFallback}>
        <Suspense fallback={placeholder}>
          <LazyOriginalSearchBar {...props} />
          <FocusHandoff
            containerRef={containerRef}
            placeholderInputRef={placeholderInputRef}
            wantsFocusRef={wantsFocusRef}
            pendingValueRef={pendingValueRef}
            onMounted={handleMounted}
          />
        </Suspense>
      </SearchBarErrorBoundary>
    </div>
  );
}
