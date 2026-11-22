import { useMachine } from '@/entities/machines/use-machine'
import { useVendingMachine } from '@/entities/machines/use-vending-machine'
import { hideLoading, showLoading } from '@/lib/loader'
import { Button, colors, radii, space, Text } from '@/ui'
import { StyleSheet, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'

interface MachineRegistrationProps {
  children?: React.ReactNode
}

/** Technician-facing: shown until the backend knows this device's ID. */
const MachineRegistration = ({ children }: MachineRegistrationProps) => {
  const { serialNumber } = useVendingMachine()
  const machineQuery = useMachine()

  if (!serialNumber) return null

  if (machineQuery.isLoading || machineQuery.isFetching) {
    showLoading?.()
  } else {
    hideLoading?.()
  }

  if (machineQuery.isError) {
    const machineAddUrl = new URL(
      `${process.env.EXPO_PUBLIC_ADMIN_APP_URL}?serial_number=${serialNumber}`
    )

    return (
      <View style={styles.container}>
        <Text variant="title">Аппарат не зарегистрирован</Text>

        <View style={styles.card}>
          <QRCode
            size={200}
            value={machineAddUrl.toString()}
            color={colors.navy}
          />

          <Text variant="body" style={styles.center}>
            Отсканируйте QR-код или перейдите в панель добавления аппаратов и
            вручную введите серийный номер:
          </Text>

          <Text variant="label" selectable>
            {serialNumber || '—'}
          </Text>
        </View>

        <Button onPress={machineQuery.refetch}>Проверить регистрацию</Button>

        <Text variant="small" color={colors.muted}>
          После регистрации аппарата нажмите кнопку выше, чтобы обновить статус.
        </Text>
      </View>
    )
  }

  return children
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: space.xl
  },
  card: {
    alignItems: 'center',
    gap: space.lg,
    padding: space.xl,
    borderRadius: radii.xl,
    backgroundColor: colors.white
  },
  center: {
    textAlign: 'center'
  }
})

export { MachineRegistration, type MachineRegistrationProps }
