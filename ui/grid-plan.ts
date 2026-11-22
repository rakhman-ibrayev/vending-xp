/**
 * Layout maths for the home grid, kept free of React so it can be unit
 * tested (ui/__tests__/grid-plan.test.ts). Tune the thresholds here.
 */
import type { TextVariant } from '@/ui/tokens'

/** How much a card shows, picked from the space it gets. */
export type CardSize = 'large' | 'medium' | 'small'

export const CARD_SIZES: Record<
  CardSize,
  {
    name: TextVariant
    nameLines: number
    price: TextVariant
    maxPhoto: number
    badge: number
  }
> = {
  large: {
    name: 'nameLg',
    nameLines: 2,
    price: 'price',
    maxPhoto: 112,
    badge: 40
  },
  medium: {
    name: 'name',
    nameLines: 3,
    price: 'priceSm',
    maxPhoto: 84,
    badge: 40
  },
  small: {
    name: 'nameSm',
    nameLines: 2,
    price: 'priceXs',
    maxPhoto: 64,
    badge: 30
  }
}

/** Narrowest card that still shows a readable name and price. */
export const MIN_CARD_WIDTH = 120
/** Shortest row before the grid scrolls instead of shrinking further. */
export const MIN_ROW_HEIGHT = 88
/** Below these, the photo is dropped so the name and price stay readable. */
const MIN_PHOTO = 44
const MIN_WIDTH_FOR_PHOTO = 190

/** Card size and photo size (0 = no photo) for a card of the given dimensions. */
export const cardSizeFor = (width: number, height: number) => {
  const size: CardSize =
    width >= 400 && height >= 120
      ? 'large'
      : width >= 230 && height >= 100
        ? 'medium'
        : 'small'
  const photo = Math.min(height - 24, CARD_SIZES[size].maxPhoto)
  const photoSize =
    photo >= MIN_PHOTO && width >= MIN_WIDTH_FOR_PHOTO ? Math.floor(photo) : 0

  return { size, photoSize }
}

export interface GridRow {
  slots: number[]
  size: CardSize
  photoSize: number
}

export interface GridPlan {
  rows: GridRow[]
  /** Height of every row in px. */
  rowHeight: number
  /** True when the rows don't fit and the grid must scroll. */
  scrolls: boolean
}

/**
 * Plans the grid for any shelf layout from the admin panel:
 * - one row per shelf, sharing the available height
 * - a shelf with more slots than fit side by side wraps onto extra rows
 * - cards shrink, then drop the photo, as rows get tight
 * - rows never get shorter than MIN_ROW_HEIGHT; the grid scrolls instead
 */
export const planGrid = (
  shelves: readonly (readonly number[])[],
  width: number,
  height: number,
  gap: number
): GridPlan => {
  const perRow = Math.max(1, Math.floor((width + gap) / (MIN_CARD_WIDTH + gap)))

  const rowSlots: number[][] = []
  for (const shelf of shelves) {
    for (let i = 0; i < shelf.length; i += perRow) {
      rowSlots.push(shelf.slice(i, i + perRow))
    }
  }

  const fitHeight =
    rowSlots.length > 0
      ? (height - gap * (rowSlots.length - 1)) / rowSlots.length
      : height
  const scrolls = fitHeight < MIN_ROW_HEIGHT
  const rowHeight = scrolls ? MIN_ROW_HEIGHT : fitHeight

  const rows = rowSlots.map(slots => {
    const cardWidth = (width - gap * (slots.length - 1)) / slots.length
    return { slots, ...cardSizeFor(cardWidth, rowHeight) }
  })

  return { rows, rowHeight, scrolls }
}
