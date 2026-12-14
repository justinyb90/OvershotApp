import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, fonts } from '@/theme';

/** A target with a line shooting past it. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <View style={styles.row} accessible accessibilityLabel="Overshot">
      <Svg width={size} height={size} viewBox="0 0 30 30" fill="none">
        <Circle cx={13} cy={15} r={11} fill={colors.surface} stroke={colors.text} strokeWidth={2.2} />
        <Circle cx={13} cy={15} r={5.5} fill={colors.sun} stroke={colors.text} strokeWidth={2.2} />
        <Path d="M13 15 L28 4" stroke={colors.primary} strokeWidth={3} strokeLinecap="round" />
      </Svg>
      <Text style={[styles.word, { fontSize: size * 0.8 }]}>overshot</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  word: { fontFamily: fonts.displayBold, color: colors.text, letterSpacing: -0.3 },
});
