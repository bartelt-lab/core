import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { AVERAGE, COMPETITIONS, MODELS, gapOf, grew, place, points } from './DataCentricData'
import { Captions, DataNote, PaperAuthors, PaperLink, PaperMeta, Playback } from './parts'
import useRoom from './useRoom'
import useStory from './useStory'

// Eight models on Kaggle's leaderboard, joined through three ways of preparing
// the data. The story draws the average, then walks through all ten
// competitions, which stay beside it as small charts and replay on a click.
const RISE = [0, 1900]
const DRAW = [[2700, 5700], [10500, 13300]]
const TRACE = [7000, 9600]
const TOUR = 14200
const EACH = 1080
const HOME = TOUR + COMPETITIONS.length * EACH
const STORY_MS = HOME + 900
const REPLAY = { rise: [0, 500], draw: [[600, 1900], [2100, 3200]], length: 3200 }

const CAPTIONS = [
  { from: 0, text: ['Mit gleichen Schritten für jede Tabelle führt CatBoost.', 'With the same steps for every table, CatBoost leads.'] },
  { from: 3200, text: ['Fachleute berechnen passende neue Spalten. XGBoost holt CatBoost ein.', 'Experts compute new columns for each table. XGBoost catches CatBoost.'] },
  { from: 7000, text: ['CatBoost legt weniger zu: Es bildet manche solcher Spalten selbst.', 'CatBoost gains less: it builds some such columns itself.'] },
  { from: 10400, text: ['Nutzen die Spalten auch Zeilen ohne Antwort, steigen alle acht im Mittel.', 'If the columns also use rows without an answer, all eight rise again on average.'] },
  { from: TOUR, text: ['In jedem der zehn Wettbewerbe ändert sich die Reihenfolge der Modelle.', 'In each of the ten competitions, the order of the models changes.'] },
  { from: TOUR + 3.3 * EACH, text: ['In 4 von 10 wuchs der Abstand (▲): Nicht alle kamen mit.', 'In 4 of 10 the gap grew (▲): not all models kept up.'] },
  { from: TOUR + 6.2 * EACH, text: ['Auch scheinbar feste Daten wuchsen oft über die Zeit. Anpassen kann helfen.', 'Tables that seem fixed often grew over time. Adapting to that can help.'] },
  { from: HOME - 300, text: ['Vergleiche nur mit Standardschritten geben also ein verzerrtes Bild der Modelle.', 'So comparisons with standard steps alone give a biased picture of the models.'] },
].map(({ from, text }) => ({ at: from / STORY_MS, text }))

// Stands in for them under reduced motion.
const SUMMARY = [
  'Berechnen Fachleute passende Spalten, holt XGBoost CatBoost ein, das manche solcher Spalten selbst bildet. In 4 von 10 Wettbewerben wuchs der Abstand (▲).',
  'Once experts compute fitting columns, XGBoost catches CatBoost, which builds some such columns itself. In 4 of 10 competitions the gap grew (▲).',
]
const AVERAGE_ANSWER = [
  'CatBoost liegt zuerst 11 Punkte vor XGBoost. Mit Spalten von Fachleuten ist der Vorsprung weg. ResNet bleibt zurück.',
  'CatBoost is 11 points ahead of XGBoost at first. With expert columns that lead is gone. ResNet stays behind.',
]

// The idea, with the averages of Figure 4 behind it.
const FOUND = AVERAGE.steps.map((values) => Math.round(gapOf(values)))

const HEADS = [
  [['Standard', 'Standard'], ['dieselben wenigen Schritte für jede Tabelle', 'the same few steps for every table']],
  [['Fachleute', 'Experts'], ['berechnen neue Spalten, passend zu jeder Tabelle', 'compute new columns to suit each table']],
  [['Angepasst', 'Adapted'], ['Spalten nutzen auch Zeilen ohne Antwort (in 6 von 10)', 'columns also use rows without an answer (in 6 of 10)']],
]
const UNUSED = [['Nicht genutzt', 'Not used'], ['von den Fachleuten, darum bleiben die Werte gleich', 'by the experts here, so the values stay the same']]

