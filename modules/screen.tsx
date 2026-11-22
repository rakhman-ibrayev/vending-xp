import { StatusBar } from '@/modules/status-bar'
import { colors, DecorDots, space, type DecorPreset } from '@/ui'
import { StatusBar as SystemStatusBar } from 'expo-status-bar'
import { StyleSheet, View, type ViewStyle } from 'react-native'

interface ScreenProps {
  children: React.ReactNode
  /** 'dark' = navy background with white top bar (success screen). */
  tone?: 'light' | 'dark'
  /** Decorative dots behind the content; see ui/decor-dots.tsx. */
  decor?: DecorPreset
  /** Style for the content area under the top bar (gap, alignment). */
  style?: ViewStyle
}

/**
 * Every kiosk screen: background, 20 px padding on all sides, the top bar
 * (language, help, clock) and optional decorative dots.
 */
const Screen = ({ children, tone = 'light', decor, style }: ScreenProps) => {
  const isDark = tone === 'dark'

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: isDark ? colors.navy : colors.blush,
          paddingTop: space.md,
          paddingBottom: space.page
        }
      ]}
    >
      {decor && <DecorDots preset={decor} />}
      <StatusBar dark={isDark} />
      <View style={[styles.content, style]}>{children}</View>
      <SystemStatusBar style={isDark ? 'light' : 'dark'} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: space.page,
    gap: space.page,
    overflow: 'hidden'
  },
  content: {
    flex: 1,
    gap: space.page
  }
})

export { Screen, type ScreenProps }
