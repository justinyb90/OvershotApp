import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { TAGLINE } from '@/copy';
import { ANSWER_WINDOW_SECONDS } from '@/lib/scoring';
import { useRound } from '@/state/round';
import { colors, fonts, radius, shadow } from '@/theme';

const FACTS = [
  { value: '1', label: 'question a day' },
  { value: `${ANSWER_WINDOW_SECONDS}s`, label: 'to answer' },
  { value: '1', label: 'try' },
];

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
          {TAGLINE.setup}
          {'\n'}
          <Text style={{ color: colors.primary }}>{TAGLINE.punch}</Text>
        </Text>
        <Text style={styles.sub}>A quick daily guess about the world around you. See how close you get.</Text>
      </View>

      <View style={styles.card}>
        {FACTS.map((f, i) => (
          <View key={f.label} style={[styles.fact, i > 0 && styles.factDivider]}>
            <Text style={styles.factValue}>{f.value}</Text>
            <Text style={styles.factLabel}>{f.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.cta}>
        <Button label="I'm ready" onPress={onReady} />
        <Text style={styles.rule}>{ANSWER_WINDOW_SECONDS} seconds. Stay in the app.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 },
  hero: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  tagline: { fontFamily: fonts.displayBold, fontSize: 46, lineHeight: 52, letterSpacing: -1.2, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.muted },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 16,
    ...shadow,
  },
  fact: { flex: 1, alignItems: 'center', gap: 2 },
  factDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  factValue: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text },
  factLabel: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  cta: { gap: 12 },
  rule: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center' },
});
