import ExportButtons from '../components/ExportButtons'
import NameListPanel, { useNames } from '../components/NameListPanel'
import Loader from '../components/Loader'
import Spinner from '../components/Spinner'
import StartCard from '../components/StartCard'
import { useSuspense } from '../hooks/useSuspense'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { shuffle } from '../lib/wheel'
import { useStored } from '../lib/store'
import Page from './Page'

export default function Order() {
  const { t } = useI18n()
  const source = useNames('order')
  const [order, setOrder] = useStored<string[]>('wp:order:result', [])
  const { busy, run, cancel } = useSuspense()
  const make = () => {
    sfx.shuffle()
    setOrder([])
    run(() => {
      setOrder(shuffle(source.list))
      sfx.win()
    })
  }
  const tables = [{ name: t.tools.order.name, rows: [['#', t.data.nameHeader], ...order.map((name, i) => [String(i + 1), name])] }]

  return (
    <Page {...t.tools.order}>
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <NameListPanel source={source} onListChange={() => { cancel(); setOrder([]) }}>
          <button className="btn btn-primary" disabled={busy || source.list.length < 2} onClick={make}>{busy && <Spinner className="mr-2 size-4" />}{t.order.shuffle}</button>
        </NameListPanel>
        {busy && <Loader />}
        {!busy && !order.length && <StartCard label={t.order.shuffle} disabled={source.list.length < 2} onClick={make} />}
        {order.length > 0 && (
          <div className="card flex flex-col gap-4">
            <ol aria-live="polite" className="grid gap-2">
              {order.map((name, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center bg-sun font-bold text-ink">{i + 1}</span>
                  <span className="min-w-0 break-words font-semibold">{name}</span>
                </li>
              ))}
            </ol>
            <ExportButtons fileName="nissay-order" tables={tables} />
          </div>
        )}
      </div>
    </Page>
  )
}
