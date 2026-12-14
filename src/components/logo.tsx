import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, fonts } from '@/theme';

/** A target with an amber line shooting past it. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <View style={styles.row} accessible accessibilityLabel="Overshot">
      <Svg width={size} height={size} viewBox="0 0 30 30" fill="none">
        <Circle cx={13} cy={15} r={11} stroke={colors.text} strokeWidth={2} />
        <Circle cx={13} cy={15} r={5} stroke={colors.text} strokeWidth={2} />
        <Path d="M13 15 L28 4" stroke={colors.amber} strokeWidth={2.5} strokeLinecap="round" />
      </Svg>
      <Text style={[styles.word, { fontSize: size * 0.73 }]}>overshot</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  word: { fontFamily: fonts.heading, color: colors.text, letterSpacing: -0.5 },
});
