import * as Haptics from 'expo-haptics';
import { useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { colors, minTouch, shadow } from '@/theme';

type Props = {
  /** null until the player touches it: the thumb sits ghosted at the center to avoid anchoring. */
  value: number | null;
  min: number;
  max: number;
  onChange: (value: number) => void;
  accessibilityLabel: string;
};

const THUMB = 30;

export function GuessSlider({ value, min, max, onChange, accessibilityLabel }: Props) {
  const track = useRef<ComponentRef<typeof View>>(null);
  const box = useRef({ x: 0, width: 1 });
  const [width, setWidth] = useState(0);
  const last = useRef<number | null>(value);

  const measure = () =>
    track.current?.measureInWindow((x, _y, w) => {
      box.current = { x, width: Math.max(1, w) };
    });

  const update = (e: GestureResponderEvent) => {
    const ratio = Math.min(1, Math.max(0, (e.nativeEvent.pageX - box.current.x) / box.current.width));
    const next = Math.round(min + ratio * (max - min));
    if (next !== last.current) {
      last.current = next;
      onChange(next);
    }
  };

  const touched = value !== null;
  const ratio = touched ? (value - min) / (max - min) : 0.5;
  const thumbLeft = ratio * width - THUMB / 2;

  return (
    <View
      ref={track}
      onLayout={(e) => {
        setWidth(e.nativeEvent.layout.width);
        measure();
      }}
      style={styles.hit}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        measure();
        if (Platform.OS !== 'web') Haptics.selectionAsync();
        update(e);
      }}
      onResponderMove={update}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={touched ? { min, max, now: value } : { text: 'No answer yet' }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const base = value ?? Math.round((min + max) / 2);
        const step = e.nativeEvent.actionName === 'increment' ? 1 : -1;
        onChange(Math.min(max, Math.max(min, base + step)));
      }}>
      <View style={styles.track} pointerEvents="none">
        {touched && <View style={[styles.fill, { width: `${ratio * 100}%` }]} />}
      </View>
      <View
        pointerEvents="none"
        style={[styles.thumb, { left: thumbLeft }, touched ? styles.thumbOn : styles.thumbGhost]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hit: { height: minTouch + 16, justifyContent: 'center' },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.track, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: colors.primaryFill },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    top: (minTouch + 16 - THUMB) / 2,
  },
  thumbOn: { backgroundColor: colors.surface, borderWidth: 4, borderColor: colors.primary, ...shadow },
  thumbGhost: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.muted },
});
