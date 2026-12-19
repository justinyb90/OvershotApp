// Overshot design tokens (CLAUDE.md section 10). Screens import from here; no hard-coded colors.
// Navy and red (Justin, Dec 19): an American-flag look on a deep navy base, white text, red accents, white for the real number.
// Red marks your own guess and actions only; red vs. navy never stands for sides. Text pairs are checked for WCAG AA (4.5:1).

export const colors = {
  background: '#0B1730',
  /** Cards. */
  surface: '#14223F',
  border: '#24365E',
  /** Slider track, empty bars. */
  track: '#24365E',
  text: '#F4F2EC',
  muted: '#A9B4CC',

  /** Bright red: your guess, the timer, "Prove it.", links. Use as text or strokes on navy. */
  primary: '#FF5C6C',
  /** Deep flag red: filled buttons, slider fill, checked boxes (white text on it). */
  primaryFill: '#C8102E',
  /** Lighter red for text on the red tint. */
  primaryDeep: '#FF8A95',
  primarySoft: '#3A1826',
  /** Text on primaryFill. */
  onPrimary: '#FFFFFF',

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
