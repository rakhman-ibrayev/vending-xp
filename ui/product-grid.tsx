import type { MachineProduct } from '@/lib/api/types'
import { planGrid } from '@/ui/grid-plan'
import { ProductCard } from '@/ui/product-card'
import { space } from '@/ui/tokens'
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

interface ProductGridProps {
  /** Shelves top to bottom, slot numbers left to right (machine shelf_layout). */
  shelves: readonly (readonly number[])[]
  bySlot: Map<number, MachineProduct>
  onSelect: (item: MachineProduct) => void
}

/** The home grid, mirroring the machine's shelves; layout rules in ui/grid-plan.ts. */
const ProductGrid = ({ shelves, bySlot, onSelect }: ProductGridProps) => {
  const [box, setBox] = useState<{ width: number; height: number }>()

  const renderGrid = ({ width, height }: { width: number; height: number }) => {
    const { rows, rowHeight, scrolls } = planGrid(
      shelves,
      width,
      height,
      space.card
    )

    const content = rows.map(({ slots, size, photoSize }) => (
      <View
        key={slots.join('-')}
        style={[styles.row, scrolls ? { height: rowHeight } : styles.fill]}
      >
        {slots.map(slot => (
          <ProductCard
            key={slot}
            slot={slot}
            item={bySlot.get(slot)}
            size={size}
            photoSize={photoSize}
            onPress={onSelect}
          />
        ))}
      </View>
    ))

    return scrolls ? (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator
      >
        {content}
      </ScrollView>
    ) : (
      content
    )
  }

  return (
    <View
      style={styles.grid}
      onLayout={e => {
        const { width, height } = e.nativeEvent.layout
        if (width !== box?.width || height !== box?.height)
          setBox({ width, height })
      }}
    >
      {box && box.width > 0 && box.height > 0 && renderGrid(box)}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flex: 1,
    gap: space.card
  },
  fill: {
    flex: 1
  },
  row: {
    flexDirection: 'row',
    gap: space.card
  },
  // The scroll view clips its content, so it extends 8 px past the grid to
  // keep the slot badges sticking out of the cards' corners visible.
  scroll: {
    margin: -8
  },
  scrollContent: {
    gap: space.card,
    padding: 8
  }
})

export { ProductGrid, type ProductGridProps }
