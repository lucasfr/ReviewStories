// ─── Review Stories: type, radius and touch tokens ────────────────────────────
// Scales follow music.log (named size roles, RADIUS scale). Fonts: Cormorant
// Garamond for the wordmark and titles, Lato for everything else.

export const FONTS = {
  heading:       'CormorantGaramond',
  headingItalic: 'CormorantGaramond-Italic',
  headingBold:   'CormorantGaramond-Bold',
  body:          'Lato',
  bodyBold:      'Lato-Bold',
  quoteMark:     'LibreBaskerville-Bold',
} as const;

export const SIZES = {
  hero:         36,
  screenTitle:  28,
  display:      26,
  sectionTitle: 22,
  cardTitle:    18,
  body:         16,
  bodySmall:    14,
  label:        13,
  labelSmall:   12,
  tiny:         11,
} as const;

export const RADIUS = {
  sm:   10,
  md:   16,
  lg:   22,
  xl:   28,
  pill: 99,
} as const;

export const TOUCH = { min: 44, pill: 36 } as const;
