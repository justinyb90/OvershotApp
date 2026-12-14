import { Redirect, router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { reactionFor } from '@/lib/reaction';
import { formatPoints, formatSeconds } from '@/lib/scoring';
import { useRound } from '@/state/round';
import { colors, fonts, radius, shadow } from '@/theme';

export default function Reveal() {
  const round = useRound();
  const { question, result } = round;
  if (!question || !result) return <Redirect href="/" />;

  const range = question.max - question.min;
  const pct = (n: number) => `${((n - question.min) / range) * 100}%` as const;
  const answered = result.status === 'answered';
  const reaction = reactionFor(answered ? (result.score.offBy * 100) / range : null);

  const headline = !answered ? (
    <>
      The clock ran out, so today counts as a <Text style={{ color: colors.primary }}>miss</Text>.
    </>
  ) : result.score.direction === 'exact' ? (
    <>
      You hit the <Text style={{ color: colors.answer }}>exact number</Text>.
    </>
  ) : (
    <>
      You {result.score.direction === 'over' ? 'overshot' : 'undershot'} by{' '}
      <Text style={{ color: colors.primary }}>
        {formatPoints(result.score.offBy)} {result.score.offBy === 1 ? 'point' : 'points'}
      </Text>
      .
    </>
  );

  const playAgain = () => {
    round.reset();
    // Pop back to the existing home screen instead of stacking a second one.
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  return (
    <Screen style={{ gap: 18 }}>
      <View style={styles.top}>
        <View style={styles.pill}>
          <Text style={styles.pillText}>Question #{question.number}</Text>
        </View>
      </View>

      <View style={styles.reaction}>
        <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
        <Text style={styles.reactionLabel}>{reaction.label}</Text>
      </View>

      <Text style={styles.headline} accessibilityRole="header">
        {headline}
      </Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.chip, { backgroundColor: colors.answerSoft }]}>
            <Text style={styles.chipLabel}>Real number</Text>
            <Text style={[styles.num, { color: colors.answer }]}>
              {formatPoints(question.answer)}
              {question.unit}
            </Text>
          </View>
          <View style={[styles.chip, { backgroundColor: colors.primarySoft }]}>
            <Text style={styles.chipLabel}>Your guess</Text>
            <Text style={[styles.num, { color: answered ? colors.primary : colors.muted }]}>
              {answered ? `${result.guess}${question.unit}` : '❌'}
            </Text>
          </View>
        </View>
        <View style={styles.track}>
          <View style={[styles.actualFill, { width: pct(question.answer) }]} />
          {answered && <View style={[styles.guessMark, { left: pct(result.guess) }]} />}
        </View>
        <View style={styles.scale}>
          <Text style={styles.scaleText}>
            {question.min}
            {question.unit}
          </Text>
          <Text style={styles.scaleText}>
            {question.max}
            {question.unit}
          </Text>
        </View>
      </View>

      <View style={styles.stats}>
        <Stat label="Score" value={answered ? `${result.score.score}` : '0'} />
        <Stat label="Speed" value={answered ? formatSeconds(result.seconds) : '–'} />
        <Stat label="Speed bonus" value={answered ? `+${result.score.bonus}` : '–'} />
      </View>

      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openURL(question.sourceUrl)}
        style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={styles.source}>
          Source: {question.sourceName}, {question.dataYear}. <Text style={styles.sourceLink}>View source</Text>
        </Text>
      </Pressable>

      <View style={{ marginTop: 'auto', gap: 10 }}>
        <Button label="Play again" variant="secondary" onPress={playAgain} />
        <Text style={styles.note}>Test build: replays are only here until daily questions arrive.</Text>
      </View>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row' },
  pill: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  pillText: { fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.primaryDeep },
  reaction: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reactionEmoji: { fontSize: 40 },
  reactionLabel: { fontFamily: fonts.displayBold, fontSize: 34, color: colors.text },
  headline: { fontFamily: fonts.display, fontSize: 24, lineHeight: 31, color: colors.text, marginTop: -8 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, gap: 14, ...shadow },
  row: { flexDirection: 'row', gap: 10 },
  chip: { flex: 1, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14, gap: 2 },
  chipLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.text },
  num: { fontFamily: fonts.displayBold, fontSize: 32 },
  track: { height: 14, backgroundColor: colors.track, borderRadius: 7, marginTop: 6 },
  actualFill: { position: 'absolute', left: 0, top: 0, height: 14, backgroundColor: colors.answerBar, borderRadius: 7 },
  guessMark: {
    position: 'absolute',
    top: -6,
    width: 26,
    height: 26,
    marginLeft: -13,
    borderRadius: 13,
    backgroundColor: colors.surface,
    borderWidth: 5,
    borderColor: colors.primary,
  },
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -4 },
  scaleText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.muted },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: 12, alignItems: 'center', gap: 0, ...shadow },
  statValue: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.text },
  statLabel: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.muted },
  source: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  sourceLink: { fontFamily: fonts.bodyBold, color: colors.primary, textDecorationLine: 'underline' },
  note: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center' },
});
