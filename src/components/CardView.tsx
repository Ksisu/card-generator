import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { fontsReady } from '../fonts'
import type { Row } from '../model/rows'
import { fontCss, type Template, type TextElement } from '../model/template'

const JUSTIFY = { top: 'flex-start', middle: 'center', bottom: 'flex-end' } as const
const ALIGN_ITEMS = { left: 'flex-start', center: 'center', right: 'flex-end' } as const
const MIN_FONT_PT = 4

/** The text a text element shows on a card. */
function textValue(el: TextElement, values: Row | null): string {
  if (!el.field) return el.text
  return values ? (values[el.id] ?? '') : el.text
}

function fits(box: HTMLElement, inner: HTMLElement): boolean {
  return inner.offsetWidth <= box.clientWidth + 0.5 && inner.offsetHeight <= box.clientHeight + 0.5
}

/** Shrinks the font of every auto-shrink text in `root` until it fits its box. */
function fitTexts(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-shrink]').forEach((box) => {
    const inner = box.firstElementChild as HTMLElement | null
    const max = Number(box.dataset.shrink)
    box.style.fontSize = `${max}pt`
    if (!inner || fits(box, inner)) return
    let lo = MIN_FONT_PT
    let hi = max
    for (let i = 0; i < 12 && hi - lo > 0.05; i++) {
      const mid = (lo + hi) / 2
      box.style.fontSize = `${mid}pt`
      if (fits(box, inner)) lo = mid
      else hi = mid
    }
    box.style.fontSize = `${lo}pt`
  })
}

interface Props {
  template: Template
  /** Row of field values; null shows each field's sample text (editor preview). */
  values: Row | null
  className?: string
  style?: CSSProperties
}

/** One card at real size, positioned in millimetres. */
export function CardView({ template, values, className, style }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const { card, layout } = template

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    fitTexts(root)
    let cancelled = false
    void fontsReady.then(() => {
      if (!cancelled) fitTexts(root)
    })
    return () => {
      cancelled = true
    }
  }, [template, values])

  return (
    <div
      ref={ref}
      className={['card', layout.cutBorder ? 'card--cut' : '', className].filter(Boolean).join(' ')}
      style={{ width: `${card.width}mm`, height: `${card.height}mm`, background: card.background, ...style }}
    >
      {template.elements.map((el) => {
        const box: CSSProperties = {
          left: `${el.x}mm`,
          top: `${el.y}mm`,
          width: `${el.width}mm`,
          height: `${el.height}mm`,
        }
        if (el.type === 'image') {
          return el.src ? (
            <img key={el.id} className="card-image" src={el.src} alt="" draggable={false} style={{ ...box, opacity: el.opacity }} />
          ) : null
        }
        const value = textValue(el, values)
        return (
          <div
            key={el.id}
            className="card-text"
            data-shrink={el.autoShrink ? el.fontSize : undefined}
            style={{
              ...box,
              justifyContent: JUSTIFY[el.valign],
              alignItems: ALIGN_ITEMS[el.align],
              fontFamily: fontCss(el.fontFamily),
              fontSize: `${el.fontSize}pt`,
              fontWeight: el.bold ? 700 : 400,
              fontStyle: el.italic ? 'italic' : 'normal',
              color: el.color,
              textTransform: el.uppercase ? 'uppercase' : 'none',
            }}
          >
            <div style={{ textAlign: el.align, whiteSpace: el.autoShrink ? 'nowrap' : 'pre-line' }}>{value}</div>
          </div>
        )
      })}
    </div>
  )
}
