import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { buildVCard, qrPath } from '../qr'
import { FOUND_PHRASES, type LabelData, type Template } from '../types'
import { IconCompass, IconMail, IconPhone, IconPlane } from './icons'

type TagInnerProps = { data: LabelData }

// Machine-readable zones only know A–Z, so umlauts are spelled out (ICAO 9303)
// and other accents are dropped.
function toMrz(s: string) {
  return s
    .toUpperCase()
    .replace(/Ä/g, 'AE')
    .replace(/Ö/g, 'OE')
    .replace(/Ü/g, 'UE')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '<')
    .replace(/[^A-Z<]/g, '')
}

// MRZ-style data line for passport template
function buildMrz(name: string, country: string) {
  const n = toMrz(name.trim()) || 'TRAVELER'
  const c = toMrz(country.trim()).replace(/</g, '').slice(0, 3).padEnd(3, 'X')
  return `P<${c}${n}`.padEnd(44, '<').slice(0, 44)
}

function joinCity(postal: string, city: string) {
  return [postal, city].filter(Boolean).join(' ')
}

// Lets long addresses wrap after "@" and "." instead of mid-word.
function Email({ value }: { value: string }) {
  return value.split(/(?<=[@.])/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ))
}

function QrCode({ data }: TagInnerProps) {
  const qr = data.qr ? qrPath(buildVCard(data)) : null
  if (!qr) return null
  return (
    <div className="tag-qr">
      <svg viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" aria-hidden="true">
        <path d={qr.path} fill="#000" />
      </svg>
    </div>
  )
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
      <div className="m-body" data-fit>
        <div className="m-name" data-word>{data.name || 'Your Name'}</div>
        <div className="m-addr" data-word>
          {data.street || 'Street and number'}
          <br />
          {cityLine || 'Postal code and city'}
          {data.country && <div className="m-country">{data.country}</div>}
        </div>
        <div className="tag-bottom">
          <div className="tag-bottom-text">
            {(data.phone || data.email) && (
              <div className="m-contact">
                {data.phone && (
                  <div className="m-contact-row" data-word>
                    <IconPhone />
                    <span className="tag-phone">{data.phone}</span>
                  </div>
                )}
                {data.email && (
                  <div className="m-contact-row" data-word>
                    <IconMail />
                    <span>
                      <Email value={data.email} />
                    </span>
                  </div>
                )}
              </div>
            )}
            {data.note && <div className="m-note">{data.note}</div>}
          </div>
          <QrCode data={data} />
        </div>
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
      <div className="p-body" data-fit>
        <div className="p-field">
          <div className="p-field-label">Surname / Given names</div>
          <div className="p-name" data-word>{data.name || 'TRAVELER NAME'}</div>
        </div>
        <div className="p-field">
          <div className="p-field-label">Residence</div>
          <div className="p-field-value" data-word>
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
        <div className="tag-bottom">
          <div className="tag-bottom-text">
            {(data.phone || data.email) && (
              <div className="p-field">
                <div className="p-field-label">Contact</div>
                <div className="p-field-value p-contact" data-word>
                  {data.phone && <div className="tag-phone">{data.phone}</div>}
                  {data.email && (
                    <div>
                      <Email value={data.email} />
                    </div>
                  )}
                </div>
              </div>
            )}
            <div className="p-phrases">
              {data.langs.map((l) => (
                <div key={l}>{FOUND_PHRASES[l]?.short.replace(/\s*:$/, '')}</div>
              ))}
            </div>
            {data.note && <div className="p-note">{data.note}</div>}
          </div>
          {data.qr ? (
            <QrCode data={data} />
          ) : (
            <div className="p-stamp">{FOUND_PHRASES[primary]?.stamp}</div>
          )}
        </div>
        <div className="p-mrz">{mrz1}</div>
      </div>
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
      <div className="b-body" data-fit>
        <div className="b-eyebrow">
          {(FOUND_PHRASES[primary]?.short ?? '').toUpperCase()}
        </div>
        {data.langs.length > 1 && (
          <div className="b-langs">
            {data.langs.slice(1).map((l) => (
              <div key={l}>{FOUND_PHRASES[l]?.short}</div>
            ))}
          </div>
        )}
        <div className="b-name" data-word>{data.name || 'Your Name'}</div>
        <div className="b-grid">
          <div className="b-cell b-cell-full">
            <div className="b-cell-label">Residence</div>
            <div className="b-cell-value" data-word>{data.street || 'Street and number'}</div>
          </div>
          <div className="b-cell">
            <div className="b-cell-label">City</div>
            <div className="b-cell-value" data-word>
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
            <div className="b-cell-value" data-word>{data.country || '—'}</div>
          </div>
          {data.phone && (
            <div className="b-cell b-cell-full">
              <div className="b-cell-label">Phone</div>
              <div className="b-cell-value b-contact tag-phone" data-word>
                {data.phone}
              </div>
            </div>
          )}
          {data.email && (
            <div className="b-cell b-cell-full">
              <div className="b-cell-label">Email</div>
              <div className="b-cell-value b-contact" data-word>
                <Email value={data.email} />
              </div>
            </div>
          )}
        </div>
        <div className="b-perforation" />
        <div className="b-foot">
          <div className="b-foot-text">
            BAG TAG · A8
            <br />
            {data.note || 'Please mail or call · Thank you'}
          </div>
          {data.qr ? (
            <QrCode data={data} />
          ) : (
            <div className="b-barcode">
              <div className="b-bars">
                {Array.from({ length: 28 }).map((_, i) => (
                  <i key={i} />
                ))}
              </div>
              <div className="b-id">{tagId}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Template 4 — Minimal
// ──────────────────────────────────────────────────────────
function MinimalTag({ data }: TagInnerProps) {
  const primary = data.langs[0] ?? 'en'
  const secondary = data.langs.slice(1)
  const cityLine = joinCity(data.postal, data.city)
  return (
    <div className="tag-minimal" style={{ width: '100%', height: '100%' }} data-fit>
      <div className="mn-mark">
        <IconPlane />
      </div>
      <div className="mn-headline">{FOUND_PHRASES[primary]?.short}</div>
      {secondary.length > 0 && (
        <div className="mn-langs">
          {secondary.map((l) => (
            <div key={l}>{FOUND_PHRASES[l]?.short}</div>
          ))}
        </div>
      )}
      <div className="mn-name" data-word>{data.name || 'Your Name'}</div>
      <div className="mn-rule" />
      <div className="mn-addr" data-word>
        {data.street || 'Street and number'}
        <br />
        {cityLine || 'Postal code and city'}
        {data.country && <span className="mn-country">{data.country}</span>}
      </div>
      <div className="tag-bottom">
        <div className="tag-bottom-text mn-foot">
          {data.phone && (
            <div className="mn-foot-row" data-word>
              <IconPhone />
              <span className="tag-phone">{data.phone}</span>
            </div>
          )}
          {data.email && (
            <div className="mn-foot-row" data-word>
              <IconMail />
              <span>
                <Email value={data.email} />
              </span>
            </div>
          )}
          {data.note && <div className="mn-note">{data.note}</div>}
        </div>
        <QrCode data={data} />
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Main wrapper — picks template + applies CSS unit
// ──────────────────────────────────────────────────────────
const FIT_MAX = 1.35
const FIT_MIN = 0.55
const FIT_STEP = 0.025

function overflows(card: HTMLElement) {
  const body = card.querySelector<HTMLElement>('[data-fit]')
  if (!body) return false
  if (body.scrollHeight > body.clientHeight) return true
  return [...body.querySelectorAll<HTMLElement>('[data-word]')].some(
    (el) => el.scrollWidth > el.clientWidth,
  )
}

type LuggageTagProps = {
  data: LabelData
  template: Template
  accent: string
  pxPerMm?: number
  printMode?: boolean
  /** Text scale for cards that can't be measured (the hidden print copies). */
  fit?: number
  /** Reports the largest text scale at which everything still fits. */
  onFit?: (fit: number) => void
}

export default function LuggageTag({
  data,
  template,
  accent,
  pxPerMm = 6,
  printMode = false,
  fit = 1,
  onFit,
}: LuggageTagProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [fontsReady, setFontsReady] = useState(false)

  useLayoutEffect(() => {
    if (printMode) return
    let alive = true
    const done = () => alive && setFontsReady(true)
    Promise.all(
      ['400', 'italic 400', '500', '700'].map((w) => document.fonts.load(`${w} 16px Roboto`)),
    ).then(done, done)
    return () => {
      alive = false
    }
  }, [printMode])

  // Text is as large as the card allows: start big, shrink until it fits.
  useLayoutEffect(() => {
    const card = cardRef.current
    if (!card || !onFit) return
    let k = FIT_MAX
    card.style.setProperty('--k', String(k))
    while (k > FIT_MIN && overflows(card)) {
      k = Math.max(FIT_MIN, Number((k - FIT_STEP).toFixed(3)))
      card.style.setProperty('--k', String(k))
    }
    // One step in reserve: printing rounds text widths slightly differently.
    if (k < FIT_MAX) k = Math.max(FIT_MIN, Number((k - FIT_STEP).toFixed(3)))
    card.style.setProperty('--k', String(k))
    onFit(k)
  }, [data, template, accent, pxPerMm, fontsReady, onFit])

  const u = printMode ? '1mm' : `${pxPerMm}px`
  const style = {
    '--u': u,
    '--k': fit,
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
    <div
      ref={cardRef}
      className={`tag-card ${fit <= FIT_MIN ? 'is-tight' : ''}`}
      style={style}
      key={template + accent}
    >
      <Inner data={data} />
    </div>
  )
}
