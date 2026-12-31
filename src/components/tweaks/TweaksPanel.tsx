import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react'

// ──────────────────────────────────────────────────────────
// Panel shell — draggable, dismissable, persists open state.
// ──────────────────────────────────────────────────────────
type TweaksPanelProps = {
  title?: string
  storageKey?: string
  children: ReactNode
}

export function TweaksPanel({
  title = 'Tweaks',
  storageKey = 'homing.tweaks-panel',
  children,
}: TweaksPanelProps) {
  const [open, setOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(storageKey) === '1'
    } catch {
      return false
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, open ? '1' : '0')
    } catch {
      // ignore quota errors
    }
  }, [storageKey, open])

  const dragRef = useRef<HTMLDivElement | null>(null)
  const offsetRef = useRef<{ x: number; y: number }>({ x: 16, y: 16 })
  const PAD = 16

  const clampToViewport = useCallback(() => {
    const panel = dragRef.current
    if (!panel) return
    const w = panel.offsetWidth
    const h = panel.offsetHeight
    const maxRight = Math.max(PAD, window.innerWidth - w - PAD)
    const maxBottom = Math.max(PAD, window.innerHeight - h - PAD)
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(PAD, offsetRef.current.y)),
    }
    panel.style.right = offsetRef.current.x + 'px'
    panel.style.bottom = offsetRef.current.y + 'px'
  }, [])

  useEffect(() => {
    if (!open) return
    clampToViewport()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', clampToViewport)
      return () => window.removeEventListener('resize', clampToViewport)
    }
    const ro = new ResizeObserver(clampToViewport)
    ro.observe(document.documentElement)
    return () => ro.disconnect()
  }, [open, clampToViewport])

  const onDragStart = (e: PointerEvent<HTMLDivElement>) => {
    const panel = dragRef.current
    if (!panel) return
    const r = panel.getBoundingClientRect()
    const sx = e.clientX
    const sy = e.clientY
    const startRight = window.innerWidth - r.right
    const startBottom = window.innerHeight - r.bottom
    const move = (ev: globalThis.PointerEvent) => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy),
      }
      clampToViewport()
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  if (!open) {
    return (
      <button
        type="button"
        className="twk-reopen"
        onClick={() => setOpen(true)}
        aria-label="Open tweaks panel"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
        Tweaks
      </button>
    )
  }

  return (
    <div
      ref={dragRef}
      className="twk-panel"
      style={{ right: offsetRef.current.x, bottom: offsetRef.current.y }}
    >
      <div className="twk-hd" onPointerDown={onDragStart}>
        <b>{title}</b>
        <button
          className="twk-x"
          aria-label="Close tweaks"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setOpen(false)}
        >
          ✕
        </button>
      </div>
      <div className="twk-body">{children}</div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Layout helpers
// ──────────────────────────────────────────────────────────
export function TweakSection({
  label,
  children,
}: {
  label: string
  children?: ReactNode
}) {
  return (
    <>
      <div className="twk-sect">{label}</div>
      {children}
    </>
  )
}

