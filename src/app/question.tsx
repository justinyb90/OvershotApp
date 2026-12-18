import * as Haptics from 'expo-haptics';
import { Redirect, router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { GuessSlider } from '@/components/guess-slider';
import { Message } from '@/components/message';
import { Screen } from '@/components/screen';
import { TimerRing } from '@/components/timer-ring';
import { formatMultiplier } from '@/lib/scoring';
import { useRound } from '@/state/round';
import { colors, fonts, radius, shadow } from '@/theme';

export default function QuestionScreen() {
  const round = useRound();
  const { attempt, deadline } = round;
  const [guess, setGuess] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sent = useRef(false);

  const windowSeconds = attempt?.answer_window_seconds ?? 15;
  const remaining = deadline === null ? windowSeconds : Math.max(0, (deadline - now) / 1000);
  const expired = remaining <= 0;

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);

  // Sends the answer (or null when time ran out). The server checks the time itself.
  const submit = useCallback(
    async (value: number | null) => {
      if (sent.current) return;
      sent.current = true;
      setSending(true);
      setError(null);
      try {
        await round.lock(value);
        router.replace('/reveal');
      } catch {
        sent.current = false;
        setSending(false);
        setError('Couldn’t send your answer. Check your connection and tap again.');
      }
    },
    [round],
  );

  useEffect(() => {
    if (expired && !sent.current && !error) submit(null);
  }, [expired, error, submit]);

  if (!attempt) return <Redirect href="/" />;
  const { question } = attempt;
  const followup = attempt.position > 0;

  const onLock = () => {
    if (guess === null) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    submit(guess);
  };

  const unit = question.unit;
  const fraction = remaining / windowSeconds;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.pills}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              {followup ? `Follow-up ${attempt.position} of ${attempt.followup_count ?? 2}` : `Question #${question.number}`}
            </Text>
          </View>
          {followup && attempt.multiplier !== undefined ? (
            <View style={[styles.pill, styles.multPill]}>
              <Text style={[styles.pillText, styles.multText]}>{formatMultiplier(attempt.multiplier)}</Text>
            </View>
          ) : null}
        </View>
        <TimerRing secondsLeft={Math.ceil(remaining)} fraction={fraction} />
      </View>
      <View style={styles.card}>
        <Text style={styles.question} accessibilityRole="header">
          {question.text}
        </Text>
      </View>

      <View style={styles.answer}>
        <Text style={[styles.big, guess === null && styles.bigGhost]} accessibilityLiveRegion="polite">
          {guess === null ? '–' : guess}
          {unit}
        </Text>
        <Text style={styles.hint}>Drag to your answer</Text>
        <GuessSlider
          value={guess}
          min={question.min}
          max={question.max}
          onChange={setGuess}
          accessibilityLabel="Your answer"
        />
        <View style={styles.scale}>
          <Text style={styles.scaleText}>
            {question.min}
            {unit}
          </Text>
          <Text style={styles.scaleText}>
            {(question.min + question.max) / 2}
            {unit}
          </Text>
          <Text style={styles.scaleText}>
            {question.max}
            {unit}
          </Text>
        </View>
      </View>

      <View style={styles.cta}>
        {error ? (
          <>
            <Button label="Send again" onPress={() => submit(expired ? null : guess)} disabled={sending} />
            <Message tone="warn">{error}</Message>
          </>
        ) : (
          <>
            <Button
              label={sending ? 'Locking in…' : 'Lock it in'}
              onPress={onLock}
              disabled={guess === null || sending || expired}
            />
            <Text style={styles.rule}>
              {followup ? 'Leaving the app now forfeits this follow-up.' : 'Leaving the app now forfeits today.'}
            </Text>
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pills: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  multPill: { backgroundColor: colors.answerSoft },
  multText: { color: colors.answer },
  pill: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primaryDeep },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 22, ...shadow },
  question: { fontFamily: fonts.display, fontSize: 26, lineHeight: 33, letterSpacing: -0.4, color: colors.text },
  answer: { flexGrow: 1, justifyContent: 'center', gap: 14 },
  big: { fontFamily: fonts.displayBold, fontSize: 80, lineHeight: 88, letterSpacing: -2, color: colors.primary, textAlign: 'center' },
  bigGhost: { color: colors.disabled },
  hint: { fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: 'center' },
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 },
  scaleText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.muted },
  cta: { gap: 12 },
  rule: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center' },
});
