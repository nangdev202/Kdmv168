import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSpin } from '../hooks/useSpin'
import { useI18n } from '../i18n'
import { sfx } from '../lib/fx'
import { useChristmas } from '../lib/season'
import { speak } from '../lib/speech'
import { DEFAULT_OPTIONS, TEXT_SCALE, type SpinOptions } from '../lib/options'
import type { SavedWheel } from '../lib/saved'
import { PALETTES, useStored } from '../lib/store'
import { parseEntries, type Entry } from '../lib/wheel'
import ExportButtons from './ExportButtons'
import ImportPanel from './ImportPanel'
import Modal from './Modal'
import RemoveList from './RemoveList'
import ResultDialog from './ResultDialog'
import SoundSettings from './SoundSettings'
import FileBar from './studio/FileBar'
import EntriesPanel from './studio/EntriesPanel'
import HistoryPanel from './studio/HistoryPanel'
import SettingsPanel, { type Mode } from './studio/SettingsPanel'
import WheelStage from './studio/WheelStage'

interface Props {
  /** Storage key, so each tool keeps its own wheel. */
  id: string
  defaults: string[]
  fills?: Record<string, string>
  /** When set, the list comes from the page's own controls and isn't typed. */
  generated?: boolean
  /** A wheel from “My wheels”: its text lives there and edits are saved back. */
  saved?: { text: string; onText: (text: string) => void; setList: (list: SavedWheel[]) => void }
}

