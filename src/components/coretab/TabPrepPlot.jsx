import { memo } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { CALCULATIONS, FLATS, LIMIT, TREES } from './TabPrepExample'

// The flats as dots: size to the right, upwards the price or, once there is a
// new column, that column. Cuts and regions are kept as sizes and prices and
// mapped to the picture, so they bend along when the upward axis changes.
const SIZES = [25, 125]
const TOP = { none: 1000, divide: 9, times: 120000, minus: 1000, plus: 1100 }
const TICKS = { none: [400, 800], divide: [LIMIT, 8], times: [50000, 100000], minus: [400, 800], plus: [400, 800] }
const LEFT = 8
const BOTTOM = 20
const HEAD = 24
const INK = 'rgb(var(--tx-slate-800))'
const HALO = 'rgb(var(--bg-white))'
const FILL = ['fill-blue-600 dark:fill-blue-400', 'fill-rose-600 dark:fill-rose-400']

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const ease = (t) => t * t * (3 - 2 * t)
const heightOf = (name, size, price) => clamp((CALCULATIONS[name] ? CALCULATIONS[name].value(size, price) : price) / TOP[name])

// Sizes a region reaches over, and its lowest and highest price at one size.
const reach = (limits) => limits.reduce(([from, to], { column, at, above }) => (
  column ? [from, to] : above ? [Math.max(from, at), to] : [from, Math.min(to, at)]
), SIZES)
const priceAt = ({ column, at }, size, calculation) => (column === 1 ? at : calculation.price(size, at))
const between = (limits, size, calculation) => limits.reduce(([low, high], limit) => {
  if (!limit.column) return [low, high]
  const price = priceAt(limit, size, calculation)
  return limit.above ? [Math.max(low, price), high] : [low, Math.min(high, price)]
}, [0, 1e6])
const spread = ([from, to]) => Array.from({ length: 25 }, (_, i) => from + ((to - from) * i) / 24)

const regionOutline = (limits, calculation) => {
  const sides = spread(reach(limits)).map((size) => [size, ...between(limits, size, calculation)])
  return [...sides.map(([size, low]) => [size, low]), ...sides.reverse().map(([size, low, high]) => [size, Math.max(low, high)])]
}
const cutLine = (cut, calculation) => {
  if (!cut.column) {
    const [low, high] = between(cut.limits, cut.at, calculation)
    // Bounded by what the picture shows, so that the line is drawn at an even pace.
    return [[cut.at, low], [cut.at, Math.min(high, 1300)]]
  }
  return spread(reach(cut.limits)).map((size) => [size, priceAt(cut, size, calculation)]).filter(([size, price]) => {
    const [low, high] = between(cut.limits, size, calculation)
    return price >= low && price <= high
  })
}
// Every tree of the example, ready to be drawn.
const SHAPES = Object.fromEntries(Object.entries(TREES).map(([name, { steps }]) => [name, steps.map(({ cut, regions }) => ({
  line: cut && cutLine(cut, CALCULATIONS[name]),
  regions: regions.map(({ limits, expensive }) => ({ outline: regionOutline(limits, CALCULATIONS[name]), expensive })),
  wrong: new Set(regions.flatMap(({ inside, expensive }) => inside.filter(({ flat }) => flat.expensive !== expensive).map(({ flat }) => flat))),
}))]))
const BORDER = spread([28, 122]).map((size) => [size, size * LIMIT])

const Mark = ({ x, y, r, expensive, ...look }) => (expensive
  ? <path d={`M${x} ${y - r * 1.3}l${r * 1.3} ${r * 1.3}l${-r * 1.3} ${r * 1.3}l${-r * 1.3} ${-r * 1.3}z`} className={FILL[1]} {...look} />
  : <circle cx={x} cy={y} r={r} className={FILL[0]} {...look} />)

