// Overshot design tokens (CLAUDE.md section 10). Screens import from here; no hard-coded colors.
// Light, warm and playful. Deliberately no red/blue political colors.
// Text pairs are checked for WCAG AA (4.5:1) on the backgrounds they're used on.

export const colors = {
  /** Warm cream page background. */
  background: '#FFF7EC',
  /** Cards. */
  surface: '#FFFFFF',
  border: '#F0E4D3',
  /** Slider track, empty bars. */
  track: '#F3EADC',
  text: '#2A2320',
  muted: '#6E645C',

  /** Grape: primary buttons, your guess, the timer. White text on it is 5.6:1. */
  primary: '#6A4CE0',
  /** Darker grape for the button's 3D lip. */
  primaryDeep: '#4F35B8',
  primarySoft: '#ECE7FD',
  onPrimary: '#FFFFFF',

  /** Green: the real number, close answers. */
  answer: '#0F7A4A',
  answerBar: '#2BB673',
  answerSoft: '#DDF5E8',

  /** Sunshine: highlights and celebration (never text on cream). */
  sun: '#FFC93C',
  sunSoft: '#FFF0C2',

  disabled: '#E9E0D2',
  onDisabled: '#8A8077',
} as const;

export const fonts = {
  /** Fredoka: round, friendly display face for headings and big numbers. */
  display: 'Fredoka_600SemiBold',
  displayBold: 'Fredoka_700Bold',
  /** Nunito: rounded, readable body face. */
  body: 'Nunito_500Medium',
  bodySemiBold: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyHeavy: 'Nunito_800ExtraBold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  screenX: 22,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  button: 20,
  pill: 999,
} as const;

/** Soft card shadow (iOS/web; elevation on Android). */
export const shadow = {
  shadowColor: '#7A5A2E',
  shadowOpacity: 0.1,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
} as const;

/** Minimum touch target, in points. */
export const minTouch = 44;
