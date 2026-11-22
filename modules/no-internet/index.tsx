import { useI18n } from '@/lib/i18n'
import { Screen } from '@/modules/screen'
import { space, Text } from '@/ui'
import { useNetworkState } from 'expo-network'
import { StyleSheet } from 'react-native'

interface NoInternetProps {
  children?: React.ReactNode
}

const NoInternet = ({ children }: NoInternetProps) => {
  const { t } = useI18n()
  const { isConnected } = useNetworkState()

  if (isConnected) return children

  return (
    <Screen decor="vending" style={styles.content}>
      <Text variant="display">{t('noInternet.title')}</Text>
      <Text variant="bodyLg">{t('noInternet.message')}</Text>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
    gap: space.md
  }
})

export { NoInternet, type NoInternetProps }
