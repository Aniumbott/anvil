import { Redirect } from 'expo-router';
import { useOnboarding } from '@/lib/store/onboarding';

/**
 * Entry-point redirect.
 *
 * - Waits for the persisted onboarding store to rehydrate before deciding
 *   where to send the user. Without this guard a returning user would
 *   briefly redirect to /onboarding before the rehydrated `completed`
 *   flag flips the redirect back to /train — visible as a flash.
 * - First-launch (no persisted state) lands on /onboarding.
 * - Returning user lands on /(tabs)/train.
 */
export default function Index() {
  const completed = useOnboarding((s) => s.completed);
  const hasHydrated = useOnboarding((s) => s._hasHydrated);

  if (!hasHydrated) return null;
  return <Redirect href={completed ? '/(tabs)/train' : '/onboarding'} />;
}
