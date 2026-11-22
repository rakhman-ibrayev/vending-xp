import { Text } from '@/ui/text'
import { colors, radii } from '@/ui/tokens'
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type TextStyle,
  type ViewStyle
} from 'react-native'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps {
  children: React.ReactNode
  onPress: () => void
  /** primary: magenta fill · secondary: navy outline · ghost: text only */
  variant?: ButtonVariant
  /** large: the main action on a screen (80 px) */
  size?: 'regular' | 'large'
  disabled?: boolean
  isLoading?: boolean
  icon?: React.ReactNode
  style?: ViewStyle
  textStyle?: TextStyle
}

const Button = ({
  children,
  onPress,
  variant = 'primary',
  size = 'regular',
  disabled,
  isLoading = false,
  icon,
  style,
  textStyle
}: ButtonProps) => {
  const isPrimary = variant === 'primary'

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      style={({ pressed }) => [
        styles.base,
        size === 'large' && styles.large,
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
        style
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={isPrimary ? colors.white : colors.navy} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text
            variant={variant === 'ghost' ? 'label' : 'action'}
            color={isPrimary ? colors.white : colors.navy}
            style={[
              styles.label,
              size === 'large' && styles.largeText,
              textStyle
            ]}
            // Fixed-height button: long labels shrink instead of wrapping out.
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {children}
          </Text>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    height: 64,
    paddingHorizontal: 24,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center'
  },
  large: {
    height: 80,
    borderRadius: radii.lg
  },
  label: {
    flexShrink: 1
  },
  largeText: {
    fontSize: 26,
    lineHeight: 32
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    maxWidth: '100%'
  },
  primary: {
    backgroundColor: colors.magenta
  },
  secondary: {
    borderWidth: 3,
    borderColor: colors.navy
  },
  ghost: {
    height: 56
  },
  pressed: {
    opacity: 0.8
  },
  disabled: {
    opacity: 0.45
  }
})

export { Button, type ButtonProps, type ButtonVariant }
