import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useSettings } from './settings';

/**
 * Centralized haptic feedback.
 *
 * - No-ops on web (no native engine).
 * - No-ops when the user has disabled haptics in Settings → You → Haptics.
 * - Failures are swallowed so a missing Taptic engine never crashes a press
 *   handler.
 *
 * Read the enabled flag via useSettings.getState() to keep this file usable
 * from non-React code (event handlers, plain functions).
 */

const noPlatformSupport = Platform.OS === 'web';
const isEnabled = () => useSettings.getState().hapticsEnabled;

function safeImpact(style: Haptics.ImpactFeedbackStyle) {
  if (noPlatformSupport || !isEnabled()) return;
  Haptics.impactAsync(style).catch(() => {});
}

function safeNotify(type: Haptics.NotificationFeedbackType) {
  if (noPlatformSupport || !isEnabled()) return;
  Haptics.notificationAsync(type).catch(() => {});
}

function safeSelection() {
  if (noPlatformSupport || !isEnabled()) return;
  Haptics.selectionAsync().catch(() => {});
}

export const haptic = {
  light: () => safeImpact(Haptics.ImpactFeedbackStyle.Light),
  medium: () => safeImpact(Haptics.ImpactFeedbackStyle.Medium),
  heavy: () => safeImpact(Haptics.ImpactFeedbackStyle.Heavy),
  success: () => safeNotify(Haptics.NotificationFeedbackType.Success),
  warning: () => safeNotify(Haptics.NotificationFeedbackType.Warning),
  error: () => safeNotify(Haptics.NotificationFeedbackType.Error),
  selection: safeSelection,
};
