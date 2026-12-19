import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

/** Par de columnas clave que define el left join: principal -> secundario. */
export type ColumnMapping = {
  mainKey: string
  dataKey: string
}

type ColumnMapperProps = {
  mainHeaders: string[]
  dataHeaders: string[]
  onMerge?: (mapping: ColumnMapping) => void
  isMerging?: boolean
}

/**
 * Busca un par de columnas con el mismo nombre (sin distinguir mayúsculas ni
 * espacios) para preseleccionar la clave del cruce.
 */
function buildInitialMapping(mainHeaders: string[], dataHeaders: string[]): ColumnMapping {
  const dataHeadersByName = new Map(
    dataHeaders.map((header) => [header.trim().toLowerCase(), header]),
  )

  for (const header of mainHeaders) {
    const match = dataHeadersByName.get(header.trim().toLowerCase())
    if (match) return { mainKey: header, dataKey: match }
  }

  return { mainKey: '', dataKey: '' }
}

const SELECT_CLASS =
  'h-8 w-full cursor-pointer rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-600 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-slate-600'

export default function ColumnMapper({
  mainHeaders,
  dataHeaders,
  onMerge,
  isMerging = false,
}: ColumnMapperProps) {
  const { t } = useTranslation()
  const [mapping, setMapping] = useState<ColumnMapping>(() =>
    buildInitialMapping(mainHeaders, dataHeaders),
  )

  useEffect(() => {
    setMapping(buildInitialMapping(mainHeaders, dataHeaders))
  }, [mainHeaders, dataHeaders])

  const handleMainChange = useCallback((mainKey: string) => {
    setMapping((current) => ({ ...current, mainKey }))
  }, [])

  const handleDataChange = useCallback((dataKey: string) => {
    setMapping((current) => ({ ...current, dataKey }))
  }, [])

  const canMerge = mapping.mainKey !== '' && mapping.dataKey !== ''

  return (
    <section className="rounded-md border border-slate-200 dark:border-slate-800">
      <div className="flex flex-col gap-3 px-3 py-3">
        <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
          {t('JoinKeyHint')}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t('JoinKeyMain')}
            </span>
            <select
              value={mapping.mainKey}
              onChange={(event) => handleMainChange(event.target.value)}
              aria-label={`${t('JoinKeyMain')} — ${t('SelectColumn')}`}
              className={SELECT_CLASS}
            >
              <option value="">{t('SelectColumn')}</option>
              {mainHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t('JoinKeySecondary')}
            </span>
            <select
              value={mapping.dataKey}
              onChange={(event) => handleDataChange(event.target.value)}
              aria-label={`${t('JoinKeySecondary')} — ${t('SelectColumn')}`}
              className={SELECT_CLASS}
            >
              <option value="">{t('SelectColumn')}</option>
              {dataHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onMerge?.(mapping)}
          disabled={isMerging || !canMerge}
          aria-busy={isMerging}
          className="inline-flex h-9 w-full items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white dark:focus-visible:outline-slate-500"
        >
          {isMerging ? t('MergingData') : t('MergeData')}
        </button>
      </div>
    </section>
  )
}
