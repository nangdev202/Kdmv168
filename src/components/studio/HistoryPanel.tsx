import { useI18n } from '../../i18n'

export default function HistoryPanel({ history, tally, onClear }: { history: string[]; tally: boolean; onClear: () => void }) {
  const { t } = useI18n()
  if (!history.length) return null
  const wins = history.reduce<Record<string, number>>((acc, label) => ({ ...acc, [label]: (acc[label] ?? 0) + 1 }), {})

  return (
    <div className="card text-base">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-bold">{tally ? t.studio.scoreboard : t.studio.history}</h3>
        <button className="btn" onClick={onClear}>{t.studio.clear}</button>
      </div>
      <ol className="max-h-48 overflow-auto">
        {tally
          ? Object.entries(wins).sort((a, b) => b[1] - a[1]).map(([label, n]) => <li key={label} className="flex justify-between py-0.5">{label}<b>{n}</b></li>)
          : history.map((label, i) => <li key={history.length - i} className="py-0.5">{history.length - i}. {label}</li>)}
      </ol>
    </div>
  )
}
