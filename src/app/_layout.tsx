import {
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { supabaseConfigured } from '@/lib/supabase';
import { AuthProvider, useAuth } from '@/state/auth';
import { RoundProvider } from '@/state/round';
import { colors, fonts } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!loaded && !error) return null;
  if (!supabaseConfigured) return <NotConfigured />;

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <PerPlayer />
    </AuthProvider>
  );
}

/** A fresh round and navigation stack for each player, so switching from a guest to an account never mixes them. */
function PerPlayer() {
  const { session } = useAuth();
  return (
    <RoundProvider key={session?.user.id ?? 'signed-out'}>
      <Routes />
    </RoundProvider>
  );
}

function Routes() {
  const { session, isGuest, displayName, showSignIn } = useAuth();
  const checking = session === undefined || (session !== null && displayName === undefined);

  useEffect(() => {
    if (!checking) SplashScreen.hideAsync();
  }, [checking]);

  if (checking) return null;

  const signedIn = session !== null;
  const hasProfile = signedIn && displayName !== null;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade',
      }}>
      {/* The first screen whose guard passes is where each player lands, so home comes first. */}
      <Stack.Protected guard={hasProfile}>
        <Stack.Screen name="index" />
        {/* No swipe-back mid-question or from the reveal: one honest attempt. */}
        <Stack.Screen name="question" options={{ gestureEnabled: false }} />
        <Stack.Screen name="reveal" options={{ gestureEnabled: false }} />
        <Stack.Screen name="score" />
        {/* Guests add an email here. Stays reachable while the email links, then shows "You're all set". */}
        <Stack.Screen name="account" />
      </Stack.Protected>
      {/* Signed out: "Play now" (no account needed), or sign in. Only one is open at a time, so the app always
          lands on the right one. */}
      <Stack.Protected guard={!signedIn && !showSignIn}>
        <Stack.Screen name="welcome" />
      </Stack.Protected>
      {/* Guests can also sign in to an existing account, from the account screen. */}
      <Stack.Protected guard={(!signedIn && showSignIn) || (hasProfile && isGuest)}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !hasProfile}>
        <Stack.Screen name="profile" />
      </Stack.Protected>
    </Stack>
  );
}

/** Shown when .env is missing, instead of a crash. */
function NotConfigured() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <View style={styles.missing}>
      <Text style={styles.title}>Almost there</Text>
      <Text style={styles.body}>
        The app can’t find its Supabase settings. In the OvershotApp folder, copy .env.example to .env, then stop and
        restart npx expo start.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: 32, gap: 12 },
  title: { fontFamily: fonts.displayBold, fontSize: 28, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.muted },
});
