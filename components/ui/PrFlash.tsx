import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Display } from './Text';
import { useColors } from '@/design/theme';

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
 */
export function PrFlash({ visible, label = 'NEW PR', onDone }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const colors = useColors();

  useEffect(() => {
    if (!visible) return;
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
  }, [visible, opacity]);

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="none"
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
