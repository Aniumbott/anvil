import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { Heading2 } from './Text';
import { Icon } from './Icon';
import { cn } from '@/lib/utils';
import { haptic } from '@/lib/haptics';
import { durations } from '@/design/tokens';

export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Optional max-height as a fraction of screen height (default 0.8). */
  maxHeightFraction?: number;
};

/**
 * Brutalist bottom sheet. Full-bleed surface that slides up from the bottom,
 * with a 2px top border and an X close button. Hard edges, no rounded corners.
 *
 * Used for: workout-builder steps, exercise swap picker, numeric keypad, etc.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  maxHeightFraction = 0.8,
}: BottomSheetProps) {
  const translate = useRef(new Animated.Value(0)).current;
  const overlay = useRef(new Animated.Value(0)).current;
  const screenH = Dimensions.get('window').height;
  const targetH = screenH * maxHeightFraction;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translate, {
          toValue: 1,
          duration: durations.sheetIn,
          useNativeDriver: true,
        }),
        Animated.timing(overlay, {
          toValue: 1,
          duration: durations.sheetIn,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translate, {
          toValue: 0,
          duration: durations.sheetOut,
          useNativeDriver: true,
        }),
        Animated.timing(overlay, {
          toValue: 0,
          duration: durations.sheetOut,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, translate, overlay]);

  const translateY = translate.interpolate({
    inputRange: [0, 1],
    outputRange: [targetH, 0],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      {/* Scrim — taps dismiss */}
      <Animated.View
        pointerEvents={visible ? 'auto' : 'none'}
        className="absolute inset-0"
        style={{
          opacity: overlay.interpolate({ inputRange: [0, 1], outputRange: [0, 0.6] }),
          backgroundColor: '#000',
        }}
      >
        <Pressable
          className="flex-1"
          accessibilityLabel="Close sheet"
          onPress={() => {
            haptic.light();
            onClose();
          }}
        />
      </Animated.View>

      <Animated.View
        className={cn(
          'absolute left-0 right-0 bottom-0',
          'bg-surface dark:bg-d-surface',
          'border-t-2 border-fg dark:border-d-border',
        )}
        style={{ transform: [{ translateY }], maxHeight: targetH }}
      >
        <SafeAreaView edges={['bottom']} className="flex-1">
          <View className="flex-row items-center justify-between px-5 py-4 border-b-2 border-fg dark:border-d-border">
            {title ? <Heading2>{title}</Heading2> : <View />}
            <Pressable
              onPress={() => {
                haptic.light();
                onClose();
              }}
              accessibilityLabel="Close"
              accessibilityRole="button"
              className="p-1"
            >
              <Icon icon={X} size={24} />
            </Pressable>
          </View>
          <View className="flex-1 px-5 py-4">{children}</View>
        </SafeAreaView>
      </Animated.View>
    </Modal>
  );
}
