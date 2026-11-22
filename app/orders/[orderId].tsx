import { machinesQueries } from '@/entities/machines/machines.rq'
import { useCancelOrder } from '@/entities/orders/use-cancel-order'
import { useFailOrder } from '@/entities/orders/use-fail-order'
import { useOrder } from '@/entities/orders/use-order'
import { alert } from '@/lib/alert'
import { useI18n } from '@/lib/i18n'
import {
  disableVersionUpdates,
  enableVersionUpdates
} from '@/lib/version-updates/use-update-version'
import { ErrorState, SuccessState, VendingState } from '@/modules/order-status'
import { Screen } from '@/modules/screen'
import VendingMachineAPI from '@/services/vending-machine'
import {
  Button,
  colors,
  KaspiMark,
  ProductStrip,
  QrTimerFrame,
  space,
  Text,
  toneForProduct
} from '@/ui'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import { useQuery } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

/** Total time to pay before the order is cancelled. */
const PAYMENT_WINDOW_S = 90
/** From here the frame turns magenta and "extend time" appears. */
const URGENT_THRESHOLD_S = 30
const REFETCH_INTERVAL_MS = 3000
const SUCCESS_RETURN_MS = 10_000
/** Long enough to note the order number and support contacts. */
const ERROR_RETURN_MS = 30_000
const QR_SIZE = 260

type VendStatus = 'idle' | 'pending' | 'success' | 'error'

const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const Order = () => {
  const { t, resetLanguage, productName } = useI18n()
  const orderId = Number(useLocalSearchParams().orderId)

  const [refetchInterval, setRefetchInterval] = useState<number | false>(
    REFETCH_INTERVAL_MS
  )
  const orderQuery = useOrder(orderId, refetchInterval)
  const cancelMutation = useCancelOrder()
  const failMutation = useFailOrder()

  // Read-only: the product photo comes from the home screen's cached list.
  const productsQuery = useQuery({
    ...machinesQueries.machineProducts(),
    enabled: false
  })

  const [vendStatus, setVendStatus] = useState<VendStatus>('idle')
  const [secondsLeft, setSecondsLeft] = useState(PAYMENT_WINDOW_S)

  const order = orderQuery.data?.data.data
  const isPaid = order?.status === 'paid'
  const isWaitingForPayment = vendStatus === 'idle' && !isPaid
  const product = productsQuery.data?.data.data?.find(
    p => p.slot_index === order?.slot_index
  )?.products

  /** Leave the order screen; after a finished purchase, reset for the next customer. */
  const goHome = (purchaseFinished: boolean) => {
    if (purchaseFinished) resetLanguage()
    router.replace('/')
  }

  const handleCancelOrder = () => {
    alert({
      title: t('pay.cancelTitle'),
      message: t('pay.cancelMessage'),
      type: 'warning',
      positiveText: t('pay.cancelConfirm'),
      negativeText: t('pay.cancelKeep'),
      onPositivePress: () => {
        cancelMutation.mutate(orderId)
        goHome(false)
      }
    })
  }

  // Block OTA reloads while a purchase is on screen.
  useEffect(() => {
    disableVersionUpdates()
    return () => enableVersionUpdates()
  }, [])

  // Payment countdown; stops as soon as the order is paid.
  useEffect(() => {
    if (!isWaitingForPayment) return

    const timer = setInterval(() => {
      setSecondsLeft(prev => Math.max(0, prev - 1))
    }, 1000)

    return () => clearInterval(timer)
  }, [isWaitingForPayment])

  useEffect(() => {
    if (secondsLeft === 0 && isWaitingForPayment) {
      cancelMutation.mutate(orderId)
      goHome(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, isWaitingForPayment])

  // Vend once the order is paid.
  useEffect(() => {
    if (!isPaid || vendStatus !== 'idle' || order?.slot_index == null) return

    setVendStatus('pending')

    VendingMachineAPI.vendProduct(order.slot_index).then(result => {
      setRefetchInterval(false)

      if (result.success) {
        setVendStatus('success')
      } else {
        setVendStatus('error')
        failMutation.mutate(orderId)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaid])

  // Return home automatically after the result is shown.
  useEffect(() => {
    if (vendStatus !== 'success' && vendStatus !== 'error') return

    const timer = setTimeout(
      () => goHome(true),
      vendStatus === 'success' ? SUCCESS_RETURN_MS : ERROR_RETURN_MS
    )

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vendStatus])

  if (!order) return null

  if (vendStatus === 'pending') {
    return (
      <Screen decor="vending">
        <VendingState />
      </Screen>
    )
  }

  if (vendStatus === 'success') {
    return (
      <Screen tone="dark" decor="success">
        <SuccessState />
      </Screen>
    )
  }

  if (vendStatus === 'error') {
    return (
      <Screen decor="error">
        <ErrorState orderId={orderId} onHome={() => goHome(true)} />
      </Screen>
    )
  }

  const isUrgent = secondsLeft <= URGENT_THRESHOLD_S

  return (
    <Screen decor="payment" style={styles.payment}>
      <ProductStrip
        // The order only stores the Russian name; the cached product has both.
        name={
          productName(product) || order.product_name || t('product.unknown')
        }
        price={order.product_price}
        image={product?.image}
        slot={order.slot_index}
        tone={toneForProduct(product?.category, order.slot_index ?? 1)}
      />

      <View style={styles.heading}>
        <View style={styles.titleRow}>
          <KaspiMark size={38} />
          <Text variant="title" style={styles.title}>
            {t('pay.title')}
          </Text>
        </View>
        <Text variant="bodyLg">{t('pay.subtitle')}</Text>
      </View>

      <View style={styles.qrSection}>
        <QrTimerFrame
          value={order.qr_link}
          qrSize={QR_SIZE}
          progress={secondsLeft / PAYMENT_WINDOW_S}
          urgent={isUrgent}
        />

        <View style={styles.timerRow}>
          <View style={styles.timerDot} />
          <Text variant="label" color={isUrgent ? colors.magenta : colors.navy}>
            {t('pay.waiting')} · {formatCountdown(secondsLeft)}
          </Text>
        </View>

        {isUrgent && (
          <Button
            variant="secondary"
            onPress={() => setSecondsLeft(PAYMENT_WINDOW_S)}
            icon={
              <MaterialCommunityIcons
                name="timer-plus-outline"
                size={24}
                color={colors.navy}
              />
            }
          >
            {t('pay.extend')}
          </Button>
        )}
      </View>

      <Button variant="ghost" onPress={handleCancelOrder}>
        {t('pay.cancel')}
      </Button>
    </Screen>
  )
}

const styles = StyleSheet.create({
  payment: {
    gap: space.xl
  },
  heading: {
    gap: space.sm
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg
  },
  title: {
    flex: 1
  },
  qrSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  timerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.magenta
  }
})

export default Order
