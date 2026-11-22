import { useI18n } from '@/lib/i18n'
import { Screen } from '@/modules/screen'
import { Button } from '@/ui'
import { router } from 'expo-router'
import { useEffect } from 'react'

/** Customers should never land here; bounce back home on its own. */
export default function NotFoundScreen() {
  const { t } = useI18n()

  useEffect(() => {
    const timer = setTimeout(() => router.replace('/'), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <Screen style={{ justifyContent: 'center' }}>
      <Button onPress={() => router.replace('/')}>{t('error.home')}</Button>
    </Screen>
  )
}
