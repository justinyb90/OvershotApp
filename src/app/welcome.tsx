import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { CheckBox } from '@/components/check-box';
import { Logo } from '@/components/logo';
import { Message } from '@/components/message';
import { Screen } from '@/components/screen';
import { TAGLINE } from '@/copy';
import { useAuth } from '@/state/auth';
import { colors, fonts } from '@/theme';

/** First launch: play straight away with no account, or sign in to an existing one (CLAUDE.md section 4, item 7). */
export default function Welcome() {
  const { playAsGuest, guestError, setShowSignIn } = useAuth();
  const [over13, setOver13] = useState(false);
  const [busy, setBusy] = useState(false);

  const play = async () => {
    setBusy(true);
    // On success the app moves to the home screen by itself; on failure guestError explains why.
    await playAsGuest();
    setBusy(false);
  };

  return (
    <Screen>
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
          One question a day about the world around you. Guess the number, then see how close you got.
        </Text>
      </View>

      <View style={styles.form}>
        <CheckBox checked={over13} onChange={setOver13} label="I’m 13 or older" />
        <Button label={busy ? 'One moment…' : 'Play now'} onPress={play} disabled={!over13 || busy} />
        <Text style={styles.note}>No account needed. You can add one later to keep your streak.</Text>
        {guestError && <Message tone="warn">{guestError}</Message>}
        <Pressable accessibilityRole="button" onPress={() => setShowSignIn(true)} style={styles.link}>
          <Text style={styles.linkText}>Have an account? Sign in</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 40, justifyContent: 'center' },
  hero: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  tagline: { fontFamily: fonts.displayBold, fontSize: 44, lineHeight: 50, letterSpacing: -1.1, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.muted },
  form: { gap: 14 },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.muted, textAlign: 'center' },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.muted, textDecorationLine: 'underline' },
});
