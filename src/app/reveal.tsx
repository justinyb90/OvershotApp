import { Redirect, router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { formatPoints, formatSeconds } from '@/lib/scoring';
import { useRound } from '@/state/round';
import { colors, fonts, radius } from '@/theme';

export default function Reveal() {
  const round = useRound();
  const { question, result } = round;
  if (!question || !result) return <Redirect href="/" />;

  const range = question.max - question.min;
  const pct = (n: number) => `${((n - question.min) / range) * 100}%` as const;
  const answered = result.status === 'answered';

  const headline = !answered ? (
    <>
      Time ran out. <Text style={{ color: colors.amber }}>Today is a miss.</Text>
    </>
  ) : result.score.direction === 'exact' ? (
    <>
      <Text style={{ color: colors.mint }}>Dead on.</Text> Your gut nailed it.
    </>
  ) : (
    <>
      You {result.score.direction === 'over' ? 'overshot' : 'undershot'} by{' '}
      <Text style={{ color: colors.amber }}>
        {formatPoints(result.score.offBy)} {result.score.offBy === 1 ? 'point' : 'points'}.
      </Text>
    </>
  );

  const playAgain = () => {
    round.reset();
    // Pop back to the existing home screen instead of stacking a second one.
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  return (
    <Screen style={{ gap: 20 }}>
      <Text style={styles.eyebrow}>Question #{question.number} · Answer</Text>
      <Text style={styles.headline} accessibilityRole="header">
        {headline}
      </Text>

      <View style={styles.card}>
        <View style={styles.track}>
          <View style={[styles.actualFill, { width: pct(question.answer) }]} />
          {answered && <View style={[styles.guessMark, { left: pct(result.guess) }]} />}
        </View>
        <View style={styles.row}>
          <View style={{ gap: 2 }}>
            <Text style={styles.label}>Actual</Text>
            <Text style={[styles.num, { color: colors.mint }]}>
              {formatPoints(question.answer)}
              {question.unit}
            </Text>
          </View>
          <View style={{ gap: 2, alignItems: 'flex-end' }}>
            <Text style={styles.label}>Your gut</Text>
            <Text style={[styles.num, { color: answered ? colors.amber : colors.muted }]}>
              {answered ? `${result.guess}${question.unit}` : '❌'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.stats}>
        <Stat label="Score" value={answered ? `${result.score.score}` : '0'} />
        <Stat label="Speed" value={answered ? formatSeconds(result.seconds) : '—'} />
        <Stat label="Speed bonus" value={answered ? `+${result.score.bonus}` : '—'} />
      </View>

      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openURL(question.sourceUrl)}
        style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={styles.source}>
          Source: {question.sourceName}, {question.dataYear}. <Text style={styles.sourceLink}>View source</Text>
        </Text>
      </Pressable>

      <View style={{ marginTop: 'auto', gap: 12 }}>
        <Button label="Play again" variant="secondary" onPress={playAgain} />
        <Text style={styles.note}>Test build: replays are only here until daily questions arrive.</Text>
      </View>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase', color: colors.muted },
  headline: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 36, letterSpacing: -0.5, color: colors.text },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 18,
    gap: 14,
  },
  track: { height: 10, backgroundColor: colors.border, borderRadius: 5, marginVertical: 5 },
  actualFill: { position: 'absolute', left: 0, top: 0, height: 10, backgroundColor: colors.mint, borderRadius: 5 },
  guessMark: { position: 'absolute', top: -5, width: 4, height: 20, marginLeft: -2, backgroundColor: colors.amber, borderRadius: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  num: { fontFamily: fonts.heading, fontSize: 28 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: 12, gap: 2 },
  statLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  statValue: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  source: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.muted },
  sourceLink: { color: colors.amber, textDecorationLine: 'underline' },
  note: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, textAlign: 'center' },
});
