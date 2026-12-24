export const QR_KINDS = ['link', 'text', 'wifi', 'phone', 'email', 'contact'] as const
export type QrKind = (typeof QR_KINDS)[number]

export type QrFields = Partial<Record<'link' | 'text' | 'ssid' | 'password' | 'security' | 'phone' | 'email' | 'subject' | 'message' | 'name' | 'org', string>>

const escape = (value: string, special: RegExp) => value.replace(special, '\\$&').replace(/\r?\n/g, '\\n')

/** The text to put in the code, or '' while something required is missing. */
export function qrText(kind: QrKind, f: QrFields): string {
  const get = (key: keyof QrFields) => (f[key] ?? '').trim()
  switch (kind) {
    case 'link': {
      const link = get('link')
      // "kdmv.app" alone would be read as plain text by a phone.
      return !link || /^[a-z][a-z0-9+.-]*:/i.test(link) ? link : `https://${link}`
    }
    case 'text':
      return get('text') && f.text!
    case 'wifi': {
      // Network names and passwords may begin or end with spaces, so they are not trimmed.
      const value = (text = '') => escape(text, /[\\;,:"]/g)
      const open = f.security === 'nopass'
      if (!f.ssid) return ''
      return `WIFI:T:${f.security || 'WPA'};S:${value(f.ssid)};${open ? '' : `P:${value(f.password)};`};`
    }
    case 'phone':
      return get('phone') && `tel:${get('phone').replace(/[^\d+*#]/g, '')}`
    case 'email': {
      const query = (['subject', 'message'] as const).filter(get)
        .map((key) => `${key === 'message' ? 'body' : key}=${encodeURIComponent(get(key))}`).join('&')
      return get('email') && `mailto:${get('email')}${query ? `?${query}` : ''}`
    }
    case 'contact': {
      if (!get('name')) return ''
      const line = (label: string, key: keyof QrFields) => (get(key) ? [`${label}:${escape(get(key), /[\\;,]/g)}`] : [])
      return ['BEGIN:VCARD', 'VERSION:3.0', ...line('N', 'name'), ...line('FN', 'name'), ...line('ORG', 'org'),
        ...line('TEL', 'phone'), ...line('EMAIL', 'email'), ...line('URL', 'link'), 'END:VCARD'].join('\n')
    }
  }
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Scanners expect a clearly darker code on a lighter background. */
export const scannable = (dark: string, light: string) => (luminance(light) + 0.05) / (luminance(dark) + 0.05) >= 3
