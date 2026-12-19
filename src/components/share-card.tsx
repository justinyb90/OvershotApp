import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Logo } from '@/components/logo';
import { TAGLINE } from '@/copy';
import type { ShareCard as Card } from '@/lib/api';
import { cardStats, offByLabel, rankHeadline, streakLabel, tileFor, weekdayInitial, type Tile } from '@/lib/share';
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

  return (
    // collapsable={false} keeps this view on Android so it can be captured.
    <View ref={ref} collapsable={false} style={styles.card}>
      <View style={styles.top}>
        <Logo size={24} />
        <Text style={styles.meta}>
          #{card.question_number} · {shortDate(card.game_date)}
        </Text>
      </View>

      <View style={{ gap: 6 }}>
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
              <DayTile tile={tileFor(d)} />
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

function DayTile({ tile }: { tile: Tile }) {
  const fill =
    tile === 'close' ? colors.answer : tile === 'played' ? colors.primary : tile === 'missed' ? 'transparent' : colors.track;
  return (
    <View style={[styles.tile, { backgroundColor: fill }, tile === 'missed' && styles.tileMissed]}>
      {tile === 'missed' ? <Text style={styles.tileX}>×</Text> : null}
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
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.muted },
  big: { fontFamily: fonts.displayBold, fontSize: 56, lineHeight: 62, letterSpacing: -1.6, color: colors.primary },
  line: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 22, color: colors.text },
  pill: {
    alignSelf: 'flex-start',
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
  strip: { flexDirection: 'row', gap: 6 },
  day: { flex: 1, alignItems: 'center', gap: 4 },
  tile: { alignSelf: 'stretch', height: 30, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  tileMissed: { borderWidth: 1.5, borderColor: colors.muted },
  tileX: { fontFamily: fonts.bodyBold, fontSize: 18, lineHeight: 20, color: colors.muted },
  dayLetter: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.muted },
  streakRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streak: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  footer: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16, gap: 4 },
  tagline: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28, letterSpacing: -0.4, color: colors.text },
});
