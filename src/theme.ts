// Overshot design tokens (CLAUDE.md section 10). Screens import from here; no hard-coded colors.
// Deliberately no red/blue political colors.

export const colors = {
  background: '#0F1115',
  surface: '#1A1D24',
  border: '#2A2E37',
  text: '#F4F2EC',
  muted: '#A3A7B0',
  /** Your guess, primary buttons. */
  amber: '#FFC23D',
  /** The real number, close guesses. */
  mint: '#46D99A',
  /** Text on amber buttons. */
  onAmber: '#0F1115',
  disabled: '#3A3F4A',
} as const;

export const fonts = {
  heading: 'SpaceGrotesk_700Bold',
  headingMedium: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 28,
  screenX: 28,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  button: 14,
  pill: 999,
} as const;

/** Minimum touch target, in points. */
export const minTouch = 44;
