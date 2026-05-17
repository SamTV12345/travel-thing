import type { HTMLInputTypeAttribute } from 'react'
import type { Label, LabelField } from '../types'

type LabelFormProps = {
  label: Label
  onChange: <K extends LabelField>(field: K, value: Label[K]) => void
}

export default function LabelForm({ label, onChange }: LabelFormProps) {
  return (
    <form
      className="label-form"
      onSubmit={(e) => {
        e.preventDefault()
        window.print()
      }}
    >
      <fieldset>
        <legend>Owner</legend>
        <Field
          id="name"
          label="Full name"
          value={label.name}
          onChange={(v) => onChange('name', v)}
          placeholder="Alex Müller"
          required
        />
      </fieldset>

      <fieldset>
        <legend>Address</legend>
        <Field
          id="street"
          label="Street & number"
          value={label.street}
          onChange={(v) => onChange('street', v)}
          placeholder="Hauptstraße 12"
          required
        />
        <div className="row">
          <Field
            id="postalCode"
            label="Postal code"
            value={label.postalCode}
            onChange={(v) => onChange('postalCode', v)}
            placeholder="10115"
          />
          <Field
            id="city"
            label="City"
            value={label.city}
            onChange={(v) => onChange('city', v)}
            placeholder="Berlin"
            required
          />
        </div>
        <Field
          id="country"
          label="Country"
          value={label.country}
          onChange={(v) => onChange('country', v)}
          placeholder="Germany"
          required
        />
      </fieldset>

      <fieldset>
        <legend>Contact (optional)</legend>
        <Field
          id="phone"
          label="Phone"
          type="tel"
          value={label.phone}
          onChange={(v) => onChange('phone', v)}
          placeholder="+49 170 1234567"
        />
        <Field
          id="email"
          label="Email"
          type="email"
          value={label.email}
          onChange={(v) => onChange('email', v)}
          placeholder="alex@example.com"
        />
      </fieldset>

      <fieldset>
        <legend>Card text</legend>
        <Field
          id="headline"
          label="Headline"
          value={label.headline}
          onChange={(v) => onChange('headline', v)}
          placeholder="If found, please return to:"
        />
        <Field
          id="note"
          label="Extra note (optional)"
          value={label.note}
          onChange={(v) => onChange('note', v)}
          placeholder="Reward offered — thank you!"
        />
      </fieldset>
    </form>
  )
}

type FieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: HTMLInputTypeAttribute
  required?: boolean
}

function Field({ id, label, value, onChange, placeholder, type = 'text', required }: FieldProps) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">
        {label}
        {required && (
          <span aria-hidden="true" className="required">
            *
          </span>
        )}
      </span>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
    </label>
  )
}
