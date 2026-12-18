import { Redirect, router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { reactionFor } from '@/lib/reaction';
import { formatPoints, formatSeconds } from '@/lib/scoring';
import { standingFor } from '@/lib/standing';
import { useRound } from '@/state/round';
import { colors, fonts, radius, shadow } from '@/theme';

export default function Reveal() {
  const round = useRound();
  const { reveal } = round;
  if (!reveal) return <Redirect href="/" />;

  const { question } = reveal;
  const range = question.max - question.min;
  const pct = (n: number) => `${((n - question.min) / range) * 100}%` as const;
  const answered = reveal.status === 'answered' && reveal.guess !== null;
  const guess = reveal.guess ?? 0;
  const offBy = Math.abs(guess - question.answer);
  const direction = guess > question.answer ? 'over' : guess < question.answer ? 'under' : 'exact';
  const reaction = reactionFor(answered ? (offBy * 100) / range : null);
  const standing = standingFor(reveal);

  const headline = !answered ? (
    <>
      The clock ran out, so today counts as a <Text style={{ color: colors.primary }}>miss</Text>.
    </>
  ) : direction === 'exact' ? (
    <>
      You hit the <Text style={{ color: colors.answer }}>exact number</Text>.
    </>
  ) : (
    <>
      You {direction === 'over' ? 'overshot' : 'undershot'} by{' '}
      <Text style={{ color: colors.primary }}>
        {formatPoints(offBy)} {offBy === 1 ? 'point.' : 'points.'}
      </Text>
    </>
  );

  const done = () => {
    round.reset();
    // Pop back to the existing home screen instead of stacking a second one.
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  return (
    <Screen style={{ gap: 16 }}>
      <View style={styles.top}>
        <Text style={styles.eyebrow}>Question #{question.number}</Text>
        <View style={[styles.pill, reaction.tone === 'close' && { backgroundColor: colors.answerSoft }]}>
          <Text style={[styles.pillText, reaction.tone === 'close' && { color: colors.answer }]}>{reaction.label}</Text>
        </View>
      </View>

      <Text style={styles.headline} accessibilityRole="header">
        {headline}
      </Text>

      <View style={styles.card}>
        <Text style={styles.questionText}>{question.text}</Text>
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
              {answered ? `${formatPoints(guess)}${question.unit}` : '❌'}
            </Text>
          </View>
        </View>
        <View style={styles.track}>
          <View style={[styles.actualFill, { width: pct(question.answer) }]} />
          {answered && <View style={[styles.guessMark, { left: pct(guess) }]} />}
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

      {question.hook ? <Text style={styles.hook}>{question.hook}</Text> : null}

      <View style={styles.stats}>
        <Stat label="Score" value={`${reveal.score}`} />
        <Stat label="Speed" value={answered && reveal.seconds !== null ? formatSeconds(reveal.seconds) : '–'} />
        <Stat label={standing?.label ?? 'Rank'} value={standing?.value ?? '–'} />
      </View>

      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openURL(question.source_url)}
        style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={styles.source}>
          Source: {question.source_name}, {question.data_year}. <Text style={styles.sourceLink}>View source</Text>
        </Text>
      </Pressable>

      <View style={{ marginTop: 'auto', gap: 10 }}>
        <Button label="Done" variant="secondary" onPress={done} />
        <Text style={styles.note}>Come back tomorrow for the next question.</Text>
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
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.muted },
  pill: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primaryDeep },
  questionText: { fontFamily: fonts.bodySemiBold, fontSize: 15, lineHeight: 21, color: colors.muted },
  headline: { fontFamily: fonts.displayBold, fontSize: 30, lineHeight: 36, letterSpacing: -0.6, color: colors.text },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 14, ...shadow },
  row: { flexDirection: 'row', gap: 10 },
  chip: { flex: 1, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14, gap: 2 },
  chipLabel: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
  num: { fontFamily: fonts.displayBold, fontSize: 30, letterSpacing: -0.6 },
  track: { height: 8, backgroundColor: colors.track, borderRadius: 4, marginTop: 8 },
  actualFill: { position: 'absolute', left: 0, top: 0, height: 8, backgroundColor: colors.answerBar, borderRadius: 4 },
  guessMark: {
    position: 'absolute',
    top: -7,
    width: 22,
    height: 22,
    marginLeft: -11,
    borderRadius: 11,
    backgroundColor: colors.surface,
    borderWidth: 4,
    borderColor: colors.primary,
  },
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -4 },
  scaleText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.muted },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 12, alignItems: 'center' },
  statValue: { fontFamily: fonts.displayBold, fontSize: 22, letterSpacing: -0.4, color: colors.text },
  statLabel: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center' },
  hook: { fontFamily: fonts.bodySemiBold, fontSize: 15, lineHeight: 21, color: colors.text },
  source: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  sourceLink: { fontFamily: fonts.bodyBold, color: colors.primary, textDecorationLine: 'underline' },
  note: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center' },
});
