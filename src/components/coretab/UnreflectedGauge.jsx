import { memo } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { CASES, MODELS } from './UnreflectedCases'

const GAP = 27
// Across: the numbers of the scale, a lane for each model, then the labels.
const across = (width) => {
  const narrow = width < 300
  const lane = narrow ? 15 : 20
  return { narrow, left: 36, lane, tube: lane * MODELS.length + 10, lead: narrow ? 8 : 14, numberAt: narrow ? 107 : 113 }
}
const mix = (from, to, share) => from + (to - from) * share

const INK = {
  tree: { mark: 'fill-orange-600 dark:fill-orange-400', line: 'stroke-orange-600 dark:stroke-orange-400' },
  net: { mark: 'fill-violet-600 dark:fill-violet-400', line: 'stroke-violet-600 dark:stroke-violet-400' },
}

// Trees are squares and neural networks are circles; hollow is the score before.
const Mark = ({ tree, x, y, hollow }) => {
  const ink = INK[tree ? 'tree' : 'net']
  const look = hollow ? `fill-white dark:fill-slate-950 ${ink.line}` : ink.mark
  return tree
    ? <rect x={x - 7} y={y - 7} width="14" height="14" rx="2" className={look} strokeWidth="2" />
    : <circle cx={x} cy={y} r="7.5" className={look} strokeWidth="2" />
}

// Share of the gauge that a score fills, for all models of one side of a case.
const shares = (id, side) => {
  const { scale, scores } = CASES[id]
  return scores[side].map((score) => (score === null ? null : (score - scale.low) / (scale.high - scale.low)))
}

// Heights of the labels: beside their marks, but never closer than GAP. Labels
// that would collide share the space around their common middle.
const spread = (wanted, low, high) => {
  const order = wanted.map((y, index) => [y, index]).filter(([y]) => y !== null).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const groups = []
  order.forEach(([y], place) => {
    groups.push({ sum: y - place * GAP, size: 1 })
    while (groups.length > 1 && groups.at(-2).sum / groups.at(-2).size > groups.at(-1).sum / groups.at(-1).size) {
      const last = groups.pop()
      groups.at(-1).sum += last.sum
      groups.at(-1).size += last.size
    }
  })
  const top = groups.flatMap(({ sum, size }) => Array(size).fill(sum / size))
  const result = wanted.map(() => null)
  order.forEach(([, index], place) => {
    result[index] = Math.min(high - (order.length - 1) * GAP, Math.max(low, top[place])) + place * GAP
  })
  return result
}

const Scale = memo(({ id, left, tube, top, bottom }) => {
  const { pick } = useLanguage()
  const { scale } = CASES[id]
  const digits = scale.digits === 3 ? 2 : 0
  return (
    <g>
      <rect x={left} y={top - 14} width={tube} height={bottom - top + 28} rx="14" className="fill-white stroke-slate-300 dark:fill-slate-950 dark:stroke-slate-600" />
      {scale.ticks.map((tick) => {
        const y = mix(bottom, top, (tick - scale.low) / (scale.high - scale.low))
        return (
          <g key={tick}>
            <line x1={left} x2={left + tube} y1={y} y2={y} className="stroke-slate-200 dark:stroke-slate-700" />
            <text x={left - 6} y={y + 4} textAnchor="end" className="fill-slate-600 text-xs dark:fill-slate-400">{pick(tick.toFixed(digits), tick.toFixed(digits).replace('.', ','))}</text>
          </g>
        )
      })}
    </g>
  )
})
Scale.displayName = 'Scale'

// Four scores on one upright gauge, a lane for each model. They come from where
// the case before left them (`enter`), then go from before to after (`change`).
const UnreflectedGauge = memo(({ id, from, enter, change, width, height }) => {
  const { pick } = useLanguage()
  const { scale, front, scores } = CASES[id]
  const top = 18
  const bottom = height - 18
  const at = (list) => list.map((share) => (share === null ? null : mix(bottom, top, share)))
  // At the very start they rise from the bottom, already in their order.
  const last = from ? shares(from, 1) : shares(id, 0).map((share) => share / 1000)
  const marks = [last, shares(id, 0), shares(id, 1)].map(at)
  const labels = marks.map((list) => spread(list, 14, height - 14))
  const resting = change === 1 || (change === 0 && enter === 1)
  const ahead = front[change === 1 ? 1 : 0]
  const number = (value) => pick(value.toFixed(scale.digits), value.toFixed(scale.digits).replace('.', ','))
  const side = change === 1 ? 1 : 0
  const { narrow, left, lane, tube, lead, numberAt } = across(width)
  const right = left + tube

  // Where something stands at this moment; a model that only one of the two
  // cases has stays at its place there and fades.
  const now = (list, model) => {
    const [a, b, c] = list.map((heights) => heights[model])
    if (b === null) return a
    return change > 0 ? mix(b, c, change) : mix(a ?? b, b, enter)
  }

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={`${pick(scale.title[1], scale.title[0])} ${MODELS.map(({ name }, model) => scores[side][model] !== null && `${name} ${number(scores[side][model])}`).filter(Boolean).join(', ')}.`}
      className="block"
    >
      <Scale id={id} left={left} tube={tube} top={top} bottom={bottom} />
      {MODELS.map(({ name, tree }, model) => {
        const x = left + 5 + lane * (model + 0.5)
        const y = now(marks, model)
        const label = now(labels, model)
        if (y === null) return null
        const missing = scores[0][model] === null
        const share = (bottom - y) / (bottom - top)
        const best = resting && ahead.includes(model)
        const ink = INK[tree ? 'tree' : 'net']
        const start = marks[1][model]
        return (
          <g key={name} opacity={missing ? 1 - enter : from && last[model] === null ? enter : 1}>
            {change > 0 && !missing && (
              <>
                <line x1={x} x2={x} y1={start} y2={y} className={ink.line} strokeWidth="2" opacity="0.4" />
                <Mark tree={tree} x={x} y={start} hollow />
              </>
            )}
            <path d={`M${x} ${y}H${right + 3}L${right + lead} ${label}`} className={`fill-none ${ink.line}`} strokeWidth="1" opacity="0.55" />
            <Mark tree={tree} x={x} y={y} />
            <rect x={right + lead} y={label - 12} width={width - right - lead - 1} height="24" rx="6" className={best ? 'fill-yellow-200 stroke-yellow-500 dark:fill-yellow-900 dark:stroke-yellow-500' : 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600'} />
            <text x={right + lead + 7} y={label + 4.5} className="fill-slate-900 text-[13px] font-semibold dark:fill-slate-100">{name}</text>
            {!missing && <text x={right + lead + numberAt} y={label + 4.5} textAnchor="end" className="fill-slate-900 text-[13px] font-bold tabular-nums dark:fill-slate-100">{number(mix(scale.low, scale.high, share))}</text>}
            {best && <text x={width - (narrow ? 4 : 7)} y={label + 4} textAnchor="end" className="fill-slate-900 text-xs font-semibold dark:fill-yellow-100">{ahead.length > 1 ? pick('level', narrow ? 'gleich' : 'gleichauf') : pick('first', 'vorn')}</text>}
          </g>
        )
      })}
    </svg>
  )
})
UnreflectedGauge.displayName = 'UnreflectedGauge'

export default UnreflectedGauge
