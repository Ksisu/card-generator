// Card template model. Geometry is in millimetres, font sizes in points:
// both map exactly to physical size when printed at 100% scale.

export const TEMPLATE_FORMAT = 'card-generator-template'
export const TEMPLATE_VERSION = 1

export type HAlign = 'left' | 'center' | 'right'
export type VAlign = 'top' | 'middle' | 'bottom'
export type PageSize = 'A4' | 'A5' | 'A3' | 'Letter' | 'Legal' | 'custom'
export type Orientation = 'portrait' | 'landscape'

interface BaseElement {
  id: string
  label: string
  x: number
  y: number
  width: number
  height: number
}

export interface TextElement extends BaseElement {
  type: 'text'
  /** true: the value comes from the data table (one column per field). */
  field: boolean
  /** Fixed content, or the preview sample shown in the editor for a field. */
  text: string
  fontSize: number
  fontFamily: string
  color: string
  bold: boolean
  italic: boolean
  uppercase: boolean
  align: HAlign
  valign: VAlign
  /** Keep the text on one line and shrink the font until it fits the box. */
  autoShrink: boolean
}

export interface ImageElement extends BaseElement {
  type: 'image'
  /** Data URL, so an exported template is self-contained. */
  src: string
  opacity: number
  keepAspect: boolean
}

export type CardElement = TextElement | ImageElement

export interface CardSpec {
  width: number
  height: number
  background: string
}

export interface PageLayout {
  pageSize: PageSize
  /** Portrait width/height in mm, used when pageSize is 'custom'. */
  pageWidth: number
  pageHeight: number
  orientation: Orientation
  margin: number
  gapX: number
  gapY: number
  center: boolean
  cutBorder: boolean
}

export interface Template {
  format: typeof TEMPLATE_FORMAT
  version: typeof TEMPLATE_VERSION
  name: string
  card: CardSpec
  layout: PageLayout
  /** Array order is the stacking order (later = on top) and the column order of fields. */
  elements: CardElement[]
}

export interface FontOption {
  value: string
  label: string
  css: string
}

export const FONTS: FontOption[] = [
  { value: 'Open Sans', label: 'Open Sans', css: "'Open Sans', sans-serif" },
  { value: 'Roboto', label: 'Roboto', css: "'Roboto', sans-serif" },
  { value: 'Lora', label: 'Lora', css: "'Lora', serif" },
  { value: 'serif', label: 'Serif', css: 'serif' },
  { value: 'sans-serif', label: 'Sans-serif', css: 'sans-serif' },
]

