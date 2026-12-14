import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Message } from '@/components/message';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { TAGLINE } from '@/copy';
import { supabase } from '@/lib/supabase';
import { colors, fonts } from '@/theme';

const looksLikeEmail = (s: string) => /^\S+@\S+\.\S+$/.test(s.trim());

/** Email sign-in with a 6-digit code (Supabase email OTP). No passwords. */
export default function SignIn() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = async () => {
    setBusy(true);
    setError(null);
    const { error: e } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (e) {
      setError(
        e.status === 429
          ? 'Too many codes requested. Wait a minute and try again.'
          : `Couldn't send the code: ${e.message}`,
      );
      return;
    }
    setCode('');
    setStep('code');
  };

  const verify = async () => {
    setBusy(true);
    setError(null);
    const { error: e } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
    setBusy(false);
    // On success the auth listener moves on to the next screen by itself.
    if (e) setError('That code didn’t work. Check the latest email, or send a new code.');
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <View style={styles.header}>
          <Logo />
        </View>

        <View style={styles.hero}>
          <Text style={styles.tagline} accessibilityRole="header">
            {TAGLINE.setup}
            {'\n'}
            <Text style={{ color: colors.primary }}>{TAGLINE.punch}</Text>
          </Text>
          <Text style={styles.sub}>
            {step === 'email'
              ? 'Sign in with your email. We’ll send you a 6-digit code, no password needed.'
              : `We sent a code to ${email.trim()}. It can take a minute to arrive.`}
          </Text>
        </View>

        <View style={styles.form}>
          {step === 'email' ? (
            <>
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
                returnKeyType="send"
                onSubmitEditing={() => looksLikeEmail(email) && sendCode()}
              />
              <Button
                label={busy ? 'Sending…' : 'Send code'}
                onPress={sendCode}
                disabled={busy || !looksLikeEmail(email)}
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
              <Button label={busy ? 'Checking…' : 'Sign in'} onPress={verify} disabled={busy || code.length < 6} />
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setStep('email');
                  setError(null);
                }}
                style={styles.link}>
                <Text style={styles.linkText}>Use a different email or send a new code</Text>
              </Pressable>
            </>
          )}
          {error && <Message tone="warn">{error}</Message>}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, gap: 24 },
  header: { minHeight: 40, justifyContent: 'center' },
  hero: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  tagline: { fontFamily: fonts.displayBold, fontSize: 40, lineHeight: 46, letterSpacing: -1, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.muted },
  form: { gap: 14 },
  code: { fontSize: 26, letterSpacing: 8, textAlign: 'center' },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.muted, textDecorationLine: 'underline' },
});
