import { useState, type ChangeEvent, type HTMLInputTypeAttribute } from 'react'
import {
  FOUND_PHRASES,
  LANG_CODES,
  PAPERS,
  type LabelData,
  type LangCode,
  type Paper,
  type RequiredField,
} from '../types'
import { IconInfo, IconLuggage, IconPlus, IconPrint } from './icons'
import { MAX_COPIES } from './PrintSheet'

type LabelFormProps = {
  data: LabelData
  onChange: (data: LabelData) => void
  /** Required fields to flag as empty after a print attempt. */
  missing: RequiredField[]
  paper: Paper
  onPaperChange: (paper: Paper) => void
  copies: number
  onCopiesChange: (copies: number) => void
  onPrint: () => void
  onClear: () => void
}

const PAPER_LABELS: Record<Paper, string> = { a4: 'A4', a6: 'A6' }

export default function LabelForm({
  data,
  onChange,
  missing,
  paper,
  onPaperChange,
  copies,
  onCopiesChange,
  onPrint,
  onClear,
}: LabelFormProps) {
  const [showContact, setShowContact] = useState<boolean>(
    Boolean(data.phone || data.email),
  )

  const set =
    (k: keyof LabelData) =>
    (e: ChangeEvent<HTMLInputElement>): void => {
      onChange({ ...data, [k]: e.target.value })
    }

  const toggleLang = (code: LangCode) => {
    const cur = data.langs
    let next: LangCode[]
    if (cur.includes(code)) {
      next = cur.filter((c) => c !== code)
      if (next.length === 0) next = ['en']
    } else {
      next = [...cur, code].slice(0, 3) // cap at 3 to fit on the tag
    }
    onChange({ ...data, langs: next })
  }

  return (
    <div className="pane-form">
      <div className="brand">
        <div className="brand-mark">
          <IconLuggage />
        </div>
        <div className="brand-name">
          Luggage Tag
          <span className="brand-suffix"> · A8 generator</span>
        </div>
      </div>

      <div className="page-head">
        <h1>Print your travel address on an A8 card.</h1>
        <p>
          Slip it into the card window on your suitcase handle. If your bag wanders, it
          knows the way home.
        </p>
      </div>

      <section className="section">
        <SectionHead num="01" title="Owner" />
        <Input
          label="Full name"
          required
          placeholder="Alex Müller"
          value={data.name}
          onChange={set('name')}
          id="field-name"
          invalid={missing.includes('name')}
          autoComplete="name"
        />
      </section>

      <section className="section">
        <SectionHead num="02" title="Address" />
        <Input
          label="Street & number"
          required
          placeholder="Hauptstraße 12"
          value={data.street}
          onChange={set('street')}
          id="field-street"
          invalid={missing.includes('street')}
          autoComplete="address-line1"
        />
        <div className="contact-grid">
          <Input
            label="Postal code"
            placeholder="10115"
            value={data.postal}
            onChange={set('postal')}
            autoComplete="postal-code"
          />
          <Input
            label="City"
            required
            placeholder="Berlin"
            value={data.city}
            onChange={set('city')}
            id="field-city"
            invalid={missing.includes('city')}
            autoComplete="address-level2"
          />
        </div>
        <Input
          label="Country"
          required
          placeholder="Germany"
          value={data.country}
          onChange={set('country')}
          id="field-country"
          invalid={missing.includes('country')}
          autoComplete="country-name"
        />
      </section>

      <section className="section">
        <SectionHead num="03" title="Contact" meta="optional" />
        {!showContact ? (
          <button
            type="button"
            className="optional-toggle"
            onClick={() => setShowContact(true)}
          >
            <IconPlus />
            Add phone or email
          </button>
        ) : (
          <div>
            <Input
              label="Phone"
              type="tel"
              placeholder="+49 170 1234567"
              value={data.phone}
              onChange={set('phone')}
              autoComplete="tel"
            />
            <Input
              label="Email"
              type="email"
              placeholder="alex@example.com"
              value={data.email}
              onChange={set('email')}
              autoComplete="email"
            />
          </div>
        )}
      </section>

      <section className="section">
        <SectionHead num="04" title="Headline languages" meta={`${data.langs.length}/3`} />
        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: 'var(--text-tertiary)',
            lineHeight: 1.55,
          }}
        >
          The “If found, please return to” line shows in these languages — handy for
          international trips.
        </p>
        <div className="lang-chips">
          {LANG_CODES.map((code) => (
            <LangChip
              key={code}
              code={code}
              on={data.langs.includes(code)}
              onToggle={toggleLang}
            />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHead num="05" title="Personal note" meta="optional" />
        <Input
          label="A short line, e.g. reward offered"
          placeholder="Reward offered — thank you!"
          value={data.note}
          onChange={set('note')}
        />
      </section>

      <section className="section">
        <SectionHead num="06" title="QR code" meta="optional" />
        <label className="check">
          <input
            type="checkbox"
            checked={data.qr}
            onChange={(e) => onChange({ ...data, qr: e.target.checked })}
          />
          <span>
            Add a QR code with your contact card. Whoever finds the bag can scan it and
            call or write right away.
          </span>
        </label>
      </section>

      <section className="section">
        <SectionHead num="07" title="Print sheet" />
        <div className="contact-grid">
          <div>
            <span className="field-label">Paper</span>
            <div className="lang-chips" role="group" aria-label="Paper">
              {PAPERS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`lang-chip ${paper === p ? 'is-on' : ''}`}
                  aria-pressed={paper === p}
                  onClick={() => onPaperChange(p)}
                >
                  {PAPER_LABELS[p]}
                </button>
              ))}
            </div>
          </div>
          {paper === 'a4' && (
            <label>
              <span className="field-label">Tags on the page</span>
              <select
                className="input"
                value={copies}
                onChange={(e) => onCopiesChange(Number(e.target.value))}
              >
                {Array.from({ length: MAX_COPIES }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </section>

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onPrint}>
          <IconPrint />
          {paper === 'a4' && copies > 1 ? `Print ${copies} A8 labels` : 'Print A8 label'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClear}>
          Clear form
        </button>
      </div>

      {missing.length > 0 && (
        <p className="form-error" role="alert">
          Please fill in the marked fields before printing.
        </p>
      )}

      <div className="print-tip">
        <IconInfo />
        <span>
          <b>In the print dialog:</b> set paper size to{' '}
          <b>{PAPER_LABELS[paper]}</b>, margins to <b>None</b> and scale to <b>100%</b>.
          Cut along the dashed line.
        </span>
      </div>
    </div>
  )
}

function SectionHead({
  num,
  title,
  meta,
}: {
  num: string
  title: string
  meta?: string
}) {
  return (
    <div className="section-head">
      <span className="section-num">{num}</span>
      <span className="section-title">{title}</span>
      {meta && <span className="section-meta">{meta}</span>}
    </div>
  )
}

type InputProps = {
  label: string
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: HTMLInputTypeAttribute
  required?: boolean
  autoComplete?: string
  id?: string
  invalid?: boolean
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required,
  autoComplete = 'off',
  id,
  invalid = false,
}: InputProps) {
  return (
    <label className="field" style={{ display: 'block' }}>
      <span className="field-label">
        {label}
        {required && <span className="req">*</span>}
      </span>
      <input
        id={id}
        className="input"
        aria-invalid={invalid}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        autoComplete={autoComplete}
      />
    </label>
  )
}

function LangChip({
  code,
  on,
  onToggle,
}: {
  code: LangCode
  on: boolean
  onToggle: (code: LangCode) => void
}) {
  const meta = FOUND_PHRASES[code]
  return (
    <button
      type="button"
      className={`lang-chip ${on ? 'is-on' : ''}`}
      onClick={() => onToggle(code)}
      aria-pressed={on}
    >
      <span className="flag">{meta.flag}</span>
      <span>{meta.lang}</span>
    </button>
  )
}
