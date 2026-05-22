import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Display } from './Text';
import { useColors } from '@/design/theme';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { haptic } from '@/lib/haptics';

type Props = {
  /** When true, the flash plays once. Caller flips this back to false in
   *  an onAnimationEnd-ish way (use the `onDone` callback). */
  visible: boolean;
  /** Headline text shown front-and-center. Defaults to "NEW PR". */
  label?: string;
  /** Called once the flash animation finishes so the parent can reset
   *  `visible`. */
  onDone?: () => void;
};

/**
 * Full-bleed brutalist PR celebration overlay. Renders nothing when not
 * visible. Slides in, holds for ~700ms, fades out. Total duration ~1.4s.
 *
 * When the user has Reduce Motion enabled, the animation is replaced with
 * a brief static stamp (held ~900 ms with no fade) to avoid the vestibular
 * trigger of a full-bleed accent flash.
 *
 * The overlay is exposed to screen readers via assertive live region so
 * TalkBack / VoiceOver announce the PR even though it's pointer-inert.
 */
export function PrFlash({ visible, label = 'NEW PR', onDone }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const colors = useColors();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;

    // Fire the celebration feedback exactly once with the visual flash so
    // there's no race between Log-set's button press haptic and a separate
    // success haptic timed via setTimeout — the previous pattern stacked
    // two anvil voices on the same press.
    haptic.success();

    if (reduceMotion) {
      opacity.setValue(1);
      const t = setTimeout(() => {
        opacity.setValue(0);
        if (onDone) onDone();
      }, 900);
      return () => clearTimeout(t);
    }

    opacity.setValue(0);
    const seq = Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.delay(1100),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }),
    ]);
    seq.start(({ finished }) => {
      if (finished && onDone) onDone();
    });
    return () => {
      seq.stop();
    };
    // We intentionally exclude `onDone` from deps — its identity isn't
    // stable in many parent components and would otherwise restart the
    // animation on every parent re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, opacity, reduceMotion]);

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      accessibilityLabel={`Personal record: ${label}`}
      style={[
        StyleSheet.absoluteFillObject,
        styles.container,
        { opacity, backgroundColor: colors.accent },
      ]}
    >
      <View style={styles.inner}>
        <Display
          style={{
            color: colors.bg,
            fontSize: 96,
            lineHeight: 96,
            letterSpacing: -2,
          }}
        >
          {label}
        </Display>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
