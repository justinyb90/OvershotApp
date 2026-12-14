import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, minTouch, radius } from '@/theme';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

const LIP = 5;

/** Chunky, squishy button: it sits on a darker lip and presses down into it. */
export function Button({ label, onPress, disabled, variant = 'primary' }: Props) {
  const primary = variant === 'primary';
  const face = disabled ? colors.disabled : primary ? colors.primary : colors.surface;
  const lip = disabled ? colors.disabled : primary ? colors.primaryDeep : colors.border;
  const ink = disabled ? colors.onDisabled : primary ? colors.onPrimary : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.wrap}>
      {({ pressed }) => (
        <View style={[styles.lip, { backgroundColor: lip }]}>
          <View
            style={[
              styles.face,
              { backgroundColor: face, transform: [{ translateY: pressed && !disabled ? 0 : -LIP }] },
              !primary && !disabled && styles.outline,
            ]}>
            <Text style={[styles.label, { color: ink }]}>{label}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: LIP },
  lip: { borderRadius: radius.button },
  face: {
    minHeight: minTouch + 14,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  outline: { borderWidth: 2, borderColor: colors.border },
  label: { fontFamily: fonts.bodyHeavy, fontSize: 19, letterSpacing: 0.2 },
});
