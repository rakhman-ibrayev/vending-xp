import { colors } from '@/ui/tokens'
import { ActivityIndicator, StyleSheet, View } from 'react-native'

/** Full-screen loading overlay, driven by lib/loader. */
const Loading = ({ visible }: { visible: boolean }) => {
  if (!visible) return null

  return (
    <View style={styles.overlay}>
      <ActivityIndicator size={72} color={colors.magenta} />
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.veil,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  }
})

export { Loading }
