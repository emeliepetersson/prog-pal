import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { AuthProvider, useAuth } from '@/features/auth/auth-provider';

SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { loading, session, role } = useAuth();

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;

  const signedIn = !!session;

  // Guards are the source of truth for who may see what. When a guard flips
  // (sign in, sign out, role found) the router falls back to `index`, which
  // redirects to the right place.
  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />

      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="verify" options={{ title: '' }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && (role === 'none' || role === null)}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && role === 'pt'}>
        <Stack.Screen name="pt/index" options={{ title: 'Mina klienter' }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && role === 'client'}>
        <Stack.Screen name="client/index" options={{ title: 'Min träning' }} />
      </Stack.Protected>

      <Stack.Screen name="status" options={{ title: 'Status', presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <RootStack />
      </AuthProvider>
    </ThemeProvider>
  );
}
