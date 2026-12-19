import Papa from 'papaparse'
import type { CsvData, CsvRow } from './useCsvParser'
import type { ColumnMapping } from './ColumnMapper'

export const MERGED_FILE_NAME = 'merged_data.csv'

/** Filas procesadas entre cada cesión al event loop (mantiene la UI fluida). */
const YIELD_EVERY = 2_000

export type MergeProgress = {
  processed: number
  total: number
}

export type MergeProgressCallback = (progress: MergeProgress) => void

export type MergeResult = {
  csv: string
  headers: string[]
  rows: CsvRow[]
  rowCount: number
  matchedCount: number
  unmatchedCount: number
}

export class MergeError extends Error {
  constructor(message = 'A key column mapping is required.') {
    super(message)
    this.name = 'MergeError'
  }
}

function normalizeKey(value: string | undefined): string {
  return (value ?? '').trim()
}

/** Devuelve el control al navegador para que pueda pintar mientras se fusiona. */
function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0)
  })
}

/**
 * Construye el esquema de salida del left join: primero las columnas del CSV
 * principal y después todas las del secundario salvo la clave usada en el
 * mapeo. Si una columna secundaria ya existe en el principal se le añade el
 * sufijo `_2` (o el siguiente disponible) para no duplicar encabezados.
 */
type SecondaryColumn = {
  source: string
  target: string
}

export function buildOutputSchema(
  mainHeaders: readonly string[],
  dataHeaders: readonly string[],
  dataKey: string,
): { headers: string[]; secondaryColumns: SecondaryColumn[] } {
  const usedHeaders = new Set(mainHeaders)
  const headers = [...mainHeaders]
  const secondaryColumns: SecondaryColumn[] = []

  for (const source of dataHeaders) {
    if (source === dataKey) continue

    let target = source
    if (usedHeaders.has(target)) {
      let suffix = 2
      while (usedHeaders.has(`${source}_${suffix}`)) suffix += 1
      target = `${source}_${suffix}`
    }

    usedHeaders.add(target)
    headers.push(target)
    secondaryColumns.push({ source, target })
  }

  return { headers, secondaryColumns }
}

/**
 * Left join en el cliente:
 * - El mapeo define el par de columnas clave (principal -> secundario).
 * - Indexa el CSV secundario en un Map por valor de clave: O(n). Si hay
 *   claves duplicadas se conserva la primera fila encontrada.
 * - Recorre el CSV principal una sola vez: O(m), manteniendo el orden y una
 *   fila de salida por cada fila principal.
 * - Añade todas las columnas del secundario excepto la clave; las filas sin
 *   coincidencia reciben cadenas vacías en esas columnas.
 * - Cede el hilo cada `YIELD_EVERY` filas para no bloquear la UI.
 */
export async function mergeCsvData(
  main: CsvData,
  data: CsvData,
  mapping: ColumnMapping,
  onProgress?: MergeProgressCallback,
): Promise<MergeResult> {
  const { mainKey, dataKey } = mapping

  if (
    !mainKey ||
    !dataKey ||
    !main.headers.includes(mainKey) ||
    !data.headers.includes(dataKey)
  ) {
    throw new MergeError()
  }

  const { headers, secondaryColumns } = buildOutputSchema(
    main.headers,
    data.headers,
    dataKey,
  )

  // Índice del CSV secundario: clave normalizada -> primera fila encontrada.
  const dataIndex = new Map<string, CsvRow>()

  for (let index = 0; index < data.rows.length; index += 1) {
    const row = data.rows[index]
    const key = normalizeKey(row[dataKey])

    if (key !== '' && !dataIndex.has(key)) {
      dataIndex.set(key, row)
    }

    if ((index + 1) % YIELD_EVERY === 0) {
      await yieldToMainThread()
    }
  }

  const mergedRows: CsvRow[] = new Array(main.rows.length)
  let matchedCount = 0

  for (let index = 0; index < main.rows.length; index += 1) {
    const mainRow = main.rows[index]
    const key = normalizeKey(mainRow[mainKey])
    const match = key === '' ? undefined : dataIndex.get(key)
    const merged: CsvRow = {}

    for (const header of main.headers) {
      merged[header] = mainRow[header] ?? ''
    }

    for (const { source, target } of secondaryColumns) {
      merged[target] = match ? (match[source] ?? '') : ''
    }

    if (match) matchedCount += 1

    mergedRows[index] = merged

    if ((index + 1) % YIELD_EVERY === 0) {
      onProgress?.({ processed: index + 1, total: main.rows.length })
      await yieldToMainThread()
    }
  }

  onProgress?.({ processed: main.rows.length, total: main.rows.length })

  const csv =
    mergedRows.length > 0
      ? Papa.unparse(mergedRows, { columns: headers, newline: '\r\n' })
      : // Papa.unparse no emite encabezados para un array vacío.
        Papa.unparse([headers], { newline: '\r\n' })

  return {
    csv,
    headers,
    rows: mergedRows,
    rowCount: mergedRows.length,
    matchedCount,
    unmatchedCount: mergedRows.length - matchedCount,
  }
}

/**
 * Fuerza la descarga local del CSV. El BOM inicial ayuda a Excel a
 * interpretar correctamente los acentos como UTF-8.
 */
export function downloadCsv(csv: string, fileName: string = MERGED_FILE_NAME): void {
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  link.rel = 'noopener'
  link.style.display = 'none'

  document.body.appendChild(link)
  link.click()
  link.remove()

  // Damos margen al navegador para iniciar la descarga antes de liberar la URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
}
