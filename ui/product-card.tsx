import { formatPrice } from '@/lib/helpers'
import { useI18n } from '@/lib/i18n'
import type { MachineProduct } from '@/lib/api/types'
import { ProductPhoto } from '@/ui/product-photo'
import { SlotBadge } from '@/ui/slot-badge'
import { Text } from '@/ui/text'
import { CARD_SIZES, type CardSize } from '@/ui/grid-plan'
import { colors, radii, tones, toneForProduct } from '@/ui/tokens'
import { Pressable, StyleSheet, View } from 'react-native'

interface ProductCardProps {
  slot: number
  /** Undefined when no product is assigned to this slot. */
  item?: MachineProduct
  size: CardSize
  /** 0 hides the photo. */
  photoSize: number
  onPress: (item: MachineProduct) => void
}

/** One slot on the home grid, coloured by product type (see `tones`). */
const ProductCard = ({
  slot,
  item,
  size,
  photoSize,
  onPress
}: ProductCardProps) => {
  const { t, productName } = useI18n()
  const spec = CARD_SIZES[size]

  const product = item?.products
  const isSoldOut = !!item && item.current_stock <= 0
  const badgeStyle = {
    position: 'absolute' as const,
    top: -spec.badge / 5,
    left: -spec.badge / 5
  }

  if (!item || !product) {
    return (
      <View style={[styles.card, styles.empty]}>
        <Text
          variant="small"
          color={colors.muted}
          numberOfLines={1}
          style={styles.emptyText}
        >
          {t('product.emptySlot')}
        </Text>
        <SlotBadge slot={slot} size={spec.badge} style={badgeStyle} />
      </View>
    )
  }

  const tone = tones[toneForProduct(product.category, slot)]

  return (
    <Pressable
      onPress={() => onPress(item)}
      disabled={isSoldOut}
      style={({ pressed }) => [
        styles.card,
        size === 'small' && styles.cardSmall,
        { backgroundColor: tone.background },
        pressed && styles.pressed,
        isSoldOut && styles.soldOut
      ]}
    >
      {photoSize > 0 && (
        <ProductPhoto
          uri={product.image}
          size={photoSize}
          surface={tone.background}
        />
      )}

      {/* minWidth 0 lets long names shrink and end in "…" instead of overflowing. */}
      <View style={[styles.info, size === 'small' && styles.infoSmall]}>
        <Text
          variant={spec.name}
          color={tone.text}
          numberOfLines={spec.nameLines}
          ellipsizeMode="tail"
        >
          {productName(product) || t('product.unknown')}
        </Text>

        {isSoldOut ? (
          <View style={styles.soldOutChip}>
            <Text variant="caption" numberOfLines={1}>
              {t('product.soldOut')}
            </Text>
          </View>
        ) : (
          <Text
            variant={spec.price}
            color={tone.price}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {formatPrice(product.price)}
          </Text>
        )}
      </View>

      <SlotBadge slot={slot} size={spec.badge} style={badgeStyle} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: radii.lg
  },
  cardSmall: {
    gap: 10,
    paddingLeft: 12,
    paddingRight: 10,
    paddingVertical: 8,
    borderRadius: radii.sm
  },
  empty: {
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.blushDeep
  },
  emptyText: {
    flexShrink: 1
  },
  pressed: {
    opacity: 0.85
  },
  soldOut: {
    opacity: 0.5
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 6
  },
  infoSmall: {
    gap: 2
  },
  soldOutChip: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.white
  }
})

export { ProductCard, type ProductCardProps }
