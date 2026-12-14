import * as Haptics from 'expo-haptics';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { GutSlider } from '@/components/gut-slider';
import { Screen } from '@/components/screen';
import { TimerRing } from '@/components/timer-ring';
import { ANSWER_WINDOW_SECONDS } from '@/lib/scoring';
import { useRound } from '@/state/round';
import { colors, fonts } from '@/theme';

export default function QuestionScreen() {
  const round = useRound();
  const { question, startedAt, result } = round;
  const [guess, setGuess] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const elapsed = startedAt === null ? 0 : (now - startedAt) / 1000;
  const remaining = Math.max(0, ANSWER_WINDOW_SECONDS - elapsed);
  const expired = remaining <= 0;

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (expired && !result) {
      round.timeOut();
      router.replace('/reveal');
    }
  }, [expired, result, round]);

  if (!question || startedAt === null) return <Redirect href="/" />;

  const onLock = () => {
    if (guess === null) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    round.lock(guess);
    router.replace('/reveal');
  };

  const fraction = remaining / ANSWER_WINDOW_SECONDS;

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Question #{question.number}</Text>
        <TimerRing secondsLeft={Math.ceil(remaining)} fraction={fraction} />
      </View>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${fraction * 100}%` }]} />
      </View>

      <Text style={styles.question} accessibilityRole="header">
        {question.text}
      </Text>

      <View style={styles.answer}>
        <Text style={[styles.big, guess === null && styles.bigGhost]} accessibilityLiveRegion="polite">
          {guess === null ? '–' : guess}
          {question.unit}
        </Text>
        <Text style={styles.hint}>Drag to your gut answer</Text>
        <GutSlider
          value={guess}
          min={question.min}
          max={question.max}
          onChange={setGuess}
          accessibilityLabel="Your gut answer"
        />
        <View style={styles.scale}>
          <Text style={styles.scaleText}>{question.min}{question.unit}</Text>
          <Text style={styles.scaleText}>{(question.min + question.max) / 2}{question.unit}</Text>
          <Text style={styles.scaleText}>{question.max}{question.unit}</Text>
        </View>
      </View>

      <View style={styles.cta}>
        <Button label="Lock it in" onPress={onLock} disabled={guess === null} />
        <Text style={styles.rule}>Leaving the app now forfeits today.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase', color: colors.muted },
  bar: { height: 6, backgroundColor: colors.surface, borderRadius: 3, overflow: 'hidden', marginTop: -12 },
  barFill: { height: 6, backgroundColor: colors.amber },
  question: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 37, letterSpacing: -0.5, color: colors.text },
  answer: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  big: { fontFamily: fonts.heading, fontSize: 88, lineHeight: 92, color: colors.amber, textAlign: 'center' },
  bigGhost: { color: colors.disabled },
  hint: { fontFamily: fonts.body, fontSize: 14, color: colors.muted, textAlign: 'center' },
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8 },
  scaleText: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  cta: { gap: 12 },
  rule: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center' },
});

