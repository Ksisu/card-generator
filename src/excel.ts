// Thin wrapper over the Excel libraries, so they are easy to swap. The single-thread
// builds are used because they need no web workers (the app runs from file:// too).
import { readSheet } from 'read-excel-file/universal-single-thread'
import writeXlsxFile from 'write-excel-file/universal-single-thread'

/** Builds an .xlsx file from rows of strings; the first row is a bold header. */
export function xlsxFromRows(rows: string[][]): Promise<Blob> {
  const [header = [], ...body] = rows
  const widths = header.map((_, c) =>
    Math.min(60, Math.max(12, ...rows.map((r) => (r[c] ?? '').length + 2))),
  )
  return writeXlsxFile(
    [header.map((value) => ({ value, fontWeight: 'bold' as const })), ...body.map((r) => r.map((value) => value || null))],
    { columns: widths.map((width) => ({ width })), stickyRowsCount: 1 },
  ).toBlob()
}

/** Reads the first sheet of an .xlsx file as rows of cell values. */
export async function rowsFromXlsx(file: Blob): Promise<unknown[][]> {
  return (await readSheet(await file.arrayBuffer())) as unknown[][]
}
