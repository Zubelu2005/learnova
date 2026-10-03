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

import { startAccount, syncAccount } from '@/data/account';
import { hasUnsaved, hydrate, persistNow, useAppState, waitingToSync } from '@/data/store';
import { loadTheme, useColors, useIsDark } from '@/theme/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  const [hydrated, setHydrated] = useState(false);
  const [themeLoaded, setThemeLoaded] = useState(false);
  const ready = (fontsLoaded || !!fontError) && hydrated && themeLoaded;
  const colors = useColors();
  const dark = useIsDark();

  useEffect(() => {
    // The saved data is read first. The account (if any) is picked up after
    // that without holding up the app, because it may need the internet.
    hydrate().finally(() => {
      setHydrated(true);
      startAccount().catch(() => {});
    });
    // The light or dark choice is read before the first screen shows, so
    // the app doesn't open in one theme and flip to the other.
    loadTheme().finally(() => setThemeLoaded(true));
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Save straight away when the app goes to the background; sync when it
  // comes back.
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (next) => {
      if (next === 'background' || next === 'inactive') persistNow();
      if (next === 'active') void syncAccount();
    });
    return () => sub.remove();
  }, []);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SyncWhenNeeded />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.ground },
          // The new screen glides in over the old one, which eases back a
          // little (Android; the iPhone already moves this way).
          animation: 'ios_from_right',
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

// Sends new answers, and changes to the student's setup, a couple of
// seconds after they're saved, and fetches saved history after signing in.
// While any of that is still waiting (no connection), it tries again every
// half minute. Does nothing until the student has an account.
function SyncWhenNeeded() {
  const state = useAppState();
  const signedIn = !!state.accountId;
  const work = hasUnsaved(state) || !state.historyPulled;
  const pending = waitingToSync(state);
  useEffect(() => {
    if (!signedIn || !work) return;
    const soon = setTimeout(() => void syncAccount(), 2000);
    const later = setInterval(() => void syncAccount(), 30000);
    return () => {
      clearTimeout(soon);
      clearInterval(later);
    };
  }, [signedIn, work, pending, state.profileDirty]);
  return null;
}
