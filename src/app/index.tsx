import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { TAGLINE } from '@/copy';
import { ANSWER_WINDOW_SECONDS } from '@/lib/scoring';
import { useRound } from '@/state/round';
import { colors, fonts } from '@/theme';

export default function Home() {
  const round = useRound();

  const onReady = () => {
    round.start();
    router.push('/question');
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Logo />
      </View>

      <View style={styles.hero}>
        <Text style={styles.tagline} accessibilityRole="header">
          {TAGLINE.setup} <Text style={{ color: colors.amber }}>{TAGLINE.punch}</Text>
        </Text>
        <Text style={styles.sub}>
          One question a day. {ANSWER_WINDOW_SECONDS} seconds to answer. No googling, no second chances.
        </Text>
      </View>

      <View style={styles.cta}>
        <Button label="I'm ready" onPress={onReady} />
        <Text style={styles.rule}>{ANSWER_WINDOW_SECONDS} seconds. Stay in the app.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 },
  hero: { flexGrow: 1, justifyContent: 'center', gap: 18 },
  tagline: { fontFamily: fonts.heading, fontSize: 52, lineHeight: 54, letterSpacing: -1.5, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.muted },
  cta: { gap: 12 },
  rule: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center' },
});
