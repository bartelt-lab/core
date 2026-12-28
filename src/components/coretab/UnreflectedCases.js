// The cases of the preview for "Unreflected Use of Tabular Data Repositories
// Can Undermine Research Quality". All scores come from the paper; those of `cv`
// are averages worked out from its Table 7 (scripts/unreflected-scores.py). The
// rows of the tables are made up, except the leaderboard, which is Table 1.

export const MODELS = [
  { name: 'LightGBM', tree: true },
  { name: 'XGBoost', tree: true },
  { name: 'MLP', tree: false },
  { name: 'TabM', tree: false },
]

// How a score is drawn: `low` is the bottom of the gauge, `high` the top.
const R2 = {
  low: 0,
  high: 1,
  digits: 3,
  ticks: [0, 0.25, 0.5, 0.75, 1],
  title: ['Wie gut schätzen die Modelle?', 'How well do the models predict?'],
  hint: ['R²: 1 = perfekt, 0 = nicht besser, als stets den Durchschnitt zu raten', 'R²: 1 = perfect, 0 = no better than always guessing the average'],
}
const ERROR = {
  low: 0.42,
  high: 0.3,
  digits: 3,
  ticks: [0.42, 0.38, 0.34, 0.3],
  title: ['Wie stark irren die Modelle?', 'How wrong are the models?'],
  hint: ['Mittlerer Fehler (Log Loss) auf 31 Datensätzen; Ausschnitt, oben ist besser', 'Average error (log loss) on 31 datasets; part of the scale, higher is better'],
}
const PLACE = {
  low: 12,
  high: 1,
  digits: 2,
  ticks: [12, 8, 4, 1],
  title: ['Welchen Platz erreichen sie?', 'Which place do they reach?'],
  hint: ['Durchschnittsplatz im Benchmark TabZilla, 1 = bester', 'Average place in the TabZilla benchmark, 1 = best'],
}

const MADE_UP = ['Zeilen erfunden, Modellwerte echt', 'Rows made up, scores real']
const MORE = { head: ['…', '…'], width: 0.45, cells: ['…', '…', '…', '…', '…'] }

// The trips; the duration is worked out from start and end.
const STARTS = ['08:12', '17:40', '23:05', '12:31', '09:58']
const ENDS = ['08:25', '18:06', '23:12', '12:50', '10:07']
const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const START = { head: ['Start', 'Start'], cells: STARTS }
const END = { head: ['Ende', 'End'], cells: ENDS }
const TOTAL = { head: ['Gesamt', 'Total'], cells: [15.3, 27.96, 8.3, 19.55, 10.8], digits: 2 }
const TIP = { head: ['Trink\u00adgeld', 'Tip'], cells: [2.5, 4.66, 0, 3.25, 1.8], digits: 2, before: 'answer', after: 'answer' }

// The five parts of a table: which part is held back for the check in a round.
const round = (number) => ({
  head: [`Runde ${number}`, `Round ${number}`],
  cells: STARTS.map((_, part) => (part === number - 1 ? ['prüfen', 'check'] : ['lernen', 'learn'])),
  marked: number - 1,
  before: number > 1 ? 'absent' : undefined,
  after: number > 1 ? 'new' : undefined,
})

