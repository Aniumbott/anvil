import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Centralized haptic feedback. No-ops on web. Failures swallowed so a missing
 * Taptic engine never crashes a press handler.
 *
 * Usage:
 *   import { haptic } from '@/lib/haptics';
 *   onPress={() => { haptic.light(); doThing(); }}
 *
 * Conventions:
 *   light    — every Pressable / tab tap / segmented control change
 *   medium   — destructive confirmations, sheet dismiss with unsaved data
 *   heavy    — explicit power-action (start session, log set)
 *   success  — PR detected, session complete, weekly recap landed
 *   warning  — deload prompt, soreness above threshold
 *   error    — failed save, AI rate-limit hit, validation fail
 */
export const haptic = {
  light: () => {
    if (Platform.OS === 'web') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  medium: () => {
    if (Platform.OS === 'web') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  },
  heavy: () => {
    if (Platform.OS === 'web') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  },
  success: () => {
    if (Platform.OS === 'web') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
  warning: () => {
    if (Platform.OS === 'web') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  },
  error: () => {
    if (Platform.OS === 'web') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  },
  selection: () => {
    if (Platform.OS === 'web') return;
    Haptics.selectionAsync().catch(() => {});
  },
};
