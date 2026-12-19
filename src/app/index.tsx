import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { Message } from '@/components/message';
import { Screen } from '@/components/screen';
import { TAGLINE } from '@/copy';
import { api, GameError, type Today } from '@/lib/api';
import { followupsLeft, nextFollowup } from '@/lib/day';
import { formatCountdown } from '@/lib/standing';
import { useAuth } from '@/state/auth';
import { useRound } from '@/state/round';
import { colors, fonts, radius, shadow } from '@/theme';

export default function Home() {
  const { displayName, isGuest, signOut } = useAuth();
  const round = useRound();
  const [today, setToday] = useState<Today | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = useCallback((r: Awaited<ReturnType<typeof fetchToday>>) => {
    if (r.today) setToday(r.today);
    setLoadError(r.error);
  }, []);
  const load = useCallback(async () => apply(await fetchToday()), [apply]);

  // Load when the screen first appears, and again whenever it comes back into focus.
  useEffect(() => {
    let live = true;
    fetchToday().then((r) => live && apply(r));
    return () => {
      live = false;
    };
  }, [apply]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onReady = async () => {
    setBusy(true);
    setError(null);
    try {
      await round.start();
      router.push('/question');
    } catch (e) {
      if (e instanceof GameError && (e.code === 'already_played' || e.code === 'no_question_today')) {
        await load();
      } else {
        setError('Couldn’t start. Check your connection and try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  const seeResult = async () => {
    setBusy(true);
    setError(null);
    try {
      await round.loadReveal();
      router.push('/reveal');
    } catch {
      setError('Couldn’t load your result. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const keepGoing = async (position: number) => {
    setBusy(true);
    setError(null);
    try {
      await round.startFollowup(position);
      router.push('/question');
    } catch {
      await load();
      setError('Couldn’t start the follow-up. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const onSignOut = async () => {
    round.reset();
    await signOut();
  };

  const finished = today?.attempt_status && today.attempt_status !== 'in_progress';
  const missed = today?.attempt_status === 'timed_out' || today?.attempt_status === 'forfeited';
  const next = today ? nextFollowup(today.day) : null;
  const left = today ? followupsLeft(today.day) : 0;
  const hasFollowups = (today?.day.followup_count ?? 0) > 0;

  return (
    <Screen>
      <View style={styles.header}>
        <Logo />
        {/* Signing a guest out would lose their streak, so guests get the account screen instead. */}
        <Pressable
          accessibilityRole="button"
          onPress={isGuest ? () => router.push('/account') : onSignOut}
          hitSlop={8}
          style={styles.signOut}>
          <Text style={styles.signOutText}>{isGuest ? 'Save progress' : 'Sign out'}</Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        {displayName && !isGuest ? <Text style={styles.hi}>Hi, {displayName}</Text> : null}
        <Text style={styles.tagline} accessibilityRole="header">
          {TAGLINE.setup}
          {'\n'}
          <Text style={{ color: colors.primary }}>{TAGLINE.punch}</Text>
        </Text>
        <Text style={styles.sub}>A quick daily guess about the world around you. See how close you get.</Text>
      </View>

      {!today ? (
        <View style={styles.cta}>
          {loadError ? (
            <>
              <Message tone="warn">{`Couldn’t load today’s question. (${loadError})`}</Message>
              <Button label="Try again" variant="secondary" onPress={load} />
            </>
          ) : (
            <ActivityIndicator color={colors.primary} accessibilityLabel="Loading" />
          )}
        </View>
      ) : finished ? (
        <>
          <View style={styles.card}>
            <Text style={styles.cardEyebrow}>Question #{today.question_number} · done</Text>
            <Text style={styles.cardBig}>
              {missed && !hasFollowups ? '❌ Missed' : `${hasFollowups ? today.day.day_total : (today.score ?? 0)} points`}
            </Text>
            {hasFollowups ? (
              <Text style={styles.cardNote}>
                {missed ? '❌ Main question missed' : `Main question ${today.day.main_score}`} · follow-ups{' '}
                {today.day.followup_points}
                {left > 0 ? ` · ${left} follow-up${left === 1 ? '' : 's'} left` : ''}
              </Text>
            ) : null}
            <Text style={styles.cardNote}>
              {missed ? 'The clock ran out today.' : 'Your answer is locked in.'} Next question in{' '}
              <Countdown to={today.next_game_at} onDone={load} />.
            </Text>
          </View>
          <View style={styles.cta}>
            {next !== null ? (
              <Button label={busy ? 'Starting…' : 'Keep going'} onPress={() => keepGoing(next)} disabled={busy} />
            ) : null}
            <Button
              label="Share your score"
              variant={next !== null ? 'secondary' : undefined}
              onPress={() => router.push('/score')}
              disabled={busy}
            />
            <Button
              label={busy && next === null ? 'Loading…' : 'See today’s result'}
              variant="secondary"
              onPress={seeResult}
              disabled={busy}
            />
            {error && <Message tone="warn">{error}</Message>}
            {isGuest && (
              <Button label="Keep your streak: add your email" variant="secondary" onPress={() => router.push('/account')} />
            )}
          </View>
        </>
      ) : today.question_number === null ? (
        <View style={styles.card}>
          <Text style={styles.cardBig}>No question today</Text>
          <Text style={styles.cardNote}>
            Check back in <Countdown to={today.next_game_at} onDone={load} />.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.facts}>
            {[
              { value: `#${today.question_number}`, label: 'today' },
              { value: `${today.answer_window_seconds}s`, label: 'to answer' },
              { value: '1', label: 'try' },
            ].map((f, i) => (
              <View key={f.label} style={[styles.fact, i > 0 && styles.factDivider]}>
                <Text style={styles.factValue}>{f.value}</Text>
                <Text style={styles.factLabel}>{f.label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.cta}>
            <Button label={busy ? 'Starting…' : 'I’m ready'} onPress={onReady} disabled={busy} />
            {error ? (
              <Message tone="warn">{error}</Message>
            ) : (
              <Text style={styles.rule}>{today.answer_window_seconds} seconds. Stay in the app.</Text>
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

async function fetchToday(): Promise<{ today: Today | null; error: string | null }> {
  try {
    return { today: await api.getToday(), error: null };
  } catch (e) {
    return { today: null, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Live "4h 12m" until `to`; reloads the home screen when the new question unlocks. */
function Countdown({ to, onDone }: { to: string; onDone: () => void }) {
  const target = Date.parse(to);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  const left = target - now;
  useEffect(() => {
    if (left <= 0) onDone();
  }, [left, onDone]);
  return <Text style={styles.countdown}>{formatCountdown(Math.max(0, left))}</Text>;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 },
  signOut: { minHeight: 44, justifyContent: 'center' },
  signOutText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.muted },
  hero: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  hi: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.muted },
  tagline: { fontFamily: fonts.displayBold, fontSize: 46, lineHeight: 52, letterSpacing: -1.2, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.muted },
  facts: {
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 6,
    ...shadow,
  },
  cardEyebrow: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.muted },
  cardBig: { fontFamily: fonts.displayBold, fontSize: 30, letterSpacing: -0.6, color: colors.text },
  cardNote: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.muted },
  countdown: { fontFamily: fonts.bodyBold, color: colors.text },
  cta: { gap: 12 },
  rule: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: 'center' },
});