export function fontCss(family: string): string {
  return FONTS.find((f) => f.value === family)?.css ?? family
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function defaultLayout(): PageLayout {
  return {
    pageSize: 'A4',
    pageWidth: 210,
    pageHeight: 297,
    orientation: 'portrait',
    margin: 10,
    gapX: 5,
    gapY: 2,
    center: true,
    cutBorder: true,
  }
}

export function createText(overrides: Partial<TextElement> = {}): TextElement {
  return {
    id: newId(),
    type: 'text',
    label: '',
    field: true,
    text: '',
    x: 5,
    y: 5,
    width: 40,
    height: 10,
    fontSize: 14,
    fontFamily: 'Open Sans',
    color: '#000000',
    bold: false,
    italic: false,
    uppercase: false,
    align: 'center',
    valign: 'middle',
    autoShrink: false,
    ...overrides,
  }
}

export function createImage(overrides: Partial<ImageElement> = {}): ImageElement {
  return {
    id: newId(),
    type: 'image',
    label: '',
    src: '',
    x: 5,
    y: 5,
    width: 20,
    height: 20,
    opacity: 1,
    keepAspect: true,
    ...overrides,
  }
}

export function blankTemplate(name = ''): Template {
  return {
    format: TEMPLATE_FORMAT,
    version: TEMPLATE_VERSION,
    name,
    card: { width: 85, height: 55, background: '#ffffff' },
    layout: defaultLayout(),
    elements: [],
  }
}

export function fieldTexts(template: Template): TextElement[] {
  return template.elements.filter((e): e is TextElement => e.type === 'text' && e.field)
}

export type TemplateErrorCode = 'notJson' | 'notTemplate' | 'newerVersion'

export class TemplateError extends Error {
  code: TemplateErrorCode
  constructor(code: TemplateErrorCode) {
    super(code)
    this.code = code
  }
}

type Obj = Record<string, unknown>

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const num = (v: unknown, def: number, min = -Infinity, max = Infinity): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def
const str = (v: unknown, def: string): string => (typeof v === 'string' ? v : def)
const bool = (v: unknown, def: boolean): boolean => (typeof v === 'boolean' ? v : def)
const oneOf = <T extends string>(v: unknown, options: readonly T[], def: T): T =>
  options.includes(v as T) ? (v as T) : def

const H_ALIGNS = ['left', 'center', 'right'] as const
const V_ALIGNS = ['top', 'middle', 'bottom'] as const
const PAGE_SIZES = ['A4', 'A5', 'A3', 'Letter', 'Legal', 'custom'] as const
const ORIENTATIONS = ['portrait', 'landscape'] as const

function parseElement(raw: Obj): CardElement | null {
  const box = {
    id: str(raw.id, ''),
    label: str(raw.label, ''),
    x: num(raw.x, 0),
    y: num(raw.y, 0),
    width: num(raw.width, 20, 0.5),
    height: num(raw.height, 10, 0.5),
  }
  if (raw.type === 'text') {
    const d = createText()
    return {
      ...d,
      ...box,
      type: 'text',
      field: bool(raw.field, d.field),
      text: str(raw.text, ''),
      fontSize: num(raw.fontSize, d.fontSize, 1, 500),
      fontFamily: str(raw.fontFamily, d.fontFamily),
      color: str(raw.color, d.color),
      bold: bool(raw.bold, false),
      italic: bool(raw.italic, false),
      uppercase: bool(raw.uppercase, false),
      align: oneOf(raw.align, H_ALIGNS, d.align),
      valign: oneOf(raw.valign, V_ALIGNS, d.valign),
      autoShrink: bool(raw.autoShrink, false),
    }
  }
  if (raw.type === 'image') {
    return {
      ...createImage(),
      ...box,
      type: 'image',
      src: str(raw.src, ''),
      opacity: num(raw.opacity, 1, 0, 1),
      keepAspect: bool(raw.keepAspect, true),
    }
  }
  return null
}

/** Validates and normalizes a parsed template file. Missing properties get defaults. */
export function parseTemplate(data: unknown): Template {
  if (!isObj(data) || data.format !== TEMPLATE_FORMAT || !Array.isArray(data.elements)) {
    throw new TemplateError('notTemplate')
  }
  if (typeof data.version === 'number' && data.version > TEMPLATE_VERSION) {
    throw new TemplateError('newerVersion')
  }
  const blank = blankTemplate()
  const card = isObj(data.card) ? data.card : {}
  const layout = isObj(data.layout) ? data.layout : {}
  const dl = defaultLayout()
  const seen = new Set<string>()
  const elements: CardElement[] = []
  for (const raw of data.elements) {
    if (!isObj(raw)) continue
    const el = parseElement(raw)
    if (!el) continue
    if (!el.id || seen.has(el.id)) el.id = newId()
    seen.add(el.id)
    elements.push(el)
  }
  return {
    format: TEMPLATE_FORMAT,
    version: TEMPLATE_VERSION,
    name: str(data.name, ''),
    card: {
      width: num(card.width, blank.card.width, 5, 2000),
      height: num(card.height, blank.card.height, 5, 2000),
      background: str(card.background, blank.card.background),
    },
    layout: {
      pageSize: oneOf(layout.pageSize, PAGE_SIZES, dl.pageSize),
      pageWidth: num(layout.pageWidth, dl.pageWidth, 10, 3000),
      pageHeight: num(layout.pageHeight, dl.pageHeight, 10, 3000),
      orientation: oneOf(layout.orientation, ORIENTATIONS, dl.orientation),
      margin: num(layout.margin, dl.margin, 0, 500),
      gapX: num(layout.gapX, dl.gapX, 0, 500),
      gapY: num(layout.gapY, dl.gapY, 0, 500),
      center: bool(layout.center, dl.center),
      cutBorder: bool(layout.cutBorder, dl.cutBorder),
    },
    elements,
  }
}

export function parseTemplateJson(json: string): Template {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new TemplateError('notJson')
  }
  return parseTemplate(data)
}
