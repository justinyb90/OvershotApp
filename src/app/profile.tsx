import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Message } from '@/components/message';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { api } from '@/lib/api';
import { useAuth } from '@/state/auth';
import { colors, fonts, minTouch, radius } from '@/theme';

/** First sign-in: pick the name friends will see, and confirm 13+ (CLAUDE.md section 1, rule 7). */
export default function Profile() {
  const { refreshProfile, signOut } = useAuth();
  const [name, setName] = useState('');
  const [over13, setOver13] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = name.trim();
  const canSave = trimmed.length >= 1 && trimmed.length <= 30 && over13 && !busy;

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.saveProfile(trimmed);
      await refreshProfile();
    } catch {
      setError('Couldn’t save that. Check your connection and try again.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <View style={styles.hero}>
          <Text style={styles.title} accessibilityRole="header">
            What should we call you?
          </Text>
          <Text style={styles.sub}>This is the name your friends will see next to your score.</Text>
        </View>

        <View style={styles.form}>
          <TextField
            label="Display name"
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            autoCapitalize="words"
            autoComplete="name"
            maxLength={30}
          />
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: over13 }}
            onPress={() => setOver13((v) => !v)}
            style={styles.check}>
            <View style={[styles.box, over13 && styles.boxOn]}>
              {over13 && <Text style={styles.tick}>✓</Text>}
            </View>
            <Text style={styles.checkText}>I’m 13 or older</Text>
          </Pressable>
          <Button label={busy ? 'Saving…' : 'Continue'} onPress={save} disabled={!canSave} />
          {error && <Message tone="warn">{error}</Message>}
          <Pressable accessibilityRole="button" onPress={signOut} style={styles.link}>
            <Text style={styles.linkText}>Sign out</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, gap: 24 },
  hero: { flexGrow: 1, justifyContent: 'center', gap: 12 },
  title: { fontFamily: fonts.displayBold, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.muted },
  form: { gap: 14 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: minTouch },
  box: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tick: { fontFamily: fonts.bodyHeavy, fontSize: 16, color: colors.onPrimary },
  checkText: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.muted, textDecorationLine: 'underline' },
});