/** Holds one wheel's state and connects the panels around it. */
export default function WheelStudio({ id, defaults, fills, generated, saved }: Props) {
  const { t, lang } = useI18n()
  const route = useLocation()
  const navigate = useNavigate()
  // Read once: the address is cleared after the shared wheel is applied.
  const shared = useMemo(() => new URLSearchParams(location.search), [])
  // null means "not edited", so the default entries follow the chosen language.
  const [stored, setStored] = useStored<string | null>(`wp:${id}:text`, null)
  const [title, setTitle] = useStored(`wp:${id}:title`, '')
  const [mode, setMode] = useStored<Mode>(`wp:${id}:mode`, 'normal')
  // The holidays keep their own choice of colours, so the usual one comes back afterwards.
  const christmas = useChristmas()
  const usual = useStored('wp:palette', 'Fiesta')
  const festive = useStored('wp:palette:xmas', 'Christmas')
  const [palette, setPalette] = christmas ? festive : usual
  const [custom, setCustom] = useStored('wp:custom', PALETTES.Fiesta)
  const [seconds, setSeconds] = useStored('wp:seconds', 5)
  const [storedOptions, setOptions] = useStored<SpinOptions>('wp:options', DEFAULT_OPTIONS)
  const options = { ...DEFAULT_OPTIONS, ...storedOptions }
  const [history, setHistory] = useStored<string[]>(`wp:${id}:history`, [])
  const [removed, setRemoved] = useStored<string[]>(`wp:${id}:removed`, [])
  const [winner, setWinner] = useState<Entry | null>(null)
  const [inline, setInline] = useState('')
  // True from a mystery result landing until it is revealed.
  const [hidden, setHidden] = useState(false)
  const [settings, setSettings] = useState(false)
  // The entries column can be put away to give the wheel the whole width.
  const [showInputs, setShowInputs] = useStored('wp:showInputs', true)

  useEffect(() => {
    const items = shared.get('items')
    if (!items || generated || saved) return
    setStored(items)
    setTitle(shared.get('title') ?? '')
    window.history.replaceState(window.history.state, '', location.pathname)
  }, [shared, generated, setStored, setTitle])

  const generatedText = defaults.join('\n')
  // A changed list brings the removed entries back, but opening the page must not.
  const listed = useRef(generatedText)
  useEffect(() => {
    if (listed.current === generatedText) return
    listed.current = generatedText
    setRemoved([])
  }, [generatedText, setRemoved])

  const text = saved ? saved.text : generated ? generatedText : (stored ?? generatedText)
  const entries = useMemo(() => {
    const all = parseEntries(text)
    for (const label of removed) {
      const i = all.findIndex((e) => e.label === label)
      if (i !== -1) all.splice(i, 1)
    }
    return all
  }, [text, removed])
  const colors = palette === 'Custom' ? custom : (PALETTES[palette] ?? PALETTES.Fiesta)

  const drop = (label: string) => {
    setRemoved((r) => [...r, label])
    sfx.pop()
  }

  const { rotation, spinning, spin, pointer } = useSpin({
    entries,
    seconds,
    backwards: options.direction === 'ccw',
    onStart: () => {
      setWinner(null)
      setInline('')
      setHidden(false)
    },
    onResult: ({ label, weight }) => {
      setHistory((h) => [label, ...h].slice(0, 500))
      setHidden(options.mysteryResult)
      if (options.readAloud && !options.mysteryResult) speak(label, lang)
      if (options.popup) return setWinner({ label, weight })
      setInline(label)
      if (mode === 'elimination') setRemoved((r) => [...r, label])
    },
  })

  const reveal = () => {
    setHidden(false)
    const label = winner?.label ?? inline
    if (options.readAloud) speak(label, lang)
  }

  const closeResult = () => {
    setHidden(false)
    if (mode === 'elimination' && winner) drop(winner.label)
    setWinner(null)
  }

  const write = (next: string) => {
    if (saved) saved.onText(next)
    else setStored(next === generatedText ? null : next)
  }
  const edit = (next: string) => {
    write(next)
    setRemoved([])
  }
  const importLines = (incoming: string[], append: boolean) =>
    edit([...(append ? text.split('\n').filter((l) => l.trim()) : []), ...incoming].join('\n'))

  // A generated list can't be edited, so ticked entries are only hidden.
  const removeTicked = (ticked: Set<number>) => {
    const before = removed
    setRemoved([...before, ...entries.filter((_, i) => ticked.has(i)).map((e) => e.label)])
    return () => setRemoved(before)
  }
  const removeList = <RemoveList labels={entries.map((e) => e.label)} disabled={spinning} onRemove={removeTicked} />

  const shareUrl = () => {
    const query = `?items=${encodeURIComponent(text)}${title ? `&title=${encodeURIComponent(title)}` : ''}`
    // A saved wheel's page only exists in this browser, so its link opens the main wheel.
    return `${location.origin}${saved ? '/' : location.pathname}${query}`
  }

  const shownHistory = hidden ? history.slice(1) : history
  const newWheel = () => {
    const before = { stored, title }
    setStored('')
    setTitle('')
    setRemoved([])
    setInline('')
    return () => {
      setStored(before.stored)
      setTitle(before.title)
    }
  }

  const tables = [
    { name: t.data.entriesSheet, rows: [[t.data.entryHeader, t.data.weightHeader], ...parseEntries(text).map((e) => [e.label, String(e.weight)])] },
    ...(shownHistory.length
      ? [{ name: t.data.resultsSheet, rows: [['#', t.data.entryHeader], ...[...shownHistory].reverse().map((label, i) => [String(i + 1), label])] }]
      : []),
  ]

  return (
    <div className={`studio grid gap-6 lg:grid-rows-[minmax(0,1fr)] lg:gap-x-4 ${showInputs ? 'lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]' : 'lg:grid-cols-1'}`}>
      <FileBar title={title} text={text} disabled={spinning} onNew={generated || saved ? undefined : newWheel}
        setList={saved?.setList}
        // The header's New button leads to the main wheel and asks it to start over.
        requested={id === 'custom' && !!route.state?.newWheel}
        onRequestHandled={() => {
          navigate(route.pathname, { replace: true, state: null })
          setShowInputs(true)
          // After the panel is showing again, so it can take the cursor.
          setTimeout(() => document.getElementById(`${id}-entries`)?.focus())
        }}
        onSettings={() => setSettings(true)} />

      <WheelStage showInputs={showInputs} onToggleInputs={() => setShowInputs(!showInputs)} title={title} onTitle={setTitle} entries={entries} colors={colors} fills={fills}
        textScale={TEXT_SCALE[options.textSize]} buttonText={options.buttonText} mystery={options.mysteryWheel}
        onReveal={hidden && inline ? reveal : undefined} rotation={rotation} spinning={spinning}
        onSpin={spin} pointer={pointer} inline={hidden && inline ? '?' : inline} />

      <aside className={`${showInputs ? 'flex' : 'hidden'} flex-col gap-4 lg:col-start-2 lg:row-start-1 lg:min-h-0 lg:overflow-y-auto`}>
        {generated ? (
          <div className="card">{removeList}</div>
        ) : (
          <EntriesPanel id={id} text={text} count={entries.length} disabled={spinning} onEdit={edit}
            onReset={saved ? undefined : () => edit(generatedText)} shareUrl={shareUrl}
            colors={colors} options={options} onOptions={setOptions} />
        )}

        <div className="card grid gap-3 text-base">
          <h3 className="font-bold">{generated ? t.data.exportTitle : t.data.title}</h3>
          {!generated && <ImportPanel id={id} disabled={spinning} onImport={importLines} />}
          <ExportButtons fileName={`nissay-${id.replace(':', '-')}`} tables={tables} />
        </div>

        {removed.length > 0 && <button className="btn" onClick={() => setRemoved([])}>{t.studio.restore(removed.length)}</button>}

        <HistoryPanel history={shownHistory} tally={mode === 'tally'} onClear={() => setHistory([])} />
      </aside>

      {settings && (
        <Modal title={t.file.settings} onClose={() => setSettings(false)}>
          <div className="grid gap-3">
            <SettingsPanel disabled={spinning}
              mode={mode} onMode={(next) => { setMode(next); setRemoved([]) }}
              palette={palette} onPalette={setPalette} custom={custom} onCustom={setCustom}
              seconds={seconds} onSeconds={setSeconds} options={options} onOptions={setOptions}
              />
            <div className="card">
              <SoundSettings />
            </div>
          </div>
        </Modal>
      )}

      {winner && (
        <ResultDialog title={title} label={winner.label} eliminating={mode === 'elimination'} autoClose={options.autoClose}
          hidden={hidden} onReveal={reveal}
          onClose={closeResult} onRemove={mode === 'elimination' ? undefined : () => drop(winner.label)} />
      )}
    </div>
  )
}
