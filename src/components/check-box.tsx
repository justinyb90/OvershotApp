import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, minTouch, radius } from '@/theme';

/** A labelled checkbox, used for the 13+ confirmation. */
export function CheckBox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={styles.row}>
      <View style={[styles.box, checked && styles.boxOn]}>{checked && <Text style={styles.tick}>✓</Text>}</View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: minTouch },
  box: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primaryFill, borderColor: colors.primaryFill },
  tick: { fontFamily: fonts.bodyHeavy, fontSize: 16, color: colors.onPrimary },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
});
