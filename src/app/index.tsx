import { Redirect } from 'expo-router';

import { useAuth } from '@/features/auth/auth-provider';

/** Entry point: sends the user to the screen that matches their state. */
export default function Index() {
  const { session, role } = useAuth();

  if (!session) return <Redirect href="/sign-in" />;
  if (role === 'pt') return <Redirect href="/pt" />;
  if (role === 'client') return <Redirect href="/client" />;
  return <Redirect href="/onboarding" />;
}
