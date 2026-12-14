import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, space } from '@/theme';

/** Full-height dark screen with the mockups' padding, capped at phone width on web. */
export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.inner, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, alignItems: 'center' },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    paddingHorizontal: space.screenX,
    paddingTop: space.xl,
    paddingBottom: space.xl,
    gap: space.xl,
  },
});
