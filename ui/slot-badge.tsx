import { formatSlot } from '@/lib/helpers'
import { Text } from '@/ui/text'
import { colors, fonts } from '@/ui/tokens'
import { StyleSheet, View, type ViewStyle } from 'react-native'

interface SlotBadgeProps {
  slot: number
  size?: number
  /** Ring colour; match the surface behind the badge. */
  ringColor?: string
  style?: ViewStyle
}

/** Red "01"-style circle, like the labels on the machine's shelves. */
const SlotBadge = ({
  slot,
  size = 40,
  ringColor = colors.blush,
  style
}: SlotBadgeProps) => (
  <View
    style={[
      styles.badge,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderColor: ringColor,
        borderWidth: size >= 40 ? 3 : 2
      },
      style
    ]}
  >
    <Text
      color={colors.white}
      // Slots go up to 100; three digits shrink to fit the circle.
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.6}
      style={[
        styles.text,
        {
          fontSize: Math.round(size * 0.38),
          lineHeight: Math.round(size * 0.5)
        }
      ]}
    >
      {formatSlot(slot)}
    </Text>
  </View>
)

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.slotRed,
    alignItems: 'center',
    justifyContent: 'center'
  },
  text: {
    fontFamily: fonts.display,
    includeFontPadding: false
  }
})

export { SlotBadge, type SlotBadgeProps }