//   from, to  the column shown upwards before and after the change
//   turned    how far that change is, 0..1; it sweeps from left to right
//   grown     number of cuts made, with a fraction for the one being drawn
//   born      how far the dots have come up at the start, 0..1
//   border    opacity of the true border
const TabPrepPlot = memo(({ from, to, turned, grown, born, border, width, height, label }) => {
  const { pick } = useLanguage()
  const x = (size) => LEFT + ((size - SIZES[0]) / (SIZES[1] - SIZES[0])) * (width - 2 * LEFT)
  const y = ([size, price]) => {
    const share = ease(clamp(turned * 1.6 - ((size - SIZES[0]) / (SIZES[1] - SIZES[0])) * 0.6))
    const up = heightOf(from, size, price) * (1 - share) + heightOf(to, size, price) * share
    return height - BOTTOM - up * (height - BOTTOM - HEAD)
  }
  const path = (points) => points.map((point, i) => `${i ? 'L' : 'M'}${x(point[0]).toFixed(1)} ${y(point).toFixed(1)}`).join('')
  // While the axis changes, the tree that belonged to the old one fades out.
  const leaving = turned < 1
  const shapes = SHAPES[leaving ? from : to]
  const made = leaving ? shapes.length - 1 : Math.floor(grown)
  const lines = shapes.slice(1, leaving ? undefined : Math.ceil(grown) + 1)
  const opacity = leaving ? clamp(1 - turned * 3) : 1
  const axis = turned < 0.5 ? from : to
  const sign = CALCULATIONS[axis]?.sign
  const number = (value) => value.toLocaleString(pick('en-GB', 'de-DE'))

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block max-w-full" role="img" aria-label={label}>
      <g opacity={opacity * (made ? 0.17 : 0)}>
        {shapes[made].regions.map(({ outline, expensive }, index) => <path key={index} d={`${path(outline)}z`} className={FILL[Number(expensive)]} />)}
      </g>
      {TICKS[axis].map((tick) => {
        const at = height - BOTTOM - (tick / TOP[axis]) * (height - BOTTOM - HEAD)
        return (
          <g key={tick} opacity={Math.abs(turned - 0.5) * 2}>
            <line x1={0} x2={width} y1={at} y2={at} stroke="rgb(var(--bd-slate-300))" strokeWidth={1} />
            <text x={4} y={at - 3} className="fill-slate-600 text-[12px] tabular-nums dark:fill-slate-300">{number(tick)}</text>
          </g>
        )
      })}
      <path d={path(BORDER)} fill="none" stroke={INK} strokeWidth={1.75} strokeDasharray="2 5" strokeLinecap="round" opacity={border} />
      <g opacity={opacity}>
        {[[HALO, 5.5], [INK, 2.5]].map(([stroke, strokeWidth]) => lines.map(({ line }, index) => {
          const drawn = leaving ? 1 : clamp(grown - index)
          return <path key={`${strokeWidth}-${index}`} d={path(line)} pathLength={1} strokeDasharray={drawn < 1 ? `${drawn} 2` : undefined} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
        }))}
      </g>
      {FLATS.map((flat, index) => {
        const pop = ease(clamp(born * 2 - (flat.size - 30) / 90))
        const wrong = !leaving && made > 0 && shapes[made].wrong.has(flat)
        return (
          <Mark
            key={index}
            x={x(flat.size)}
            y={y([flat.size, flat.price])}
            r={3.6 * (0.55 + 0.45 * pop + 0.7 * Math.sin(Math.PI * pop))}
            expensive={flat.expensive}
            opacity={0.45 + 0.55 * pop}
            stroke={wrong ? INK : HALO}
            strokeWidth={wrong ? 2 : 0.75}
          />
        )
      })}
      <text x={4} y={15} className="fill-slate-900 text-[13px] font-semibold dark:fill-slate-100">
        ↑ {sign ? pick(`C: price ${sign} size`, `C: Preis ${sign} Fläche`) : pick('Price (€1,000)', 'Preis (Tsd. €)')}
      </text>
      <g opacity={border}>
        <text x={width - 4} y={15} textAnchor="end" className="fill-slate-700 text-[12px] dark:fill-slate-300">
          {pick('· · · true border', '· · · wahre Grenze')}
        </text>
      </g>
      <text x={width - 4} y={height - 5} textAnchor="end" className="fill-slate-900 text-[13px] font-semibold dark:fill-slate-100">
        {pick('Size (m²)', 'Fläche (m²)')} →
      </text>
    </svg>
  )
})
TabPrepPlot.displayName = 'TabPrepPlot'

export default TabPrepPlot
