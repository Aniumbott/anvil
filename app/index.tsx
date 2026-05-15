import { Redirect } from 'expo-router';
import { useOnboarding } from '@/lib/store/onboarding';

export default function Index() {
  const completed = useOnboarding((s) => s.completed);
  return <Redirect href={completed ? '/(tabs)/train' : '/onboarding'} />;
}
