import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

const scrollStorageKey = 'react-router-scroll-positions';

export function DelayedScrollRestoration() {
  const location = useLocation();
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = 'auto';
    };
  }, []);
  useEffect(() => {
    const savePosition = (): void => {
      writeScrollPosition(location.key, window.scrollY);
    };
    window.addEventListener('pagehide', savePosition);
    return () => {
      window.removeEventListener('pagehide', savePosition);
    };
  }, [location.key]);
  useLayoutEffect(() => {
    const saved = readScrollPositions()[location.key];
    let didRestore = false;
    let isCurrent = true;
    let isApplyingScroll = false;
    const cancelRestore = (): void => {
      if (!isApplyingScroll) {
        didRestore = true;
      }
    };
    const applyScroll = (top: number): void => {
      isApplyingScroll = true;
      window.scrollTo(0, top);
      window.requestAnimationFrame(() => {
        isApplyingScroll = false;
      });
    };
    const tryRestore = (): void => {
      if (!isCurrent || didRestore) {
        return;
      }
      if (saved === undefined) {
        applyScroll(0);
        didRestore = true;
        return;
      }
      const isLoading =
        document.querySelector('[data-page-status="loading"]') !== null;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (isLoading || (saved > 0 && maxScroll + 1 < saved)) {
        return;
      }
      applyScroll(saved);
      didRestore = true;
    };
    tryRestore();
    window.addEventListener('scroll', cancelRestore);
    const observer = new ResizeObserver(tryRestore);
    observer.observe(document.documentElement);
    const outlet = document.querySelector('[data-outlet]');
    const mutations = new MutationObserver(tryRestore);
    if (outlet !== null) {
      mutations.observe(outlet, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }
    return () => {
      isCurrent = false;
      window.removeEventListener('scroll', cancelRestore);
      observer.disconnect();
      mutations.disconnect();
      writeScrollPosition(location.key, window.scrollY);
    };
  }, [location.key]);
  return null;
}

function readScrollPositions(): Record<string, number> {
  try {
    const stored = sessionStorage.getItem(scrollStorageKey);
    if (stored === null) {
      return {};
    }
    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {};
    }
    const positions: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        positions[key] = value;
      }
    }
    return positions;
  } catch {
    return {};
  }
}

function writeScrollPosition(key: string, position: number): void {
  try {
    const positions = readScrollPositions();
    positions[key] = position;
    sessionStorage.setItem(scrollStorageKey, JSON.stringify(positions));
  } catch {
    return;
  }
}
