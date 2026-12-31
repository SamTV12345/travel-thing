import type { CSSProperties } from 'react'
import type { LabelData, Paper, Template } from '../types'
import { IconScissors } from './icons'
import LuggageTag from './LuggageTag'

export const MAX_COPIES = 9

const PAPER_SIZE: Record<Paper, { w: string; h: string }> = {
  a4: { w: '210mm', h: '297mm' },
  a6: { w: '105mm', h: '148mm' },
}

type PrintSheetProps = {
  data: LabelData
  template: Template
  accent: string
  paper: Paper
  copies: number
  fit: number
}

// Hidden on screen. Prints the cards in true size, centered on the page,
// each with a dashed cut line. A6 only has room for a single card.
export default function PrintSheet({ data, template, accent, paper, copies, fit }: PrintSheetProps) {
  const { w, h } = PAPER_SIZE[paper]
  const count = paper === 'a6' ? 1 : copies
  const style = {
    '--page-w': w,
    '--page-h': h,
    '--cols': Math.min(count, 3),
  } as CSSProperties

  return (
    <div className="print-only" style={style} aria-hidden="true">
      <style>{`@page { size: ${w} ${h}; margin: 0; }`}</style>
      <div className="cut-sheet">
        {Array.from({ length: count }, (_, i) => (
          <div className="cut-frame" key={i}>
            {i === 0 && (
              <div className="cut-hint">
                <IconScissors />
                <span>Cut along the line</span>
              </div>
            )}
            <LuggageTag data={data} template={template} accent={accent} fit={fit} printMode />
          </div>
        ))}
      </div>
    </div>
  )
}
