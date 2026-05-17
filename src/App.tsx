import { useEffect, useState } from 'react'
import LabelForm from './components/LabelForm'
import LuggageTag from './components/LuggageTag'
import { TEMPLATES, type LabelData, type Template } from './types'

const STORAGE_KEY = 'homing.data'
const ACCENT = '#1890FF'

const TEMPLATE_LABELS: Record<Template, string> = {
  modern: 'Modern',
  passport: 'Passport',
  boarding: 'Boarding',
  minimal: 'Minimal',
}

const DEFAULT_DATA: LabelData = {
  name: 'Alex Müller',
  street: 'Hauptstraße 12',
  postal: '10115',
  city: 'Berlin',
  country: 'Germany',
  phone: '',
  email: '',
  note: '',
  langs: ['en', 'de'],
}

const EMPTY_DATA: LabelData = {
  name: '',
  street: '',
  postal: '',
  city: '',
  country: '',
  phone: '',
  email: '',
  note: '',
  langs: ['en'],
}

function loadInitial(): LabelData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return DEFAULT_DATA
    const parsed = JSON.parse(saved) as Partial<LabelData>
    return { ...DEFAULT_DATA, ...parsed }
  } catch {
    return DEFAULT_DATA
  }
}

export default function App() {
  const [data, setData] = useState<LabelData>(loadInitial)
  const [template, setTemplate] = useState<Template>('modern')
  const [pxPerMm, setPxPerMm] = useState(6.5)

  // Persist form data
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // ignore quota errors
    }
  }, [data])

  // Responsive scale — make the hero fit the stage
  useEffect(() => {
    function measure() {
      const stage = document.querySelector('.pane-stage')
      if (!stage) return
      const w = stage.clientWidth - 120
      const h = stage.clientHeight - 220
      const sByW = w / 52
      const sByH = h / 74
      const s = Math.min(sByW, sByH, 8)
      setPxPerMm(Math.max(5, s))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const onPrint = () => {
    // Tiny delay so the print-only DOM is mounted with latest data
    setTimeout(() => window.print(), 30)
  }

  const onClear = () => setData(EMPTY_DATA)

  return (
    <div className="app">
      <LabelForm data={data} onChange={setData} onPrint={onPrint} onClear={onClear} />

      <div className="pane-stage">
        <div className="stage-meta">
          <b>A8 · 52 × 74 mm</b> · Live preview
        </div>

        <div className="stage-templates" role="tablist" aria-label="Template">
          {TEMPLATES.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={template === t}
              className={`stage-tpl-btn ${template === t ? 'is-on' : ''}`}
              onClick={() => setTemplate(t)}
            >
              {TEMPLATE_LABELS[t]}
            </button>
          ))}
        </div>

        <div className="tag-hero">
          <div className="tag-strap" aria-hidden="true" />
          <LuggageTag
            data={data}
            template={template}
            accent={ACCENT}
            pxPerMm={pxPerMm}
          />
        </div>

        <div className="stage-foot">
          <span>Actual size when printed: 52 × 74 mm</span>
          <span className="dot" />
          <span>
            Press <kbd>⌘P</kbd> to print
          </span>
        </div>
      </div>

      {/* Hidden print-only render at exact mm size */}
      <div className="print-only" aria-hidden="true">
        <LuggageTag data={data} template={template} accent={ACCENT} printMode />
      </div>
    </div>
  )
}
