import { Button } from '@/ui/button'
import { Dialog } from '@/ui/dialog'
import { Text } from '@/ui/text'
import { StyleSheet, View } from 'react-native'

interface AlertProps {
  visible: boolean
  title?: string
  message?: string
  positiveText?: string
  negativeText?: string
  onPositivePress: () => void
  onNegativePress: () => void
  /** Close when the backdrop is tapped. */
  overlayClose?: boolean
}

/** Confirmation dialog, shown through `alert()` from lib/alert. */
const Alert = ({
  visible,
  title,
  message,
  positiveText,
  negativeText,
  onPositivePress,
  onNegativePress,
  overlayClose = false
}: AlertProps) => (
  <Dialog
    visible={visible}
    onClose={onNegativePress}
    closeOnBackdrop={overlayClose}
  >
    {!!title && <Text variant="heading">{title}</Text>}
    {!!message && <Text variant="bodyLg">{message}</Text>}

    <View style={styles.buttons}>
      {!!negativeText && (
        <Button
          variant="secondary"
          onPress={onNegativePress}
          style={styles.button}
        >
          {negativeText}
        </Button>
      )}
      {!!positiveText && (
        <Button onPress={onPositivePress} style={styles.button}>
          {positiveText}
        </Button>
      )}
    </View>
  </Dialog>
)

const styles = StyleSheet.create({
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8
  },
  button: {
    flex: 1,
    paddingHorizontal: 12
  }
})

export { Alert, type AlertProps }
