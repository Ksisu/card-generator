import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n'
import { computeLayout, PAGE_SIZES } from '../../model/layout'
import { printedRows, type Row } from '../../model/rows'
import { fieldTexts, type Orientation, type PageLayout, type PageSize, type Template } from '../../model/template'
import { mergeKey, type SetTemplate } from '../../useHistory'
import { CardView } from '../CardView'
import { CheckboxField, NumberField, SelectField } from '../common/fields'
import { PX_PER_MM } from '../editor/EditorCanvas'

interface Props {
  template: Template
  setTemplate: SetTemplate
  rows: Row[]
  copies: number
  printEmptyRows: boolean
}

/** The rows that become cards: the table's rows, or N empty rows when there are no fields. */
function cardRows(template: Template, rows: Row[], copies: number, printEmptyRows: boolean): Row[] {
  const fields = fieldTexts(template)
  return fields.length > 0 ? printedRows(rows, fields, printEmptyRows) : Array.from({ length: copies }, () => ({}))
}

export function LayoutStep({ template, setTemplate, rows, copies, printEmptyRows }: Props) {
  const { t, num } = useI18n()
  const { layout, card } = template
  const cards = useMemo(() => cardRows(template, rows, copies, printEmptyRows), [template, rows, copies, printEmptyRows])
  const result = computeLayout(card, layout, cards.length)
  const portrait = computeLayout(card, layout, cards.length, 'portrait')
  const landscape = computeLayout(card, layout, cards.length, 'landscape')

  const setLayout = (patch: Partial<PageLayout>) =>
    setTemplate((tpl) => ({ ...tpl, layout: { ...tpl.layout, ...patch } }), { key: mergeKey('layout', patch) })

  const previewRef = useRef<HTMLDivElement>(null)
  const [available, setAvailable] = useState(600)
  useLayoutEffect(() => {
    const el = previewRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const pageWpx = result.pageWidth * PX_PER_MM
  const pageHpx = result.pageHeight * PX_PER_MM
  // Fit the width, and keep a whole page roughly within the window height.
  const scale = Math.min(1, available / pageWpx, Math.max(400, window.innerHeight - 160) / pageHpx)

  const pages = Array.from({ length: result.pages }, (_, p) =>
    result.positions.map((pos, i) => ({ ...pos, index: i })).filter((pos) => pos.page === p),
  )

  const paperName = layout.pageSize === 'custom' ? `${num(result.pageWidth)} × ${num(result.pageHeight)} mm` : layout.pageSize
  const sizeOptions: { value: PageSize; label: string }[] = [
    ...(Object.keys(PAGE_SIZES) as Exclude<PageSize, 'custom'>[]).map((key) => ({
      value: key,
      label: `${key} (${num(PAGE_SIZES[key].width)} × ${num(PAGE_SIZES[key].height)} mm)`,
    })),
    { value: 'custom', label: t('custom') },
  ]

  const orientationOption = (value: Orientation, label: string, perPage: number) => (
    <button
      type="button"
      role="radio"
      aria-checked={layout.orientation === value}
      className={layout.orientation === value ? 'is-on' : ''}
      onClick={() => setLayout({ orientation: value })}
    >
      <span className={`orientation-icon orientation-icon--${value}`} aria-hidden="true" />
      <span>{label}</span>
      <span className="orientation-count">{t('perPage', { n: perPage })}</span>
    </button>
  )

  return (
    <div className="layout">
      <aside className="panel layout-settings">
        <section className="panel-section">
          <h2>{t('paper')}</h2>
          <SelectField label={t('pageSize')} value={layout.pageSize} options={sizeOptions} onChange={(pageSize) => setLayout({ pageSize })} />
          {layout.pageSize === 'custom' && (
            <div className="field-grid">
              <NumberField label={t('width')} value={layout.pageWidth} min={10} max={3000} onChange={(pageWidth) => setLayout({ pageWidth })} />
              <NumberField label={t('height')} value={layout.pageHeight} min={10} max={3000} onChange={(pageHeight) => setLayout({ pageHeight })} />
            </div>
          )}
          <div className="field field--wide">
            <span className="field-label">{t('orientation')}</span>
            <div className="segmented segmented--tall" role="radiogroup" aria-label={t('orientation')}>
              {orientationOption('portrait', t('portrait'), portrait.perPage)}
              {orientationOption('landscape', t('landscape'), landscape.perPage)}
            </div>
          </div>
        </section>
        <section className="panel-section">
          <h2>{t('spacing')}</h2>
          <div className="field-grid">
            <NumberField label={t('margin')} value={layout.margin} min={0} max={500} onChange={(margin) => setLayout({ margin })} />
            <NumberField label={t('gapX')} value={layout.gapX} min={0} max={500} onChange={(gapX) => setLayout({ gapX })} />
            <NumberField label={t('gapY')} value={layout.gapY} min={0} max={500} onChange={(gapY) => setLayout({ gapY })} />
          </div>
          <CheckboxField label={t('centerOnPage')} checked={layout.center} onChange={(center) => setLayout({ center })} />
          <CheckboxField label={t('cutBorder')} checked={layout.cutBorder} onChange={(cutBorder) => setLayout({ cutBorder })} />
        </section>
        <section className="panel-section">
          {result.perPage === 0 ? (
            <p className="warning">{t('doesNotFit')}</p>
          ) : cards.length === 0 ? (
            <p className="warning">{t('noCards')}</p>
          ) : (
            <p className="summary">
              {t('summary', { perPage: result.perPage, cols: result.cols, rows: result.rows, count: cards.length, pages: result.pages })}
            </p>
          )}
          <button type="button" className="primary print-button" disabled={result.pages === 0} onClick={() => window.print()}>
            {t('print')}
          </button>
          <p className="hint">
            {t('printHelp', {
              w: num(card.width),
              h: num(card.height),
              paper: paperName,
              orientation: (layout.orientation === 'portrait' ? t('portrait') : t('landscape')).toLocaleLowerCase(),
            })}
          </p>
        </section>
      </aside>

      <div className="pages" ref={previewRef}>
        <style>{`@page { size: ${result.pageWidth}mm ${result.pageHeight}mm; margin: 0; }`}</style>
        {pages.map((slots, p) => (
          <div key={p} className="page-slot" style={{ width: pageWpx * scale, height: pageHpx * scale }}>
            <div
              className="page"
              style={
                {
                  width: `${result.pageWidth}mm`,
                  height: `${result.pageHeight}mm`,
                  transform: `scale(${scale})`,
                  '--print-height': `${result.contentBottom}mm`,
                } as CSSProperties
              }
            >
              <div
                className="page-margin"
                aria-hidden="true"
                style={{
                  left: `${layout.margin}mm`,
                  top: `${layout.margin}mm`,
                  right: `${layout.margin}mm`,
                  bottom: `${layout.margin}mm`,
                }}
              />
              {slots.map((slot) => (
                <CardView
                  key={slot.index}
                  template={template}
                  values={cards[slot.index]}
                  className="card--placed"
                  style={{ left: `${slot.x}mm`, top: `${slot.y}mm` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
