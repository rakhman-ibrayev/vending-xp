import { useMachine } from '@/entities/machines/use-machine'
import { useI18n } from '@/lib/i18n'
import { colors, Text } from '@/ui'
import { View } from 'react-native'

/** The machine's support contacts from the admin panel, or null if not set. */
const useSupportContacts = () =>
  useMachine().data?.data.data?.support_contacts || null

/** "Support" label with the contacts in large magenta type. */
const SupportContacts = () => {
  const { t } = useI18n()
  const contacts = useSupportContacts()

  if (!contacts) return null

  return (
    <View style={{ gap: 6 }}>
      <Text variant="overline" color={colors.muted}>
        {t('support.title')}
      </Text>
      <Text
        variant="price"
        color={colors.magenta}
        numberOfLines={2}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
      >
        {contacts}
      </Text>
    </View>
  )
}

export { SupportContacts, useSupportContacts }
