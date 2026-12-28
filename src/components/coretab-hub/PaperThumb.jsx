// A small drawing of what each paper is about, for the list on /core-tab.
// Schematic: no numbers are read off these. Lines follow the theme; `light`
// draws them for the dark row. The papers with an animation have a drawing that
// moves in a loop (`thumb-*` in index.css); `turn` starts each a little after
// the one before. Its still state is the finished picture.
const LINE = 'rgb(var(--tx-slate-900))'
const PAPER = 'rgb(var(--bg-white))'
const GREY = '#94a3b8'
const GREEN = '#01bc2b'
const ORANGE = '#ffb877'
const BLUE = '#8fc0f2'

const Box = ({ x, y, w, h, fill = 'none', line = 'none' }) => <rect x={x} y={y} width={w} height={h} fill={fill} stroke={line} />
const grid = (columns, rows) => Array.from({ length: columns * rows }, (_, index) => [index % columns, Math.floor(index / columns)])

const DRAWINGS = {
  zenkner2026corewsp: (light) => (
    <>
      <path d="M10 6V42H64" stroke={GREY} />
      {[[30, 14], [42, 18], [58, 10], [40, 27], [26, 35]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill={GREY} stroke="none" />)}
      <circle cx="18" cy="21" r="5.5" fill={light ? '#c8f200' : GREEN} stroke="none" />
    </>
  ),
  tschalzev2026aggregation: () => (
    <>
      {[1, 7, 5, 0, 2, 1, 3].map((count, index) => count > 0 && (
        <g key={index} className="thumb-grow" style={{ transformOrigin: '0 40px', '--after': `${index * 0.12}s` }}>
          <Box x={6 + index * 9} y={40 - count * 5} w={7} h={count * 5 - 1} fill={index ? GREY : GREEN} />
        </g>
      ))}
      <path d="M4 41H68" />
    </>
  ),
  tschalzev2026tabprep: () => grid(5, 3).map(([column, row]) => (
    <g key={`${column}${row}`} className={column < 3 ? '' : 'thumb-arrive'} style={{ '--after': `${0.3 + (column - 3) * 0.5 + row * 0.08}s` }}>
      <Box x={8 + column * 11} y={8 + row * 11} w={9} h={9} fill={column < 3 ? '#cbd5e1' : GREEN} />
    </g>
  )),
  // Many properties, of which few are left.
  herre2026metafeatures: () => grid(8, 5).map(([column, row], index) => {
    const left = [10, 21, 35].includes(index)
    return (
      <g key={index} className={left ? '' : 'thumb-fade'} opacity={left ? 1 : 0.35} style={{ '--after': `${0.2 + ((index * 7) % 40) * 0.03}s` }}>
        <Box x={5 + column * 8} y={5 + row * 8} w={6.5} h={6.5} fill={left ? GREEN : GREY} />
      </g>
    )
  }),
  marton2026thesis: () => (
    <>
      <path d="M36 10L20 24M36 10L52 24M20 24L12 38M20 24L28 38M52 24L44 38M52 24L60 38" />
      {[[36, 10, PAPER], [20, 24, PAPER], [52, 24, PAPER], [12, 38, ORANGE], [28, 38, BLUE], [44, 38, ORANGE], [60, 38, BLUE]].map(([x, y, fill]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill={fill} />
      ))}
    </>
  ),
  // A sheet taken as it is, until two cells turn out to be off.
  tschalzev2025unreflected: () => grid(4, 3).map(([column, row]) => {
    const odd = (column === 1 && row === 1) || (column === 3 && row === 2)
    const cell = { x: 8 + column * 14, y: 6 + row * 13, w: 12, h: 11 }
    return (
      <g key={`${column}${row}`}>
        <Box {...cell} fill="#cbd5e1" />
        {odd && <g className="thumb-show" style={{ '--after': `${0.5 + row * 0.5}s` }}><Box {...cell} fill={PAPER} line="#c2410c" /></g>}
      </g>
    )
  }),
  // Two models change places.
  tschalzev2024datacentric: () => (
    <>
      <path d="M10 24H62" stroke={GREY} />
      <g className="thumb-cut" style={{ transformOrigin: '0 24px', '--from': 'scaleY(-1)' }}>
        <path d="M10 10C34 10 38 38 62 38" stroke={GREY} vectorEffect="non-scaling-stroke" />
        <path d="M10 38C34 38 38 10 62 10" stroke={GREEN} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </g>
    </>
  ),
  // One small tree after the other.
  marton2024grande: () => [[7, 22], [12, 26], [9, 19]].map(([cut, height], index) => {
    const left = 6 + index * 22
    return (
      <g key={cut} className={index ? 'thumb-arrive' : ''} style={{ '--after': `${index * 0.6 - 0.2}s` }}>
        <Box x={left} y={14} w={18} h={20} fill={PAPER} line={LINE} />
        <path d={`M${left + cut} 14V34M${left} ${height}H${left + cut}`} />
      </g>
    )
  }),
  // Two columns, each cut across; all three cuts slide into place together.
  marton2024gradtree: () => (
    <>
      <Box x={14} y={4} w={44} h={40} fill={ORANGE} />
      <g className="thumb-cut" style={{ transformOrigin: '0 4px', '--from': 'scaleY(1.9)' }}><Box x={14} y={4} w={44} h={18} fill={BLUE} /></g>
      <g className="thumb-cut" style={{ '--from': 'translateY(16px)' }}><path d="M14 22H58" /></g>
      {/* The left column covers what lies behind it, so every line ends at the cut. */}
      <g className="thumb-cut" style={{ transformOrigin: '14px 0', '--from': 'scaleX(1.7)' }}>
        <Box x={14} y={4} w={20} h={40} fill={BLUE} />
        <g className="thumb-cut" style={{ transformOrigin: '0 4px', '--from': 'scaleY(0.4)' }}><Box x={14} y={4} w={20} h={22} fill={ORANGE} /></g>
        <g className="thumb-cut" style={{ '--from': 'translateY(-13px)' }}><path d="M14 26H34" /></g>
      </g>
      <g className="thumb-cut" style={{ '--from': 'translateX(14px)' }}><path d="M34 4V44" /></g>
      <Box x={14} y={4} w={44} h={40} line={LINE} />
    </>
  ),
}
// Any other paper: a table with one column picked out.
const OTHER = () => grid(4, 3).map(([column, row]) => (
  <Box key={`${column}${row}`} x={8 + column * 14} y={6 + row * 13} w={12} h={11} fill={column === 3 ? GREEN : '#cbd5e1'} />
))

const PaperThumb = ({ id, light = false, turn = -1, className = '' }) => (
  <svg data-loop={turn >= 0 || undefined} style={turn >= 0 ? { '--turn': `${turn * 0.7}s` } : undefined} viewBox="0 0 72 48" aria-hidden="true" fill="none" stroke={LINE} strokeWidth="2" className={className}>
    {(DRAWINGS[id] ?? OTHER)(light)}
  </svg>
)

export default PaperThumb
