import { useState, type ChangeEvent, type HTMLInputTypeAttribute } from 'react'
import { FOUND_PHRASES, LANG_CODES, type LabelData, type LangCode } from '../types'
import { IconInfo, IconLuggage, IconPlus, IconPrint } from './icons'

type LabelFormProps = {
  data: LabelData
  onChange: (data: LabelData) => void
  onPrint: () => void
  onClear: () => void
}

export default function LabelForm({ data, onChange, onPrint, onClear }: LabelFormProps) {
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
        />
        <div className="contact-grid">
          <Input
            label="Postal code"
            placeholder="10115"
            value={data.postal}
            onChange={set('postal')}
          />
          <Input
            label="City"
            required
            placeholder="Berlin"
            value={data.city}
            onChange={set('city')}
          />
        </div>
        <Input
          label="Country"
          required
          placeholder="Germany"
          value={data.country}
          onChange={set('country')}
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
            />
            <Input
              label="Email"
              type="email"
              placeholder="alex@example.com"
              value={data.email}
              onChange={set('email')}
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

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onPrint}>
          <IconPrint />
          Print A8 label
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClear}>
          Clear form
        </button>
      </div>

      <div className="print-tip">
        <IconInfo />
        <span>
          <b>In the print dialog:</b> set paper size to <b>A6</b> (the browser
          will center the A8 card on it with a cut guide) and margins to{' '}
          <b>None</b>. Cut along the dashed line.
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
}

function Input({ label, value, onChange, placeholder, type = 'text', required }: InputProps) {
  return (
    <label className="field" style={{ display: 'block' }}>
      <span className="field-label">
        {label}
        {required && <span className="req">*</span>}
      </span>
      <input
        className="input"
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        autoComplete="off"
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
