import { formatPrice } from '@/lib/helpers'
import { ProductPhoto } from '@/ui/product-photo'
import { Text } from '@/ui/text'
import { radii, tones, type Tone } from '@/ui/tokens'
import { StyleSheet, View } from 'react-native'

interface ProductStripProps {
  name: string
  price: number | null
  image?: string | null
  slot?: number | null
  tone: Tone
}

/** Compact product summary at the top of the payment screen. */
const ProductStrip = ({
  name,
  price,
  image,
  slot,
  tone
}: ProductStripProps) => {
  const colors = tones[tone]

  return (
    <View style={[styles.strip, { backgroundColor: colors.background }]}>
      <ProductPhoto
        uri={image}
        size={64}
        slot={slot ?? undefined}
        surface={colors.background}
      />

      <Text
        variant="label"
        color={colors.text}
        numberOfLines={2}
        style={styles.name}
      >
        {name}
      </Text>

      {price != null && (
        <Text
          variant="priceSm"
          color={colors.price}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {formatPrice(price)}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 20,
    borderRadius: radii.lg
  },
  name: {
    flex: 1
  }
})

export { ProductStrip, type ProductStripProps }