// Colour says what kind of model it is; the name stands at the line.
const TREE = 'text-[#dd9a10] dark:text-[#c49614]'
const NET = 'text-[#2563c9] dark:text-[#3f7fe0]'
const CATBOOST = 'text-[#b93a0a] dark:text-[#d04a16]'
const BOTH = 'text-[#a8328c] dark:text-[#d060b0]'
const COLORS = [CATBOOST, TREE, TREE, NET, NET, NET, BOTH, 'text-slate-500']
const KINDS = [
  { colors: [CATBOOST, TREE], text: ['Baummodelle', 'Tree models'] },
  { colors: [NET], text: ['Neuronale Netze', 'Neural networks'] },
  { colors: [BOTH], text: ['Mischung', 'Mix of both'] },
  { colors: ['text-slate-500'], text: ['Mehrere Modelle vereint', 'Several models combined'] },
]

const clamp = (value) => Math.min(1, Math.max(0, value))
const ease = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const part = (now, [from, to]) => clamp((now - from) / (to - from))
const mixSteps = (a, b, t) => a.map((values, step) => values.map((value, model) => mix(value, b[step][model], t)))
const signed = (value) => (value < 0 ? `−${-value}` : `+${value}`)
// The narrower the chart, the less its margins hold.
const columnsOf = (width) => {
  const wide = width >= 560
  const left = wide ? 150 : width < 300 ? 44 : 52
  const right = width - (wide ? 132 : width < 300 ? 103 : 105)
  return { wide, columns: [left, (left + right) / 2, right] }
}
const TOP_VALUE = 1.02
const LOW_VALUE = 0.14

// What the large chart shows at a moment of the story.
const storyAt = (now) => {
  if (now < TOUR) {
    const reach = part(now, DRAW[0]) + part(now, DRAW[1])
    return { view: null, steps: AVERAGE.steps, focus: AVERAGE.focus, rise: part(now, RISE), reach, trace: part(now, TRACE), settled: true }
  }
  const index = Math.floor((now - TOUR) / EACH)
  const stepsOf = (at) => (at < 0 || at >= COMPETITIONS.length ? AVERAGE.steps : COMPETITIONS[at].steps)
  const view = index < COMPETITIONS.length ? index : null
  const turned = ease(clamp((now - TOUR - index * EACH) / 460))
  return {
    view,
    steps: turned < 1 ? mixSteps(stepsOf(index - 1), stepsOf(index), turned) : stepsOf(index),
    focus: view === null ? AVERAGE.focus : COMPETITIONS[view].focus,
    rise: 1,
    reach: 2,
    trace: 0,
    settled: turned === 1,
  }
}

// Labels at their values. Those that would touch form a stack around their
// common middle.
const spread = (places, space, low, high) => {
  const stacks = []
  places.map((y, index) => ({ y, index })).sort((a, b) => a.y - b.y || a.index - b.index).forEach(({ y, index }) => {
    let stack = { middle: y, labels: [index] }
    while (stacks.length) {
      const above = stacks[stacks.length - 1]
      if (stack.middle - above.middle >= (space * (stack.labels.length + above.labels.length)) / 2) break
      stacks.pop()
      const labels = [...above.labels, ...stack.labels]
      stack = { labels, middle: labels.reduce((sum, label) => sum + places[label], 0) / labels.length }
    }
    const half = (space * (stack.labels.length - 1)) / 2
    stack.middle = Math.min(high - half, Math.max(low + half, stack.middle))
    stacks.push(stack)
  })
  const result = []
  stacks.forEach(({ middle, labels }) => labels.forEach((label, i) => { result[label] = middle + space * (i - (labels.length - 1) / 2) }))
  return result
}

