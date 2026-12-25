import { toDataURL, toString as toSvg } from 'qrcode'
import { useEffect, useState } from 'react'
import { toast } from '../components/ui/toast'
import { useI18n } from '../i18n'
import { QR_KINDS, qrText, scannable, type QrFields, type QrKind } from '../lib/qr'
import { useStored } from '../lib/store'
import Page from './Page'

export default function QrCode() {
  const { t } = useI18n()
  const [kind, setKind] = useStored<QrKind>('wp:qr:kind', 'link')
  const [look, setLook] = useStored('wp:qr:look', { dark: '#000000', light: '#ffffff', size: 640 })
  // Not stored: it can hold a Wi-Fi password, which would also end up in backups.
  // Each kind keeps its own fields, so a link never slips into a contact card.
  const [forms, setForms] = useState<Partial<Record<QrKind, QrFields>>>({})
  const fields = forms[kind] ?? {}
  const setFields = (next: QrFields) => setForms({ ...forms, [kind]: next })
  const [code, setCode] = useState<{ png: string; svg: string } | 'tooLong' | null>(null)
  const text = qrText(kind, fields)

  useEffect(() => {
    if (!text) return setCode(null)
    let stale = false
    const options = { width: look.size, margin: 4, color: { dark: look.dark, light: look.light } }
    Promise.all([toDataURL(text, options), toSvg(text, { ...options, type: 'svg' })])
      .then(([png, svg]) => { if (!stale) setCode({ png, svg: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` }) })
      .catch(() => { if (!stale) setCode('tooLong') })
    return () => { stale = true }
  }, [text, look])

  const input = (key: keyof QrFields, type = 'text', placeholder = '') => (
    <label className="grid gap-1 font-semibold">{t.qrTool.fields[key]}
      <input type={type} className="field" value={fields[key] ?? ''} placeholder={placeholder} autoComplete="off"
        onChange={(e) => setFields({ ...fields, [key]: e.target.value })} />
    </label>
  )
  const area = (key: 'text' | 'message') => (
    <label className="grid gap-1 font-semibold">{t.qrTool.fields[key]}
      <textarea className="field h-32" value={fields[key] ?? ''} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} />
    </label>
  )

  const copy = async (png: string) => {
    try {
      const image = fetch(png).then((r) => r.blob())
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })])
      toast.add({ id: 'copied', title: t.qrTool.copied, type: 'success' })
    } catch {
      toast.add({ title: t.qrTool.copyFailed, type: 'error' })
    }
  }

  return (
    <Page {...t.tools.qr}>
      <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
        <div className="card flex flex-col gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.qrTool.kind}>
            {QR_KINDS.map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} className={`btn px-3 py-1 ${kind === k ? 'btn-primary' : ''}`} onClick={() => setKind(k)}>
                {t.qrTool.kinds[k]}
              </button>
            ))}
          </div>

          {kind === 'link' && input('link', 'url', 'https://example.com')}
          {kind === 'text' && area('text')}
          {kind === 'wifi' && (
            <>
              {input('ssid')}
              <label className="grid gap-1 font-semibold">{t.qrTool.fields.security}
                <select className="field" value={fields.security ?? 'WPA'} onChange={(e) => setFields({ ...fields, security: e.target.value })}>
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">{t.qrTool.noPassword}</option>
                </select>
              </label>
              {fields.security !== 'nopass' && input('password')}
            </>
          )}
          {kind === 'phone' && input('phone', 'tel')}
          {kind === 'email' && <>{input('email', 'email')}{input('subject')}{area('message')}</>}
          {kind === 'contact' && <>{input('name')}{input('phone', 'tel')}{input('email', 'email')}{input('org')}{input('link', 'url')}</>}

          <div className="grid grid-cols-2 gap-3">
            {(['dark', 'light'] as const).map((key) => (
              <label key={key} className="grid gap-1 font-semibold">{t.qrTool[key]}
                <input type="color" className="field h-11 cursor-pointer p-1" value={look[key]} onChange={(e) => setLook({ ...look, [key]: e.target.value })} />
              </label>
            ))}
          </div>
          <label className="grid gap-1 font-semibold">{t.qrTool.size}
            <select className="field" value={look.size} onChange={(e) => setLook({ ...look, size: Number(e.target.value) })}>
              {[320, 640, 1280].map((size) => <option key={size} value={size}>{size} × {size}</option>)}
            </select>
          </label>
          {!scannable(look.dark, look.light) && <p role="status" className="text-base font-semibold text-tangerine">{t.qrTool.lowContrast}</p>}
          <p className="text-sm opacity-80">{t.qrTool.private}</p>
        </div>

        <div className="card grid content-start gap-4 text-center">
          {code && code !== 'tooLong' ? (
            <>
              <img src={code.png} alt={t.tools.qr.name} className="mx-auto w-full max-w-80 rounded-2xl" />
              <div className="flex flex-wrap justify-center gap-2">
                <a className="btn btn-primary" href={code.png} download="nissay-qr.png">PNG</a>
                <a className="btn" href={code.svg} download="nissay-qr.svg">SVG</a>
                <button type="button" className="btn" onClick={() => copy(code.png)}>{t.qrTool.copy}</button>
              </div>
            </>
          ) : (
            <p role="status" className={code ? 'font-semibold text-tangerine' : 'opacity-80'}>{code ? t.qrTool.tooLong : t.qrTool.empty}</p>
          )}
        </div>
      </div>
    </Page>
  )
}
