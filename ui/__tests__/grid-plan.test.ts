import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { MIN_ROW_HEIGHT, planGrid } from '../grid-plan'

// Roughly the home grid's area on the 7" kiosk screen.
const WIDTH = 560
const HEIGHT = 760
const GAP = 14

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)

const allSlots = (plan: ReturnType<typeof planGrid>) =>
  plan.rows.flatMap(r => r.slots).sort((a, b) => a - b)

describe('planGrid', () => {
  it('current machine: 2 single shelves + 3 pairs fit without scrolling', () => {
    const plan = planGrid(
      [[1], [2], [3, 4], [5, 6], [7, 8]],
      WIDTH,
      HEIGHT,
      GAP
    )

    assert.equal(plan.scrolls, false)
    assert.equal(plan.rows.length, 5)
    assert.equal(plan.rows[0].size, 'large')
    assert.ok(plan.rows[0].photoSize > 0)
    assert.equal(plan.rows[2].size, 'medium')
    assert.ok(plan.rows[2].photoSize > 0)
  })

  it('12 slots on 7 shelves: cards go small but keep a photo', () => {
    const shelves = [[1], [2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12]]
    const plan = planGrid(shelves, WIDTH, HEIGHT, GAP)

    assert.equal(plan.scrolls, false)
    assert.ok(plan.rowHeight >= MIN_ROW_HEIGHT)
    assert.equal(plan.rows[3].size, 'small')
    assert.ok(plan.rows[3].photoSize > 0)
    assert.deepEqual(allSlots(plan), range(1, 12))
  })

  it('4 slots per shelf: narrow cards drop the photo', () => {
    const plan = planGrid(
      [range(1, 4), range(5, 8), range(9, 12)],
      WIDTH,
      HEIGHT,
      GAP
    )

    assert.equal(plan.rows[0].slots.length, 4)
    assert.equal(plan.rows[0].size, 'small')
    assert.equal(plan.rows[0].photoSize, 0)
  })

  it('a shelf too wide to fit wraps onto extra rows, keeping slot order', () => {
    const plan = planGrid([range(1, 10)], WIDTH, HEIGHT, GAP)

    assert.deepEqual(
      plan.rows.map(r => r.slots),
      [range(1, 4), range(5, 8), [9, 10]]
    )
  })

  it('controller maximum (10 × 10): scrolls with rows at the minimum height', () => {
    const shelves = range(0, 9).map(s => range(s * 10 + 1, s * 10 + 10))
    const plan = planGrid(shelves, WIDTH, HEIGHT, GAP)

    assert.equal(plan.scrolls, true)
    assert.equal(plan.rowHeight, MIN_ROW_HEIGHT)
    assert.deepEqual(allSlots(plan), range(1, 100))
  })

  it('no shelves: no rows and no crash', () => {
    const plan = planGrid([], WIDTH, HEIGHT, GAP)

    assert.deepEqual(plan.rows, [])
    assert.equal(plan.scrolls, false)
  })
})
