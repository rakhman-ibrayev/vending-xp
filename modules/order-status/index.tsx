import { useI18n } from '@/lib/i18n'
import { SupportContacts, useSupportContacts } from '@/modules/support-contacts'
import { Button, colors, DashedDivider, radii, space, Text } from '@/ui'
import { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

/** Endless back-and-forth value for small looping motions. */
const useLoop = (to: number, duration: number, delay = 0) => {
  const value = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(value, {
          toValue: to,
          duration,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true
        }),
        Animated.timing(value, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true
        })
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [to, duration, delay, value])

  return value
}

const PulseDot = ({ color, delay }: { color: string; delay: number }) => {
  const scale = useLoop(1, 450, delay)

  return (
    <Animated.View
      style={[
        styles.pulseDot,
        {
          backgroundColor: color,
          transform: [
            {
              scale: scale.interpolate({
                inputRange: [0, 1],
                outputRange: [0.6, 1]
              })
            }
          ]
        }
      ]}
    />
  )
}

/** While the motor runs. */
const VendingState = () => {
  const { t } = useI18n()

  return (
    <View style={styles.centered}>
      <Text variant="display">{t('vend.title')}</Text>
      <Text variant="bodyLg">{t('vend.subtitle')}</Text>
      <View style={styles.pulseRow}>
        <PulseDot color={colors.sun} delay={0} />
        <PulseDot color={colors.magenta} delay={150} />
        <PulseDot color={colors.navy} delay={300} />
      </View>
    </View>
  )
}

/** After a successful vend. Shown on the dark (navy) screen. */
const SuccessState = () => {
  const { t } = useI18n()
  const offset = useLoop(16, 700)

  return (
    <View style={styles.fill}>
      <View style={styles.thanks}>
        <Text variant="script" color={colors.sun}>
          {t('success.title')}
        </Text>
        <View style={styles.care}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill={colors.magenta}>
            <Path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.2C19.5 16.4 12 21 12 21z" />
          </Svg>
          <Text variant="bodyLg" color={colors.white}>
            {t('success.care')}
          </Text>
        </View>
      </View>

      {/* Runs off the right edge, toward the PUSH door beside the screen. */}
      <View style={styles.pickup}>
        <Text variant="callout" style={styles.pickupText}>
          {t('success.pickup')}
        </Text>
        <Animated.View style={{ transform: [{ translateX: offset }] }}>
          <Svg
            width={56}
            height={56}
            viewBox="0 0 24 24"
            fill="none"
            stroke={colors.magenta}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M4 12h15M13 6l6 6-6 6" />
          </Svg>
        </Animated.View>
      </View>
    </View>
  )
}

interface ErrorStateProps {
  orderId: number
  onHome: () => void
}

/** After a failed vend: refunds are manual, so show what support needs. */
const ErrorState = ({ orderId, onHome }: ErrorStateProps) => {
  const { t } = useI18n()
  const hasSupport = !!useSupportContacts()

  return (
    <View style={styles.fill}>
      <View style={styles.errorText}>
        <Text variant="title">{t('error.title')}</Text>
        <Text variant="bodyLg">{t('error.message')}</Text>
      </View>

      <View style={styles.ticket}>
        <View style={styles.ticketSection}>
          <Text variant="overline" color={colors.muted}>
            {t('error.orderNumber')}
          </Text>
          <Text
            variant="hero"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.4}
          >
            № {orderId}
          </Text>
        </View>

        {hasSupport && (
          <>
            <View style={styles.ticketDivider}>
              <DashedDivider />
            </View>
            <View style={styles.ticketSection}>
              <SupportContacts />
            </View>
          </>
        )}
      </View>

      <View style={styles.fill} />

      <Button variant="secondary" onPress={onHome}>
        {t('error.home')}
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: {
    flex: 1
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    gap: space.md
  },
  pulseRow: {
    flexDirection: 'row',
    gap: space.md,
    marginTop: space.xl
  },
  pulseDot: {
    width: 28,
    height: 28,
    borderRadius: 14
  },
  thanks: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 200,
    gap: space.md
  },
  care: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  pickup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    marginRight: -space.page,
    marginBottom: 40,
    paddingVertical: 28,
    paddingLeft: 28,
    paddingRight: space.xl,
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderBottomLeftRadius: 28
  },
  pickupText: {
    flex: 1
  },
  errorText: {
    gap: space.md,
    marginTop: space.xl,
    marginBottom: 28
  },
  ticket: {
    backgroundColor: colors.white,
    borderRadius: radii.xl
  },
  ticketSection: {
    paddingVertical: space.xl,
    paddingHorizontal: 28,
    gap: space.xs
  },
  ticketDivider: {
    marginHorizontal: 28
  }
})

export { ErrorState, SuccessState, VendingState }
