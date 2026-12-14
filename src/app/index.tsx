import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';
import { TAGLINE } from '@/copy';
import { ANSWER_WINDOW_SECONDS } from '@/lib/scoring';
import { useRound } from '@/state/round';
import { colors, fonts, radius, shadow } from '@/theme';

const STEPS = [
  { emoji: '👀', title: 'Read', body: 'One question a day' },
  { emoji: '👆', title: 'Slide', body: `${ANSWER_WINDOW_SECONDS} seconds to answer` },
  { emoji: '🎯', title: 'See', body: 'How close you got' },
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
        </Text>
        <View style={styles.highlight}>
          <Text style={styles.tagline}>{TAGLINE.punch}</Text>
        </View>
        <Text style={styles.sub}>A quick daily guess about the world around you. See how close you get.</Text>
      </View>

      <View style={styles.steps}>
        {STEPS.map((s) => (
          <View key={s.title} style={styles.step}>
            <Text style={styles.stepEmoji}>{s.emoji}</Text>
            <Text style={styles.stepTitle}>{s.title}</Text>
            <Text style={styles.stepBody}>{s.body}</Text>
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
  hero: { flexGrow: 1, justifyContent: 'center', alignItems: 'flex-start', gap: 6 },
  tagline: { fontFamily: fonts.displayBold, fontSize: 48, lineHeight: 56, color: colors.text },
  highlight: {
    backgroundColor: colors.sun,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    transform: [{ rotate: '-2deg' }],
    marginTop: 4,
  },
  sub: { fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.muted, marginTop: 14 },
  steps: { flexDirection: 'row', gap: 10 },
  step: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 2,
    ...shadow,
  },
  stepEmoji: { fontSize: 26, marginBottom: 4 },
  stepTitle: { fontFamily: fonts.display, fontSize: 17, color: colors.text },
  stepBody: { fontFamily: fonts.body, fontSize: 13, lineHeight: 17, color: colors.muted, textAlign: 'center' },
  cta: { gap: 12 },
  rule: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.muted, textAlign: 'center' },
});