// Per case:
//   columns  what each column is before and after the change: 'tells' gives the
//            answer away, 'gone' is taken out, 'absent' is missing, 'new' was
//            added, 'answer' is what the models have to predict
//   scores   before and after, in the order of MODELS
//   front    the best model and those without a clear difference from it (bold
//            in Tables 8 and 9); for `cv` and `tuned` just the best
export const CASES = {
  taxi: {
    title: ['Taxi in New York: Wie viel Trinkgeld?', 'Taxi in New York: how much tip?'],
    origin: MADE_UP,
    columns: [START, END, MORE, { ...TOTAL, before: 'tells', after: 'gone' }, TIP],
    scale: R2,
    scores: [[0.5698, 0.5343, 0.5079, 0.5502], [0.2021, 0.2037, 0.2191, 0.2257]],
    front: [[0], [3]],
    button: ['Taxi: Gesamt', 'Taxi: total'],
    answer: [
      'Im Gesamtbetrag steckt das Trinkgeld. Ohne ihn fallen alle, und LightGBM wird vom Ersten zum Letzten.',
      'The total includes the tip. Without it all four fall, and LightGBM goes from first to last.',
    ],
  },
  duration: {
    title: ['Taxi in New York: Wie viel Trinkgeld?', 'Taxi in New York: how much tip?'],
    origin: MADE_UP,
    columns: [
      START, END, MORE,
      { ...TOTAL, before: 'gone', after: 'gone' },
      { head: ['Minuten', 'Minutes'], cells: STARTS.map((start, row) => minutes(ENDS[row]) - minutes(start)), before: 'absent', after: 'new' },
      TIP,
    ],
    scale: R2,
    scores: [[0.2021, 0.2037, 0.2191, 0.2257], [0.621, 0.608, 0.571, 0.578]],
    front: [[3], [0]],
    button: ['Taxi: Fahrtdauer', 'Taxi: duration'],
    answer: [
      'Ende minus Start ergibt die Fahrtdauer. Mit ihr werden alle besser, und die Baum-Modelle überholen die Netze.',
      'End minus start gives the trip duration. With it all improve, and the tree models overtake the networks.',
    ],
  },
  soil: {
    title: ['Boden: Welche Spalte ist gefragt?', 'Soil: which column is the question?'],
    origin: MADE_UP,
    columns: [
      { ...MORE, width: 0.8 },
      { head: ['Falsche Frage', 'Wrong question'], cells: [1, 2, 2, 1, 2], before: 'answer', after: undefined, tells: true },
      { head: ['Richtige Frage', 'Right question'], cells: [34.1, 12.7, 28.4, 51.9, 40.3], digits: 1, after: 'answer' },
    ],
    scale: R2,
    scores: [[1, 0.9998, 0.9998, 0.9999], [0.9683, 0.9675, 0.8951, 0.9222]],
    front: [[], [0, 1]],
    button: ['Boden', 'Soil'],
    answer: [
      'Gefragt war die falsche, leichte Spalte. Mit der richtigen führen Baum-Modelle; die Autoren vermuten weitere Fehler.',
      'The wrong, easy column was asked for. With the right one tree models lead; the authors suspect further flaws.',
    ],
  },
  houses: {
    title: ['Mietshäuser in Brasilien: Wie hoch ist der Gesamtbetrag?', 'Houses to rent in Brazil: what is the total amount?'],
    origin: MADE_UP,
    columns: [
      MORE,
      { head: ['Miete', 'Rent'], cells: [2400, 950, 3800, 1600, 5200], before: 'tells', after: 'gone' },
      { head: ['Grund\u00adsteuer', 'Property tax'], cells: [210, 40, 390, 95, 640], before: 'tells', after: 'gone' },
      { head: ['Feuer\u00advers.', 'Fire ins.'], cells: [31, 14, 52, 21, 68], before: 'tells', after: 'gone' },
      { head: ['Gesamt\u00adbetrag', 'Total amount'], cells: [3120, 1290, 4890, 2210, 7050], before: 'answer', after: 'answer' },
    ],
    scale: R2,
    scores: [[0.9927, 0.9937, 0.9971, 0.9973], [0.8306, 0.8359, 0.8327, 0.8346]],
    front: [[2, 3], [0, 1, 2, 3]],
    button: ['Häuser', 'Houses'],
    answer: [
      'Miete, Steuer und Versicherung machten die Aufgabe trivial. Ohne sie liegen alle vier gleichauf.',
      'Rent, tax and insurance made the task trivial. Without them all four are level.',
    ],
  },
  sulfur: {
    title: ['Schwefel: Wie lautet Antwort 1?', 'Sulfur: what is answer 1?'],
    origin: MADE_UP,
    columns: [
      { ...MORE, width: 0.8 },
      { head: ['Antwort 2', 'Answer 2'], cells: [0.31, 0.12, 0.44, 0.27, 0.19], digits: 2, before: 'tells', after: 'gone' },
      { head: ['Antwort 1', 'Answer 1'], cells: [0.28, 0.15, 0.4, 0.29, 0.16], digits: 2, before: 'answer', after: 'answer' },
    ],
    scale: R2,
    scores: [[0.8405, 0.8837, 0.7907, 0.7945], [0.5637, 0.5937, 0.5044, 0.5962]],
    front: [[1], [0, 1, 3]],
    button: ['Schwefel', 'Sulfur'],
    answer: [
      'Eine zweite, verwandte Antwort stand in der Tabelle. Ohne sie liegen drei Modelle gleichauf.',
      'A second, related answer stood in the table. Without it three models are level.',
    ],
  },
  gpu: {
    title: ['Grafikchips: Wie lautet Antwort 1?', 'Graphics chips: what is answer 1?'],
    origin: MADE_UP,
    columns: [
      MORE,
      { head: ['Antwort 2', 'Answer 2'], cells: [116.4, 78.1, 214.9, 35.2, 60.7], digits: 1, before: 'tells', after: 'gone' },
      { head: ['Antwort 3', 'Answer 3'], cells: [115.8, 77.6, 215.6, 35.4, 61.1], digits: 1, before: 'tells', after: 'gone' },
      { head: ['Antwort 4', 'Answer 4'], cells: [117.1, 78.9, 214.2, 35.1, 60.5], digits: 1, before: 'tells', after: 'gone' },
      { head: ['Antwort 1', 'Answer 1'], cells: [116.2, 78.3, 215.1, 35.3, 60.9], digits: 1, before: 'answer', after: 'answer' },
    ],
    scale: R2,
    scores: [[0.9997, 0.9997, 0.9994, 0.9996], [0.012, 0.0121, 0.012, 0.0121]],
    front: [[], [0, 1, 2, 3]],
    button: ['Grafikchips', 'Graphics chips'],
    answer: [
      'Drei von vier Antworten standen in der Tabelle. Ohne sie ist kein Modell nennenswert besser als Raten.',
      'Three of four answers stood in the table. Without them no model is notably better than guessing.',
    ],
  },
  cv: {
    title: ['Eine Tabelle, zum Prüfen in fünf Teilen', 'One table, in five parts for checking'],
    origin: ['Skizze; Werte: eigene Mittel aus Tab. 7', 'Sketch; scores: our averages from Table 7'],
    columns: [{ head: ['Teil', 'Part'], width: 0.7, cells: [1, 2, 3, 4, 5] }, ...[1, 2, 3, 4, 5].map(round)],
    scale: ERROR,
    scores: [[0.3895, 0.3667, 0.4053, 0.3349], [0.3619, 0.3448, 0.3423, 0.32]],
    front: [[3], [3]],
    answer: [
      'Eine Prüfung unterschätzt oft, im Mittel das MLP am stärksten. Eigene Rechnung aus Tabelle 7, ohne Test.',
      'One check often underestimates, on average the MLP most. Our own calculation from Table 7, no test.',
    ],
  },
  tuned: {
    title: ['Vergleichsstudie TabZilla (Auszug)', 'Benchmark study TabZilla (excerpt)'],
    origin: ['Echte Werte aus Tabelle 1', 'Real values from Table 1'],
    columns: [
      { head: ['Modell', 'Model'], width: 1.3, cells: ['XGBoost', 'CatBoost', 'LightGBM', 'ResNet', 'MLP'] },
      { head: ['Platz, Einstellung wie veröffentlicht', 'Place, settings as published'], width: 1.3, cells: [5.56, 5.84, 6.85, 8.12, 10.79], digits: 2 },
      { head: ['Platz, besser eingestellt', 'Place, better tuned'], width: 1.5, cells: [1.77, '–', '–', '–', 2.1], digits: 2, before: 'absent', after: 'new', marked: 4 },
    ],
    scale: PLACE,
    scores: [[6.85, 5.56, 10.79, null], [6.85, 1.77, 2.1, null]],
    front: [[1], [1]],
    answer: [
      'Das MLP ist dasselbe, nur gründlicher eingestellt und fünfmal geprüft. XGBoost liegt weiter vorn.',
      'The MLP is the same, only tuned more thoroughly and checked five times. XGBoost stays ahead.',
    ],
  },
}

const clamp = (value) => Math.min(1, Math.max(0, value))
export const ease = (t) => t * t * (3 - 2 * t)

// Where every column of a table stands, in pixels. A column that is added
// opens up as `change` runs from 0 to 1.
export const layout = (id, change, width) => {
  const weights = CASES[id].columns.map((column) => (column.width ?? 1) * (column.before === 'absent' ? ease(clamp(change * 1.8)) : 1))
  const unit = width / weights.reduce((sum, weight) => sum + weight, 0)
  let left = 0
  return weights.map((weight) => {
    const place = { left, width: weight * unit }
    left += place.width
    return place
  })
}
