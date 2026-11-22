import { useMachine } from '@/entities/machines/use-machine'
import { Button, colors, Dialog, Numpad, radii, Text } from '@/ui'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { BackHandler, StyleSheet, View } from 'react-native'

interface ExitModalProps {
  onClose: () => void
  isOpen: boolean
}

/** Technician mode: code entry, then motor test or leaving the kiosk. */
const ExitModal = ({ onClose, isOpen }: ExitModalProps) => {
  const machineQuery = useMachine()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [isUnlocked, setIsUnlocked] = useState(false)

  const handleNumberPress = (digit: number) => {
    setCode(prev => prev + digit.toString())
    setError('')
  }

  const handleBackspace = () => {
    setCode(prev => prev.slice(0, -1))
  }

  const handleClear = () => {
    setCode('')
  }

  const handleSubmit = () => {
    if (
      code === machineQuery.data?.data.data?.technician_password ||
      code === process.env.EXPO_PUBLIC_TECHNICIAN_CODE
    ) {
      setIsUnlocked(true)
    } else {
      setError('Неверный пароль')
    }
  }

  const handleExit = () => {
    BackHandler.exitApp()
    onClose()
  }

  const handleMotorTest = () => {
    onClose()
    router.push('/motor-test')
  }

  useEffect(() => {
    setCode('')
    setError('')
    setIsUnlocked(false)
  }, [isOpen])

  return (
    <Dialog visible={isOpen} onClose={onClose} position="bottom">
      {isUnlocked ? (
        <>
          <Text variant="heading">Режим техника</Text>

          <Button variant="secondary" onPress={handleMotorTest}>
            Тест моторов
          </Button>

          <Button onPress={handleExit}>Выйти из приложения</Button>

          <Button variant="ghost" onPress={onClose}>
            Отмена
          </Button>
        </>
      ) : (
        <>
          <Text variant="heading">Вы уверены, что хотите выйти?</Text>

          <View style={[styles.codeDisplay, !!error && styles.codeError]}>
            <Text variant="price" numberOfLines={1} ellipsizeMode="head">
              {'*'.repeat(code.length)}
            </Text>
          </View>
          {!!error && (
            <Text variant="small" color={colors.danger}>
              {error}
            </Text>
          )}

          <Numpad
            onNumberPress={handleNumberPress}
            onBackspacePress={handleBackspace}
            onClearPress={handleClear}
          />

          <View style={styles.buttonRow}>
            <Button variant="secondary" onPress={onClose} style={styles.flex}>
              Отмена
            </Button>
            <Button onPress={handleSubmit} style={styles.flex}>
              Выйти
            </Button>
          </View>
        </>
      )}
    </Dialog>
  )
}

const styles = StyleSheet.create({
  codeDisplay: {
    height: 64,
    borderRadius: radii.sm,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center'
  },
  codeError: {
    borderColor: colors.danger
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 14
  },
  flex: {
    flex: 1
  }
})

export { ExitModal, type ExitModalProps }
