// Checks the numbers of the data-centric preview on /core-tab:
//   node scripts/datacentric-check.mjs
// The averages must match Figure 4 of the paper (its lines, read from the PDF),
// the rank correlation the paper's 0.43, and every number in the texts the data.
import { AVERAGE, COMPETITIONS, MODELS, gapOf, grew, place, points } from '../src/components/coretab/DataCentricData.js'

let failed = 0
const check = (name, ok, found = '') => {
  if (!ok) failed += 1
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${found}`)
}

// Figure 4, in the order of MODELS. FT-Transformer with expert columns is 0.804
// in the figure and 0.809 in Tables 14 and 17; the tables are used.
const FIGURE = [
  [0.7865, 0.6768, 0.6223, 0.5937, 0.6034, 0.4441, 0.5188, 0.7322],
  [0.8855, 0.9011, 0.8493, null, 0.8205, 0.6234, 0.8081, 0.8438],
  [0.97, 0.9749, 0.9022, 0.906, 0.9075, 0.6412, 0.8255, 0.9067],
]
AVERAGE.steps.forEach((values, step) => values.forEach((value, model) => {
  const figure = FIGURE[step][model]
  if (figure) check(`average ${step + 1} ${MODELS[model]}`, Math.abs(value - figure) < 0.001, value.toFixed(4))
}))

// Spearman over the single results of the seven models, without AutoGluon.
const ranks = (list) => list.map((value) => list.filter((other) => other < value).length + (list.filter((other) => other === value).length + 1) / 2)
const correlation = (a, b) => {
  const [x, y] = [ranks(a), ranks(b)]
  const mean = (a.length + 1) / 2
  const sum = (p, q) => p.reduce((total, value, i) => total + (value - mean) * (q[i] - mean), 0)
  return sum(x, y) / Math.sqrt(sum(x, x) * sum(y, y))
}
const single = (step) => COMPETITIONS.flatMap(({ steps }) => steps[step].slice(0, 7))
const rho = correlation(single(0), single(1))
check('rank correlation 0.43 over 70 results', rho.toFixed(2) === '0.43' && single(0).length === 70, rho.toFixed(3))
console.log('     rank correlation of the averages alone', correlation(AVERAGE.steps[0], AVERAGE.steps[1]).toFixed(2))

check('gap between the averages 13, 9, 11', AVERAGE.steps.map((values) => Math.round(gapOf(values))).join() === '13,9,11', AVERAGE.steps.map((values) => gapOf(values).toFixed(1)).join(' '))
check('gap grew in 4 of 10', COMPETITIONS.filter(grew).length === 4, COMPETITIONS.filter(grew).map(({ topic }) => topic[1]).join(', '))
const swaps = COMPETITIONS.map(({ steps }) => MODELS.flatMap((_, a) => MODELS.map((__, b) => (a < b && (steps[0][a] - steps[0][b]) * (steps[1][a] - steps[1][b]) < 0))).filter(Boolean).length)
check('the order changes in every competition', swaps.every((count) => count > 0), `pairs that swap: ${swaps.join(' ')}`)
const seven = AVERAGE.steps.map((values) => Math.round(gapOf(values.slice(0, 7))))
check('without AutoGluon the gaps are 13, 10, 12', seven.join() === '13,10,12', seven.join(' '))
check('all eight rise on average at both steps', MODELS.every((_, model) => AVERAGE.steps[0][model] < AVERAGE.steps[1][model] && AVERAGE.steps[1][model] < AVERAGE.steps[2][model]))
check('CatBoost gains least', AVERAGE.steps[1].every((value, model) => value - AVERAGE.steps[0][model] >= AVERAGE.steps[1][0] - AVERAGE.steps[0][0]))
check('CatBoost 11 points ahead of XGBoost at first', points(AVERAGE.steps[0][0]) - points(AVERAGE.steps[0][1]) === 11)
check('last step used in 6 of 10', COMPETITIONS.filter(({ adapted }) => adapted).length === 6)
const otto = COMPETITIONS[3].steps
check('Otto: six of eight slip', otto[1].filter((value, model) => value < otto[0][model]).length === 6)
const deals = COMPETITIONS[6].steps
const gains = deals[1].map((value, model) => value - deals[0][model]).filter((_, model) => model !== 6)
check('Transactions: four others rise by 1 to 7, three slip', gains.filter((gain) => gain > 0).length === 4 && points(Math.max(...gains)) === 7
  && points(Math.min(...gains.filter((gain) => gain > 0))) === 1 && gains.filter((gain) => gain < 0).length === 3, gains.map((gain) => (100 * gain).toFixed(1)).join(' '))
check('Transactions: all but ResNet at 98 or more', deals[2].every((value, model) => model === 5 || value >= 0.98))

COMPETITIONS.forEach(({ topic, result, steps }) => {
  const known = new Set([...steps.flat().map((value) => place(value).replace('>', '')), ...(topic[1] === 'transactions' ? ['1', '7', '98'] : [])])
  const [german, english] = result.map((text) => (text.match(/\d+/g) ?? []))
  check(`${topic[1]}: numbers in the text`, english.every((number) => known.has(number)) && german.join() === english.join(), english.join(' '))
})
check('never 100 on a label', COMPETITIONS.every(({ steps }) => steps.flat().every((value) => place(value) !== '100')))
process.exit(failed ? 1 : 0)
