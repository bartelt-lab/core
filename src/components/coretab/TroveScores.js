// Share of the tasks solved, in percent, by the number of attempts per task
// (the paper's K): the MATH row of Table 6, means of five runs. The most frequent
// answer is taken, for TroVE with the repaired vote. scripts/trove-scores.mjs
// compares the numbers with the PDF.
export const PLAIN = {
  voted: { 1: 14, 3: 18, 6: 21, 9: 23, 12: 23, 15: 24 },
}
export const TROVE = {
  voted: { 3: 19, 6: 22, 9: 24, 12: 25, 15: 25 },
}
// TroVE at 15 attempts with the vote as it was first programmed (Table 1).
export const TROVE_BEFORE = 22
export const MOST = 15

export const budgets = (side) => Object.keys(side.voted).map(Number)
// The scores exist only for these numbers of attempts, so they change in steps.
export const budgetAt = (side, attempts) => budgets(side).findLast((budget) => budget <= attempts + 1e-6) ?? budgets(side)[0]
