import type { Label } from '../types'

type LabelCardProps = {
  label: Label
}

export default function LabelCard({ label }: LabelCardProps) {
  const cityLine = [label.postalCode, label.city].filter(Boolean).join(' ')
  const hasContact = Boolean(label.phone || label.email)

  return (
    <article className="label-card" aria-label="Luggage label preview">
      <div className="label-card-inner">
        <header className="label-card-headline">
          {label.headline || 'If found, please return to:'}
        </header>

        <div className="label-card-address">
          <p className="line line-name">{label.name || 'Your Name'}</p>
          <p className="line">{label.street || 'Street and number'}</p>
          {cityLine ? (
            <p className="line">{cityLine}</p>
          ) : (
            <p className="line placeholder">Postal code and city</p>
          )}
          <p className="line line-country">{label.country || 'Country'}</p>
        </div>

        {hasContact && (
          <div className="label-card-contact">
            {label.phone && (
              <p className="line contact">
                <span className="contact-label">Tel</span>
                <span className="contact-value">{label.phone}</span>
              </p>
            )}
            {label.email && (
              <p className="line contact">
                <span className="contact-label">Mail</span>
                <span className="contact-value">{label.email}</span>
              </p>
            )}
          </div>
        )}

        {label.note && <p className="label-card-note">{label.note}</p>}
      </div>
    </article>
  )
}
