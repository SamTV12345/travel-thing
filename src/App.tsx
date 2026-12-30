import { useEffect, useState } from 'react'
import LabelForm from './components/LabelForm'
import LuggageTag from './components/LuggageTag'
import PrintSheet from './components/PrintSheet'
import {
  TweaksPanel,
  TweakSection,
  TweakRadio,
  TweakColor,
  TweakToggle,
} from './components/tweaks/TweaksPanel'
import { useTweaks } from './components/tweaks/useTweaks'
import {
  REQUIRED_FIELDS,
  TEMPLATES,
  type LabelData,
  type Paper,
  type RequiredField,
  type Template,
} from './types'

const STORAGE_KEY = 'homing.data'

const TEMPLATE_LABELS: Record<Template, string> = {
  modern: 'Modern',
  passport: 'Passport',
  boarding: 'Boarding',
  minimal: 'Minimal',
}

const PRINT_SHORTCUT = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘P' : 'Ctrl+P'

const ACCENT_OPTIONS = ['#1890FF', '#14213D', '#FA541C', '#52C41A', '#722ED1', '#262626']

type Tweaks = {
  template: Template
  accent: string
  tiltOnHover: boolean
  paper: Paper
  copies: number
}

const DEFAULT_TWEAKS: Tweaks = {
  template: 'modern',
  accent: '#1890FF',
  tiltOnHover: true,
  paper: 'a4',
  copies: 1,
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
  qr: false,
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
  qr: false,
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
  const [tweaks, setTweak] = useTweaks<Tweaks>(DEFAULT_TWEAKS, 'homing.tweaks')
  const [fit, setFit] = useState(1)
  const [showMissing, setShowMissing] = useState(false)
  const [pxPerMm, setPxPerMm] = useState(6.5)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // ignore quota errors
    }
  }, [data])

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

  const missing: RequiredField[] = REQUIRED_FIELDS.filter((k) => !data[k].trim())

  const onPrint = () => {
    setShowMissing(missing.length > 0)
    if (missing.length > 0) {
      document.getElementById(`field-${missing[0]}`)?.focus()
      return
    }
    setTimeout(() => window.print(), 30)
  }
  const onClear = () => {
    setShowMissing(false)
    setData(EMPTY_DATA)
  }

  return (
    <div className="app">
      <LabelForm
        data={data}
        onChange={setData}
        missing={showMissing ? missing : []}
        paper={tweaks.paper}
        onPaperChange={(paper) => setTweak('paper', paper)}
        copies={tweaks.copies}
        onCopiesChange={(copies) => setTweak('copies', copies)}
        onPrint={onPrint}
        onClear={onClear}
      />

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
              aria-selected={tweaks.template === t}
              className={`stage-tpl-btn ${tweaks.template === t ? 'is-on' : ''}`}
              onClick={() => setTweak('template', t)}
            >
              {TEMPLATE_LABELS[t]}
            </button>
          ))}
        </div>

        <div className={`tag-hero ${tweaks.tiltOnHover ? '' : 'no-tilt'}`}>
          <div className="tag-strap" aria-hidden="true" />
          <LuggageTag
            data={data}
            template={tweaks.template}
            accent={tweaks.accent}
            pxPerMm={pxPerMm}
            fit={fit}
            onFit={setFit}
          />
        </div>

        <div className="stage-foot">
          <span>Actual size when printed: 52 × 74 mm</span>
          <span className="dot" />
          <span>
            Press <kbd>{PRINT_SHORTCUT}</kbd> to print
          </span>
        </div>
      </div>

      <PrintSheet
        data={data}
        template={tweaks.template}
        accent={tweaks.accent}
        paper={tweaks.paper}
        copies={tweaks.copies}
        fit={fit}
      />

      <TweaksPanel>
        <TweakSection label="Tag template">
          <TweakRadio<Template>
            label="Style"
            value={tweaks.template}
            options={[
              { value: 'modern', label: 'Modern' },
              { value: 'passport', label: 'Passport' },
              { value: 'boarding', label: 'Boarding pass' },
              { value: 'minimal', label: 'Minimal' },
            ]}
            onChange={(v) => setTweak('template', v)}
          />
        </TweakSection>
        <TweakSection label="Accent color">
          <TweakColor
            label="Accent"
            value={tweaks.accent}
            options={ACCENT_OPTIONS}
            onChange={(v) => setTweak('accent', v)}
          />
        </TweakSection>
        <TweakSection label="Preview">
          <TweakToggle
            label="Tilt tag on hover"
            value={tweaks.tiltOnHover}
            onChange={(v) => setTweak('tiltOnHover', v)}
          />
        </TweakSection>
      </TweaksPanel>
    </div>
  )
}
