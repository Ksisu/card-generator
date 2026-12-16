// Data table logic: one row per card, one column per field text (keyed by element id).

export type Row = Record<string, string>

export interface FieldRef {
  id: string
  label: string
}

export function isEmptyRow(row: Row, fields: FieldRef[]): boolean {
  return fields.every((f) => !(row[f.id] ?? '').trim())
}

export function nonEmptyRows(rows: Row[], fields: FieldRef[]): Row[] {
  return rows.filter((r) => !isEmptyRow(r, fields))
}

/**
 * The table rows that become cards. Empty rows are skipped unless `includeEmpty` is set; then
 * every row prints (an empty one as a blank card), and an empty table counts as its one shown row.
 */
export function printedRows(rows: Row[], fields: FieldRef[], includeEmpty: boolean): Row[] {
  if (!includeEmpty) return nonEmptyRows(rows, fields)
  return rows.length > 0 ? rows : [{}]
}

/** Header row (field labels) followed by the non-empty rows, for an Excel export. */
export function sheetFromRows(rows: Row[], fields: FieldRef[]): string[][] {
  return [fields.map((f) => f.label), ...nonEmptyRows(rows, fields).map((r) => fields.map((f) => r[f.id] ?? ''))]
}

export function cellToString(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return ''
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
  }
  return String(value).trim()
}

const normalizeHeader = (s: string) => s.trim().toLocaleLowerCase()

export interface SheetImport {
  rows: Row[]
  /** true when no header matched a field label and the columns were taken in order. */
  byPosition: boolean
  /** Sheet headers that matched no field. */
  ignored: string[]
  /** Field labels that had no column in the sheet. */
  missing: string[]
}

/**
 * Maps a sheet (array of rows of cells) to table rows. The first row is matched against
 * the field labels (trimmed, case-insensitive). If no header matches, the columns are
 * taken in field order and the first row is treated as data.
 */
export function rowsFromSheet(sheet: unknown[][], fields: FieldRef[]): SheetImport {
  const cells = sheet.map((r) => (Array.isArray(r) ? r.map(cellToString) : []))
  const header = cells[0] ?? []
  const columnOf = new Map<string, number>()
  header.forEach((h, i) => {
    const key = normalizeHeader(h)
    if (!key) return
    const field = fields.find((f) => normalizeHeader(f.label) === key && !columnOf.has(f.id))
    if (field) columnOf.set(field.id, i)
  })

  const byPosition = columnOf.size === 0
  let body: string[][]
  let ignored: string[] = []
  let missing: string[] = []
  if (byPosition) {
    fields.forEach((f, i) => columnOf.set(f.id, i))
    body = cells
  } else {
    const used = new Set(columnOf.values())
    ignored = header.filter((h, i) => h && !used.has(i))
    missing = fields.filter((f) => !columnOf.has(f.id)).map((f) => f.label)
    body = cells.slice(1)
  }

  const rows = body
    .map((cellsOfRow) => {
      const row: Row = {}
      for (const f of fields) {
        const i = columnOf.get(f.id)
        row[f.id] = i === undefined ? '' : (cellsOfRow[i] ?? '')
      }
      return row
    })
    .filter((r) => !isEmptyRow(r, fields))
  return { rows, byPosition, ignored, missing }
}

/**
 * Moves the table to a new set of fields (when another template is loaded). Columns are
 * matched by field name; if no name matches, they are matched by position.
 */
export function remapRows(rows: Row[], from: FieldRef[], to: FieldRef[]): Row[] {
  const sourceOf = new Map<string, string>()
  for (const f of to) {
    const match = from.find((o) => normalizeHeader(o.label) === normalizeHeader(f.label) && ![...sourceOf.values()].includes(o.id))
    if (match) sourceOf.set(f.id, match.id)
  }
  if (sourceOf.size === 0) to.forEach((f, i) => from[i] && sourceOf.set(f.id, from[i].id))
  return nonEmptyRows(rows, from)
    .map((row) => Object.fromEntries(to.map((f) => [f.id, row[sourceOf.get(f.id) ?? ''] ?? ''])))
    .filter((r) => !isEmptyRow(r, to))
}

/**
 * Parses tab-separated clipboard text as copied from a spreadsheet. Cells that contain
 * tabs, newlines or quotes arrive quoted, with doubled inner quotes.
 */
export function parseClipboardTable(text: string): string[][] {
  const result: string[][] = []
  let row: string[] = []
  let cell = ''
  let i = 0
  let atCellStart = true
  while (i < text.length) {
    const ch = text[i]
    if (atCellStart && ch === '"') {
      // Quoted cell: read until the closing quote.
      let j = i + 1
      let value = ''
      let closed = false
      while (j < text.length) {
        if (text[j] === '"') {
          if (text[j + 1] === '"') {
            value += '"'
            j += 2
            continue
          }
          closed = true
          j++
          break
        }
        value += text[j]
        j++
      }
      const next = text[j]
      if (closed && (next === undefined || next === '\t' || next === '\n' || next === '\r')) {
        cell = value
        i = j
        atCellStart = false
        continue
      }
      // Not a well-formed quoted cell: treat the quote literally.
    }
    atCellStart = false
    if (ch === '\t') {
      row.push(cell)
      cell = ''
      atCellStart = true
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell)
      result.push(row)
      row = []
      cell = ''
      atCellStart = true
    } else {
      cell += ch
    }
    i++
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell)
    result.push(row)
  }
  return result
}

/** True when pasted text spans more than one cell. */
export function isMultiCellPaste(text: string): boolean {
  return /[\t\n\r]/.test(text.replace(/[\r\n]+$/, ''))
}

/**
 * Pastes a block of cells into the table starting at (startRow, startCol), adding rows
 * as needed. Columns past the last field are dropped.
 */
export function pasteIntoRows(
  rows: Row[],
  fields: FieldRef[],
  startRow: number,
  startCol: number,
  text: string,
): Row[] {
  const block = parseClipboardTable(text)
  const next = rows.map((r) => ({ ...r }))
  block.forEach((cells, r) => {
    const target = startRow + r
    while (next.length <= target) next.push({})
    cells.forEach((value, c) => {
      const field = fields[startCol + c]
      if (field) next[target][field.id] = value.trim()
    })
  })
  return next
}
