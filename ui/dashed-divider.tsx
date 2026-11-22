import { colors } from '@/ui/tokens'
import { View } from 'react-native'
import Svg, { Line } from 'react-native-svg'

/** Ticket-style dashed line. (Android can't dash a single border side.) */
const DashedDivider = ({ color = colors.blush }: { color?: string }) => (
  <View style={{ height: 3 }}>
    <Svg width="100%" height={3}>
      <Line
        x1="0"
        y1="1.5"
        x2="100%"
        y2="1.5"
        stroke={color}
        strokeWidth={3}
        strokeDasharray="9 7"
      />
    </Svg>
  </View>
)

export { DashedDivider }
