import { describe, expect, it } from 'vitest'
import { qrText, scannable } from './qr'

describe('qrText', () => {
  it('adds https to bare addresses only', () => {
    expect(qrText('link', { link: ' kdmv.app/x ' })).toBe('https://kdmv.app/x')
    expect(qrText('link', { link: 'http://a.b' })).toBe('http://a.b')
    expect(qrText('link', {})).toBe('')
  })
  it('escapes Wi-Fi and email values', () => {
    expect(qrText('wifi', { ssid: 'My;Net', password: 'a:b"c\\' })).toBe('WIFI:T:WPA;S:My\\;Net;P:a\\:b\\"c\\\\;;')
    expect(qrText('wifi', { ssid: 'Cafe', security: 'nopass', password: 'x' })).toBe('WIFI:T:nopass;S:Cafe;;')
    expect(qrText('email', { email: 'a@b.co', subject: 'Hi there', message: 'x&y' })).toBe('mailto:a@b.co?subject=Hi%20there&body=x%26y')
  })
  it('builds phone numbers and contacts', () => {
    expect(qrText('phone', { phone: '+855 12-345' })).toBe('tel:+85512345')
    expect(qrText('contact', { name: 'A, B', phone: '1' })).toBe('BEGIN:VCARD\nVERSION:3.0\nN:A\\, B\nFN:A\\, B\nTEL:1\nEND:VCARD')
    expect(qrText('contact', { phone: '1' })).toBe('')
  })
})

describe('scannable', () => {
  it('needs a dark code on a light background', () => {
    expect(scannable('#2b1b4d', '#ffffff')).toBe(true)
    expect(scannable('#ffffff', '#000000')).toBe(false)
    expect(scannable('#ffc43d', '#ffffff')).toBe(false)
  })
})
