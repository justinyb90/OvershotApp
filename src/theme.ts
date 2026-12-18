// Overshot design tokens (CLAUDE.md section 10). Screens import from here; no hard-coded colors.
// Navy and amber (Justin, Dec 18): the original amber accent on a deep navy base, with white for the real number.
// Navy is the only blue and there is no red, so no color pairing reads as a party. Text pairs are checked for WCAG AA (4.5:1).

export const colors = {
  background: '#0B1730',
  /** Cards. */
  surface: '#14223F',
  border: '#24365E',
  /** Slider track, empty bars. */
  track: '#24365E',
  text: '#F4F2EC',
  muted: '#A9B4CC',

  /** Amber: primary buttons, your guess, the timer. */
  primary: '#FFC23D',
  /** Lighter amber for text on the amber tint. */
  primaryDeep: '#FFD26B',
  primarySoft: '#3A3120',
  onPrimary: '#0B1730',

  /** White: the real number, close answers. */
  answer: '#FFFFFF',
  answerBar: '#FFFFFF',
  answerSoft: '#1F3566',

  disabled: '#22335A',
  onDisabled: '#A9B4CC',
} as const;

/** Plus Jakarta Sans throughout: friendlier than a techy grotesk, still crisp. */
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

/** Cards are separated by surface color and border on dark; no shadow. */
export const shadow = {} as const;

/** Minimum touch target, in points. */
export const minTouch = 44;
