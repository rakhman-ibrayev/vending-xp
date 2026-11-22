/** 1200 → "1 200 ₸" (narrow no-break spaces, so it never wraps). */
export const formatPrice = (price: string | number) => {
  const digits = String(Math.round(Number(price) || 0))
  return `${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`
}

/** 3 → "03", matching the labels printed on the machine's shelves. */
export const formatSlot = (slot: number) => String(slot).padStart(2, '0')
