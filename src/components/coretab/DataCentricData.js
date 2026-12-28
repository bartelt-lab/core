// Leaderboard positions from the appendix of the paper (Tables 13 to 16, after
// extensive tuning): the share of participants a model would have been ahead of
// in the final private ranking. scripts/datacentric-check.mjs checks them and
// every number in the texts.
export const MODELS = ['CatBoost', 'XGBoost', 'LightGBM', 'FT-Transformer', 'MLP-PLR', 'ResNet', 'GRANDE', 'AutoGluon']

// One competition per line: `steps` holds the eight models after standard steps,
// with expert columns and, where the experts did so, with columns that also use
// the rows to predict. `did` is what the experts did (Appendix A.2), `result`
// what came of it, `focus` the models it speaks of. Texts are [German, English].
export const COMPETITIONS = [
  {
    name: ['Mercedes-Benz', 'Mercedes-Benz'],
    topic: ['Fertigung', 'manufacturing'],
    steps: [[0.999, 0.476, 0.503, 0.448, 0.8, 0.334, 0.615, 0.74], [0.994, 0.95, 0.859, 0.875, 0.934, 0.71, 0.945, 0.964]],
    focus: [0, 1],
    did: ['Ja/Nein-Spalten addiert und kombiniert.', 'Added up and combined yes/no columns.'],
    result: ['XGBoost steigt von 48 auf 95. CatBoost lag schon vorher über 99.', 'XGBoost rises from 48 to 95. CatBoost was above 99 before.'],
  },
  {
    name: ['Santander', 'Santander'],
    topic: ['Kundenwert', 'customer value'],
    steps: [[0.917, 0.932, 0.946, 0.798, 0.947, 0.798, 0.932, 0.799], [0.987, 0.993, 0.992, 0.978, 0.987, 0.949, 0.985, 0.963]],
    focus: [5, 1],
    did: ['Gruppen von Spalten zusammengefasst, etwa als Mittelwert und Maximum.', 'Summarised groups of columns, for example as mean and maximum.'],
    result: ['Alle acht landen zwischen 95 und 99.', 'All eight end between 95 and 99.'],
  },
  {
    name: ['Amazon', 'Amazon'],
    topic: ['Zugriffsrechte', 'access rights'],
    steps: [[0.953, 0.585, 0.687, 0.669, 0.6, 0.691, 0.474, 0.618], [0.928, 0.762, 0.937, 0.777, 0.702, 0.832, 0.525, 0.953], [0.991, 0.953, 0.961, 0.932, 0.932, 0.922, 0.534, 0.993]],
    focus: [0, 7],
    did: ['Kategorien gezählt und kombiniert.', 'Counted and combined categories.'],
    result: ['AutoGluon steigt von 62 auf 95, CatBoost fällt von 95 auf 93. Mit dem letzten Schritt erreichen beide 99.', 'AutoGluon rises from 62 to 95, CatBoost slips from 95 to 93. With the last step both reach 99.'],
  },
  {
    name: ['Otto', 'Otto'],
    topic: ['Produkte', 'products'],
    steps: [[0.845, 0.887, 0.896, 0.742, 0.878, 0.724, 0.776, 0.996], [0.842, 0.867, 0.856, 0.751, 0.871, 0.714, 0.777, 0.983], [0.884, 0.922, 0.923, 0.78, 0.878, 0.72, 0.808, 0.995]],
    focus: [2, 7],
    did: ['Viele Spalten zu wenigen verdichtet und ähnliche Zeilen gruppiert.', 'Condensed many columns into a few and grouped similar rows.'],
    result: ['Sechs der acht fallen etwas zurück, LightGBM von 90 auf 86. Der letzte Schritt hebt es auf 92.', 'Six of the eight slip a little, LightGBM from 90 to 86. The last step lifts it to 92.'],
  },
  {
    name: ['Santander', 'Santander'],
    topic: ['Zufriedenheit', 'satisfaction'],
    steps: [[0.542, 0.692, 0.73, 0.945, 0.478, 0.351, 0.427, 0.92], [0.777, 0.953, 0.941, 0.702, 0.627, 0.377, 0.711, 0.999], [0.904, 0.975, 0.842, 0.798, 0.734, 0.362, 0.798, 1]],
    focus: [3, 7],
    did: ['Bereinigt, Werte je Zeile gezählt, Verhältnisse gebildet.', 'Cleaned the data, counted values per row, computed ratios.'],
    result: ['AutoGluon kommt über 99. FT-Transformer, vorher vorn, fällt von 95 auf 70.', 'AutoGluon passes 99. FT-Transformer, in front before, drops from 95 to 70.'],
  },
  {
    name: ['BNP Paribas', 'BNP Paribas'],
    topic: ['Schadensfälle', 'claims'],
    steps: [[0.986, 0.587, 0.499, 0.333, 0.362, 0.301, 0.185, 0.991], [0.996, 0.992, 0.992, 0.992, 0.992, 0.991, 0.996, 0.995]],
    focus: [6, 0],
    did: ['Kategorien kombiniert und durch ihr mittleres Ergebnis ersetzt.', 'Combined categories and replaced them with their average outcome.'],
    result: ['Alle acht landen bei 99 oder darüber. GRANDE kam von 19.', 'All eight end at 99 or above. GRANDE came from 19.'],
  },
  {
    name: ['Santander', 'Santander'],
    topic: ['Transaktionen', 'transactions'],
    steps: [[0.495, 0.51, 0.428, 0.408, 0.518, 0.298, 0.496, 0.498], [0.557, 0.521, 0.5, 0.376, 0.499, 0.293, 0.962, 0.531], [0.991, 0.991, 0.99, 0.985, 0.992, 0.346, 0.991, 0.991]],
    focus: [6, 5],
    did: ['Markiert, ob ein Wert mehrfach vorkommt und mit welchem Ergebnis.', 'Marked whether a value recurs, and with which outcome.'],
    result: ['GRANDE steigt von 50 auf 96, vier andere nur um 1 bis 7 Punkte, drei fallen leicht. Mit dem letzten Schritt erreichen alle außer ResNet mindestens 98.', 'GRANDE rises from 50 to 96, four others by only 1 to 7 points, three slip slightly. With the last step all but ResNet reach at least 98.'],
  },
  {
    name: ['Homesite', 'Homesite'],
    topic: ['Angebote', 'quotes'],
    steps: [[0.991, 0.911, 0.409, 0.527, 0.527, 0.414, 0.619, 0.992], [0.991, 0.99, 0.487, 0.986, 0.982, 0.468, 0.839, 0.992]],
    focus: [3, 2],
    did: ['Leere Felder und Nullen je Zeile gezählt, Kategorien gepaart.', 'Counted empty fields and zeros per row, paired categories.'],
    result: ['FT-Transformer steigt von 53 auf 99, LightGBM nur von 41 auf 49.', 'FT-Transformer rises from 53 to 99, LightGBM only from 41 to 49.'],
  },
  {
    name: ['IEEE', 'IEEE'],
    topic: ['Kartenbetrug', 'fraud'],
    steps: [[0.552, 0.533, 0.662, 0.518, 0.268, 0.223, 0.245, 0.205], [0.809, 0.988, 0.985, 0.665, 0.62, 0.216, 0.736, 0.351], [0.972, 0.992, 0.992, 0.739, 0.647, 0.204, 0.708, 0.432]],
    focus: [1, 5],
    did: ['Kategorien gezählt, Mittelwerte je Gruppe gebildet, Spalten ausgewählt.', 'Counted categories, averaged by group, selected columns.'],
    result: ['XGBoost steigt von 53 auf 99, ResNet bleibt bei 22.', 'XGBoost rises from 53 to 99, ResNet stays at 22.'],
  },
  {
    name: ['Porto Seguro', 'Porto Seguro'],
    topic: ['Autofahrer', 'drivers'],
    steps: [[0.586, 0.656, 0.463, 0.549, 0.656, 0.308, 0.418, 0.562], [0.973, 0.994, 0.944, 0.99, 0.99, 0.684, 0.605, 0.707], [0.99, 0.992, 0.982, 0.994, 0.995, 0.741, 0.651, 0.742]],
    focus: [1, 6],
    did: ['Spalten ausgewählt, leere Felder und Kombinationen gezählt.', 'Selected columns, counted empty fields and combinations.'],
    result: ['XGBoost steigt von 66 auf 99, GRANDE nur von 42 auf 61.', 'XGBoost rises from 66 to 99, GRANDE only from 42 to 61.'],
  },
].map((competition) => {
  // Without the last step the values stay, as in Figure 4 of the paper.
  const [standard, expert, adapted] = competition.steps
  return { ...competition, steps: [standard, expert, adapted ?? expert], adapted: Boolean(adapted) }
})

// Averages of rounded values can land exactly on a half (XGBoost, 0.9750); the
// figure in the paper has 0.9749 there and prints 0.97, so they go a hair lower.
export const AVERAGE = {
  steps: [0, 1, 2].map((step) => MODELS.map((_, model) => (
    COMPETITIONS.reduce((sum, { steps }) => sum + steps[step][model], 0) / COMPETITIONS.length - 1e-5
  ))),
  focus: [0, 1, 5],
  adapted: true,
}

// The average distance between two of the eight models, in points.
export const gapOf = (values) => {
  let sum = 0
  values.forEach((one, i) => values.slice(i + 1).forEach((other) => { sum += Math.abs(one - other) }))
  return (100 * sum) / ((values.length * (values.length - 1)) / 2)
}

export const points = (value) => Math.round(Math.round(value * 1e5) / 1e3)
// Never "100": that would read as ahead of everybody.
export const place = (value) => (value >= 0.995 ? '>99' : String(points(value)))
export const grew = ({ steps }) => gapOf(steps[1]) > gapOf(steps[0])
