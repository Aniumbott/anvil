import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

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
 * Shortcuts are ignored when:
 *   - focus is on an input/textarea/contenteditable (typing doesn't trigger)
 *   - a screen reader is active (Space/letters/arrows are SR-navigation keys)
 *
 * The SR gate prevents the session shortcuts (Space=log set, s=skip, arrows
 * = adjust reps/weight) from colliding with TalkBack / VoiceOver navigation.
 */
export type ShortcutMap = Record<string, (event: KeyboardEvent) => void>;

function isEditableTarget(t: EventTarget | null): boolean {
  if (!t || !(t instanceof HTMLElement)) return false;
  const tag = t.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (t.isContentEditable) return true;
  return false;
}

function useScreenReaderEnabled(): boolean {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isScreenReaderEnabled()
      .then((v) => {
        if (alive) setEnabled(v);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', (v) => {
      if (alive) setEnabled(v);
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return enabled;
}

export function useKeyboardShortcuts(shortcuts: ShortcutMap, enabled = true): void {
  const srEnabled = useScreenReaderEnabled();

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (!enabled || srEnabled) return;
    if (typeof window === 'undefined') return;

    const handler = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      const fn = shortcuts[event.key];
      if (fn) fn(event);
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [shortcuts, enabled, srEnabled]);
}
