import { StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/theme';

/** A short notice under a form or button (errors, hints). Amber, never alarm-red. */
export function Message({ children, tone = 'muted' }: { children: string; tone?: 'muted' | 'warn' }) {
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[styles.text, tone === 'warn' && { color: colors.primaryDeep }]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center' },
});
