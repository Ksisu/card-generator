import { describe, expect, it } from 'vitest'
import { computeLayout, pageDimensions } from './layout'
import { defaultLayout, type PageLayout } from './template'

const card = { width: 90.5, height: 55.5 }
const layout = (patch: Partial<PageLayout> = {}): PageLayout => ({ ...defaultLayout(), ...patch })

describe('pageDimensions', () => {
  it('swaps the sides for landscape', () => {
    expect(pageDimensions(layout())).toEqual({ width: 210, height: 297 })
    expect(pageDimensions(layout({ orientation: 'landscape' }))).toEqual({ width: 297, height: 210 })
  })

  it('uses the custom size, whichever way it was entered', () => {
    expect(pageDimensions(layout({ pageSize: 'custom', pageWidth: 300, pageHeight: 100 }))).toEqual({ width: 100, height: 300 })
  })
})

describe('computeLayout', () => {
  it('fits 2 × 4 name cards on A4 portrait', () => {
    const r = computeLayout(card, layout(), 20)
    expect([r.cols, r.rows, r.perPage, r.pages]).toEqual([2, 4, 8, 3])
    expect(r.positions).toHaveLength(20)
    expect(r.positions[8]).toMatchObject({ page: 1 })
  })

  it('ends the printed page at the bottom of the card grid', () => {
    // 145 × 100 mm cards, 2 × 2 on A4 landscape, 2 mm row gap: grid 202 mm high, centred → 4 mm above and below.
    const r = computeLayout({ width: 145, height: 100 }, layout({ orientation: 'landscape', margin: 1 }), 8)
    expect([r.cols, r.rows, r.pages]).toEqual([2, 2, 2])
    expect(r.contentBottom).toBeCloseTo(206)
    const top = computeLayout({ width: 145, height: 100 }, layout({ orientation: 'landscape', margin: 1, center: false }), 8)
    expect(top.contentBottom).toBeCloseTo(203)
  })

  it('fits 2 × 3 name cards on A4 landscape', () => {
    const r = computeLayout(card, layout({ orientation: 'landscape' }), 20)
    expect([r.cols, r.rows, r.perPage, r.pages]).toEqual([2, 3, 6, 4])
  })

  it('centres the grid on the page', () => {
    const r = computeLayout(card, layout(), 1)
    const gridWidth = 2 * 90.5 + 5
    const gridHeight = 4 * 55.5 + 3 * 2
    expect(r.offsetX).toBeCloseTo((210 - gridWidth) / 2)
    expect(r.offsetY).toBeCloseTo((297 - gridHeight) / 2)
    expect(r.positions[0]).toEqual({ page: 0, x: r.offsetX, y: r.offsetY })
  })

  it('starts at the margin when not centred, and steps by card size plus gap', () => {
    const r = computeLayout(card, layout({ center: false }), 3)
    expect(r.positions[0]).toEqual({ page: 0, x: 10, y: 10 })
    expect(r.positions[1]).toEqual({ page: 0, x: 10 + 90.5 + 5, y: 10 })
    expect(r.positions[2]).toEqual({ page: 0, x: 10, y: 10 + 55.5 + 2 })
  })

  it('counts a card that fits exactly', () => {
    const r = computeLayout({ width: 190, height: 277 }, layout(), 1)
    expect(r.perPage).toBe(1)
  })

  it('reports zero when the card does not fit', () => {
    const r = computeLayout({ width: 250, height: 50 }, layout(), 5)
    expect([r.perPage, r.pages, r.positions.length]).toEqual([0, 0, 0])
  })

  it('handles custom paper', () => {
    const r = computeLayout({ width: 50, height: 50 }, layout({ pageSize: 'custom', pageWidth: 120, pageHeight: 120, margin: 5, gapX: 0, gapY: 0 }), 4)
    expect([r.cols, r.rows, r.pages]).toEqual([2, 2, 1])
  })
})