const Chart = ({ width, height, shown, title, heads }) => {
  const { pick } = useLanguage()
  const { steps, focus, rise, reach, trace, settled } = shown
  const { wide, columns } = columnsOf(width)
  const [left, , right] = columns
  const y = (value) => 8 + ((TOP_VALUE - value) / (TOP_VALUE - LOW_VALUE)) * (height - 14)
  const floor = y(LOW_VALUE)
  const up = (model) => ease(clamp(rise * 1.7 - model * 0.1))
  const segment = Math.min(1, Math.floor(reach))
  const along = reach - segment
  const valueAt = (model, at) => {
    const from = Math.min(1, Math.floor(at))
    return mix(steps[from][model], steps[from + 1][model], ease(at - from))
  }
  const xAt = (at) => mix(columns[0], columns[2], at / 2)
  const pathOf = (model) => {
    const count = Math.max(1, Math.ceil(reach * 14))
    return Array.from({ length: count + 1 }, (_, i) => {
      const at = Math.min(reach, i / 14)
      return `${i ? 'L' : 'M'}${xAt(at).toFixed(1)} ${y(valueAt(model, at)).toFixed(1)}`
    }).join('')
  }
  const startsAt = MODELS.map((_, model) => mix(floor, y(steps[0][model]), up(model)))
  const space = Math.min(15, (height - 12) / MODELS.length)
  const starts = spread(startsAt, space, 8, floor - 2)
  const ends = spread(steps[2].map(y), space, 8, floor - 2)
  const middles = spread(focus.map((model) => y(steps[1][model])), 16, 10, floor - 4)
  const order = MODELS.map((_, model) => model).sort((a, b) => focus.includes(a) - focus.includes(b))
  const drawing = along > 0 && along < 1
  // Without room for names at the left, the lines in focus carry theirs along.
  const naming = !wide && reach < 1.85
  const tips = spread(focus.map((model) => (reach ? y(valueAt(model, reach)) : startsAt[model])), 16, 10, floor - 4)
  // Values on their way from one competition to the next are faint.
  const calm = settled ? 1 : 0.4
  const drawn = clamp((reach - 1.85) / 0.15) * calm
  const halo = { paintOrder: 'stroke', stroke: 'rgb(var(--bg-white))', strokeWidth: 4, strokeLinejoin: 'round' }

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="block max-w-full text-[12.5px] tabular-nums"
      role="img"
      aria-label={`${title}. ${heads.map(([name], step) => `${pick(name[1], name[0])}: ${MODELS.map((name, model) => `${name} ${place(steps[step][model])}`).join(', ')}`).join('. ')}.`}
    >
      {[0.2, 0.4, 0.6, 0.8, 1].map((value) => (
        <g key={value}>
          <line x1={26} x2={right} y1={y(value)} y2={y(value)} stroke="rgb(var(--bd-slate-200))" />
          <text x={0} y={y(value) + 4} className="fill-slate-500 text-xs" fill="rgb(var(--tx-slate-500))">{value * 100}</text>
        </g>
      ))}
      {columns.map((x, step) => <line key={step} x1={x} x2={x} y1={2} y2={floor} stroke="rgb(var(--bd-slate-200))" strokeWidth={reach >= step ? 3 : 1.5} />)}
      {order.map((model) => {
        const strong = focus.includes(model)
        const quiet = strong ? 1 : 0.5
        const text = strong ? 'rgb(var(--tx-slate-950))' : 'rgb(var(--tx-slate-600))'
        const weight = strong ? 700 : 400
        const seen = clamp(rise * 8 - model * 0.4) * calm
        return (
          <g key={model} className={COLORS[model]}>
            <g opacity={quiet}>
              {reach > 0 && <path d={pathOf(model)} fill="none" stroke="currentColor" strokeWidth={strong ? 3.5 : 1.75} strokeLinejoin="round" strokeLinecap="round" />}
              <circle cx={columns[0]} cy={startsAt[model]} r={strong ? 5 : 3.5} fill="currentColor" />
              {[1, 2].map((step) => reach >= step && <circle key={step} cx={columns[step]} cy={y(steps[step][model])} r={strong ? 5 : 3.5} fill="currentColor" />)}
              {drawing && <circle cx={xAt(reach)} cy={y(valueAt(model, reach))} r={strong ? 6 : 4} fill="currentColor" />}
            </g>
            <text x={left - 10} y={starts[model] + 4} textAnchor="end" fill={text} fontWeight={weight} opacity={seen}>
              {wide && `${MODELS[model]} `}{place(steps[0][model] * up(model))}
            </text>
            <text x={right + 10} y={ends[model] + 4} fill={text} fontWeight={weight} opacity={drawn}>
              {place(steps[2][model])} {wide ? MODELS[model] : MODELS[model].replace('Transformer', 'Transf.')}
            </text>
          </g>
        )
      })}
      {trace > 0 && trace < 1 && [0, 1].map((model) => (
        <circle key={model} cx={xAt(ease(trace))} cy={y(valueAt(model, ease(trace)))} r={9} fill="none" stroke="rgb(var(--tx-slate-900))" strokeWidth={2.5} />
      ))}
      {reach >= 1 && focus.map((model, index) => {
        const value = place(steps[1][model])
        const name = naming && reach === 1 ? ` ${MODELS[model]}` : ''
        const gain = width < 300 ? '' : `(${signed(points(steps[1][model]) - points(steps[0][model]))})`
        return (
          <g key={model} opacity={calm} fontWeight={700}>
            <rect x={columns[1] + 9} y={middles[index] - 7.5} width={(value.length + gain.length + name.length) * 7.4 + 6} height={15} rx={4} fill="rgb(var(--bg-white))" />
            <text x={columns[1] + 12} y={middles[index] + 4} fill="rgb(var(--tx-slate-950))">
              {value} <tspan fontWeight={500} fill="rgb(var(--tx-slate-700))">{gain}</tspan>{name}
            </text>
          </g>
        )
      })}
      {(drawing || (naming && !reach)) && focus.map((model, index) => (
        <text key={model} x={xAt(reach) + 10} y={tips[index] + 4} fill="rgb(var(--tx-slate-700))" fontWeight={600} opacity={reach > 1.85 ? 0 : 1} style={halo}>{reach > 0 && place(valueAt(model, reach))} {naming && MODELS[model]}</text>
      ))}
    </svg>
  )
}

