import { memo } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { MOST } from './TroveScores'

const COLUMNS = 5
const clamp = (value) => Math.min(1, Math.max(0, value))

// What the model is told to do in an attempt, one row of sheets each. The plain
// sheet is the same on both pans: the baseline asks like TroVE's third way.
const GLYPHS = {
  use: <path d="M2.2 9.8L6.4 5.6M6 5.9A2.7 2.7 0 0 1 9.4 2.3L7.9 3.9L8.2 4.8L9.1 5.1L10.6 3.6A2.7 2.7 0 0 1 7 7" />,
  build: <path d="M6 1.8V10.2M1.8 6H10.2" />,
  plain: <path d="M1.5 3.5H10.5M1.5 6H10.5M1.5 8.5H7" />,
}
const INK = {
  use: 'stroke-violet-700 dark:stroke-violet-300',
  build: 'stroke-orange-700 dark:stroke-orange-300',
  plain: 'stroke-slate-500 dark:stroke-slate-400',
}
export const Glyph = ({ kind, className = '' }) => (
  <svg viewBox="0 0 12 12" className={`h-3.5 w-3.5 shrink-0 ${className}`} aria-hidden="true">
    <g className={`fill-none ${INK[kind]}`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{GLYPHS[kind]}</g>
  </svg>
)

const Sheet = memo(({ x, y, width, height, kind, lit, shown }) => (
  <g transform={`translate(${x} ${y - (1 - shown) * 46})`} opacity={shown}>
    <rect
      width={width}
      height={height}
      rx="2.5"
      strokeWidth={lit ? 2.5 : 1.2}
      className={lit ? 'fill-amber-100 stroke-slate-900 dark:fill-slate-600 dark:stroke-white' : 'fill-[#fff] stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-500'}
    />
    <g transform={`translate(${width / 2 - 6} ${height / 2 - 6})`} className={`fill-none ${INK[kind]}`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{GLYPHS[kind]}</g>
  </g>
))
Sheet.displayName = 'Sheet'

// One pan with its sheets. `attempts` may lie between two whole numbers while a
// sheet lands. TroVE lays a third of them in each row, the baseline fills up
// from below. `groups` draws the frames in which TroVE's answers vote.
const Pan = ({ x, y, size, attempts, trove, counted, groups }) => {
  const { sheet, gap, rope } = size
  const width = COLUMNS * (sheet.width + gap) - gap
  const top = y + rope
  const left = x - width / 2
  const place = (index) => ({ x: left + (index % COLUMNS) * (sheet.width + gap), y: top - (Math.floor(index / COLUMNS) + 1) * (sheet.height + gap) })
  // The order in which TroVE's sheets land: one per way, in turn.
  const slot = (index) => (trove ? (index % 3) * COLUMNS + Math.floor(index / 3) : index)
  const line = sheet.height + gap
  return (
    <g>
      <path d={`M${x} ${y}L${x - width / 2 - 8} ${top}M${x} ${y}L${x + width / 2 + 8} ${top}`} className="fill-none stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.5" />
      {Array.from({ length: MOST }, (_, index) => {
        const at = slot(index)
        const shown = clamp(attempts - index)
        if (!shown) return null
        const kind = trove ? ['plain', 'build', 'use'][Math.floor(at / COLUMNS)] : 'plain'
        return <Sheet key={index} {...place(at)} width={sheet.width} height={sheet.height} kind={kind} shown={shown} lit={counted === index} />
      })}
      {groups && [0, 1, 2].map((row) => (
        <rect key={row} x={left - 4} y={top - (row + 1) * line - 1} width={width + 8} height={line - 2 + gap / 2} rx="4" opacity={groups.apart} className="fill-none stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
      ))}
      {groups && <rect x={left - 4} y={top - 3 * line - 1} width={width + 8} height={3 * line - 1} rx="4" opacity={groups.joined} className="fill-none stroke-sky-600 dark:stroke-sky-400" strokeWidth="3" />}
      <path d={`M${x - width / 2 - 14} ${top}H${x + width / 2 + 14}L${x + width / 2 + 2} ${top + 9}H${x - width / 2 - 2}Z`} className="fill-slate-700 dark:fill-slate-300" />
    </g>
  )
}

// A balance that weighs the attempts, never the results: its tilt follows the
// difference between the two numbers of attempts and nothing else.
const TroveScale = ({ width, height, plain, trove, counted, groups, sway }) => {
  const { pick } = useLanguage()
  const wide = width >= 640
  const pivot = 32
  const most = 21 // how far an end of the beam goes up or down
  const rope = height - pivot - most - 14
  const sheet = wide ? { width: 32, height: Math.min(24, Math.floor((rope - 22) / 3) - 4) } : { width: Math.min(24, Math.floor((width / 2 - 32) / 5) - 3), height: 18 }
  const size = { sheet, gap: wide ? 4 : 3, rope }
  const middle = width / 2
  const arm = wide ? width * 0.335 : width / 4 + 1
  const drop = most * ((trove - plain) / (MOST - 1) + sway)
  const [left, right] = [Math.round(plain), Math.round(trove)]
  const attempts = (count) => (count === 1 ? pick('1 attempt', '1 Versuch') : pick(`${count} attempts`, `${count} Versuche`))
  // Beside the pans, on their inner side, where a wide scale has room.
  const aside = (COLUMNS * (sheet.width + size.gap)) / 2 + 24
  return (
    <svg
      width={width}
      height={height}
      className="block max-w-full"
      role="img"
      aria-label={pick(
        `A balance that weighs attempts: ${left} on the left without self-made tools, ${right} on the right with TroVE. ${left === right ? 'It is level.' : `The ${right > left ? 'right' : 'left'} side is down.`}`,
        `Eine Balkenwaage, die Versuche wiegt: links ${left} ohne eigene Werkzeuge, rechts ${right} mit TroVE. ${left === right ? 'Sie ist im Gleichgewicht.' : `Die ${right > left ? 'rechte' : 'linke'} Seite ist unten.`}`,
      )}
    >
      <path d={`M${middle - 7} ${height}L${middle - 3} ${pivot}H${middle + 3}L${middle + 7} ${height}Z`} className="fill-slate-400 dark:fill-slate-500" />
      <Pan x={middle - arm} y={pivot - drop} size={size} attempts={plain} counted={counted === 0 ? 0 : -1} />
      <Pan x={middle + arm} y={pivot + drop} size={size} attempts={trove} trove counted={counted ?? -1} groups={groups} />
      <path d={`M${middle - arm} ${pivot - drop}L${middle + arm} ${pivot + drop}`} className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="6" strokeLinecap="round" />
      <circle cx={middle} cy={pivot} r="8" className="fill-[#fff] stroke-slate-700 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="4" />
      <text x={middle} y="15" textAnchor="middle" className="fill-slate-700 text-[13px] font-semibold dark:fill-slate-200">{pick('Weight = attempts', 'Gewicht = Versuche')}</text>
      {wide && <text x={middle - arm + aside} y={pivot - drop + rope + 4} className="fill-slate-900 text-[14px] font-bold dark:fill-slate-100">{attempts(left)}</text>}
      {wide && <text x={middle + arm - aside} y={pivot + drop + rope + 4} textAnchor="end" className="fill-slate-900 text-[14px] font-bold dark:fill-slate-100">{attempts(right)}</text>}
    </svg>
  )
}

export default TroveScale
