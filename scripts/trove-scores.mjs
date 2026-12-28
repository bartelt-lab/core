// Checks the scores of the TroVE animation against the paper:
//   node scripts/trove-scores.mjs paper.pdf      (arXiv 2507.22069v2; needs pdftotext)
// Every number of TroveScores.js is compared with Tables 1 and 6, and the
// overall scores must come out of the seven areas, weighted by their size.
import { execFileSync } from 'node:child_process'
import { PLAIN, TROVE, TROVE_BEFORE, budgets } from '../src/components/coretab/TroveScores.js'

const text = execFileSync('pdftotext', ['-layout', process.argv[2], '-'], { encoding: 'utf8' })
// Size of each area (Table 9).
const AREAS = { algebra: 881, counting: 291, geometry: 237, intermediate: 503, number: 497, prealgebra: 636, precalculus: 156 }
const TASKS = Object.values(AREAS).reduce((sum, size) => sum + size)

let failed = 0
const check = (name, ok, found) => {
  if (!ok) failed += 1
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${found}`)
}

// The rows of the table whose header line matches, as { algebra: [0.13, …], math: […] }.
const table = (header) => {
  const lines = text.split('\n')
  const rows = {}
  for (const line of lines.slice(lines.findIndex((entry) => header.test(entry)) + 1)) {
    const [, name, rest] = line.match(/^\s*([A-Za-z]+)\s+([\d—].*)$/) ?? []
    if (name) rows[name.toLowerCase()] = rest.replace(/±\s*[\d.]+/g, '').trim().split(/\s+/).map(Number)
    if (name === 'MATH') return rows
  }
  throw new Error(`no table with the header ${header}`)
}

const compare = (label, rows, column, percent) => {
  const mean = Object.entries(AREAS).reduce((sum, [area, size]) => sum + rows[area][column] * size, 0) / TASKS
  // The areas are rounded to 0.01, so their mean may be off by half of that.
  check(label, Math.round(rows.math[column] * 100) === percent && Math.abs(mean * 100 - percent) <= 1, `${rows.math[column]} (from the areas ${mean.toFixed(3)})`)
}

// Table 6 has the baseline as first published in its second column, Table 8 an
// empty column for TroVE with one attempt.
const plainAt = { 1: 0, 3: 2, 6: 4, 9: 6, 12: 8, 15: 10 }
const rows = table(/P@1\s+P \(orig\)/)
for (const budget of budgets(PLAIN)) compare(`without own tools, ${budget}`, rows, plainAt[budget], PLAIN.voted[budget])
for (const budget of budgets(TROVE)) compare(`TroVE, ${budget}`, rows, plainAt[budget] + 1, TROVE.voted[budget])
const first = table(/Original Results\s+Compute-Matched/)
compare('Table 1, without tools, 15', first, 1, PLAIN.voted[15])
compare('Table 1, TroVE before the repair', first, 3, TROVE_BEFORE)
compare('Table 1, TroVE repaired', first, 4, TROVE.voted[15])

// What the note says about the areas.
const gaps = Object.fromEntries(Object.keys(AREAS).map((area) => [area, Math.round((first[area][4] - first[area][1]) * 100)]))
check('areas from -1 to +5 points, most in precalculus', Math.min(...Object.values(gaps)) === -1 && Math.max(...Object.values(gaps)) === 5 && gaps.precalculus === 5, JSON.stringify(gaps))

process.exit(failed ? 1 : 0)
