import { useI18n } from '../../i18n'
import { FONTS, fieldTexts, type CardElement, type ImageElement, type Template, type TextElement } from '../../model/template'
import { CheckboxField, ColorField, NumberField, Segmented, SelectField, TextField } from '../common/fields'

interface Props {
  template: Template
  element: CardElement | null
  onChange: (patch: Partial<CardElement>) => void
  onPickImage: () => void
}

export function PropertiesPanel({ template, element, onChange, onPickImage }: Props) {
  const { t } = useI18n()
  if (!element) {
    return (
      <section className="panel-section">
        <p className="hint">{t('noSelection')}</p>
      </section>
    )
  }

  const geometry = (
    <div className="field-grid">
      <NumberField label={t('x')} value={element.x} onChange={(x) => onChange({ x })} />
      <NumberField label={t('y')} value={element.y} onChange={(y) => onChange({ y })} />
      <NumberField
        label={t('width')}
        value={element.width}
        min={0.5}
        onChange={(width) =>
          onChange(
            element.type === 'image' && element.keepAspect && element.width > 0
              ? { width, height: Math.round(((width * element.height) / element.width) * 100) / 100 }
              : { width },
          )
        }
      />
      <NumberField
        label={t('height')}
        value={element.height}
        min={0.5}
        onChange={(height) =>
          onChange(
            element.type === 'image' && element.keepAspect && element.height > 0
              ? { height, width: Math.round(((height * element.width) / element.height) * 100) / 100 }
              : { height },
          )
        }
      />
    </div>
  )

  return (
    <section className="panel-section" aria-label={element.label || undefined}>
      <TextField label={t('label')} value={element.label} onChange={(label) => onChange({ label })} />
      {element.type === 'text' && <DuplicateLabelWarning template={template} element={element} />}
      {geometry}
      {element.type === 'text' ? (
        <TextProperties element={element} onChange={onChange} />
      ) : (
        <ImageProperties element={element} onChange={onChange} onPickImage={onPickImage} />
      )}
    </section>
  )
}

function DuplicateLabelWarning({ template, element }: { template: Template; element: TextElement }) {
  const { t } = useI18n()
  const key = element.label.trim().toLocaleLowerCase()
  if (!element.field || !key) return null
  const clash = fieldTexts(template).some((f) => f.id !== element.id && f.label.trim().toLocaleLowerCase() === key)
  return clash ? <p className="warning">{t('duplicateLabel')}</p> : null
}

function TextProperties({ element, onChange }: { element: TextElement; onChange: (patch: Partial<TextElement>) => void }) {
  const { t } = useI18n()
  return (
    <>
      <CheckboxField label={t('isField')} checked={element.field} onChange={(field) => onChange({ field })} />
      {element.field && <p className="hint">{t('fieldHint')}</p>}
      <TextField
        label={element.field ? t('sampleText') : t('text')}
        value={element.text}
        multiline={!element.autoShrink}
        onChange={(text) => onChange({ text })}
      />
      <div className="field-grid">
        <SelectField
          label={t('fontFamily')}
          value={element.fontFamily}
          options={[
            ...FONTS.map((f) => ({ value: f.value, label: f.label })),
            ...(FONTS.some((f) => f.value === element.fontFamily) ? [] : [{ value: element.fontFamily, label: element.fontFamily }]),
          ]}
          onChange={(fontFamily) => onChange({ fontFamily })}
        />
        <NumberField label={t('fontSize')} value={element.fontSize} step={0.5} min={1} max={500} onChange={(fontSize) => onChange({ fontSize })} />
        <ColorField label={t('color')} value={element.color} onChange={(color) => onChange({ color })} />
      </div>
      <div className="check-row">
        <CheckboxField label={t('bold')} checked={element.bold} onChange={(bold) => onChange({ bold })} />
        <CheckboxField label={t('italic')} checked={element.italic} onChange={(italic) => onChange({ italic })} />
        <CheckboxField label={t('uppercase')} checked={element.uppercase} onChange={(uppercase) => onChange({ uppercase })} />
      </div>
      <Segmented
        label={t('align')}
        value={element.align}
        options={[
          { value: 'left', label: t('left') },
          { value: 'center', label: t('center') },
          { value: 'right', label: t('right') },
        ]}
        onChange={(align) => onChange({ align })}
      />
      <Segmented
        label={t('valign')}
        value={element.valign}
        options={[
          { value: 'top', label: t('top') },
          { value: 'middle', label: t('middle') },
          { value: 'bottom', label: t('bottom') },
        ]}
        onChange={(valign) => onChange({ valign })}
      />
      <CheckboxField label={t('autoShrink')} checked={element.autoShrink} onChange={(autoShrink) => onChange({ autoShrink })} />
    </>
  )
}

function ImageProperties({
  element,
  onChange,
  onPickImage,
}: {
  element: ImageElement
  onChange: (patch: Partial<ImageElement>) => void
  onPickImage: () => void
}) {
  const { t } = useI18n()
  const percent = Math.round(element.opacity * 100)
  return (
    <>
      <button type="button" onClick={onPickImage}>
        {element.src ? t('replaceImage') : t('chooseImage')}
      </button>
      <div className="field field--wide">
        <label htmlFor="opacity-range">{t('opacity')}</label>
        <div className="range-row">
          <input
            id="opacity-range"
            type="range"
            min={0}
            max={100}
            value={percent}
            onChange={(e) => onChange({ opacity: Number(e.target.value) / 100 })}
          />
          <output htmlFor="opacity-range">{percent}%</output>
        </div>
      </div>
      <CheckboxField label={t('keepAspect')} checked={element.keepAspect} onChange={(keepAspect) => onChange({ keepAspect })} />
    </>
  )
}
