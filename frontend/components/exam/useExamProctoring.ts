'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export type ViolationType =
  | 'tab_switch'
  | 'window_blur'
  | 'fullscreen_exit'
  | 'copy'
  | 'paste'
  | 'cut'
  | 'context_menu'
  | 'keyboard_shortcut'
  | 'dev_tools';

export interface Violation {
  type: ViolationType;
  at: number; // Date.now() timestamp
}

interface ProctoringOptions {
  enabled?: boolean;
  onViolation: (v: Violation) => void;
}

export function useExamProctoring({ enabled = true, onViolation }: ProctoringOptions) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const violations = useRef<Violation[]>([]);
  const hasSubmitted = useRef(false);

  const markViolation = useCallback(
    (type: ViolationType) => {
      if (!enabled || hasSubmitted.current) return;
      const v: Violation = { type, at: Date.now() };
      violations.current.push(v);
      onViolation(v);
    },
    [enabled, onViolation],
  );

  const requestFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      await document.documentElement.requestFullscreen();
    } catch (_) {}
  }, []);

  const exitFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    if (document.fullscreenElement) {
      try { await document.exitFullscreen(); } catch (_) {}
    }
  }, []);

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;

    // ── Fullscreen change ──────────────────────────────────────────
    const onFsChange = () => {
      const fs = !!document.fullscreenElement;
      setIsFullscreen(fs);
      if (!fs) markViolation('fullscreen_exit');
    };

    // ── Tab / window visibility ────────────────────────────────────
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') {
        markViolation('tab_switch');
      }
    };

    // ── Window blur (alt-tab, click elsewhere) ─────────────────────
    const onBlur = () => markViolation('window_blur');

    // ── Right-click ────────────────────────────────────────────────
    const onContextMenu = (e: Event) => {
      e.preventDefault();
      markViolation('context_menu');
    };

    // ── Clipboard ─────────────────────────────────────────────────
    const onCopy = (e: ClipboardEvent) => { e.preventDefault(); markViolation('copy'); };
    const onPaste = (e: ClipboardEvent) => { e.preventDefault(); markViolation('paste'); };
    const onCut = (e: ClipboardEvent) => { e.preventDefault(); markViolation('cut'); };

    // ── Keyboard shortcuts ─────────────────────────────────────────
    const onKeyDown = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;
      // F12 dev tools
      if (e.key === 'F12') { e.preventDefault(); markViolation('dev_tools'); return; }
      // Ctrl+Shift+I / Ctrl+Shift+J
      if (ctrl && e.shiftKey && ['i','I','j','J','c','C','k','K'].includes(e.key)) {
        e.preventDefault(); markViolation('dev_tools'); return;
      }
      // Ctrl+U (view source)
      if (ctrl && ['u','U'].includes(e.key)) { e.preventDefault(); markViolation('keyboard_shortcut'); return; }
      // Ctrl+C / Ctrl+V / Ctrl+X
      if (ctrl && ['c','C','v','V','x','X'].includes(e.key)) {
        e.preventDefault(); markViolation('keyboard_shortcut'); return;
      }
      // Ctrl+W (close tab) – may not be preventable in all browsers
      if (ctrl && ['w','W'].includes(e.key)) { e.preventDefault(); return; }
      // Alt+Tab – only F is cross-browser; Alt+F4
      if (e.altKey && e.key === 'F4') { e.preventDefault(); return; }
    };

    // ── Prevent text selection ─────────────────────────────────────
    const onSelectStart = (e: Event) => e.preventDefault();

    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('copy', onCopy as EventListener);
    document.addEventListener('paste', onPaste as EventListener);
    document.addEventListener('cut', onCut as EventListener);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('selectstart', onSelectStart);

    // read initial fullscreen state
    setIsFullscreen(!!document.fullscreenElement);

    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('copy', onCopy as EventListener);
      document.removeEventListener('paste', onPaste as EventListener);
      document.removeEventListener('cut', onCut as EventListener);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('selectstart', onSelectStart);
    };
  }, [enabled, markViolation]);

  const markDone = useCallback(() => { hasSubmitted.current = true; }, []);

  return {
    isFullscreen,
    requestFullscreen,
    exitFullscreen,
    getViolations: () => violations.current,
    markDone,
  };
}
