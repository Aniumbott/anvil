import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Tracks the OS-level "Reduce Motion" preference (Android, iOS, web prefers-reduced-motion).
 *
 * Components that play overlays, slides, or other vestibular-trigger animations
 * MUST gate on this hook and either skip the animation or substitute a static
 * fallback. See PrFlash + Toast for usage examples.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (alive) setReduced(v);
      })
      .catch(() => {
        // No-op: assume motion is fine if the platform can't report.
      });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
      if (alive) setReduced(v);
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  return reduced;
}
