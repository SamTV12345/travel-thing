import { encode } from 'uqr'
import type { LabelData } from './types'

const esc = (s: string) => s.trim().replace(/[\\,;]/g, '\\$&')

// Scanning a vCard offers "add contact / call / mail" on iOS and Android,
// without any server or link involved.
export function buildVCard(d: LabelData): string {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${esc(d.name)};;;`, `FN:${esc(d.name)}`]
  if (d.phone.trim()) lines.push(`TEL:${esc(d.phone)}`)
  if (d.email.trim()) lines.push(`EMAIL:${esc(d.email)}`)
  lines.push(`ADR:;;${esc(d.street)};${esc(d.city)};;${esc(d.postal)};${esc(d.country)}`)
  lines.push('END:VCARD')
  return lines.join('\r\n')
}

// Returns null when the text exceeds what a QR code can hold.
export function qrPath(text: string): { size: number; path: string } | null {
  try {
    const { size, data } = encode(text, { ecc: 'L', boostEcc: true, border: 0 })
    let path = ''
    data.forEach((row, y) =>
      row.forEach((on, x) => {
        if (on) path += `M${x} ${y}h1v1h-1z`
      }),
    )
    return { size, path }
  } catch {
    return null
  }
}
