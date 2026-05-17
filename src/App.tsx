import { useEffect, useState } from 'react'
import LabelForm from './components/LabelForm'
import LabelCard from './components/LabelCard'
import type { Label, LabelField } from './types'

const STORAGE_KEY = 'luggage-label-v1'

const emptyLabel: Label = {
  name: '',
  street: '',
  postalCode: '',
  city: '',
  country: '',
  email: '',
  phone: '',
  note: '',
  headline: 'If found, please return to:',
}

function loadInitial(): Label {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyLabel
    const parsed = JSON.parse(raw) as Partial<Label>
    return { ...emptyLabel, ...parsed }
  } catch {
    return emptyLabel
  }
}

export default function App() {
  const [label, setLabel] = useState<Label>(loadInitial)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(label))
    } catch {
      // ignore quota errors
    }
  }, [label])

  function update<K extends LabelField>(field: K, value: Label[K]) {
    setLabel((prev) => ({ ...prev, [field]: value }))
  }

  function reset() {
    setLabel(emptyLabel)
  }

  function print() {
    window.print()
  }

  return (
    <div className="app">
      <header className="app-header no-print">
        <h1>Luggage Label Generator</h1>
        <p>Fill in the details, then print on A8 (52 × 74 mm) card stock for your suitcase tag.</p>
      </header>

      <main className="app-main">
        <section className="form-pane no-print">
          <LabelForm label={label} onChange={update} />
          <div className="form-actions">
            <button type="button" className="primary" onClick={print}>
              Print label
            </button>
            <button type="button" className="ghost" onClick={reset}>
              Clear form
            </button>
          </div>
          <p className="hint">
            Tip: in the print dialog, set paper size to <strong>A8</strong> (or “Custom 52 × 74 mm”)
            and margins to <strong>None</strong>.
          </p>
        </section>

        <section className="preview-pane">
          <div className="preview-frame no-print">
            <span className="preview-label">Preview (actual size)</span>
          </div>
          <LabelCard label={label} />
        </section>
      </main>
    </div>
  )
}
