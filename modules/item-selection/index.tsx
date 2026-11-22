import { useAddMachineOrder } from '@/entities/machines/use-add-machine-order'
import { useMachine } from '@/entities/machines/use-machine'
import { useMachineProducts } from '@/entities/machines/use-machine-products'
import { useVendingMachine } from '@/entities/machines/use-vending-machine'
import type { MachineProduct } from '@/lib/api/types'
import { useI18n } from '@/lib/i18n'
import { useIdleTimer } from '@/lib/idle'
import { hideLoading, showLoading } from '@/lib/loader'
import { parseShelfLayout } from '@/services/xp-frame'
import { colors, ProductGrid, ProductSheet, space, Text } from '@/ui'
import { router } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

/** Clear the selection and go back to Kazakh after this long without touches. */
const IDLE_RESET_MS = 45_000

const ItemSelection = () => {
  const { t, resetLanguage } = useI18n()
  const [selected, setSelected] = useState<MachineProduct>()

  const { serialNumber } = useVendingMachine()
  const orderMutation = useAddMachineOrder()
  const productsQuery = useMachineProducts(serialNumber)
  const machineQuery = useMachine()

  // Only block the screen on the first load; restock refetches update the
  // grid in place.
  useEffect(() => {
    if (productsQuery.isLoading) showLoading?.()
    else hideLoading?.()
  }, [productsQuery.isLoading])

  useIdleTimer(IDLE_RESET_MS, () => {
    if (orderMutation.isPending) return
    setSelected(undefined)
    resetLanguage()
  })

  const products = useMemo(
    () => productsQuery.data?.data.data ?? [],
    [productsQuery.data]
  )
  const bySlot = useMemo(
    () => new Map(products.map(p => [p.slot_index, p])),
    [products]
  )
  // The grid mirrors the machine's physical shelves (vending_machines.shelf_layout).
  const shelves = useMemo(
    () => parseShelfLayout(machineQuery.data?.data.data?.shelf_layout) ?? [],
    [machineQuery.data]
  )

  const handlePay = (item: MachineProduct) => {
    if (!serialNumber) return

    orderMutation.mutate(
      { slot_index: item.slot_index },
      {
        onSuccess: ({ data }) => {
          if (data?.data?.id) {
            router.replace({
              pathname: '/orders/[orderId]',
              params: { orderId: data.data.id }
            })
          }
        }
      }
    )
  }

  return (
    <View style={styles.container}>
      <Text variant="display" style={styles.title}>
        {t('home.title')}
      </Text>

      {!productsQuery.isLoading &&
      (products.length === 0 || !shelves.length) ? (
        <View style={styles.emptyState}>
          <Text variant="bodyLg" color={colors.muted}>
            {t('home.empty')}
          </Text>
        </View>
      ) : (
        <ProductGrid shelves={shelves} bySlot={bySlot} onSelect={setSelected} />
      )}

      <ProductSheet
        item={selected}
        isPaying={orderMutation.isPending}
        onPay={handlePay}
        onClose={() => setSelected(undefined)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: space.page
  },
  title: {
    maxWidth: 420
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center'
  }
})

export { ItemSelection }
