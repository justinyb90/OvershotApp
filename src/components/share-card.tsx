import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Logo } from '@/components/logo';
import { Target } from '@/components/target';
import { TAGLINE } from '@/copy';
import type { ShareCard as Card } from '@/lib/api';
import { cardStats, offByLabel, rankHeadline, streakLabel, tileFor, weekdayInitial } from '@/lib/share';
import { colors, fonts, radius } from '@/theme';

/** "Dec 18" from a "YYYY-MM-DD" game date, without the phone's time zone shifting it. */
function shortDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/**
 * The end-of-day card, drawn as a normal view so it can be captured as an image and shared.
 * No question text, real number or guess on it: friends can still play without spoilers.
 */
export function ShareCard({ card, ref }: { card: Card; ref?: Ref<ComponentRef<typeof View>> }) {
  const head = rankHeadline(card);
  const offBy = offByLabel(card);
  const stats = cardStats(card);
  const missed = card.status !== 'answered';
  const darts = card.throws
    .filter((t) => t.status === 'answered' && t.off_pct !== null)
    .map((t) => ({ position: t.position, offPct: t.off_pct as number }));

  return (
    // collapsable={false} keeps this view on Android so it can be captured.
    <View ref={ref} collapsable={false} style={styles.card}>
      <View style={styles.top}>
        <Logo size={24} />
        <Text style={styles.meta}>
          #{card.question_number} · {shortDate(card.game_date)}
        </Text>
      </View>

      <View style={styles.hero}>
        <Target size={196} darts={darts} missed={darts.length === 0} />
        {darts.length > 0 ? (
          <Text style={styles.legend}>
            {darts.some((d) => d.position === 0) ? (
              <>
                <Text style={{ color: colors.primary }}>●</Text> main{'   '}
              </>
            ) : null}
            {darts.some((d) => d.position > 0) ? (
              <>
                <Text style={{ color: colors.primary }}>○</Text> follow-ups{'   '}
              </>
            ) : null}
            center = the real number
          </Text>
        ) : null}
        <Text style={styles.eyebrow}>{missed ? 'Today' : 'Today’s rank'}</Text>
        <Text style={[styles.big, missed && { color: colors.text }]} adjustsFontSizeToFit numberOfLines={1}>
          {head.big}
        </Text>
        <Text style={styles.line}>{head.line}</Text>
        {offBy ? (
          <View style={styles.pill}>
            <Text style={styles.pillText}>{offBy}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.stats}>
        {stats.map((s) => (
          <View key={s.label} style={styles.stat}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        <View style={styles.strip}>
          {card.week.map((d) => (
            <View key={d.date} style={styles.day}>
              <Target
                size={38}
                darts={d.off_pct !== null ? [{ position: 0, offPct: d.off_pct }] : []}
                missed={tileFor(d) === 'missed'}
                dim={tileFor(d) === 'none'}
              />
              <Text style={styles.dayLetter}>{weekdayInitial(d.date)}</Text>
            </View>
          ))}
        </View>
        <View style={styles.streakRow}>
          <Text style={styles.streak}>{streakLabel(card.streak)}</Text>
          <Text style={styles.meta}>Last 7 days</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.tagline}>
          {TAGLINE.setup} <Text style={{ color: colors.primary }}>{TAGLINE.punch}</Text>
        </Text>
        <Text style={styles.meta}>Play today’s question on Overshot</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    gap: 22,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.muted },
  hero: { alignItems: 'center', gap: 6 },
  legend: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, textAlign: 'center' },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.muted,
    marginTop: 4,
  },
  big: { fontFamily: fonts.displayBold, fontSize: 56, lineHeight: 62, letterSpacing: -1.6, color: colors.primary },
  line: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 22, color: colors.text, textAlign: 'center' },
  pill: {
    marginTop: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primaryDeep },
  stats: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statValue: { fontFamily: fonts.displayBold, fontSize: 22, letterSpacing: -0.4, color: colors.text },
  statLabel: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  strip: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 2 },
  dayLetter: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.muted },
  streakRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streak: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  footer: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16, gap: 4 },
  tagline: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28, letterSpacing: -0.4, color: colors.text },
});
