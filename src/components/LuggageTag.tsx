import type { CSSProperties } from 'react'
import { FOUND_PHRASES, type LabelData, type Template } from '../types'
import { IconCompass, IconMail, IconPhone, IconPlane } from './icons'

type TagInnerProps = { data: LabelData }

// MRZ-style data line for passport template
function buildMrz(name: string, country: string) {
  const n = (name || 'TRAVELER')
    .toUpperCase()
    .replace(/[^A-Z ]/g, '')
    .replace(/\s+/g, '<')
  const c = (country || 'XXX').toUpperCase().slice(0, 3).padEnd(3, 'X')
  return `P<${c}${n}`.padEnd(44, '<').slice(0, 44)
}

function joinCity(postal: string, city: string) {
  return [postal, city].filter(Boolean).join(' ')
}

// ──────────────────────────────────────────────────────────
// Template 1 — Modern
// ──────────────────────────────────────────────────────────
function ModernTag({ data }: TagInnerProps) {
  const primary = data.langs[0] ?? 'en'
  const secondary = data.langs.slice(1)
  const cityLine = joinCity(data.postal, data.city)
  return (
    <div className="tag-modern" style={{ width: '100%', height: '100%' }}>
      <div className="m-head">
        <div className="m-eyebrow">{FOUND_PHRASES[primary]?.short}</div>
        {secondary.length > 0 && (
          <div className="m-langs">
            {secondary.map((l) => (
              <span key={l}>{FOUND_PHRASES[l]?.short}</span>
            ))}
          </div>
        )}
      </div>
      <div className="m-body">
        <div className="m-name">{data.name || 'Your Name'}</div>
        <div className="m-addr">
          {data.street || 'Street and number'}
          <br />
          {cityLine || 'Postal code and city'}
          {data.country && <div className="m-country">{data.country}</div>}
        </div>
        {(data.phone || data.email) && (
          <div className="m-contact">
            {data.phone && (
              <div className="m-contact-row">
                <IconPhone />
                {data.phone}
              </div>
            )}
            {data.email && (
              <div className="m-contact-row">
                <IconMail />
                {data.email}
              </div>
            )}
          </div>
        )}
        {data.note && <div className="m-note">{data.note}</div>}
        <div className="m-foot-mark" aria-hidden="true">
          <span>Return Tag · A8</span>
          <div className="m-bars">
            <i /><i /><i /><i /><i /><i /><i /><i />
          </div>
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Template 2 — Passport
// ──────────────────────────────────────────────────────────
function PassportTag({ data }: TagInnerProps) {
  const primary = data.langs[0] ?? 'en'
  const mrz1 = buildMrz(data.name, data.country)
  const cityLine = joinCity(data.postal, data.city)
  const stampText = (FOUND_PHRASES[primary]?.short ?? 'IF FOUND RETURN').split(',')[0]
  return (
    <div
      className="tag-passport"
      style={{ width: '100%', height: '100%', position: 'relative' }}
    >
      <div className="p-head">
        <div className="p-crest">
          <IconCompass />
        </div>
        <div className="p-titles">
          <div className="p-t1">PROPERTY OF</div>
          <div className="p-t2">TRAVEL BEARER</div>
        </div>
      </div>
      <div className="p-body">
        <div className="p-field">
          <div className="p-field-label">Surname / Given names</div>
          <div className="p-name">{data.name || 'TRAVELER NAME'}</div>
        </div>
        <div className="p-field">
          <div className="p-field-label">Residence</div>
          <div className="p-field-value">
            {data.street || 'Street and number'}
            <br />
            {cityLine || 'Postal code and city'}
            {data.country && (
              <>
                <br />
                {data.country.toUpperCase()}
              </>
            )}
          </div>
        </div>
        {(data.phone || data.email) && (
          <div className="p-field">
            <div className="p-field-label">Contact</div>
            <div
              className="p-field-value"
              style={{ fontSize: 'calc(1.9 * var(--u))', lineHeight: 1.35 }}
            >
              {data.phone && <div>{data.phone}</div>}
              {data.email && <div>{data.email}</div>}
            </div>
          </div>
        )}
        <div className="p-mrz">{mrz1}</div>
      </div>
      <div className="p-stamp">{stampText}</div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Template 3 — Boarding Pass
// ──────────────────────────────────────────────────────────
function BoardingTag({ data }: TagInnerProps) {
  const primary = data.langs[0] ?? 'en'
  const initials =
    (data.name || 'TR')
      .split(' ')
      .map((s) => s[0] ?? '')
      .join('')
      .toUpperCase()
      .slice(0, 3) || 'TR'
  const tagId = `${initials.padEnd(3, 'X')}-${((data.postal || '0000') + '0000').slice(0, 4)}`
  return (
    <div className="tag-boarding" style={{ width: '100%', height: '100%' }}>
      <div className="b-head">
        <div className="b-head-l">RETURN TAG</div>
        <div className="b-head-r">№ {tagId}</div>
      </div>
      <div className="b-body">
        <div className="b-eyebrow">
          {(FOUND_PHRASES[primary]?.short ?? '').toUpperCase()}
        </div>
        <div className="b-name">{data.name || 'Your Name'}</div>
        <div className="b-grid">
          <div className="b-cell b-cell-full">
            <div className="b-cell-label">Residence</div>
            <div className="b-cell-value">{data.street || 'Street and number'}</div>
          </div>
          <div className="b-cell">
            <div className="b-cell-label">City</div>
            <div className="b-cell-value">
              {data.postal && (
                <span
                  style={{
                    marginRight: 'calc(0.6 * var(--u))',
                    color: 'var(--text-tertiary)',
                    fontWeight: 500,
                  }}
                >
                  {data.postal}
                </span>
              )}
              {data.city || '—'}
            </div>
          </div>
          <div className="b-cell">
            <div className="b-cell-label">Country</div>
            <div className="b-cell-value">{data.country || '—'}</div>
          </div>
          {data.phone && (
            <div className="b-cell">
              <div className="b-cell-label">Phone</div>
              <div className="b-cell-value" style={{ fontSize: 'calc(1.7 * var(--u))' }}>
                {data.phone}
              </div>
            </div>
          )}
          {data.email && (
            <div className="b-cell">
              <div className="b-cell-label">Email</div>
              <div
                className="b-cell-value"
                style={{ fontSize: 'calc(1.6 * var(--u))', wordBreak: 'break-all' }}
              >
                {data.email}
              </div>
            </div>
          )}
        </div>
        <div className="b-perforation" />
        <div className="b-foot">
          <div className="b-foot-text">
            BAG TAG · A8
            <br />
            {data.note ? data.note.slice(0, 36) : 'Please mail or call · Thank you'}
          </div>
          <div className="b-barcode">
            <div className="b-bars">
              {Array.from({ length: 28 }).map((_, i) => (
                <i key={i} />
              ))}
            </div>
            <div className="b-id">{tagId}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Template 4 — Minimal
// ──────────────────────────────────────────────────────────
function MinimalTag({ data }: TagInnerProps) {
  const secondary = data.langs.slice(1)
  const cityLine = joinCity(data.postal, data.city)
  return (
    <div className="tag-minimal" style={{ width: '100%', height: '100%' }}>
      <div className="mn-mark">
        <IconPlane />
      </div>
      <div className="mn-eyebrow">If lost</div>
      <div className="mn-headline">
        Please <em>return to</em> the address below.
      </div>
      <div className="mn-name">{data.name || 'Your Name'}</div>
      <div className="mn-rule" />
      <div className="mn-addr">
        {data.street || 'Street and number'}
        <br />
        {cityLine || 'Postal code and city'}
        {data.country && <span className="mn-country">{data.country}</span>}
      </div>
      <div className="mn-foot">
        {data.phone && (
          <div>
            <IconPhone />
            {data.phone}
          </div>
        )}
        {data.email && (
          <div>
            <IconMail />
            {data.email}
          </div>
        )}
        {secondary.length > 0 && (
          <div
            style={{
              marginTop: 'calc(1 * var(--u))',
              fontStyle: 'italic',
              color: 'var(--text-tertiary)',
            }}
          >
            {secondary.map((l) => FOUND_PHRASES[l]?.short).join(' · ')}
          </div>
        )}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Main wrapper — picks template + applies CSS unit
// ──────────────────────────────────────────────────────────
type LuggageTagProps = {
  data: LabelData
  template: Template
  accent: string
  pxPerMm?: number
  printMode?: boolean
}

export default function LuggageTag({
  data,
  template,
  accent,
  pxPerMm = 6,
  printMode = false,
}: LuggageTagProps) {
  const u = printMode ? '1mm' : `${pxPerMm}px`
  const style = {
    '--u': u,
    '--accent': accent,
  } as CSSProperties

  const Inner =
    template === 'passport'
      ? PassportTag
      : template === 'boarding'
        ? BoardingTag
        : template === 'minimal'
          ? MinimalTag
          : ModernTag

  return (
    <div className="tag-card" style={style} key={template + accent}>
      <Inner data={data} />
    </div>
  )
}
