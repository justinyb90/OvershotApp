import Svg, { Circle, Line, Path } from 'react-native-svg';

import { dartAngle, dartRadius, RINGS } from '@/lib/share';
import { colors } from '@/theme';

export type Dart = { position: number; offPct: number };

/**
 * The app icon's target, with the day's darts on it. Distance from the center = how far off the guess was;
 * the angle is fixed per throw, so it never hints whether the guess was over or under.
 */
export function Target({
  size,
  darts = [],
  missed = false,
  dim = false,
}: {
  size: number;
  darts?: Dart[];
  missed?: boolean;
  dim?: boolean;
}) {
  const c = size / 2;
  // Leave room for a dart that lands just outside the outer ring.
  const R = size * 0.4;
  const stroke = Math.max(1.5, size * 0.035);
  const ring = dim || missed ? colors.track : colors.text;
  const mini = size < 60;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {RINGS.map(([, r]) => (
        <Circle key={r} cx={c} cy={c} r={R * r} stroke={ring} strokeWidth={stroke} fill="none" opacity={dim ? 1 : 0.9} />
      ))}
      {missed ? (
        <Path
          d={`M${c - R * 0.45} ${c - R * 0.45} L${c + R * 0.45} ${c + R * 0.45} M${c + R * 0.45} ${c - R * 0.45} L${c - R * 0.45} ${c + R * 0.45}`}
          stroke={colors.muted}
          strokeWidth={stroke * 1.4}
          strokeLinecap="round"
        />
      ) : null}
      {[...darts]
        .sort((a, b) => b.position - a.position)
        .map((d) => {
          const a = (dartAngle(d.position) * Math.PI) / 180;
          const r = R * dartRadius(d.offPct);
          const x = c + r * Math.cos(a);
          const y = c - r * Math.sin(a);
          const main = d.position === 0;
          const dot = mini ? size * 0.09 : main ? size * 0.055 : size * 0.04;
          // The main throw gets the logo's amber line shooting out of it.
          const tail = main && !mini ? size * 0.16 : 0;
          return (
            <DartMark key={d.position} x={x} y={y} dot={dot} tail={tail} main={main} />
          );
        })}
    </Svg>
  );
}

function DartMark({ x, y, dot, tail, main }: { x: number; y: number; dot: number; tail: number; main: boolean }) {
  return (
    <>
      {tail ? (
        <Line
          x1={x}
          y1={y}
          x2={x + tail * 0.8}
          y2={y - tail * 0.6}
          stroke={colors.primary}
          strokeWidth={dot * 0.8}
          strokeLinecap="round"
        />
      ) : null}
      <Circle
        cx={x}
        cy={y}
        r={dot}
        fill={main ? colors.primary : colors.background}
        stroke={colors.primary}
        strokeWidth={main ? dot * 0.35 : dot * 0.55}
      />
    </>
  );
}
