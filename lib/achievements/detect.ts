import { useEffect } from 'react';
import { useSession } from '@/lib/store/session';
import { useBody } from '@/lib/store/body';
import { useProfile } from '@/lib/store/profile';
import { useCustomExercises } from '@/lib/store/customExercises';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/ui';
import { useAchievements } from '@/lib/store/achievements';
import { haptic } from '@/lib/haptics';
import { ACHIEVEMENTS, type AchievementContext } from './definitions';

/**
 * Mount this hook once at the app root.
 *
 * It subscribes to every store that feeds an achievement predicate, runs
 * the predicates whenever any of them changes, and unlocks anything newly
 * true. Newly-unlocked achievements get a toast + haptic.
 */
export function useAchievementDetection(): void {
  const sessions = useSession((s) => s.history);
  const body = useBody((s) => s);
  const profile = useProfile((s) => s.profile);
  const customCount = useCustomExercises((s) => s.exercises.length);
  const { user: authUser } = useAuth();
  const unlocked = useAchievements((s) => s.unlocked);
  const hasHydrated = useAchievements((s) => s._hasHydrated);
  const unlock = useAchievements((s) => s.unlock);
  const toast = useToast();

  useEffect(() => {
    // Skip until persisted store has loaded — otherwise we'd unlock and
    // toast every already-earned achievement on every cold start.
    if (!hasHydrated) return;

    const ctx: AchievementContext = {
      sessions,
      customExerciseCount: customCount,
      profile,
      body,
      isCloudLinked: Boolean(authUser),
    };

    for (const ach of ACHIEVEMENTS) {
      if (unlocked[ach.id] !== undefined) continue;
      if (!ach.predicate(ctx)) continue;
      unlock(ach.id);
      try {
        haptic.success();
      } catch {
        /* ignore — web / dev */
      }
      toast.show({
        kind: 'success',
        message: `Achievement: ${ach.title}`,
      });
    }
  }, [hasHydrated, sessions, body, profile, customCount, authUser, unlocked, unlock, toast]);
}