export function TweakRow({
  label,
  value,
  inline = false,
  children,
}: {
  label: string
  value?: ReactNode
  inline?: boolean
  children?: ReactNode
}) {
  return (
    <div className={inline ? 'twk-row twk-row-h' : 'twk-row'}>
      <div className="twk-lbl">
        <span>{label}</span>
        {value != null && <span className="twk-val">{value}</span>}
      </div>
      {children}
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Toggle
// ──────────────────────────────────────────────────────────
export function TweakToggle({
  label,
  value,
  onChange,
}: {
  label: string
  value: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl">
        <span>{label}</span>
      </div>
      <button
        type="button"
        className="twk-toggle"
        data-on={value ? '1' : '0'}
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
      >
        <i />
      </button>
    </div>
  )
}

// ──────────────────────────────────────────────────────────
// Radio (segmented control with select fallback)
//
// Segments wrap mid-word once per-segment width runs out. The track is
// ~248px (280 panel − 28 body pad − 4 seg pad), each button loses 12px
// to its own padding, and 11.5px system-ui averages ~6.3px/char — so 2
// options fit ~16 chars each, 3 fit ~10. Past that (or >3 options), fall
// back to a dropdown rather than wrap.
// ──────────────────────────────────────────────────────────
type RadioOption<V extends string> = { value: V; label: string } | V

export function TweakRadio<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: V
  options: RadioOption<V>[]
  onChange: (next: V) => void
}) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [dragging, setDragging] = useState(false)
  const valueRef = useRef(value)
  valueRef.current = value

  const opts = options.map((o): { value: V; label: string } =>
    typeof o === 'object' ? o : { value: o, label: o },
  )
  const labelLen = (o: { value: V; label: string }) => o.label.length
  const maxLen = opts.reduce((m, o) => Math.max(m, labelLen(o)), 0)
  const limits: Record<number, number> = { 2: 16, 3: 10 }
  const fitsAsSegments = maxLen <= (limits[opts.length] ?? 0)

  if (!fitsAsSegments) {
    return (
      <TweakSelect label={label} value={value} options={opts} onChange={onChange} />
    )
  }

  const idx = Math.max(
    0,
    opts.findIndex((o) => o.value === value),
  )
  const n = opts.length

  const segAt = (clientX: number): V => {
    const track = trackRef.current
    if (!track) return valueRef.current
    const r = track.getBoundingClientRect()
    const inner = r.width - 4
    const i = Math.floor(((clientX - r.left - 2) / inner) * n)
    return opts[Math.max(0, Math.min(n - 1, i))]!.value
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    setDragging(true)
    const v0 = segAt(e.clientX)
    if (v0 !== valueRef.current) onChange(v0)
    const move = (ev: globalThis.PointerEvent) => {
      if (!trackRef.current) return
      const v = segAt(ev.clientX)
      if (v !== valueRef.current) onChange(v)
    }
    const up = () => {
      setDragging(false)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <TweakRow label={label}>
      <div
        ref={trackRef}
        role="radiogroup"
        onPointerDown={onPointerDown}
        className={dragging ? 'twk-seg dragging' : 'twk-seg'}
      >
        <div
          className="twk-seg-thumb"
          style={{
            left: `calc(2px + ${idx} * (100% - 4px) / ${n})`,
            width: `calc((100% - 4px) / ${n})`,
          }}
        />
        {opts.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={o.value === value}
          >
            {o.label}
          </button>
        ))}
      </div>
    </TweakRow>
  )
}

// ──────────────────────────────────────────────────────────
// Select (used by Radio as fallback, also usable standalone)
// ──────────────────────────────────────────────────────────
export function TweakSelect<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: V
  options: RadioOption<V>[]
  onChange: (next: V) => void
}) {
  const opts = options.map((o): { value: V; label: string } =>
    typeof o === 'object' ? o : { value: o, label: o },
  )
  return (
    <TweakRow label={label}>
      <select
        className="twk-field"
        value={value}
        onChange={(e) => onChange(e.target.value as V)}
      >
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </TweakRow>
  )
}

// ──────────────────────────────────────────────────────────
// Color — curated swatch picker.
// ──────────────────────────────────────────────────────────
function isLight(hex: string) {
  const h = hex.replace('#', '')
  const x = h.length === 3 ? h.replace(/./g, (c) => c + c) : h.padEnd(6, '0')
  const n = parseInt(x.slice(0, 6), 16)
  if (Number.isNaN(n)) return true
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return r * 299 + g * 587 + b * 114 > 148000
}

function CheckIcon({ light }: { light: boolean }) {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true">
      <path
        d="M3 7.2 5.8 10 11 4.2"
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={light ? 'rgba(0,0,0,.78)' : '#fff'}
      />
    </svg>
  )
}

export function TweakColor({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (next: string) => void
}) {
  const cur = value.toLowerCase()
  return (
    <TweakRow label={label}>
      <div className="twk-chips" role="radiogroup">
        {options.map((hex) => {
          const on = hex.toLowerCase() === cur
          return (
            <button
              key={hex}
              type="button"
              className="twk-chip"
              role="radio"
              aria-checked={on}
              data-on={on ? '1' : '0'}
              aria-label={hex}
              title={hex}
              style={{ background: hex }}
              onClick={() => onChange(hex)}
            >
              {on && <CheckIcon light={isLight(hex)} />}
            </button>
          )
        })}
      </div>
    </TweakRow>
  )
}
