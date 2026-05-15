import { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Map of keyboard shortcut → handler. Web-only — no-op on native.
 *
 * Keys use the literal `event.key` value:
 *   - " " for space
 *   - "Enter", "Escape", "Tab"
 *   - "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"
 *   - "1" – "9" for digits, "a"–"z" for letters
 *
 * The handler receives the original KeyboardEvent so it can call
 * preventDefault() / stopPropagation() if needed.
 *
 * Shortcuts are ignored when the focus is on an input, textarea, or
 * contenteditable element so typing doesn't trigger them.
 */
export type ShortcutMap = Record<string, (event: KeyboardEvent) => void>;

function isEditableTarget(t: EventTarget | null): boolean {
  if (!t || !(t instanceof HTMLElement)) return false;
  const tag = t.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (t.isContentEditable) return true;
  return false;
}

export function useKeyboardShortcuts(shortcuts: ShortcutMap, enabled = true): void {
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (!enabled) return;
    if (typeof window === 'undefined') return;

    const handler = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      const fn = shortcuts[event.key];
      if (fn) fn(event);
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [shortcuts, enabled]);
}
