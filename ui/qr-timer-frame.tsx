import { colors, radii } from '@/ui/tokens'
import { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import Svg, { Rect } from 'react-native-svg'

const AnimatedRect = Animated.createAnimatedComponent(Rect)

const STROKE = 6
const PADDING = 22

interface QrTimerFrameProps {
  value: string
  qrSize: number
  /** Remaining share of the payment window, 1 → 0. */
  progress: number
  /** Last seconds: the border turns magenta. */
  urgent: boolean
}

/** QR code in a white frame whose border drains as payment time runs out. */
const QrTimerFrame = ({
  value,
  qrSize,
  progress,
  urgent
}: QrTimerFrameProps) => {
  const size = qrSize + PADDING * 2
  const inner = size - STROKE
  const r = radii.lg
  const perimeter = 4 * (inner - 2 * r) + 2 * Math.PI * r

  const animated = useRef(new Animated.Value(progress)).current
  const previous = useRef(progress)

  useEffect(() => {
    const isRefill = progress > previous.current
    previous.current = progress

    Animated.timing(animated, {
      toValue: progress,
      duration: isRefill ? 400 : 1000,
      easing: isRefill ? Easing.out(Easing.cubic) : Easing.linear,
      useNativeDriver: false
    }).start()
  }, [animated, progress])

  const dashOffset = animated.interpolate({
    inputRange: [0, 1],
    outputRange: [perimeter, 0]
  })

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Rect
          x={STROKE / 2}
          y={STROKE / 2}
          width={inner}
          height={inner}
          rx={r}
          fill={colors.white}
          stroke={colors.blushDeep}
          strokeWidth={STROKE}
        />
        <AnimatedRect
          x={STROKE / 2}
          y={STROKE / 2}
          width={inner}
          height={inner}
          rx={r}
          fill="none"
          stroke={urgent ? colors.magenta : colors.navy}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${perimeter} ${perimeter}`}
          strokeDashoffset={dashOffset}
        />
      </Svg>

      <View style={styles.qr}>
        <QRCode value={value} size={qrSize} color={colors.navy} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  qr: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center'
  }
})

export { QrTimerFrame, type QrTimerFrameProps }
