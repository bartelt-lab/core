/**
 * Checks the made-up example of the TabPrep preview on /core-tab.
 *
 *   node scripts/tabprep-example.mjs
 *
 * The preview draws 60 flats, grows a decision tree on them and counts its
 * mistakes on 1,000 new ones, all in src/components/coretab/TabPrepExample.js.
 * This repeats it for 201 draws, prints the middle results and which draws lie
 * in the middle in every respect, and does the same for trees that learn from
 * 1,000 flats. Set DRAW to one of the draws it names.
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
