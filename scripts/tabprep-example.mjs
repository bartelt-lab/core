/**
 * Checks the made-up example of the TabPrep preview on /core-tab.
 *
 *   node scripts/tabprep-example.mjs
 *
 * The preview draws 60 flats, grows a decision tree on them and counts its
 * mistakes on 1,000 new ones, all in src/components/coretab/TabPrepExample.js.
 * This repeats it for 201 draws, prints the middle results and which draws lie
 * in the middle in every respect, and does the same for trees that learn from
 * 1,000 flats. Set DRAW to one of the draws it names. Last it compares, on the
 * draw shown and without a new column, a tree of limited depth and a linear
 * model, which the preview mentions under "More about the data".
 */
import { CALCULATIONS, DRAW, ROWS, countWrong, growTree, newFlats, shownFlats } from '../src/components/coretab/TabPrepExample.js'

const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]

const study = (draws, rows) => {
  const results = Array.from({ length: draws }, (_, index) => {
    const draw = index + 1
    const [flats, unseen] = [shownFlats(draw, rows), newFlats(draw)]
    return {
      draw,
      share: flats.filter((flat) => flat.expensive).length / rows,
      ...Object.fromEntries(Object.entries(CALCULATIONS).map(([name, calculation]) => {
        const steps = growTree(flats, calculation)
        return [name, { cuts: steps.length - 1, wrong: countWrong(steps[steps.length - 1], unseen, calculation) }]
      })),
    }
  })
  const middles = Object.fromEntries(Object.keys(CALCULATIONS).map((name) => [name, {
    cuts: middle(results.map((result) => result[name].cuts)),
    wrong: middle(results.map((result) => result[name].wrong)),
  }]))
  console.log(`\n${draws} draws of ${rows} flats, middle result (cuts until all are right, wrong of 1,000 new)`)
  console.table(middles)
  return { results, middles }
}

const { results, middles } = study(201, ROWS)
const typical = results.filter((result) => Object.keys(CALCULATIONS).every((name) => (
  result[name].cuts === middles[name].cuts && Math.abs(result[name].wrong - middles[name].wrong) <= Math.max(3, middles[name].wrong * 0.08)
)))
console.log('Draws in the middle in every respect:', typical.map(({ draw }) => draw).join(', ') || 'none')
console.log(`The preview shows draw ${DRAW}:`, JSON.stringify(results[DRAW - 1]))
typical.forEach((result) => console.log(JSON.stringify(result)))
study(41, 1000)

// A linear model (logistic regression, gradient descent on standardised values);
// `pull` is its L2 penalty.
const linearWrong = (flats, unseen, pull) => {
  const cells = (flat) => [flat.size, flat.price]
  const mean = [0, 1].map((i) => flats.reduce((sum, flat) => sum + cells(flat)[i], 0) / flats.length)
  const spread = [0, 1].map((i) => Math.sqrt(flats.reduce((sum, flat) => sum + (cells(flat)[i] - mean[i]) ** 2, 0) / flats.length))
  const row = (flat) => [1, ...cells(flat).map((value, i) => (value - mean[i]) / spread[i])]
  const weights = [0, 0, 0]
  const score = (flat) => row(flat).reduce((sum, value, i) => sum + value * weights[i], 0)
  for (let step = 0; step < 20000; step++) {
    const slope = [0, 0, 0]
    flats.forEach((flat) => {
      const miss = 1 / (1 + Math.exp(-score(flat))) - Number(flat.expensive)
      row(flat).forEach((value, i) => { slope[i] += (miss * value) / flats.length })
    })
    weights.forEach((weight, i) => { weights[i] -= 0.5 * (slope[i] + (i ? (pull * weight) / flats.length : 0)) })
  }
  return unseen.filter((flat) => score(flat) > 0 !== flat.expensive).length
}
const [flats, unseen] = [shownFlats(DRAW), newFlats(DRAW)]
console.log(`\nDraw ${DRAW} without a new column, wrong of 1,000 new`)
for (const depth of [2, 3, Infinity]) console.log(`tree, at most ${depth} levels:`, countWrong(growTree(flats, null, depth).at(-1), unseen, null))
for (const pull of [10, 1, 0.1, 0.01]) console.log(`linear model, penalty ${pull}:`, linearWrong(flats, unseen, pull))
