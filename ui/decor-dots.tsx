import { colors } from '@/ui/tokens'
import { StyleSheet, View, type ViewStyle } from 'react-native'

type Dot = { size: number; color: string } & Pick<
  ViewStyle,
  'top' | 'right' | 'bottom' | 'left'
>

/**
 * Decorative circles behind each screen's content (the blob/dot motif from
 * the references). Positions are per screen; tweak them here.
 */
const PRESETS = {
  home: [
    { size: 180, color: colors.sun, top: 52, right: -48 },
    { size: 36, color: colors.magenta, top: 160, right: 104 }
  ],
  payment: [
    { size: 200, color: colors.sun, bottom: -70, left: -60 },
    { size: 28, color: colors.magenta, bottom: 150, left: 96 }
  ],
  vending: [
    { size: 220, color: colors.sun, top: 140, right: -70 },
    { size: 32, color: colors.magenta, top: 330, right: 150 }
  ],
  success: [
    { size: 300, color: colors.sun, top: 120, right: -90 },
    { size: 44, color: colors.magenta, top: 380, right: 190 },
    { size: 18, color: colors.blush, top: 96, right: 232 }
  ],
  error: [
    { size: 220, color: colors.sun, bottom: 60, right: -80 },
    { size: 24, color: colors.magenta, bottom: 250, right: 120 }
  ]
} satisfies Record<string, Dot[]>

type DecorPreset = keyof typeof PRESETS

const DecorDots = ({ preset }: { preset: DecorPreset }) => (
  <View style={StyleSheet.absoluteFill} pointerEvents="none">
    {PRESETS[preset].map(({ size, color, ...position }, index) => (
      <View
        key={index}
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          ...position
        }}
      />
    ))}
  </View>
)

export { DecorDots, type DecorPreset }
