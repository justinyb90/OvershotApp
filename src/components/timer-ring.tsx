import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, fonts } from '@/theme';

const SIZE = 44;
const R = 19;
const C = 2 * Math.PI * R;

/** Countdown ring. `fraction` is the share of time left, 1 -> 0. */
export function TimerRing({ secondsLeft, fraction }: { secondsLeft: number; fraction: number }) {
  return (
    <View
      style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${secondsLeft} seconds left`}>
      <Svg width={SIZE} height={SIZE} viewBox="0 0 44 44" style={{ position: 'absolute' }}>
        <Circle cx={22} cy={22} r={R} fill="none" stroke={colors.primarySoft} strokeWidth={5} />
        <Circle
          cx={22}
          cy={22}
          r={R}
          fill="none"
          stroke={colors.primary}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={`${C}`}
          strokeDashoffset={C * (1 - fraction)}
          transform="rotate(-90 22 22)"
        />
      </Svg>
      <Text style={{ fontFamily: fonts.displayBold, fontSize: 16, color: colors.primary }}>{secondsLeft}</Text>
    </View>
  );
}
