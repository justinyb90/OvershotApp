import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Message } from '@/components/message';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { api } from '@/lib/api';
import { looksLikeEmail, SIGN_IN_METHOD } from '@/lib/sign-in-method';
import { supabase } from '@/lib/supabase';
import { GUEST_NAME, useAuth } from '@/state/auth';
import { colors, fonts } from '@/theme';

/**
 * A guest adds an email (and a password while testing) to keep their streak and history (CLAUDE.md section 4, item 7).
 * This links the email to the same Supabase user, so every attempt they've played stays theirs.
 * https://supabase.com/docs/guides/auth/auth-anonymous/convert
 */
export default function Account() {
  const { session, isGuest, displayName, refreshProfile } = useAuth();
  const [name, setName] = useState(displayName && displayName !== GUEST_NAME ? displayName : '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'form' | 'code'>('form');
  const [busy, setBusy] = useState(false);
  // Once the player starts, stay on the form even if the email links before the password does.
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usingCode = SIGN_IN_METHOD === 'code';
  const trimmedName = name.trim();
  const canSubmit =
    trimmedName.length >= 1 &&
    trimmedName.length <= 30 &&
    looksLikeEmail(email) &&
    (usingCode || password.length >= 6) &&
    !busy;

  const done = async () => {
    // The access token still says "anonymous" until it's refreshed.
    await supabase.auth.refreshSession();
    await refreshProfile();
    router.replace('/');
  };

  const fail = (e: unknown) => {
    const err = e as { code?: string; message?: string };
    const msg = (err.message ?? '').toLowerCase();
    setError(
      err.code === 'email_exists' || msg.includes('already been registered')
        ? 'That email already has an account. Sign in to it instead (your guest results stay with the guest), or use another email.'
        : err.code === 'over_email_send_rate_limit' || msg.includes('rate limit')
          ? 'Too many emails sent. Wait a minute and try again.'
          : `Couldn’t save that: ${err.message ?? 'check your connection and try again.'}`,
    );
  };

  const submit = async () => {
    if (!canSubmit) return;
    setStarted(true);
    setBusy(true);
    setError(null);
    try {
      await api.saveProfile(trimmedName);
      const linkedEmail = session?.user.email;
      // Skip the email step on a retry where it already went through.
      if (!linkedEmail) {
        const { error: e } = await supabase.auth.updateUser({ email: email.trim() });
        if (e) throw e;
      }
      if (usingCode) {
        // With "Confirm email" on, Supabase emails a 6-digit code; the player stays a guest until it's entered.
        setCode('');
        setStep('code');
        setBusy(false);
        return;
      }
      // With "Confirm email" off the email links at once, and only then can a password be set.
      const { error: e } = await supabase.auth.updateUser({ password });
      if (e) throw e;
      await done();
    } catch (e) {
      fail(e);
      setBusy(false);
    }
  };

  const verify = async () => {
    setBusy(true);
    setError(null);
    const { error: e } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email_change' });
    if (e) {
      setError('That code didn’t work. Check the latest email, or go back and send a new one.');
      setBusy(false);
      return;
    }
    await done();
  };

  if (!isGuest && !started) {
    return (
      <Screen>
        <View style={styles.hero}>
          <Text style={styles.title} accessibilityRole="header">
            You’re all set
          </Text>
          <Text style={styles.sub}>Signed in as {session?.user.email}. Your streak is saved to your account.</Text>
        </View>
        <Button label="Back to today" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Text style={styles.title} accessibilityRole="header">
              Keep your streak
            </Text>
            <Text style={styles.sub}>
              {step === 'form'
                ? 'Add your email so your streak and results are saved, even if you switch phones. Everything you’ve played so far comes with you.'
                : `We sent a 6-digit code to ${email.trim()}. It can take a minute to arrive.`}
            </Text>
          </View>

          <View style={styles.form}>
            {step === 'form' ? (
              <>
                <TextField
                  label="Display name"
                  value={name}
                  onChangeText={setName}
                  placeholder="The name friends will see"
                  autoCapitalize="words"
                  autoComplete="name"
                  maxLength={30}
                />
                <TextField
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  keyboardType="email-address"
                  textContentType="emailAddress"
                />
                {!usingCode && (
                  <TextField
                    label="Password (6+ characters)"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="go"
                    onSubmitEditing={submit}
                  />
                )}
                <Button
                  label={busy ? 'Saving…' : usingCode ? 'Send code' : 'Save my progress'}
                  onPress={submit}
                  disabled={!canSubmit}
                />
              </>
            ) : (
              <>
                <TextField
                  label="6-digit code"
                  value={code}
                  onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
                  placeholder="123456"
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                  maxLength={8}
                  style={styles.code}
                  onSubmitEditing={() => code.length >= 6 && verify()}
                />
                <Button label={busy ? 'Checking…' : 'Confirm'} onPress={verify} disabled={busy || code.length < 6} />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setStep('form');
                    setError(null);
                  }}
                  style={styles.link}>
                  <Text style={styles.linkText}>Use a different email or send a new code</Text>
                </Pressable>
              </>
            )}
            {error && <Message tone="warn">{error}</Message>}
            <Pressable accessibilityRole="button" onPress={() => router.push('/sign-in')} style={styles.link}>
              <Text style={styles.linkText}>Already have an account? Sign in</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              style={styles.link}>
              <Text style={styles.linkText}>Not now</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { flexGrow: 1, gap: 24 },
  hero: { flexGrow: 1, justifyContent: 'center', gap: 12 },
  title: { fontFamily: fonts.displayBold, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.muted },
  form: { gap: 14 },
  code: { fontSize: 26, letterSpacing: 8, textAlign: 'center' },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.muted, textDecorationLine: 'underline' },
});
