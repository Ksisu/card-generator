import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { downloadBlob, pickFile, safeFileName } from '../../download'
import { rowsFromXlsx, xlsxFromRows } from '../../excel'
import { useI18n } from '../../i18n'
import { isMultiCellPaste, nonEmptyRows, pasteIntoRows, printedRows, rowsFromSheet, sheetFromRows, type Row } from '../../model/rows'
import { fieldTexts, type Template } from '../../model/template'
import type { SetRows } from '../../useHistory'
import { CheckboxField, NumberField } from '../common/fields'

interface Props {
  template: Template
  rows: Row[]
  setRows: SetRows
  copies: number
  setCopies: (n: number) => void
  printEmptyRows: boolean
  setPrintEmptyRows: (on: boolean) => void
}

interface Notice {
  kind: 'info' | 'error'
  lines: string[]
}

export function DataStep({ template, rows, setRows, copies, setCopies, printEmptyRows, setPrintEmptyRows }: Props) {
  const { t } = useI18n()
  const fields = fieldTexts(template)
  const [notice, setNotice] = useState<Notice | null>(null)
  const tableRef = useRef<HTMLTableElement>(null)
  const pendingFocus = useRef<{ row: number; col: number } | null>(null)

  // Always show at least one row to type into.
  const shownRows = rows.length > 0 ? rows : [{}]
  const filled = nonEmptyRows(rows, fields).length
  const cardCount = printedRows(rows, fields, printEmptyRows).length

  const focusCell = (row: number, col: number) =>
    tableRef.current?.querySelector<HTMLInputElement>(`input[data-row="${row}"][data-col="${col}"]`)?.focus()

  // Focus a cell of a row that was just added, once it has rendered.
  useEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    focusCell(target.row, target.col)
  })

  if (fields.length === 0) {
    return (
      <div className="data">
        <p className="lede">{t('noFields')}</p>
        <div className="copies">
          <NumberField label={t('copies')} value={copies} step={1} min={1} max={1000} onChange={(n) => setCopies(Math.round(n))} />
        </div>
      </div>
    )
  }

  const setCell = (row: number, fieldId: string, value: string) => {
    const next = shownRows.map((r) => ({ ...r }))
    next[row][fieldId] = value
    setRows(next, { key: `cell:${row}:${fieldId}` })
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>, row: number, col: number) => {
    const text = e.clipboardData.getData('text/plain')
    if (!isMultiCellPaste(text)) return
    e.preventDefault()
    setRows(pasteIntoRows(shownRows, fields, row, col, text))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>, row: number, col: number) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const target = row + (e.shiftKey ? -1 : 1)
    if (target < 0) return
    if (target < shownRows.length) {
      focusCell(target, col)
    } else {
      pendingFocus.current = { row: target, col }
      setRows([...shownRows, {}])
    }
  }

  const addRow = () => {
    pendingFocus.current = { row: shownRows.length, col: 0 }
    setRows([...shownRows, {}])
  }

  const deleteRow = (index: number) => setRows(shownRows.filter((_, i) => i !== index))

  const clearRows = () => {
    if (filled === 0 || window.confirm(t('confirmClear'))) {
      setRows([])
      setNotice(null)
    }
  }

  const downloadExcel = async () => {
    const blob = await xlsxFromRows(sheetFromRows(rows, fields))
    downloadBlob(blob, `${safeFileName(template.name, 'cards')}.xlsx`)
  }

  const importExcel = async () => {
    const file = await pickFile('.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    if (!file) return
    let sheet: unknown[][]
    try {
      sheet = await rowsFromXlsx(file)
    } catch {
      setNotice({ kind: 'error', lines: [t('importFailed')] })
      return
    }
    if (filled > 0 && !window.confirm(t('confirmImport'))) return
    const result = rowsFromSheet(sheet, fields)
    setRows(result.rows)
    const lines = [t('importDone', { n: result.rows.length })]
    if (result.byPosition) lines.push(t('importByPosition'))
    if (result.ignored.length) lines.push(t('importIgnored', { list: result.ignored.join(', ') }))
    if (result.missing.length) lines.push(t('importMissing', { list: result.missing.join(', ') }))
    setNotice({ kind: 'info', lines })
  }

  return (
    <div className="data">
      <p className="lede">{t('dataHelp')}</p>
      <div className="toolbar">
        <div className="toolbar-actions">
          <button type="button" onClick={importExcel}>
            {t('importExcel')}
          </button>
          <button type="button" onClick={downloadExcel}>
            {t('downloadExcel')}
          </button>
          <span className="toolbar-sep" aria-hidden="true" />
          <button type="button" onClick={clearRows}>
            {t('clearRows')}
          </button>
        </div>
        <div className="data-summary">
          <CheckboxField label={t('printEmptyRows')} checked={printEmptyRows} onChange={setPrintEmptyRows} />
          <span className="count">{t('cardCount', { n: cardCount })}</span>
        </div>
      </div>
      {notice && (
        <div className={notice.kind === 'error' ? 'error' : 'notice'} role="status">
          {notice.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
      <div className="table-wrap">
        <table ref={tableRef} className="data-table">
          <thead>
            <tr>
              <th scope="col" className="col-num">
                {t('rowNumber')}
              </th>
              {fields.map((f) => (
                <th key={f.id} scope="col">
                  {f.label || t('untitledText')}
                </th>
              ))}
              <th scope="col" className="col-tools">
                <span className="visually-hidden">{t('deleteRow')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shownRows.map((row, r) => (
              <tr key={r}>
                <td className="col-num">{r + 1}</td>
                {fields.map((f, c) => (
                  <td key={f.id}>
                    <input
                      type="text"
                      aria-label={`${f.label} ${r + 1}`}
                      data-row={r}
                      data-col={c}
                      value={row[f.id] ?? ''}
                      onChange={(e) => setCell(r, f.id, e.target.value)}
                      onPaste={(e) => onPaste(e, r, c)}
                      onKeyDown={(e) => onKeyDown(e, r, c)}
                    />
                  </td>
                ))}
                <td className="col-tools">
                  <button type="button" className="icon icon--danger" title={t('deleteRow')} aria-label={`${t('deleteRow')} ${r + 1}`} onClick={() => deleteRow(r)}>
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="add-row" onClick={addRow}>
        {t('addRow')}
      </button>
    </div>
  )
}
