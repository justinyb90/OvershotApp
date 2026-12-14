// Overshot design tokens (CLAUDE.md section 10). Screens import from here; no hard-coded colors.
// The original dark amber/mint look, softened: rounder cards, friendlier type, more breathing room.
// Deliberately no red/blue/purple political colors. Text pairs are checked for WCAG AA (4.5:1).

export const colors = {
  background: '#111318',
  /** Cards. */
  surface: '#1B1E25',
  border: '#2A2E37',
  /** Slider track, empty bars. */
  track: '#2A2E37',
  text: '#F4F2EC',
  muted: '#A3A7B0',

  /** Amber: primary buttons, your guess, the timer. */
  primary: '#FFC23D',
  /** Lighter amber for text on the amber tint. */
  primaryDeep: '#FFD26B',
  primarySoft: '#3A3120',
  onPrimary: '#14151A',

  /** Mint: the real number, close answers. */
  answer: '#46D99A',
  answerBar: '#46D99A',
  answerSoft: '#173A2B',

  disabled: '#2F333C',
  onDisabled: '#9A9FA8',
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
