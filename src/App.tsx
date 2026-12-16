import { useCallback, useEffect, useRef, useState } from 'react'
import { DataStep } from './components/data/DataStep'
import { EditorStep } from './components/editor/EditorStep'
import { LayoutStep } from './components/layout/LayoutStep'
import { useI18n, type Lang, type MessageKey } from './i18n'
import { exampleRows, exampleTemplate } from './model/example'
import { remapRows as remapTableRows, type Row } from './model/rows'
import { fieldTexts, type Template } from './model/template'
import type { Doc } from './model/history'
import { loadState, saveState } from './storage'
import { useHistory, type EditOptions, type SetRows, type SetTemplate } from './useHistory'

const STEPS: MessageKey[] = ['stepTemplate', 'stepData', 'stepLayout']

const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const SHORTCUTS = IS_MAC ? { undo: '⌘Z', redo: '⇧⌘Z' } : { undo: 'Ctrl+Z', redo: 'Ctrl+Y' }

/** A curved arrow pointing back (undo); mirrored it points forward (redo). */
function HistoryIcon({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={mirrored ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M9 14 4 9l5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function initialState(lang: Lang): Doc {
  return loadState() ?? { template: exampleTemplate(lang), rows: exampleRows(lang), copies: 1, printEmptyRows: false }
}

/**
 * Carries the table over to a new template, matching columns by field name (or by
 * position). When either template has no fields the rows are kept as they are, so
 * passing through a blank template does not lose the data.
 */
function remapRows(rows: Row[], from: Template, to: Template): Row[] {
  const oldFields = fieldTexts(from)
  const newFields = fieldTexts(to)
  if (oldFields.length === 0 || newFields.length === 0) return rows
  return remapTableRows(rows, oldFields, newFields)
}

export default function App() {
  const { t, lang, setLang } = useI18n()
  const history = useHistory(() => initialState(lang))
  const { doc } = history
  const { template, rows, copies, printEmptyRows } = doc
  const [step, setStep] = useState(0)
  const [rawSelectedId, setSelectedId] = useState<string | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)
  // A selected element can disappear through undo/redo; then nothing is selected.
  const selectedId = template.elements.some((e) => e.id === rawSelectedId) ? rawSelectedId : null

  // Every change records where it was made, so undo/redo can jump back there.
  const { commit } = history
  const edit = useCallback(
    (update: (d: Doc) => Doc, options: EditOptions = {}) =>
      commit(update, { step, selectedId: options.focus !== undefined ? options.focus : selectedId }, options.key, options.sticky),
    [commit, step, selectedId],
  )
  const setTemplate = useCallback<SetTemplate>((update, options) => edit((d) => ({ ...d, template: update(d.template) }), options), [edit])
  const setRows = useCallback<SetRows>((next, options) => edit((d) => ({ ...d, rows: next }), options), [edit])
  const setCopies = (n: number) => edit((d) => ({ ...d, copies: n }), { key: 'copies' })
  const setPrintEmptyRows = (on: boolean) => edit((d) => ({ ...d, printEmptyRows: on }))

  // Loading a template carries the table over in the same step, so one undo restores both.
  const replaceTemplate = (next: Template) => {
    edit((d) => ({ ...d, template: next, rows: remapRows(d.rows, d.template, next) }))
    setSelectedId(null)
  }

  // Undo/redo show the change: they switch to its step and re-select its element.
  const { undo, redo, undoContext, redoContext } = history
  const travel = useCallback(
    (direction: 'undo' | 'redo') => {
      const ctx = direction === 'undo' ? undoContext : redoContext
      if (!ctx) return
      if (direction === 'undo') undo()
      else redo()
      setStep(ctx.step)
      setSelectedId(ctx.selectedId)
    },
    [undo, redo, undoContext, redoContext],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return
      const key = e.key.toLowerCase()
      if (key === 'z') {
        e.preventDefault()
        travel(e.shiftKey ? 'redo' : 'undo')
      } else if (key === 'y') {
        e.preventDefault()
        travel('redo')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [travel])

  // Autosave; debounced so dragging does not serialize images on every frame, and
  // flushed when the page is hidden or closed so the last edit is not lost.
  const latest = useRef(doc)
  useEffect(() => {
    latest.current = doc
    const timer = setTimeout(() => setSaveFailed(!saveState(doc)), 400)
    return () => clearTimeout(timer)
  }, [doc])
  useEffect(() => {
    const flush = () => saveState(latest.current)
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [])

  return (
    <div className="app">
      <header className="app-header no-print">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">{t('appName')}</span>
        </div>
        <nav className="steps" aria-label={t('appName')}>
          <ol>
            {STEPS.map((key, i) => (
              <li key={key}>
                <button type="button" className={i === step ? 'step is-current' : 'step'} aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
                  <span className="step-number">{i + 1}</span>
                  <span className="step-label">{t(key)}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="header-tools">
          <div className="history-buttons">
            <button
              type="button"
              className="icon"
              disabled={!history.canUndo}
              onClick={() => travel('undo')}
              title={`${t('undo')} (${SHORTCUTS.undo})`}
              aria-label={`${t('undo')} (${SHORTCUTS.undo})`}
            >
              <HistoryIcon />
            </button>
            <button
              type="button"
              className="icon"
              disabled={!history.canRedo}
              onClick={() => travel('redo')}
              title={`${t('redo')} (${SHORTCUTS.redo})`}
              aria-label={`${t('redo')} (${SHORTCUTS.redo})`}
            >
              <HistoryIcon mirrored />
            </button>
          </div>
          <label className="lang">
          <span className="visually-hidden">{t('language')}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label={t('language')}>
            <option value="hu">Magyar</option>
            <option value="en">English</option>
          </select>
        </label>
        </div>
      </header>

      {saveFailed && (
        <p className="error banner no-print" role="alert">
          {t('saveFailed')}
        </p>
      )}

      <main className="app-main">
        <h1 className="step-title no-print">{t(STEPS[step])}</h1>
        {step === 0 && (
          <EditorStep
            template={template}
            setTemplate={setTemplate}
            replaceTemplate={replaceTemplate}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
          />
        )}
        {step === 1 && (
          <DataStep
            template={template}
            rows={rows}
            setRows={setRows}
            copies={copies}
            setCopies={setCopies}
            printEmptyRows={printEmptyRows}
            setPrintEmptyRows={setPrintEmptyRows}
          />
        )}
        {step === 2 && (
          <LayoutStep template={template} setTemplate={setTemplate} rows={rows} copies={copies} printEmptyRows={printEmptyRows} />
        )}

        <div className="step-nav no-print">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)}>
              {t('back')}: {t(STEPS[step - 1])}
            </button>
          )}
          {step < STEPS.length - 1 && (
            <button type="button" className="primary" onClick={() => setStep(step + 1)}>
              {t('next')}: {t(STEPS[step + 1])}
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
