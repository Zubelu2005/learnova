// Each weight is imported on its own so only these four fonts ship with the
// app (the package's main entry pulls in all fourteen).
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState as RNAppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { hydrate, persistNow, useAppState } from '@/data/store';
import { syncNow } from '@/data/sync';
import { colors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const [hydrated, setHydrated] = useState(false);
  const ready = (fontsLoaded || !!fontError) && hydrated;

  useEffect(() => {
    hydrate().finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Save straight away when the app goes to the background; sync when it
  // comes back.
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (next) => {
      if (next === 'background' || next === 'inactive') persistNow();
      if (next === 'active') syncNow();
    });
    return () => sub.remove();
  }, []);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SyncWhenNeeded />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.ground },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
        <Stack.Screen name="welcome" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="exam/[attemptId]" options={{ gestureEnabled: false, animation: 'fade', contentStyle: { backgroundColor: '#FFFFFF' } }} />
        <Stack.Screen name="results/[attemptId]" options={{ gestureEnabled: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}

// Sends new answers a couple of seconds after they're saved. Does nothing
// until Supabase keys are set and the student is signed in.
function SyncWhenNeeded() {
  const state = useAppState();
  const pending = state.outbox.sessions.length + state.outbox.answers.length;
  useEffect(() => {
    if (pending === 0) return;
    const t = setTimeout(() => {
      syncNow();
    }, 2000);
    return () => clearTimeout(t);
  }, [pending]);
  return null;
}
