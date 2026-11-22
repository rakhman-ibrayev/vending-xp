import { Text } from '@/ui/text'
import { colors, radii } from '@/ui/tokens'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native'

interface NumpadProps {
  onNumberPress: (digit: number) => void
  onBackspacePress: () => void
  onClearPress: () => void
  disabled?: boolean
  clearLabel?: string
  containerStyle?: ViewStyle
}

const ROWS = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9]
]

const Key = ({
  onPress,
  disabled,
  muted,
  children
}: {
  onPress: () => void
  disabled?: boolean
  muted?: boolean
  children: React.ReactNode
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      styles.key,
      muted && styles.keyMuted,
      pressed && styles.pressed,
      disabled && styles.disabled
    ]}
  >
    {children}
  </Pressable>
)

/** Digit keypad, used by the technician code entry. */
const Numpad = ({
  onNumberPress,
  onBackspacePress,
  onClearPress,
  disabled = false,
  clearLabel = 'Очистить',
  containerStyle
}: NumpadProps) => (
  <View style={[styles.container, containerStyle]}>
    {ROWS.map(row => (
      <View key={row[0]} style={styles.row}>
        {row.map(n => (
          <Key key={n} onPress={() => onNumberPress(n)} disabled={disabled}>
            <Text variant="price">{n}</Text>
          </Key>
        ))}
      </View>
    ))}

    <View style={styles.row}>
      <Key onPress={onClearPress} muted>
        <Text variant="label" color={colors.muted}>
          {clearLabel}
        </Text>
      </Key>
      <Key onPress={() => onNumberPress(0)} disabled={disabled}>
        <Text variant="price">0</Text>
      </Key>
      <Key onPress={onBackspacePress} muted>
        <MaterialCommunityIcons
          name="backspace-outline"
          size={28}
          color={colors.muted}
        />
      </Key>
    </View>
  </View>
)

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 14
  },
  row: {
    flexDirection: 'row',
    gap: 14
  },
  key: {
    flex: 1,
    height: 88,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center'
  },
  keyMuted: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.blushDeep
  },
  pressed: {
    opacity: 0.7
  },
  disabled: {
    opacity: 0.45
  }
})

export { Numpad, type NumpadProps }
