import { colors, typography, type TextVariant } from '@/ui/tokens'
import { Text as RNText, type TextProps as RNTextProps } from 'react-native'

interface TextProps extends RNTextProps {
  /** Text style from the type scale in ui/tokens.ts. */
  variant?: TextVariant
  /** Any colour value; defaults to navy. Prefer values from `colors`. */
  color?: string
}

/** The only text component screens use. Size and font come from `variant`. */
const Text = ({
  variant = 'body',
  color = colors.navy,
  style,
  ...rest
}: TextProps) => (
  <RNText
    // Android's default 'highQuality' line breaking measures our custom fonts
    // slightly too narrow, so the last letter gets pushed out of the box and
    // clipped ("ҚАЗ" → "ҚА", "02" → "0"). 'simple' measures them correctly.
    textBreakStrategy="simple"
    style={[typography[variant], { color }, style]}
    {...rest}
  />
)

export { Text, type TextProps }
