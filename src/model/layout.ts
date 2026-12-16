import type { CardSpec, Orientation, PageLayout, PageSize } from './template'

/** Portrait page sizes in mm. */
export const PAGE_SIZES: Record<Exclude<PageSize, 'custom'>, { width: number; height: number }> = {
  A4: { width: 210, height: 297 },
  A5: { width: 148, height: 210 },
  A3: { width: 297, height: 420 },
  Letter: { width: 215.9, height: 279.4 },
  Legal: { width: 215.9, height: 355.6 },
}

export function pageDimensions(layout: PageLayout, orientation: Orientation = layout.orientation) {
  const base =
    layout.pageSize === 'custom'
      ? { width: layout.pageWidth, height: layout.pageHeight }
      : PAGE_SIZES[layout.pageSize]
  const short = Math.min(base.width, base.height)
  const long = Math.max(base.width, base.height)
  return orientation === 'landscape' ? { width: long, height: short } : { width: short, height: long }
}

export interface CardPosition {
  page: number
  x: number
  y: number
}

export interface LayoutResult {
  pageWidth: number
  pageHeight: number
  cols: number
  rows: number
  perPage: number
  pages: number
  offsetX: number
  offsetY: number
  /**
   * Where the lowest card row ends (mm from the top). Printed pages end here instead of at the
   * paper edge, so a printer's margins cannot push the empty strip below onto an extra sheet.
   */
  contentBottom: number
  positions: CardPosition[]
}

// Tolerance so that sizes which fit exactly are not lost to floating-point error.
const EPS = 1e-6

function fitCount(available: number, size: number, gap: number): number {
  if (size <= 0 || available + EPS < size) return 0
  return Math.floor((available + gap + EPS) / (size + gap))
}

/** Places `count` cards in a grid on as many pages as needed. */
export function computeLayout(
  card: Pick<CardSpec, 'width' | 'height'>,
  layout: PageLayout,
  count: number,
  orientation: Orientation = layout.orientation,
): LayoutResult {
  const { width: pageWidth, height: pageHeight } = pageDimensions(layout, orientation)
  const cols = fitCount(pageWidth - 2 * layout.margin, card.width, layout.gapX)
  const rows = fitCount(pageHeight - 2 * layout.margin, card.height, layout.gapY)
  const perPage = cols * rows
  const pages = perPage > 0 ? Math.ceil(count / perPage) : 0
  const gridWidth = cols * card.width + Math.max(0, cols - 1) * layout.gapX
  const gridHeight = rows * card.height + Math.max(0, rows - 1) * layout.gapY
  const offsetX = layout.center ? (pageWidth - gridWidth) / 2 : layout.margin
  const offsetY = layout.center ? (pageHeight - gridHeight) / 2 : layout.margin

  const positions: CardPosition[] = []
  if (perPage > 0) {
    for (let i = 0; i < count; i++) {
      const page = Math.floor(i / perPage)
      const slot = i % perPage
      const col = slot % cols
      const row = Math.floor(slot / cols)
      positions.push({
        page,
        x: offsetX + col * (card.width + layout.gapX),
        y: offsetY + row * (card.height + layout.gapY),
      })
    }
  }
  const contentBottom = Math.min(pageHeight, offsetY + gridHeight)
  return { pageWidth, pageHeight, cols, rows, perPage, pages, offsetX, offsetY, contentBottom, positions }
}
