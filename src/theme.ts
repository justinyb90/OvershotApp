// Overshot design tokens (CLAUDE.md section 10). Screens import from here; no hard-coded colors.
// Polished and approachable: light, calm, one confident accent. Deliberately no red/blue political colors.
// Text pairs are checked for WCAG AA (4.5:1) on the backgrounds they're used on.

export const colors = {
  /** Soft warm off-white page background. */
  background: '#F7F5F2',
  /** Cards. */
  surface: '#FFFFFF',
  border: '#E7E3DD',
  /** Slider track, empty bars. */
  track: '#ECE8E2',
  text: '#1D1B20',
  muted: '#625D66',

  /** Violet: primary buttons, your guess, the timer. White text on it is 6.3:1. */
  primary: '#5B47D6',
  primaryDeep: '#4A3AB8',
  primarySoft: '#EEEBFB',
  onPrimary: '#FFFFFF',

  /** Green: the real number, close answers. */
  answer: '#0F7A4A',
  answerBar: '#2BA86A',
  answerSoft: '#E3F4EB',

  disabled: '#E4E0DA',
  onDisabled: '#7A747E',
} as const;

/** Plus Jakarta Sans throughout: friendly but grown-up. */
export const fonts = {
  display: 'PlusJakartaSans_700Bold',
  displayBold: 'PlusJakartaSans_800ExtraBold',
  body: 'PlusJakartaSans_500Medium',
  bodySemiBold: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
  bodyHeavy: 'PlusJakartaSans_800ExtraBold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  screenX: 24,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  button: 16,
  pill: 999,
} as const;

/** Very soft card shadow (iOS/web; elevation on Android). */
export const shadow = {
  shadowColor: '#1D1B20',
  shadowOpacity: 0.05,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 1,
} as const;

/** Minimum touch target, in points. */
export const minTouch = 44;
