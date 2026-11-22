import { useI18n, type TranslationKey } from '@/lib/i18n'
import { SupportContacts } from '@/modules/support-contacts'
import { Button, colors, Dialog, Text } from '@/ui'
import { StyleSheet, View } from 'react-native'

const STEPS: TranslationKey[] = ['help.step1', 'help.step2', 'help.step3']

interface HelpModalProps {
  isOpen: boolean
  onClose: () => void
}

/** "How to buy", opened from the "?" in the top bar. */
const HelpModal = ({ isOpen, onClose }: HelpModalProps) => {
  const { t } = useI18n()

  return (
    <Dialog visible={isOpen} onClose={onClose}>
      <Text variant="heading">{t('help.title')}</Text>

      <View style={styles.steps}>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text variant="price" color={colors.magenta} style={styles.number}>
              {index + 1}
            </Text>
            <Text variant="bodyLg" style={styles.stepText}>
              {t(step)}
            </Text>
          </View>
        ))}
      </View>

      <SupportContacts />

      <Button onPress={onClose}>{t('help.close')}</Button>
    </Dialog>
  )
}

const styles = StyleSheet.create({
  steps: {
    gap: 14
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14
  },
  number: {
    width: 28
  },
  stepText: {
    flex: 1,
    paddingTop: 3
  }
})

export { HelpModal, type HelpModalProps }
