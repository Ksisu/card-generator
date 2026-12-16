import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { CardElement, Template } from '../../model/template'
import type { EditOptions } from '../../useHistory'
import { CardView } from '../CardView'

export const PX_PER_MM = 96 / 25.4
const MAX_ZOOM = 3
const MAX_STAGE_HEIGHT = 520
const MIN_SIZE_MM = 1

interface DragState {
  id: string
  mode: 'move' | 'resize'
  pointerX: number
  pointerY: number
  start: Pick<CardElement, 'x' | 'y' | 'width' | 'height'>
  ratio: number | null
  /** Undo key shared by every change of this drag. */
  history: EditOptions
}

interface Props {
  template: Template
  selectedId: string | null
  onSelect: (id: string | null) => void
  /** `options` makes all changes of one drag a single undo step. */
  onChangeElement: (id: string, patch: Partial<CardElement>, options: EditOptions) => void
}

const snap = (v: number, free: boolean) => (free ? Math.round(v * 100) / 100 : Math.round(v * 2) / 2)

/**
 * The card on a cutting mat, enlarged to fit. Elements are moved by dragging and resized
 * by their corner handle; pointer deltas are converted from screen pixels to millimetres.
 */
export function EditorCanvas({ template, selectedId, onSelect, onChangeElement }: Props) {
  const matRef = useRef<HTMLDivElement>(null)
  const [available, setAvailable] = useState(700)
  const drag = useRef<DragState | null>(null)
  const gesture = useRef(0)

  useLayoutEffect(() => {
    const mat = matRef.current
    if (!mat) return
    const ro = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width))
    ro.observe(mat)
    return () => ro.disconnect()
  }, [])

  const { card } = template
  const cardW = card.width * PX_PER_MM
  const cardH = card.height * PX_PER_MM
  const zoom = Math.max(0.1, Math.min(MAX_ZOOM, (available - 64) / cardW, MAX_STAGE_HEIGHT / cardH))
  const hairline = `${1 / zoom}px`
  const selected = template.elements.find((e) => e.id === selectedId) ?? null

  function begin(e: ReactPointerEvent, el: CardElement, mode: DragState['mode']) {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    onSelect(el.id)
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current += 1
    drag.current = {
      id: el.id,
      mode,
      pointerX: e.clientX,
      pointerY: e.clientY,
      start: { x: el.x, y: el.y, width: el.width, height: el.height },
      ratio: el.type === 'image' && el.keepAspect && el.width > 0 ? el.height / el.width : null,
      history: { key: `drag:${gesture.current}`, sticky: true },
    }
  }

  function move(e: ReactPointerEvent) {
    const d = drag.current
    if (!d) return
    const dx = (e.clientX - d.pointerX) / (zoom * PX_PER_MM)
    const dy = (e.clientY - d.pointerY) / (zoom * PX_PER_MM)
    if (d.mode === 'move') {
      onChangeElement(d.id, { x: snap(d.start.x + dx, e.altKey), y: snap(d.start.y + dy, e.altKey) }, d.history)
    } else {
      const width = Math.max(MIN_SIZE_MM, snap(d.start.width + dx, e.altKey))
      const height =
        d.ratio !== null
          ? Math.round(width * d.ratio * 100) / 100
          : Math.max(MIN_SIZE_MM, snap(d.start.height + dy, e.altKey))
      onChangeElement(d.id, { width, height }, d.history)
    }
  }

  function end() {
    drag.current = null
  }

  return (
    <div ref={matRef} className="mat" onPointerDown={() => onSelect(null)}>
      <div className="stage" style={{ width: cardW * zoom, height: cardH * zoom }}>
        <div className="stage-inner" style={{ transform: `scale(${zoom})` }}>
          <div className="mat-grid" aria-hidden="true" />
          <CardView template={template} values={null} className="card--editor" />
          <div
            className="overlay"
            style={{
              width: `${card.width}mm`,
              height: `${card.height}mm`,
              borderWidth: template.layout.cutBorder ? 1 : 0,
            }}
          >
            {template.elements.map((el) => {
              const isSelected = el.id === selectedId
              return (
                <div
                  key={el.id}
                  className={isSelected ? 'ov ov--selected' : 'ov'}
                  style={{
                    left: `${el.x}mm`,
                    top: `${el.y}mm`,
                    width: `${el.width}mm`,
                    height: `${el.height}mm`,
                    outlineWidth: isSelected ? `${2 / zoom}px` : hairline,
                  }}
                  onPointerDown={(e) => begin(e, el, 'move')}
                  onPointerMove={move}
                  onPointerUp={end}
                  onPointerCancel={end}
                  title={el.label}
                />
              )
            })}
            {selected && (
              // The handle sits in its own layer so elements stacked above the selection cannot cover it.
              <div
                className="ov-handle"
                style={{
                  left: `calc(${selected.x + selected.width}mm - ${6 / zoom}px)`,
                  top: `calc(${selected.y + selected.height}mm - ${6 / zoom}px)`,
                  width: 12 / zoom,
                  height: 12 / zoom,
                  borderWidth: `${1.5 / zoom}px`,
                }}
                onPointerDown={(e) => begin(e, selected, 'resize')}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={end}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
