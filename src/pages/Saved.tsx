import { Link, useParams } from 'react-router-dom'
import BackupPanel from '../components/BackupPanel'
import WheelStudio from '../components/WheelStudio'
import { useI18n } from '../i18n'
import { SAVED_KEY, findByName, saveWheel, type SavedWheel } from '../lib/saved'
import { useStored } from '../lib/store'
import { parseEntries } from '../lib/wheel'
import { toast } from '../components/ui/toast'
import NotFound from './NotFound'
import Page from './Page'

export function MyWheels() {
  const { t } = useI18n()
  const [list, setList] = useStored<SavedWheel[]>(SAVED_KEY, [])

  const rename = (wheel: SavedWheel) => {
    const name = prompt(t.saved.namePrompt, wheel.name)?.trim()
    if (!name || name === wheel.name) return
    if (findByName(list, name)) return toast.add({ title: t.saved.nameTaken, type: 'error' })
    setList(list.map((w) => (w.id === wheel.id ? { ...w, name } : w)))
    toast.add({ title: t.toast.renamed(name), type: 'success' })
  }
  const duplicate = (wheel: SavedWheel) => {
    let name = `${wheel.name} 2`
    for (let n = 3; findByName(list, name); n++) name = `${wheel.name} ${n}`
    setList(saveWheel(list, name, wheel.text))
    toast.add({ title: t.saved.done(name), type: 'success' })
  }
  const remove = (wheel: SavedWheel) => {
    const at = list.indexOf(wheel)
    setList(list.filter((w) => w.id !== wheel.id))
    // Put it back where it was, keeping anything changed since.
    toast.add({ title: t.toast.removed(wheel.name), type: 'success', timeout: 8000, actionProps: { children: t.remove.undo, onClick: () => setList((all) => [...all.slice(0, at), wheel, ...all.slice(at)]) } })
  }

  return (
    <Page title={t.saved.title} blurb={t.saved.blurb}>
      {list.length === 0 && (
        <div className="card mx-auto max-w-md text-center">
          <p className="mb-4">{t.saved.empty}</p>
          <Link to="/" className="btn btn-primary">{t.notFound.back}</Link>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((wheel) => {
          const entries = parseEntries(wheel.text)
          return (
            <article key={wheel.id} className="card flex flex-col gap-3">
              <h2 className="truncate text-xl font-bold">{wheel.name}</h2>
              <p className="line-clamp-2 text-base opacity-80">{entries.map((e) => e.label).join(' · ')}</p>
              <p className="text-sm opacity-80">{t.studio.entries}: {entries.length}</p>
              <div className="mt-auto flex flex-wrap gap-2">
                <Link to={`/my-wheels/${wheel.id}`} className="btn btn-primary">{t.saved.open}</Link>
                <button className="btn" onClick={() => rename(wheel)}>{t.saved.rename}</button>
                <button className="btn" onClick={() => duplicate(wheel)}>{t.saved.duplicate}</button>
                <button className="btn" onClick={() => remove(wheel)}>{t.saved.remove}</button>
              </div>
            </article>
          )
        })}
      </div>
      <BackupPanel />
    </Page>
  )
}

export function MyWheel() {
  const { t } = useI18n()
  const { id } = useParams()
  const [list, setList] = useStored<SavedWheel[]>(SAVED_KEY, [])
  const wheel = list.find((w) => w.id === id)
  if (!wheel) return <NotFound />
  return (
    <Page title={wheel.name} blurb={t.saved.autosave}>
      <WheelStudio key={wheel.id} id={`saved:${wheel.id}`} defaults={[]}
        saved={{ text: wheel.text, setList, onText: (text) => setList((all) => all.map((w) => (w.id === wheel.id ? { ...w, text, updated: Date.now() } : w))) }} />
    </Page>
  )
}
