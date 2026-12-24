import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../../i18n/useLanguage'
import { CHART_ONLY, FAMILIES, FRONT, RESULTS } from './results'

// Median AUC against inference time, drawn at the width it gets, so the labels
// keep their size on a phone. Colours that follow the theme go through the role
// variables of index.css; the dots keep theirs.
const GRID = 'rgb(var(--bd-slate-200))'
const INK = 'rgb(var(--tx-slate-800))'
const SOFT = 'rgb(var(--tx-slate-500))'
const HALO = 'rgb(var(--bg-white))'
const LEFT = 42
const RIGHT = 10
const TOP = 34
const BOTTOM = 48
const log = Math.log10

const AccuracyChart = () => {
  const { pick } = useLanguage()
  const txt = (pair) => pick(pair[1], pair[0])
  const num = (value, digits) => pick(value.toFixed(digits), value.toFixed(digits).replace('.', ','))
  const box = useRef(null)
  const [width, setWidth] = useState(720)
  // The dot under the pointer, spelled out top right. Not an SVG <title>: the
  // prerender check counts every <title> in the page and allows one.
  const [active, setActive] = useState(null)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const small = width < 600
  const height = small ? 380 : 440
  const x = (ms) => LEFT + ((log(ms) - log(0.5)) / (log(650) - log(0.5))) * (width - LEFT - RIGHT)
  const y = (auc) => TOP + ((0.858 - auc) / (0.858 - 0.783)) * (height - TOP - BOTTOM)
  const [start, ...steps] = FRONT
  const front = `M${x(start[0])} ${y(start[1])}${steps.map(([ms, auc]) => `H${x(ms)}V${y(auc)}`).join('')}`

  return (
    <div ref={box} className="w-full">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block max-w-full text-[13px] font-medium"
        role="img"
        aria-label={pick(
          'Scatter chart of median test AUC against inference time. CoreWSP is on the Pareto front at AUC 0.831 and 0.76 milliseconds. TabPFN-3.5 is most accurate at 0.854 and takes 207 milliseconds or more on a GPU.',
          'Streudiagramm: mediane Test-AUC gegen Inferenzzeit. CoreWSP liegt mit einer AUC von 0,831 und 0,76 Millisekunden auf der Pareto-Front. TabPFN-3.5 ist mit 0,854 am genauesten und braucht auf einer GPU mindestens 207 Millisekunden.',
        )}
      >
        <text x={0} y={14} fill={INK}>{pick('Median test AUC', 'Mediane Test-AUC')}</text>
        <text x={width - RIGHT} y={height - 4} textAnchor="end" fill={INK}>
          {pick('Inference time per 1,000 rows (log scale)', 'Inferenzzeit pro 1.000 Zeilen (log. Skala)')}
        </text>
        {active && (
          <text x={width - RIGHT} y={14} textAnchor="end" fill={INK} fontWeight={700}>
            {`${txt(active.name)}: ${num(active.auc, 3)}, ${pick(String(active.ms), String(active.ms).replace('.', ','))} ms`}
          </text>
        )}
        {[0.79, 0.8, 0.81, 0.82, 0.83, 0.84, 0.85].map((auc) => (
          <g key={auc}>
            <line x1={LEFT} x2={width - RIGHT} y1={y(auc)} y2={y(auc)} stroke={GRID} />
            <text x={0} y={y(auc) + 4} fill={SOFT}>{num(auc, 2)}</text>
          </g>
        ))}
        {[1, 10, 100].map((ms) => (
          <g key={ms}>
            <line x1={x(ms)} x2={x(ms)} y1={TOP} y2={height - BOTTOM} stroke={GRID} />
            <text x={x(ms)} y={height - BOTTOM + 20} textAnchor="middle" fill={SOFT}>{ms} ms</text>
          </g>
        ))}
        <path d={front} fill="none" stroke={SOFT} strokeWidth={2} strokeDasharray="6 4" />
        {[...RESULTS, ...CHART_ONLY].map((point) => {
          const cx = x(point.ms)
          const cy = y(point.auc)
          const { color } = FAMILIES[point.family]
          const hover = { onPointerEnter: () => setActive(point), onPointerLeave: () => setActive(null) }

          if (point.ours) {
            return (
              <g key={point.name[1]} {...hover}>
                <path d={`M${cx} ${cy - 11}l11 11l-11 11l-11 -11z`} fill={color} stroke={HALO} strokeWidth={2} />
                <text x={cx - (small ? 26 : 14)} y={cy - 15} fill={INK} fontWeight={700} fontSize={small ? 14 : 18}>CoreWSP</text>
              </g>
            )
          }

          const label = txt((small && point.phoneName) || point.short || point.name)
          const place = {
            top: { x: cx, y: cy - 12, textAnchor: 'middle' },
            below: { x: cx + 9, y: cy + 22 },
            right: { x: cx + 10, y: cy + 4 },
            left: { x: cx - 10, y: cy + (point.name[1] === 'CatBoost' ? -4 : 4), textAnchor: 'end' },
          }[point.side]
          return (
            <g key={point.name[1]} {...hover}>
              <circle cx={cx} cy={cy} r={6} fill={color} stroke={HALO} strokeWidth={1.5} />
              {place && (!small || point.phone) && <text {...place} fill={INK}>{label}</text>}
            </g>
          )
        })}
      </svg>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-slate-700">
        {Object.entries(FAMILIES).map(([id, family]) => (
          <li key={id} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: family.color }} aria-hidden="true" />
            {txt(family.label)}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default AccuracyChart
