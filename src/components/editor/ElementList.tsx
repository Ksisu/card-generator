import { useI18n } from '../../i18n'
import type { CardElement } from '../../model/template'

interface Props {
  elements: CardElement[]
  selectedId: string | null
  onSelect: (id: string) => void
  onMove: (id: string, delta: -1 | 1) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
  onAddText: () => void
  onAddImage: () => void
}

function elementName(el: CardElement, t: ReturnType<typeof useI18n>['t']): string {
  return el.label.trim() || (el.type === 'text' ? el.text.trim().slice(0, 30) || t('untitledText') : t('untitledImage'))
}

export function ElementList({ elements, selectedId, onSelect, onMove, onDuplicate, onDelete, onAddText, onAddImage }: Props) {
  const { t } = useI18n()
  return (
    <section className="panel-section" aria-labelledby="elements-title">
      <div className="panel-head">
        <h2 id="elements-title">{t('elements')}</h2>
        <div className="panel-actions">
          <button type="button" onClick={onAddText}>
            {t('addText')}
          </button>
          <button type="button" onClick={onAddImage}>
            {t('addImage')}
          </button>
        </div>
      </div>
      {elements.length === 0 ? (
        <p className="hint">{t('noElements')}</p>
      ) : (
        <>
          <ul className="element-list">
            {elements.map((el, i) => (
              <li key={el.id} className={el.id === selectedId ? 'is-selected' : ''}>
                <button type="button" className="element-pick" onClick={() => onSelect(el.id)} aria-pressed={el.id === selectedId}>
                  <span className={`element-kind element-kind--${el.type}`} aria-hidden="true">
                    {el.type === 'text' ? 'T' : ''}
                  </span>
                  <span className="element-name">{elementName(el, t)}</span>
                  {el.type === 'text' && el.field && <span className="badge">{t('column')}</span>}
                </button>
                <span className="element-tools">
                  <button type="button" className="icon" title={t('moveBack')} aria-label={t('moveBack')} disabled={i === 0} onClick={() => onMove(el.id, -1)}>
                    ↑
                  </button>
                  <button
                    type="button"
                    className="icon"
                    title={t('moveForward')}
                    aria-label={t('moveForward')}
                    disabled={i === elements.length - 1}
                    onClick={() => onMove(el.id, 1)}
                  >
                    ↓
                  </button>
                  <button type="button" className="icon" title={t('duplicate')} aria-label={t('duplicate')} onClick={() => onDuplicate(el.id)}>
                    ⧉
                  </button>
                  <button type="button" className="icon icon--danger" title={t('delete')} aria-label={t('delete')} onClick={() => onDelete(el.id)}>
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <p className="hint">{t('elementsHint')}</p>
        </>
      )}
    </section>
  )
}
