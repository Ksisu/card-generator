import { useCallback, useEffect, useRef, useState } from 'react'
import { DataStep } from './components/data/DataStep'
import { EditorStep } from './components/editor/EditorStep'
import { LayoutStep } from './components/layout/LayoutStep'
import { useI18n, type Lang, type MessageKey } from './i18n'
import { exampleRows, exampleTemplate } from './model/example'
import { remapRows as remapTableRows, type Row } from './model/rows'
import { fieldTexts, type Template } from './model/template'
import { loadState, saveState } from './storage'

const STEPS: MessageKey[] = ['stepTemplate', 'stepData', 'stepLayout']

interface Initial {
  template: Template
  rows: Row[]
  copies: number
}

function initialState(lang: Lang): Initial {
  return loadState() ?? { template: exampleTemplate(lang), rows: exampleRows(lang), copies: 1 }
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
  const [initial] = useState(() => initialState(lang))
  const [template, setTemplateState] = useState<Template>(initial.template)
  const [rows, setRows] = useState<Row[]>(initial.rows)
  const [copies, setCopies] = useState(initial.copies)
  const [step, setStep] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)

  const setTemplate = useCallback((update: (t: Template) => Template) => setTemplateState(update), [])

  const replaceTemplate = (next: Template) => {
    setRows(remapRows(rows, template, next))
    setTemplateState(next)
    setSelectedId(null)
  }

  // Autosave; debounced so dragging does not serialize images on every frame, and
  // flushed when the page is hidden or closed so the last edit is not lost.
  const latest = useRef({ template, rows, copies })
  useEffect(() => {
    latest.current = { template, rows, copies }
    const timer = setTimeout(() => setSaveFailed(!saveState({ template, rows, copies })), 400)
    return () => clearTimeout(timer)
  }, [template, rows, copies])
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
        <label className="lang">
          <span className="visually-hidden">{t('language')}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label={t('language')}>
            <option value="hu">Magyar</option>
            <option value="en">English</option>
          </select>
        </label>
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
        {step === 1 && <DataStep template={template} rows={rows} setRows={setRows} copies={copies} setCopies={setCopies} />}
        {step === 2 && <LayoutStep template={template} setTemplate={setTemplate} rows={rows} copies={copies} />}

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
