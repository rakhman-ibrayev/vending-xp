import { SlotBadge } from '@/ui/slot-badge'
import { colors, radii } from '@/ui/tokens'
import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

interface ProductPhotoProps {
  uri?: string | null
  size: number
  /** Adds the red slot badge on the top-left corner. */
  slot?: number
  /** Colour of the surface behind the photo, for the badge ring. */
  surface?: string
  /** Tile colour; by default white, or blush when the surface is white. */
  tile?: string
}

/** Product photo on a rounded tile, cached on disk, with an optional slot badge. */
const ProductPhoto = ({
  uri,
  size,
  slot,
  surface,
  tile
}: ProductPhotoProps) => {
  // The empty tile doubles as the placeholder, so it must contrast with the surface.
  const tileColor =
    tile ?? (surface === colors.white ? colors.blush : colors.white)
  const badgeSize = size >= 160 ? 52 : size >= 80 ? 40 : 30

  return (
    <View>
      <View
        style={[
          styles.tile,
          { width: size, height: size, backgroundColor: tileColor },
          size >= 160 && styles.tileLarge
        ]}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={styles.image}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={150}
          />
        ) : null}
      </View>

      {slot != null && (
        <SlotBadge
          slot={slot}
          size={badgeSize}
          ringColor={surface}
          style={{
            position: 'absolute',
            top: -badgeSize / 5,
            left: -badgeSize / 5
          }}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  tileLarge: {
    borderRadius: radii.lg
  },
  image: {
    width: '92%',
    height: '92%'
  }
})

export { ProductPhoto, type ProductPhotoProps }
