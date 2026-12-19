import Svg, { Circle, Line, Path } from 'react-native-svg';

import { DOT_ANGLE, RINGS } from '@/lib/share';
import { colors } from '@/theme';

/**
 * The app icon's target, with one dot for the day's total score. `radius` = where the dot lands, as a share of
 * the outer ring (0 = perfect day, 1 = no points; see totalRadius). null = no dot.
 */
export function Target({
  size,
  radius = null,
  missed = false,
  dim = false,
}: {
  size: number;
  radius?: number | null;
  missed?: boolean;
  dim?: boolean;
}) {
  const c = size / 2;
  const R = size * 0.42;
  const stroke = Math.max(1.5, size * 0.035);
  const ring = dim || missed ? colors.track : colors.text;
  const big = size >= 60;

  const a = (DOT_ANGLE * Math.PI) / 180;
  const x = radius === null ? 0 : c + R * radius * Math.cos(a);
  const y = radius === null ? 0 : c - R * radius * Math.sin(a);
  const dot = big ? size * 0.06 : size * 0.1;
  // On the big target the dot gets the logo's amber line shooting out of it.
  const tail = big ? size * 0.14 : 0;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {RINGS.map((r) => (
        <Circle key={r} cx={c} cy={c} r={R * r} stroke={ring} strokeWidth={stroke} fill="none" />
      ))}
      {missed ? (
        <Path
          d={`M${c - R * 0.45} ${c - R * 0.45} L${c + R * 0.45} ${c + R * 0.45} M${c + R * 0.45} ${c - R * 0.45} L${c - R * 0.45} ${c + R * 0.45}`}
          stroke={colors.muted}
          strokeWidth={stroke * 1.4}
          strokeLinecap="round"
        />
      ) : null}
      {radius !== null ? (
        <>
          {tail ? (
            <Line
              x1={x}
              y1={y}
              x2={x + tail * Math.cos(a)}
              y2={y - tail * Math.sin(a)}
              stroke={colors.primary}
              strokeWidth={dot * 0.8}
              strokeLinecap="round"
            />
          ) : null}
          <Circle cx={x} cy={y} r={dot} fill={colors.primary} stroke={colors.background} strokeWidth={big ? dot * 0.3 : 0} />
        </>
      ) : null}
    </Svg>
  );
}
