let colorCtx: CanvasRenderingContext2D | null = null

/** Converts any CSS color to #rrggbb for <input type="color">. */
export function toHexColor(color: string): string {
  if (/^#[0-9a-f]{6}$/i.test(color)) return color.toLowerCase()
  colorCtx ??= document.createElement('canvas').getContext('2d')
  if (!colorCtx) return '#000000'
  colorCtx.fillStyle = '#000000'
  colorCtx.fillStyle = color
  const v = colorCtx.fillStyle
  return /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000'
}
