import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Message } from '@/components/message';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { TAGLINE } from '@/copy';
import { looksLikeEmail, SIGN_IN_METHOD } from '@/lib/sign-in-method';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/state/auth';
import { colors, fonts } from '@/theme';

const METHOD = SIGN_IN_METHOD;

export default function SignIn() {
  return METHOD === 'code' ? <CodeSignIn /> : <PasswordSignIn />;
}

/** Email + password. Testing only, until custom SMTP is set up for email codes. */
function PasswordSignIn() {
  const { isGuest } = useAuth();
  const [mode, setMode] = useState<'sign-in' | 'create'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const creating = mode === 'create';
  const canSubmit = looksLikeEmail(email) && password.length >= 6 && !busy;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    const creds = { email: email.trim(), password };
    const { data, error: e } = creating
      ? await supabase.auth.signUp(creds)
      : await supabase.auth.signInWithPassword(creds);
    setBusy(false);
    // On success the auth listener moves on to the next screen by itself.
    if (e) {
      const msg = e.message.toLowerCase();
      setError(
        msg.includes('invalid login')
          ? 'That email and password don’t match. New here? Create an account below.'
          : msg.includes('already registered')
            ? 'That email already has an account. Sign in instead.'
            : msg.includes('not confirmed')
              ? 'This email still needs confirming. Turn off "Confirm email" in Supabase (see the README), then create the account again.'
              : `Couldn’t ${creating ? 'create the account' : 'sign in'}: ${e.message}`,
      );
    } else if (creating && !data.session) {
      setError('Account created, but Supabase wants the email confirmed first. Turn off "Confirm email" in Supabase (see the README).');
    }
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
          <Text style={styles.sub}>{creating ? 'Create your account.' : 'Sign in to your account.'}</Text>
        </View>

        <View style={styles.form}>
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
          <TextField
            label={creating ? 'Password (6+ characters)' : 'Password'}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={creating ? 'new-password' : 'current-password'}
            textContentType={creating ? 'newPassword' : 'password'}
            returnKeyType="go"
            onSubmitEditing={submit}
          />
          <Button
            label={busy ? 'One moment…' : creating ? 'Create account' : 'Sign in'}
            onPress={submit}
            disabled={!canSubmit}
          />
          {/* A guest makes an account from the account screen instead, so their history comes with them. */}
          {!isGuest && (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMode(creating ? 'sign-in' : 'create');
                setError(null);
              }}
              style={styles.link}>
              <Text style={styles.linkText}>{creating ? 'Have an account? Sign in' : 'New here? Create an account'}</Text>
            </Pressable>
          )}
          {error && <Message tone="warn">{error}</Message>}
          <Footer />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

/** Email sign-in with a 6-digit code (Supabase email OTP). No passwords. Needs custom SMTP. */
function CodeSignIn() {
  const { isGuest } = useAuth();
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
      options: { shouldCreateUser: !isGuest },
    });
    setBusy(false);
    if (e) {
      setError(
        e.status === 429
          ? 'Too many codes requested. Wait a minute and try again.'
          : isGuest && e.message.toLowerCase().includes('signups not allowed')
            ? 'No account uses that email yet. Go back and add it to your guest profile instead.'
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
          <Footer />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

/** Way back to playing without an account. Guests are told their guest results stay with the guest. */
function Footer() {
  const { isGuest, setShowSignIn } = useAuth();
  // Signed out, closing sign-in opens the welcome screen; a guest just goes back to the account screen.
  const back = () => (isGuest ? (router.canGoBack() ? router.back() : router.replace('/')) : setShowSignIn(false));
  return (
    <>
      {isGuest && (
        <Message>Signing in switches this phone to that account. What you played as a guest stays with the guest.</Message>
      )}
      <Pressable accessibilityRole="button" onPress={back} style={styles.link}>
        <Text style={styles.linkText}>{isGuest ? 'Back' : 'Play without an account'}</Text>
      </Pressable>
    </>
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
