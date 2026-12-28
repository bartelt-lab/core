// The made-up flats of the TabPrep preview and the decision trees that learn
// from them. Everything is computed when the preview loads. The draw is a
// typical one: scripts/tabprep-example.mjs compares it with 200 others.

// Above this many thousand euros per square metre we call a flat expensive.
export const LIMIT = 4
export const ROWS = 60
export const NEW_ROWS = 1000
export const DRAW = 170

// What the new column can hold; `price` turns a value of it back into the price
// of a flat of that size. In the order in which TabPrep tries them.
export const CALCULATIONS = {
  none: null,
  divide: { sign: '÷', value: (size, price) => price / size, price: (size, value) => value * size },
  times: { sign: '×', value: (size, price) => price * size, price: (size, value) => value / size },
  minus: { sign: '−', value: (size, price) => price - size, price: (size, value) => value + size },
  plus: { sign: '+', value: (size, price) => price + size, price: (size, value) => value - size },
}

// Random numbers that are the same on every visit (mulberry32).
const generator = (seed) => {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

// Flats of 30 to 120 square metres at 2 to 8 thousand euros per square metre,
// half of them on either side of the limit. Prices in thousand euros.
export const drawFlats = (seed, count) => {
  const next = generator(seed)
  return Array.from({ length: count }, () => {
    const size = Math.round(30 + 90 * next())
    const price = Math.round(size * 2 * 4 ** next())
    return { size, price, expensive: price / size > LIMIT }
  })
}

const impurity = (count, hits) => (count ? (2 * hits * (count - hits)) / count : 0)
const isExpensive = (rows) => rows.filter(({ flat }) => flat.expensive).length * 2 > rows.length

// The best single cut of some rows, as CART finds it (Gini impurity). On a tie
// the earlier column wins, so a new column is only used if it is better.
const bestCut = (rows) => {
  const total = rows.filter(({ flat }) => flat.expensive).length
  if (total === 0 || total === rows.length) return null
  let best = null
  rows[0].cells.forEach((_, column) => {
    const sorted = [...rows].sort((a, b) => a.cells[column] - b.cells[column])
    let hits = 0
    for (let i = 1; i < sorted.length; i++) {
      hits += sorted[i - 1].flat.expensive ? 1 : 0
      const [below, above] = [sorted[i - 1].cells[column], sorted[i].cells[column]]
      if (above === below) continue
      const gain = impurity(rows.length, total) - impurity(i, hits) - impurity(rows.length - i, total - hits)
      if (!best || gain > best.gain + 1e-9) best = { column, at: (below + above) / 2, gain }
    }
  })
  return best
}

const cellsOf = (flat, calculation) => [flat.size, flat.price, ...(calculation ? [calculation.value(flat.size, flat.price)] : [])]
const holds = (limits, cells) => limits.every(({ column, at, above }) => (cells[column] >= at) === above)

// Grows a tree until every row is right, always making the most useful cut
// next. Returns the state after each cut: the regions, each with the cuts that
// bound it, and the latest cut with the region it divides. `depth` limits how
// many cuts may follow each other (scripts/tabprep-example.mjs).
export const growTree = (flats, calculation, depth = Infinity) => {
  const rows = flats.map((flat) => ({ flat, cells: cellsOf(flat, calculation) }))
  const region = (limits, inside) => ({ limits, inside, expensive: isExpensive(inside), next: bestCut(inside) })
  const steps = [{ regions: [region([], rows)] }]
  for (;;) {
    const { regions } = steps[steps.length - 1]
    const open = regions.filter(({ next, limits }) => next && limits.length < depth)
    if (!open.length) return steps
    const divided = open.reduce((a, b) => (b.next.gain > a.next.gain ? b : a))
    const { column, at } = divided.next
    const sides = [false, true].map((above) => region(
      [...divided.limits, { column, at, above }],
      divided.inside.filter(({ cells }) => (cells[column] >= at) === above),
    ))
    steps.push({ cut: { column, at, limits: divided.limits }, regions: regions.flatMap((one) => (one === divided ? sides : [one])) })
  }
}

export const countWrong = ({ regions }, flats, calculation) => flats.filter((flat) => {
  const cells = cellsOf(flat, calculation)
  return regions.find(({ limits }) => holds(limits, cells)).expensive !== flat.expensive
}).length

export const newFlats = (draw) => drawFlats(draw * 7919 + 1, NEW_ROWS)
export const shownFlats = (draw, count = ROWS) => drawFlats(draw * 7919, count)

// The flats on screen and, for each column, its tree and how often every stage
// of that tree is wrong about flats it has never seen.
export const FLATS = shownFlats(DRAW)
const unseen = newFlats(DRAW)
export const TREES = Object.fromEntries(Object.entries(CALCULATIONS).map(([name, calculation]) => {
  const steps = growTree(FLATS, calculation)
  return [name, {
    steps,
    cuts: steps.length - 1,
    wrong: steps.map((step) => countWrong(step, unseen, calculation)),
    used: steps.some(({ cut }) => cut?.column === 2),
  }]
}))
