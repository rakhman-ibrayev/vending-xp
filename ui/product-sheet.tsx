import { formatPrice } from '@/lib/helpers'
import { useI18n } from '@/lib/i18n'
import { notifyActivity } from '@/lib/idle'
import type { MachineProduct } from '@/lib/api/types'
import { Button } from '@/ui/button'
import { KaspiMark } from '@/ui/kaspi-mark'
import { ProductPhoto } from '@/ui/product-photo'
import { Text } from '@/ui/text'
import { colors, radii, tones, toneForProduct } from '@/ui/tokens'
import { Modal, Pressable, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

interface ProductSheetProps {
  item: MachineProduct | undefined
  isPaying: boolean
  onPay: (item: MachineProduct) => void
  onClose: () => void
}

/** Scan-frame icon for the pay button. */
const ScanIcon = () => (
  <Svg
    width={28}
    height={28}
    viewBox="0 0 24 24"
    fill="none"
    stroke={colors.white}
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <Path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16" />
  </Svg>
)

/** Bottom sheet for the selected product, in the product's tone colour. */
const ProductSheet = ({
  item,
  isPaying,
  onPay,
  onClose
}: ProductSheetProps) => {
  const { t, productName } = useI18n()
  const product = item?.products
  const tone = tones[toneForProduct(product?.category, item?.slot_index ?? 1)]

  return (
    <Modal
      transparent
      visible={!!item}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.root} onTouchStart={notifyActivity}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        {item && product && (
          <View style={[styles.sheet, { backgroundColor: tone.background }]}>
            <View style={[styles.handle, { backgroundColor: tone.text }]} />

            <View style={styles.product}>
              <ProductPhoto
                uri={product.image}
                size={220}
                slot={item.slot_index}
                surface={tone.background}
              />

              <View style={styles.details}>
                <Text variant="heading" color={tone.text} numberOfLines={4}>
                  {productName(product) || t('product.unknown')}
                </Text>
                <Text
                  variant="priceLg"
                  color={tone.price}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                >
                  {formatPrice(product.price)}
                </Text>
              </View>
            </View>

            <View style={styles.actions}>
              <Button
                size="large"
                onPress={() => onPay(item)}
                isLoading={isPaying}
                icon={<ScanIcon />}
              >
                {t('sheet.pay')}
              </Button>

              <View style={styles.payWith}>
                <KaspiMark size={22} />
                <Text variant="small" color={tone.text}>
                  {t('sheet.payWith')}
                </Text>
              </View>

              <Button
                variant="ghost"
                onPress={onClose}
                disabled={isPaying}
                textStyle={{ color: tone.text }}
              >
                {t('sheet.back')}
              </Button>
            </View>
          </View>
        )}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end'
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay
  },
  sheet: {
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    gap: 20
  },
  handle: {
    alignSelf: 'center',
    width: 56,
    height: 6,
    borderRadius: radii.pill,
    opacity: 0.25
  },
  product: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 8
  },
  details: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 4,
    gap: 12
  },
  actions: {
    gap: 8,
    marginTop: 8
  },
  payWith: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  }
})

export { ProductSheet, type ProductSheetProps }
