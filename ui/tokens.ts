/**
 * Design tokens: the single source of every colour, font, size, spacing and
 * radius in the app. Change a value here and it changes everywhere.
 * Approved look: the design canvas, https://claude.ai/artifact/ADRGsJ78KeBnkKV8pz7rVW
 * (bold & playful, Montserrat Alternates + Golos Text).
 */

export const colors = {
  // Palette
  blush: '#FFE1E4', // page background
  blushDeep: '#F5C2C9', // borders, tracks, dividers on blush
  navy: '#1D2470', // text, night products, dark screens
  magenta: '#D6136F', // main action, prices on white
  sun: '#FFC93C', // day products, highlights
  white: '#FFFFFF', // neutral products, photo tiles, tickets
  slotRed: '#D52B3A', // slot number badges only (matches the shelf labels)

  // Roles
  muted: '#5C628F', // secondary text on light backgrounds
  success: '#2E9E6B',
  successSoft: '#E3F4EC',
  danger: '#D52B3A',
  overlay: 'rgba(29, 36, 112, 0.55)', // behind sheets and dialogs
  veil: 'rgba(255, 225, 228, 0.85)' // behind the loading spinner
} as const

export type ColorName = keyof typeof colors

/**
 * Font families. On Android each weight is its own family, so weights are
 * picked here, never with fontWeight. Loaded in app/_layout.tsx.
 */
export const fonts = {
  display: 'MontserratAlternates_700Bold', // titles, prices, numbers
  regular: 'GolosText_400Regular',
  medium: 'GolosText_500Medium',
  semibold: 'GolosText_600SemiBold',
  script: 'Pacifico_400Regular' // only "Рақмет!" on the success screen
} as const

/** Text styles, used through <Text variant="…">. */
export const typography = {
  display: { fontFamily: fonts.display, fontSize: 42, lineHeight: 46 },
  title: { fontFamily: fonts.display, fontSize: 36, lineHeight: 40 },
  heading: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34 },
  hero: { fontFamily: fonts.display, fontSize: 88, lineHeight: 92 },
  priceLg: { fontFamily: fonts.display, fontSize: 48, lineHeight: 52 },
  price: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36 },
  priceSm: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28 },
  priceXs: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24 },
  callout: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32 },
  action: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28 },
  bodyLg: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 28 },
  body: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 24 },
  nameLg: { fontFamily: fonts.semibold, fontSize: 22, lineHeight: 27 },
  name: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 21 },
  nameSm: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 19 },
  label: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24 },
  small: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 21 },
  caption: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 17 },
  overline: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.9,
    textTransform: 'uppercase'
  },
  script: { fontFamily: fonts.script, fontSize: 96, lineHeight: 120 }
} as const

export type TextVariant = keyof typeof typography

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  /** Padding on every side of every screen. */
  page: 20,
  /** Gap between product cards, both between shelves and within a shelf. */
  card: 14
} as const

export const radii = {
  sm: 16, // photo tiles, Kaspi plates
  md: 20, // buttons
  lg: 24, // cards, product strip
  xl: 32, // dialogs, bottom sheet top corners
  pill: 999
} as const

/**
 * Card colours by product type, as on the reference packaging: day products
 * on sun, night products on navy, everything else on white.
 */
export const tones = {
  day: { background: colors.sun, text: colors.navy, price: colors.navy },
  night: { background: colors.navy, text: colors.white, price: colors.sun },
  neutral: {
    background: colors.white,
    text: colors.navy,
    price: colors.magenta
  }
} as const

export type Tone = keyof typeof tones

/** Tone from the category name (admin panel), in Kazakh, Russian or English. */
const toneForCategory = (category: string | null | undefined): Tone | null => {
  const value = (category ?? '').toLowerCase()
  // Liners first: Russian "ежедневные" contains "днев" (day).
  if (/күнделікті|ежеднев|liner|daily/.test(value)) return 'neutral'
  if (/түн|ноч|night/.test(value)) return 'night'
  if (/күндіз|днев|\bday\b/.test(value)) return 'day'
  return null
}

/** Slot pattern for products whose category says nothing: 01 sun, 02 navy, 03 white, … */
const SLOT_TONES: Tone[] = ['day', 'night', 'neutral']

/**
 * Card colour for a product: day/night/liner categories get their tone;
 * anything else follows the slot pattern, so the grid always looks like
 * the approved design.
 */
export const toneForProduct = (
  category: string | null | undefined,
  slot: number
): Tone =>
  toneForCategory(category) ??
  SLOT_TONES[
    (((slot - 1) % SLOT_TONES.length) + SLOT_TONES.length) % SLOT_TONES.length
  ]
