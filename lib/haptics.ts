import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';
import { useSettings, type FeedbackMode } from './settings';

/**
 * Centralized press / state feedback.
 *
 * Three modes, controlled by `useSettings.feedbackMode`:
 *   - 'silent' : no-op for every call.
 *   - 'haptic' : vibration via expo-haptics (Android only; web/iOS no-op since
 *                no Taptic engine is reachable).
 *   - 'anvil'  : short percussive WAV samples via expo-av. Cross-platform.
 *
 * The public API (`haptic.light()`, `haptic.medium()`, etc.) is unchanged from
 * the original haptics-only module — all 50+ existing callers continue to work.
 * Internally, each call resolves the current mode and dispatches to the right
 * channel. Sound playback failures are swallowed so a missing audio engine
 * never crashes a press handler.
 */

// Anvil sample assets. Loaded via Metro at bundle time.
// Replace these files at `assets/sounds/anvil/*.wav` to swap voices — Metro
// will hash + pick up the new bytes on next bundle (no code change needed).
const ANVIL_SAMPLES = {
  tap: require('../assets/sounds/anvil/tap.wav'),
  clang: require('../assets/sounds/anvil/clang.wav'),
  heavy: require('../assets/sounds/anvil/heavy.wav'),
  error: require('../assets/sounds/anvil/error.wav'),
} as const;
type AnvilVoice = keyof typeof ANVIL_SAMPLES;

// Sound instances are lazy-loaded then reused for the lifetime of the app.
// Reusing the same Sound object means we only decode the WAV once per voice
// and subsequent plays are near-instant.
const soundCache: Partial<Record<AnvilVoice, Audio.Sound>> = {};
const loadingPromises: Partial<Record<AnvilVoice, Promise<Audio.Sound | null>>> = {};

async function getSound(voice: AnvilVoice): Promise<Audio.Sound | null> {
  const cached = soundCache[voice];
  if (cached) return cached;
  if (loadingPromises[voice]) return loadingPromises[voice]!;
  const loadPromise = (async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(ANVIL_SAMPLES[voice], {
        volume: 0.6,
        shouldPlay: false,
      });
      soundCache[voice] = sound;
      return sound;
    } catch {
      // Audio system unavailable (rare — most likely a stripped-down test
      // harness). Fail silent; haptics fallback would mask user intent.
      return null;
    } finally {
      delete loadingPromises[voice];
    }
  })();
  loadingPromises[voice] = loadPromise;
  return loadPromise;
}

async function playAnvil(voice: AnvilVoice) {
  const sound = await getSound(voice);
  if (!sound) return;
  try {
    // Rewind before play — otherwise rapid repeats (e.g. set logging) would
    // ignore the second call because the sound is still at its end position.
    await sound.setPositionAsync(0);
    await sound.playAsync();
  } catch {
    // No-op — audio session may be momentarily unavailable (incoming call,
    // OS interruption). Don't crash the press handler.
  }
}

const noHapticPlatform = Platform.OS === 'web';

function safeHaptic(fn: () => Promise<void>) {
  if (noHapticPlatform) return;
  fn().catch(() => {});
}

function currentMode(): FeedbackMode {
  return useSettings.getState().feedbackMode;
}

// Same-key double-fire dedup. Two `haptic.medium()` calls within 120 ms
// (commonly caused by a Button that fires its own haptic + a parent onPress
// that also calls haptic.X()) collapse into one. The window is short enough
// that intentional rapid feedback (e.g. rest-tick → success on completion)
// still plays both, but long enough to swallow the microsecond-apart doubles
// that produced the "anvil sound playing twice" complaint.
const DEDUP_MS = 120;
const lastDispatchAt: Record<string, number> = {};

function shouldFire(key: string): boolean {
  const now = Date.now();
  const last = lastDispatchAt[key] ?? 0;
  if (now - last < DEDUP_MS) return false;
  lastDispatchAt[key] = now;
  return true;
}

function dispatch(key: string, hapticFn: () => Promise<void>, voice: AnvilVoice) {
  if (!shouldFire(key)) return;
  const mode = currentMode();
  if (mode === 'silent') return;
  if (mode === 'anvil') {
    void playAnvil(voice);
    return;
  }
  safeHaptic(hapticFn);
}

export const haptic = {
  light: () => dispatch('light', () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 'tap'),
  medium: () => dispatch('medium', () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 'clang'),
  heavy: () => dispatch('heavy', () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 'heavy'),
  success: () => dispatch('success', () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 'clang'),
  warning: () => dispatch('warning', () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning), 'error'),
  error: () => dispatch('error', () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error), 'error'),
  selection: () => dispatch('selection', () => Haptics.selectionAsync(), 'tap'),
};