// The average distance between two models under each column. It counts along,
// grey while it moves.
const Gaps = memo(({ width, gaps, counting }) => {
  const { pick } = useLanguage()
  const { wide, columns } = columnsOf(width)
  const values = gaps.split(',').map(Number)
  return (
    <div className={`relative rounded-md bg-slate-100 text-xs leading-[0.95rem] text-slate-700 ${wide ? '' : 'pt-5'}`}>
      <p className={wide ? 'w-[7.6rem] py-0.5 pl-2' : 'absolute left-2 top-1'}>{pick('Average gap between models', 'Mittlerer Abstand der Modelle')}</p>
      <div className={wide ? 'absolute inset-y-0' : 'h-6'}>
        {values.map((value, step) => (
          <span
            key={step}
            className={`absolute bottom-0 flex -translate-x-1/2 items-center whitespace-nowrap text-sm font-bold tabular-nums ${wide ? 'h-full' : 'h-6'} ${counting === step || counting === 3 ? 'text-slate-500' : 'text-slate-950'}`}
            style={{ left: columns[step] }}
          >
            {value || counting >= 0 ? value : '<1'}{step === 1 && counting < 0 && value > values[0] && ' ▲'}
          </span>
        ))}
      </div>
    </div>
  )
})

const Spark = memo(({ steps, dim }) => (
  <svg viewBox="0 0 56 28" width="50" height="25" className="shrink-0 max-[359px]:hidden" aria-hidden="true" opacity={dim ? 0.3 : 1}>
    {MODELS.map((name, model) => (
      <polyline key={name} className={COLORS[model]} points={steps.map((values, step) => `${3 + step * 25},${(26 - 24 * (values[model] - 0.18) / 0.82).toFixed(1)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    ))}
  </svg>
))

const TILE = 'flex min-w-0 items-center justify-between gap-1 rounded-lg border px-2 text-left transition-colors hover:border-primary-600'
const tileLook = (active) => (active ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600' : 'border-slate-200 bg-white')

// The control: the average or one of the ten competitions.
const Choice = memo(({ active, chosen, seen, onPick }) => {
  const { pick } = useLanguage()
  return (
    <div role="group" aria-label={pick('Choose what the chart shows', 'Wählen, was das Diagramm zeigt')} className="grid grid-cols-2 gap-1">
      <p className="col-span-2 text-xs leading-4 text-slate-600">
        {pick('Pick one for details. ▲ = gap grew in step 2', 'Anklicken für Details. ▲ = Abstand wuchs in Schritt 2')}
      </p>
      <button type="button" aria-pressed={chosen === 'average'} onClick={() => onPick('average')} className={`${TILE} ${tileLook(active === -1)} col-span-2 h-10 text-[13px] font-semibold text-slate-900 lg:h-6`}>
        {pick('Average of all ten', 'Mittel aller zehn')}
      </button>
      {COMPETITIONS.map((competition, index) => {
        const { name, topic, steps } = competition
        return (
          <button key={index} type="button" aria-pressed={chosen === index} onClick={() => onPick(index)} className={`${TILE} ${tileLook(active === index)} h-12 lg:h-[2.2rem]`}>
            <span className="min-w-0 text-xs leading-[0.95rem] text-slate-700">
              <span className="block whitespace-nowrap font-bold text-slate-900">
                {pick(name[1], name[0])}
                {grew(competition) && <><span aria-hidden="true"> ▲</span><span className="sr-only">{pick(', gap grew', ', Abstand wuchs')}</span></>}
              </span>
              <span className="block whitespace-nowrap">{pick(topic[1], topic[0])}</span>
            </span>
            <Spark steps={steps} dim={index >= seen} />
          </button>
        )
      })}
    </div>
  )
})

const Answer = ({ index }) => {
  const { pick } = useLanguage()
  if (index === 'average') return <p className={SMALL}>{pick(AVERAGE_ANSWER[1], AVERAGE_ANSWER[0])}</p>
  const { did, result } = COMPETITIONS[index]
  return (
    <p className={SMALL}>
      <strong className="font-semibold text-slate-950">{pick('Experts: ', 'Fachleute: ')}{pick(did[1], did[0])}</strong>{' '}
      {pick(result[1], result[0])}
    </p>
  )
}
// All answers on top of each other, unseen: they keep the room for the longest.
const Longest = memo(() => (
  <div className="grid">
    {COMPETITIONS.map((_, index) => <div key={index} className="col-start-1 row-start-1"><Answer index={index} /></div>)}
  </div>
))
const LONGEST = <Longest />

const Kinds = memo(() => {
  const { pick } = useLanguage()
  return (
    <ul className="flex flex-wrap gap-x-3 text-xs leading-4 text-slate-600 max-xl:w-full">
      {KINDS.map(({ colors, text }) => (
        <li key={text[1]} className="flex items-center gap-1">
          {colors.map((color) => <span key={color} aria-hidden="true" className={`h-2 w-2 rounded-full bg-current ${color}`} />)}
          {pick(text[1], text[0])}
        </li>
      ))}
    </ul>
  )
})

const NOTE = {
  short: [
    'Echte Werte aus Tabelle 13 bis 16; Mittel wie in Abbildung 4; die Abstände haben wir daraus berechnet. Jeder Wert ist ein einzelner Lauf, kleine Unterschiede können Zufall sein. Zehn nach festen Kriterien gewählte Kaggle-Wettbewerbe, nicht alle Teilnehmenden sind Fachleute.',
    'Real values from Tables 13 to 16; averages as in Figure 4; we computed the gaps from them. Each value is a single run, so small differences may be chance. Ten Kaggle competitions chosen by set criteria; not all participants are experts.',
  ],
  more: [
    'Auf Kaggle stellen Unternehmen Daten bereit und viele treten mit Vorhersagen an, hier je über 1.000. Es zählt der Stand am Ende des Wettbewerbs, mit einem Testdatensatz je Wettbewerb. Ein großer Sprung in der Rangliste kann ein kleiner Gewinn an Genauigkeit sein. Alle Modelle sind ausgiebig abgestimmt (100 Versuche, AutoGluon 10 Stunden). Die Lösungen der Fachleute belegten Platz 1 bis 15 und entstanden meist mit Baummodellen. Neue Spalten zu berechnen heißt Feature Engineering. Nutzt man dafür auch die Zeilen, für die eine Vorhersage gesucht ist, ohne ihre Antworten, ist das eine Form von Test-Time Adaptation; sie geht nur, wenn viele neue Zeilen auf einmal kommen und das Modell neu lernen kann. AutoGluon bereitet die Daten in Schritt 1 selbst auf; ohne AutoGluon wären die Abstände 13, 10 und 12. Der mittlere Abstand ist der Unterschied zweier Modelle in Punkten, gemittelt über alle Paare. Die Rangkorrelation 0,43 vergleicht Standard und Fachleute über 70 Einzelergebnisse, ohne AutoGluon; 1 hieße gleiche Folge, und auch die Höhe der Wettbewerbe spielt hinein. Die Mittelwerte allein tauschen kaum Plätze.',
    'On Kaggle, companies provide data and many people compete with predictions, here more than 1,000 each time. What counts is the ranking at the end of the competition, with one test set each. A large jump in the ranking can be a small gain in accuracy. All models are extensively tuned (100 trials, AutoGluon 10 hours). The expert solutions placed 1st to 15th and were mostly built with tree models. Computing new columns is called feature engineering. Using the rows to predict for this as well, without their answers, is a form of test-time adaptation; it needs many new rows at once and a model that can be trained again. AutoGluon prepares the data itself in step 1; without it the gaps would be 13, 10 and 12. The average gap is the difference between two models in points, averaged over all pairs. The rank correlation of 0.43 compares standard and expert preparation over 70 single results, without AutoGluon; 1 would mean the same order, and how high each competition’s results lie plays into it as well. The averages alone hardly swap places.',
  ],
}

const TEXT = 'text-base leading-[1.4rem] text-slate-900'
const SMALL = 'text-sm leading-5 text-slate-800'

const DataCentricVisual = ({ paper, idea }) => {
  const { pick } = useLanguage()
  const story = useStory(STORY_MS)
  const { ref, progress, done, still, finish, speed } = story
  const room = useRoom()
  const box = useRef(null)
  const [width, setWidth] = useState(720)
  const [beside, setBeside] = useState(() => window.innerWidth >= 1024)
  const [trial, setTrial] = useState({ chosen: null, time: REPLAY.length })
  const { chosen } = trial
  const replaying = chosen !== null && trial.time < REPLAY.length

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width))
      setBeside(window.innerWidth >= 1024)
    })
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!replaying) return undefined
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const step = Math.min(Math.max(now - last, 0), 64) * speed
      last = now
      setTrial((current) => ({ ...current, time: Math.min(REPLAY.length, current.time + step) }))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [replaying, speed])

  // Played again, the story starts from the average.
  if (!done && chosen !== null) setTrial({ chosen: null, time: REPLAY.length })
  const choose = useCallback((index) => {
    finish()
    setTrial({ chosen: index, time: still ? REPLAY.length : 0 })
  }, [finish, still])

  const answer = chosen !== null && <Answer index={chosen} />
  const now = still ? STORY_MS : progress * STORY_MS
  const told = storyAt(now)
  const picked = chosen === 'average' ? AVERAGE : COMPETITIONS[chosen]
  const shown = picked
    ? { view: chosen === 'average' ? null : chosen, steps: picked.steps, focus: picked.focus, rise: part(trial.time, REPLAY.rise), reach: part(trial.time, REPLAY.draw[0]) + part(trial.time, REPLAY.draw[1]), trace: 0, settled: true }
    : told
  const { view, steps, rise, reach } = shown
  const touring = !picked && now >= TOUR && now < HOME

  const next = Math.min(2, Math.floor(reach) + 1)
  const tip = MODELS.map((_, model) => mix(steps[next - 1][model], steps[next][model], ease(reach >= 2 ? 1 : reach - next + 1)))
  const counting = rise < 1 ? 0 : reach < 2 && reach % 1 ? next : -1
  const gaps = [0, 1, 2].slice(0, reach >= 2 ? 3 : Math.ceil(reach) + 1)
    .map((step) => Math.round(step === counting ? gapOf(step ? tip : steps[0].map((value) => value * ease(rise))) : gapOf(steps[step])))

  const where = view === null
    ? pick('Average of ten competitions', 'Mittel aus zehn Wettbewerben')
    : `${pick(COMPETITIONS[view].name[1], COMPETITIONS[view].name[0])}, ${pick(COMPETITIONS[view].topic[1], COMPETITIONS[view].topic[0])}`
  const heads = view !== null && !COMPETITIONS[view].adapted ? [HEADS[0], HEADS[1], UNUSED] : HEADS
  const { columns } = columnsOf(width)
  // Between a tablet and a laptop, lines wrap and take some of the height.
  const wrapped = width < 560 ? 92 : width < 720 ? 34 : 0
  const height = beside ? Math.min(400, Math.max(190, room - 290 - wrapped)) : 270

  return (
    <article className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-6 lg:py-2.5">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <div className="min-w-0">
          <PaperMeta paper={paper} />
          <h4 className="text-lg font-bold leading-6 text-slate-950">{paper.title}</h4>
          <PaperAuthors paper={paper} />
        </div>
        <PaperLink paper={paper} className="shrink-0 self-start max-lg:hidden lg:self-center" />
      </div>
      <p className="mt-1 border-t border-slate-200 pt-1.5 text-base font-semibold leading-6 text-slate-950">{pick(idea[1], idea[0]).slice(0, -1)}{pick(`, from ${FOUND[0]} to ${FOUND[1]} points.`, `, von ${FOUND[0]} auf ${FOUND[1]} Punkte.`)}</p>

      <div className="mt-2 grid gap-x-6 gap-y-3 lg:mt-1.5 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:gap-y-1.5">
        <div className="lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:justify-between lg:gap-1.5">
          {still ? (
            <div className={`grid ${TEXT}`}>
              <p className={`col-start-1 row-start-1 ${chosen === null || !beside ? '' : 'invisible'}`}>{pick(SUMMARY[1], SUMMARY[0])}</p>
              {beside && <div aria-hidden="true" className="invisible col-start-1 row-start-1">{LONGEST}</div>}
              {beside && <div aria-live="polite" className="col-start-1 row-start-1">{answer}</div>}
            </div>
          ) : (
            <Captions story={story} captions={CAPTIONS} answer={beside && answer} longest={beside && LONGEST} className={TEXT} />
          )}
          {beside && <Choice active={view ?? -1} chosen={chosen} seen={touring ? view + 1 : now < TOUR ? 0 : COMPETITIONS.length} onPick={choose} />}
        </div>

        <div ref={ref} data-stage className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div ref={box}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <p className="text-sm font-bold leading-5 text-slate-950">{where}</p>
              <Kinds />
            </div>
            <p className="text-xs leading-4 text-slate-600">
              {pick('Higher is better: 80 means ahead of 80% of the participants in Kaggle’s final ranking.', 'Höher ist besser: 80 heißt vor 80 % der Teilnehmenden in Kaggles Endrangliste.')}
            </p>
            <div className="relative mt-1 h-6 sm:h-[3.1rem]">
              {heads.map(([name, about], step) => (
                <div key={step} className="absolute top-0 -translate-x-1/2 text-center" style={{ left: columns[step], width: columns[1] - columns[0] - 6 }}>
                  <p className={`flex justify-center whitespace-nowrap text-xs font-bold leading-4 sm:text-[13px] ${reach > step - 1 ? 'text-slate-950' : 'text-slate-500'}`}>{width >= 300 && `${step + 1}. `}{pick(name[1], name[0])}</p>
                  <p className="text-balance text-xs leading-4 text-slate-600 max-sm:hidden">{pick(about[1], about[0])}</p>
                </div>
              ))}
            </div>
            <Chart width={width} height={height} shown={shown} title={where} heads={heads} />
            <Gaps width={width} gaps={gaps.join()} counting={shown.settled ? counting : 3} />
          </div>
        </div>

        {/* Stacked, the answer stands with the buttons: up at the captions it would
            be off the screen. */}
        {!beside && (
          <div className="grid">
            <div aria-hidden="true" className="invisible col-start-1 row-start-1">{LONGEST}</div>
            <div aria-live="polite" className="col-start-1 row-start-1 self-end">{answer}</div>
          </div>
        )}
        {!beside && <Choice active={view ?? -1} chosen={chosen} seen={touring ? view + 1 : now < TOUR ? 0 : COMPETITIONS.length} onPick={choose} />}
        <Playback story={story} className="lg:col-start-2 lg:row-start-2 lg:self-start" />
        <DataNote {...NOTE} className="lg:col-start-1 lg:row-start-2" />
        <PaperLink paper={paper} className="justify-self-start lg:hidden" />
      </div>
    </article>
  )
}

export default DataCentricVisual
