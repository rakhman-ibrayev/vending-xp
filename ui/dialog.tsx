import { notifyActivity } from '@/lib/idle'
import { colors, radii } from '@/ui/tokens'
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle
} from 'react-native'

interface DialogProps {
  visible: boolean
  onClose: () => void
  /** Close when the dimmed backdrop is tapped (default true). */
  closeOnBackdrop?: boolean
  /** 'center' for dialogs, 'bottom' for sheets that rise from the bottom. */
  position?: 'center' | 'bottom'
  style?: ViewStyle
  children: React.ReactNode
}

/** Modal shell: navy backdrop and a blush card. Used by help, alert and exit dialogs. */
const Dialog = ({
  visible,
  onClose,
  closeOnBackdrop = true,
  position = 'center',
  style,
  children
}: DialogProps) => (
  <Modal
    transparent
    visible={visible}
    animationType="fade"
    onRequestClose={onClose}
  >
    <View
      style={[styles.root, position === 'bottom' && styles.rootBottom]}
      onTouchStart={notifyActivity}
    >
      <Pressable
        style={styles.backdrop}
        onPress={closeOnBackdrop ? onClose : undefined}
      />
      <View
        style={[styles.card, position === 'bottom' && styles.cardBottom, style]}
      >
        {children}
      </View>
    </View>
  </Modal>
)

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    padding: 20
  },
  rootBottom: {
    justifyContent: 'flex-end',
    padding: 0
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay
  },
  card: {
    backgroundColor: colors.blush,
    borderRadius: radii.xl,
    padding: 28,
    gap: 20
  },
  cardBottom: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0
  }
})

export { Dialog, type DialogProps }
