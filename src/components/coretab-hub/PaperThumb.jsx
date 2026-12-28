// A small drawing of what each paper is about, for the list on /core-tab.
// Schematic: no numbers are read off these. Lines follow the theme; `light`
// draws them for the dark row.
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
        <Box key={index} x={6 + index * 9} y={40 - count * 5} w={7} h={count * 5 - 1} fill={index ? GREY : GREEN} />
      ))}
      <path d="M4 41H68" />
    </>
  ),
  tschalzev2026tabprep: () => grid(5, 3).map(([column, row]) => (
    <Box key={`${column}${row}`} x={8 + column * 11} y={8 + row * 11} w={9} h={9} fill={column < 3 ? '#cbd5e1' : GREEN} />
  )),
  herre2026metafeatures: () => <><Box x={6} y={14} w={30} h={20} fill={BLUE} /><Box x={44} y={6} w={14} h={36} fill={ORANGE} /></>,
  marton2026thesis: () => (
    <>
      <path d="M36 10L20 24M36 10L52 24M20 24L12 38M20 24L28 38M52 24L44 38M52 24L60 38" />
      {[[36, 10, PAPER], [20, 24, PAPER], [52, 24, PAPER], [12, 38, ORANGE], [28, 38, BLUE], [44, 38, ORANGE], [60, 38, BLUE]].map(([x, y, fill]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill={fill} />
      ))}
    </>
  ),
  tschalzev2025unreflected: () => grid(4, 3).map(([column, row]) => {
    const odd = (column === 1 && row === 1) || (column === 3 && row === 2)
    return <Box key={`${column}${row}`} x={8 + column * 14} y={6 + row * 13} w={12} h={11} fill={odd ? PAPER : '#cbd5e1'} line={odd ? '#c2410c' : 'none'} />
  }),
  tschalzev2024datacentric: () => (
    <>
      <path d="M10 10C34 10 38 38 62 38M10 24H62" stroke={GREY} />
      <path d="M10 38C34 38 38 10 62 10" stroke={GREEN} strokeWidth="3" />
    </>
  ),
  marton2024grande: () => [[7, 22], [12, 26], [9, 19]].map(([cut, height], index) => {
    const left = 6 + index * 22
    return <g key={cut}><Box x={left} y={14} w={18} h={20} fill={PAPER} line={LINE} /><path d={`M${left + cut} 14V34M${left} ${height}H${left + cut}`} /></g>
  }),
  marton2024gradtree: () => (
    <>
      <Box x={14} y={4} w={20} h={22} fill={ORANGE} />
      <Box x={34} y={22} w={24} h={22} fill={ORANGE} />
      <Box x={34} y={4} w={24} h={18} fill={BLUE} />
      <Box x={14} y={26} w={20} h={18} fill={BLUE} />
      <Box x={14} y={4} w={44} h={40} line={LINE} />
      <path d="M34 4V44M14 26H34M34 22H58" />
    </>
  ),
}
// Any other paper: a table with one column picked out.
const OTHER = () => grid(4, 3).map(([column, row]) => (
  <Box key={`${column}${row}`} x={8 + column * 14} y={6 + row * 13} w={12} h={11} fill={column === 3 ? GREEN : '#cbd5e1'} />
))

const PaperThumb = ({ id, light = false, className = '' }) => (
  <svg viewBox="0 0 72 48" aria-hidden="true" fill="none" stroke={LINE} strokeWidth="2" className={className}>
    {(DRAWINGS[id] ?? OTHER)(light)}
  </svg>
)

export default PaperThumb
