import { useEffect, useState } from 'react'
import { downloadBlob, pickFile, safeFileName } from '../../download'
import { useI18n } from '../../i18n'
import { loadImageFile } from '../../images'
import { exampleTemplate } from '../../model/example'
import {
  blankTemplate,
  createImage,
  createText,
  newId,
  parseTemplateJson,
  TemplateError,
  type CardElement,
  type Template,
} from '../../model/template'
import { mergeKey, type EditOptions, type SetTemplate } from '../../useHistory'
import { ColorField, NumberField, TextField } from '../common/fields'
import { EditorCanvas } from './EditorCanvas'
import { ElementList } from './ElementList'
import { PropertiesPanel } from './PropertiesPanel'

interface Props {
  template: Template
  setTemplate: SetTemplate
  replaceTemplate: (t: Template) => void
  selectedId: string | null
  setSelectedId: (id: string | null) => void
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))

export function EditorStep({ template, setTemplate, replaceTemplate, selectedId, setSelectedId }: Props) {
  const { t, lang } = useI18n()
  const [error, setError] = useState<string | null>(null)
  const selected = template.elements.find((e) => e.id === selectedId) ?? null

  // Edits to the same properties of one element (typing a number, dragging the opacity
  // slider) merge into one undo step; `options` overrides that, e.g. for a canvas drag.
  const updateElement = (id: string, patch: Partial<CardElement>, options?: EditOptions) =>
    setTemplate(
      (tpl) => ({
        ...tpl,
        elements: tpl.elements.map((e) => (e.id === id ? ({ ...e, ...patch } as CardElement) : e)),
      }),
      { key: mergeKey(`prop:${id}`, patch), focus: id, ...options },
    )

  const addElement = (el: CardElement) => {
    setTemplate((tpl) => ({ ...tpl, elements: [...tpl.elements, el] }))
    setSelectedId(el.id)
  }

  const deleteElement = (id: string) => {
    setTemplate((tpl) => ({ ...tpl, elements: tpl.elements.filter((e) => e.id !== id) }), { focus: id })
    if (selectedId === id) setSelectedId(null)
  }

  const moveElement = (id: string, delta: -1 | 1) =>
    setTemplate(
      (tpl) => {
        const i = tpl.elements.findIndex((e) => e.id === id)
        const j = i + delta
        if (i < 0 || j < 0 || j >= tpl.elements.length) return tpl
        const elements = [...tpl.elements]
        ;[elements[i], elements[j]] = [elements[j], elements[i]]
        return { ...tpl, elements }
      },
      { focus: id },
    )

  const duplicateElement = (id: string) => {
    const el = template.elements.find((e) => e.id === id)
    if (!el) return
    const copy = { ...el, id: newId(), x: el.x + 2, y: el.y + 2, label: el.label ? `${el.label} 2` : '' }
    setTemplate((tpl) => {
      const i = tpl.elements.findIndex((e) => e.id === id)
      const elements = [...tpl.elements]
      elements.splice(i + 1, 0, copy)
      return { ...tpl, elements }
    })
    setSelectedId(copy.id)
  }

  const fieldCount = template.elements.filter((e) => e.type === 'text' && e.field).length

  const addText = () =>
    addElement(
      createText({
        label: `${t('untitledText')} ${fieldCount + 1}`,
        text: t('untitledText'),
        x: 5,
        y: 5,
        width: Math.min(40, Math.max(5, template.card.width - 10)),
      }),
    )

  /** Picks an image file; replaces the image of `target`, or adds a new image element. */
  const pickImage = async (target?: CardElement) => {
    const file = await pickFile('image/*')
    if (!file) return
    try {
      const img = await loadImageFile(file)
      const ratio = img.height / img.width
      if (target && target.type === 'image') {
        // A new picture is always its own undo step.
        updateElement(
          target.id,
          target.keepAspect ? { src: img.src, height: Math.round(target.width * ratio * 100) / 100 } : { src: img.src },
          { key: undefined },
        )
      } else {
        const width = Math.min(25, template.card.width / 3)
        addElement(
          createImage({
            label: file.name.replace(/\.[^.]+$/, ''),
            src: img.src,
            width,
            height: Math.round(width * ratio * 100) / 100,
          }),
        )
      }
      setError(null)
    } catch {
      setError(t('imageLoadError'))
    }
  }

  const confirmReplace = () => template.elements.length === 0 || window.confirm(t('confirmReplace'))

  const loadTemplateFile = async () => {
    const file = await pickFile('.json,application/json')
    if (!file) return
    try {
      const tpl = parseTemplateJson(await file.text())
      if (!confirmReplace()) return
      replaceTemplate(tpl)
      setError(null)
    } catch (e) {
      setError(t(e instanceof TemplateError ? (`error_${e.code}` as const) : 'error_notTemplate'))
    }
  }

  const downloadTemplate = () => {
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' })
    downloadBlob(blob, `${safeFileName(template.name, 'template')}.json`)
  }

  // Keyboard: arrows nudge the selection, Delete removes it, Escape deselects.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selectedId || isTyping(e.target) || e.metaKey || e.ctrlKey) return
      const step = e.shiftKey ? 5 : 0.5
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      }
      if (e.key in moves) {
        e.preventDefault()
        const [dx, dy] = moves[e.key]
        setTemplate(
          (tpl) => ({
            ...tpl,
            elements: tpl.elements.map((el) =>
              el.id === selectedId
                ? { ...el, x: Math.round((el.x + dx) * 100) / 100, y: Math.round((el.y + dy) * 100) / 100 }
                : el,
            ),
          }),
          { key: `nudge:${selectedId}` },
        )
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        setTemplate((tpl) => ({ ...tpl, elements: tpl.elements.filter((el) => el.id !== selectedId) }))
        setSelectedId(null)
      } else if (e.key === 'Escape') {
        setSelectedId(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, setTemplate, setSelectedId])

  return (
    <div className="editor">
      <div className="toolbar">
        <div className="toolbar-name">
          <TextField label={t('templateName')} value={template.name} onChange={(name) => setTemplate((tpl) => ({ ...tpl, name }), { key: 'name' })} />
        </div>
        <div className="toolbar-actions">
          <button type="button" onClick={() => confirmReplace() && replaceTemplate(exampleTemplate(lang))}>
            {t('loadExample')}
          </button>
          <button type="button" onClick={() => confirmReplace() && replaceTemplate(blankTemplate())}>
            {t('newBlank')}
          </button>
          <span className="toolbar-sep" aria-hidden="true" />
          <button type="button" onClick={loadTemplateFile}>
            {t('loadTemplate')}
          </button>
          <button type="button" className="primary" onClick={downloadTemplate}>
            {t('downloadTemplate')}
          </button>
        </div>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="editor-body">
        <div className="editor-main">
          <EditorCanvas template={template} selectedId={selectedId} onSelect={setSelectedId} onChangeElement={updateElement} />
          <div className="card-settings">
            <span className="card-settings-title">{t('card')}</span>
            <NumberField
              label={t('width')}
              value={template.card.width}
              min={5}
              max={2000}
              onChange={(width) => setTemplate((tpl) => ({ ...tpl, card: { ...tpl.card, width } }), { key: 'card:width' })}
            />
            <NumberField
              label={t('height')}
              value={template.card.height}
              min={5}
              max={2000}
              onChange={(height) => setTemplate((tpl) => ({ ...tpl, card: { ...tpl.card, height } }), { key: 'card:height' })}
            />
            <ColorField
              label={t('background')}
              value={template.card.background}
              onChange={(background) => setTemplate((tpl) => ({ ...tpl, card: { ...tpl.card, background } }), { key: 'card:background' })}
            />
          </div>
          <p className="hint">{t('editorHelp')}</p>
        </div>

        <aside className="panel">
          <ElementList
            elements={template.elements}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onMove={moveElement}
            onDuplicate={duplicateElement}
            onDelete={deleteElement}
            onAddText={addText}
            onAddImage={() => void pickImage()}
          />
          <PropertiesPanel
            template={template}
            element={selected}
            onChange={(patch) => selected && updateElement(selected.id, patch)}
            onPickImage={() => selected && void pickImage(selected)}
          />
        </aside>
      </div>
    </div>
  )
}
