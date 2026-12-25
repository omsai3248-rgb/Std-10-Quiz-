import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    __qqBackStack?: Array<() => boolean>;
    __handleAndroidBackPress?: () => boolean;
  }
}

export function registerBackHandler(handler: () => boolean): () => void {
  if (typeof window === 'undefined') return () => {};
  const stack = (window.__qqBackStack ??= []);
  stack.push(handler);
  return () => {
    const idx = stack.lastIndexOf(handler);
    if (idx !== -1) stack.splice(idx, 1);
  };
}

export function runRegisteredBackHandlers(): boolean {
  if (typeof window === 'undefined') return false;
  const stack = window.__qqBackStack;
  if (!stack || stack.length === 0) return false;
  for (let i = stack.length - 1; i >= 0; i--) {
    try {
      if (stack[i]()) return true;
    } catch {
      // Continue down the stack
    }
  }
  return false;
}

/**
 * Registers a LIFO back-press interceptor for modals, drawers, and sub-views
 * inside the Android WebView shell. Return true from handler when consumed.
 */
export function useAndroidBackHandler(active: boolean, handler: () => boolean): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!active) return;
    return registerBackHandler(() => handlerRef.current());
  }, [active]);
}
