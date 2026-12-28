import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { FaCheck, FaRedo, FaTimes } from 'react-icons/fa'
import { useLanguage } from '../../i18n/useLanguage'
import { Captions, DataNote, PaperAuthors, PaperLink, PaperMeta, Playback } from './parts'
import useRoom from './useRoom'
import useStory from './useStory'

const DATASETS = 51
const TILES = 544
const TESTED = 282

// The paper's three main comparisons. `left` is the property that passed every
// check (Table 1). `picks` are right predictions out of 51 with their 95 percent
// interval: sign accuracy times 51 in Tables 10 to 12, always a whole number.
// In this order: the majority baseline, controls and all meta-features (282),
// the property left alone.
const COMPARISONS = [
  {
    name: ['Foundation-Modelle (vortrainiert) vs. andere', 'Foundation models (pretrained) vs. others'],
    left: ['Übrig: wie ungleich die Vielfalt der Werte auf die Spalten verteilt ist', 'Remains: how unevenly the variety of values is spread over the columns'],
    picks: [[40, 34, 45], [38, 32, 44], [39, 33, 45]],
    verdict: ['Hilft hier nicht bei der Wahl', 'Does not help to pick here'],
  },
  {
    name: ['TabICLv2 vs. TabPFN-2.6', 'TabICLv2 vs. TabPFN-2.6'],
    left: ['Übrig: wie gut sich Spalten typischerweise auseinander vorhersagen lassen', 'Remains: how well columns can typically be predicted from each other'],
    picks: [[26, 19, 33], [23, 16, 30], [39, 33, 45]],
    verdict: ['Hilft hier bei der Wahl', 'Helps to pick here'],
    helps: true,
  },
  {
    name: ['Neuronale Netze vs. Baummodelle', 'Neural networks vs. tree models'],
    left: ['Keine Eigenschaft übrig', 'No property remains'],
    picks: [[28, 21, 35], [25, 18, 32]],
    verdict: ['Nichts übrig, das helfen könnte', 'Nothing remains that could help'],
  },
]
const WAYS = [
  ['Der häufigere Sieger', 'The usual winner'],
  ['Alle 282 Eigenschaften', 'All 282 properties'],
  ['Die übrige Eigenschaft', 'The remaining property'],
]

// Which check takes which tile (Figure 1: 544, 492, 282, 2). The paper gives the
// numbers, not the places, so the tiles are shuffled, the same way every time.
// By rank in the shuffled order: 0 and 1 are the two properties left, up to 28
// the others that Tables 4 to 6 list with p < 0.05, ten for each comparison.
// Rank 1 (attr_conc.median) is on two of these lists.
const LISTED = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 10, 11, 12, 13, 14, 15, 16, 17, 18], [19, 20, 21, 22, 23, 24, 25, 26, 27, 28]]
const RANKS = (() => {
  const ranks = Array.from({ length: TILES }, (_, index) => index)
  let seed = 7
  for (let i = TILES - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647
    const j = seed % (i + 1)
    ;[ranks[i], ranks[j]] = [ranks[j], ranks[i]]
  }
  return ranks
})()

// When what happens, in milliseconds: the story, and the replay of a single
// comparison, which begins with the 282 properties that are tested.
const STORY = {
  length: 22500,
  wave: [0, 3000],
  sweeps: [[3500, 5200], [5600, 7300], [11300, 13000]],
  light: [7700, 9900],
  checks: 13500,
  fly: [14000, 15000],
  picks: [15200, 17200, 19200],
}
const REPLAY = {
  length: 7600,
  wave: [-900, -500],
  sweeps: [[-3, -2], [-2, -1], [2300, 3900]],
  light: [300, 1500],
  checks: 4200,
  fly: [4500, 5300],
  picks: [5400, 5400, 5400],
}
const PICK_MS = 600

const CAPTIONS = [
  { at: 0, text: ['Welches Modell schneidet auf einer neuen Tabelle besser ab? Um Hinweise zu finden, berechneten die Autoren 544 Eigenschaften von 51 Datensätzen.', 'Which model will do better on a new table? Looking for clues, the authors calculated 544 properties of 51 datasets.'] },
  { at: 3700, text: ['Zuerst fallen Eigenschaften weg, die für zu viele Datensätze fehlen oder kaum variieren. Dann Beinahe-Kopien anderer.', 'First go the properties that are missing for too many datasets or hardly vary. Then near-copies of others.'] },
  { at: 7600, text: ['Einzeln getestet scheinen manche damit zusammenzuhängen, welches Modell besser ist: Sie leuchten. Aber bei 282 Tests je Vergleich würden rund 14 auch rein zufällig leuchten.', 'Tested one by one, some seem linked to which model does better: they light up. But with 282 tests per comparison, about 14 would light up by pure chance.'] },
  { at: 11400, text: ['Ein strenger Test berücksichtigt das. Nur zwei Eigenschaften bleiben, und beide bestehen auch zwei weitere Prüfungen.', 'A strict test takes that into account. Only two properties remain, and both also pass two further checks.'] },
  { at: 14900, text: ['Hilft das, auf einem noch nicht gesehenen Datensatz das bessere Modell zu wählen? Im ersten Vergleich nicht: 39 statt 40 richtige Tipps.', 'Does that help to pick the better model on a dataset not seen before? Not in the first comparison: 39 right picks instead of 40.'] },
  { at: 19000, text: ['Nur zwischen den Foundation-Modellen TabICLv2 und TabPFN-2.6 hilft es: 39 statt 26 richtige Tipps. Warum so wenig standhält, lässt das Paper offen: Vielleicht sind Datensätze zu verschieden, vielleicht sind 51 zu wenige.', 'Only between the foundation models TabICLv2 and TabPFN-2.6 does it help: 39 right picks instead of 26. The paper leaves open why so little holds up: datasets may differ too much, or 51 may be too few.'] },
].map(({ at, text }) => ({ at: at / STORY.length, text }))

const ANSWERS = [
  {
    title: ['Eine Eigenschaft besteht den strengen Test, hilft aber nicht bei der Wahl.', 'One property passes the strict test, but does not help to pick.'],
    text: ['Foundation-Modelle sind vortrainiert und werden nicht für jede Tabelle neu trainiert. Die Eigenschaft liegt 39-mal richtig, der häufigere Sieger 40-mal. Nur die Größe des Abstands sagt sie etwas besser voraus.', 'Foundation models come pretrained and are not trained anew for each table. The property is right 39 times, the usual winner 40 times. It only predicts the size of the gap a little better.'],
  },
  {
    title: ['Eine Eigenschaft besteht den strengen Test und hilft: 39 statt 26 richtige Tipps.', 'One property passes the strict test and helps: 39 right picks instead of 26.'],
    text: ['Vermutung der Autoren, gestützt durch Versuche mit künstlichen Daten: Ähnliche Spalten nützen TabICLv2, unabhängige TabPFN-2.6. Aber die Spannen sind breit, und die Eigenschaft wurde auf denselben 51 Datensätzen ausgewählt.', 'The authors suspect, supported by tests on artificial data: similar columns favor TabICLv2, independent ones TabPFN-2.6. But the ranges are wide, and the property was chosen on the same 51 datasets.'],
  },
  {
    title: ['Keine Eigenschaft besteht den strengen Test.', 'No property passes the strict test.'],
    text: ['Einzeln getestet leuchten einige, übrig bleibt keine. Auch alle 282 zusammen helfen nicht: 25 richtige Tipps, der häufigere Sieger kommt auf 28.', 'Some light up when tested alone, but none remains. All 282 together do not help either: 25 right picks, while the usual winner gets 28.'],
  },
]

const clamp = (value) => Math.min(1, Math.max(0, value))
const ease = (value) => value * value * (3 - 2 * value)
const share = (now, [from, to]) => clamp((now - from) / (to - from))

const layoutFor = (width, height, band) => {
  const columns = width >= 640 ? 34 : 16
  const rows = TILES / columns
  return { width, height, band, columns, rows, cell: width / columns, line: (height - band) / rows }
}

// The tiles of the field with what happens to each under a plan. `chosen` is the
// comparison replayed on its own, null for all three together as in Figure 1:
// there, a property stays when it passes for at least one of them.
const planFor = (plan, chosen, columns) => {
  const rows = TILES / columns
  const listed = chosen === null ? LISTED.flat() : LISTED[chosen]
  const stays = (rank) => rank < 2 && (chosen === null || rank === chosen)
  return RANKS.map((rank, index) => {
    const x = (index % columns) / (columns - 1)
    const y = Math.floor(index / columns) / (rows - 1)
    const sweep = plan.sweeps[rank < TESTED ? 2 : rank < 492 ? 1 : 0]
    return {
      index,
      rank,
      born: plan.wave[0] + ((x * 2 + y) / 3) * (plan.wave[1] - plan.wave[0] - 400),
      lit: listed.includes(rank) ? plan.light[0] + ((rank * 11) % 29) / 29 * (plan.light[1] - plan.light[0] - 300) : Infinity,
      gone: stays(rank) ? Infinity : sweep[0] + x * (sweep[1] - sweep[0]),
    }
  })
}
const PLANS = {}
const tilesOf = (chosen, columns) => {
  const key = `${chosen}/${columns}`
  PLANS[key] ??= planFor(chosen === null ? STORY : REPLAY, chosen, columns)
  return PLANS[key]
}

const rect = (x, y, w, h) => `M${(x - w / 2).toFixed(1)} ${(y - h / 2).toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z`

const Slots = memo(({ width, height, band, columns, rows }) => {
  const cell = width / columns
  const line = (height - band) / rows
  const d = Array.from({ length: TILES }, (_, i) => rect(cell * ((i % columns) + 0.5), band + line * (Math.floor(i / columns) + 0.5), cell - 3, line - 3)).join('')
  return <path d={d} className="fill-slate-200/60 dark:fill-slate-800/70" />
})
Slots.displayName = 'Slots'

// The field of tiles at one moment. All tiles of a colour are one path, so a
// frame costs three elements and not 544.
const Field = ({ plan, tiles, now, layout, targets }) => {
  const { pick } = useLanguage()
  const { width, height, band, columns, rows, cell, line } = layout
  const flight = ease(share(now, plan.fly))
  const plain = []
  const lit = []
  for (const { index, rank, born, lit: litAt, gone } of tiles) {
    const fall = clamp((now - gone) / 500)
    if (fall === 1) continue
    const size = 0.3 + 0.7 * ease(clamp((now - born) / 400))
    const glow = clamp((now - litAt) / 300)
    const pop = 0.75 * glow * (1 + 0.5 * Math.sin(Math.PI * glow))
    let x = cell * ((index % columns) + 0.5)
    let y = band + line * (Math.floor(index / columns) + 0.5) + fall * fall * 34
    let w = Math.max(1, (cell - 5 + 4 * pop) * size * (1 - fall))
    let h = Math.max(1, (line - 5 + 4 * pop) * size * (1 - fall))
    const target = gone === Infinity && targets[rank]
    if (target) {
      // Two more checks: both tiles swell once for each, then go to their place.
      const check = clamp((now - plan.checks + 500) / 900)
      const swell = check < 1 ? 1 + 0.35 * Math.abs(Math.sin(2 * Math.PI * check)) : 1
      w = (w + (target.w - w) * flight) * swell
      h = (h + (target.h - h) * flight) * swell
      x += (target.x - x) * flight
      y += (target.y - y) * flight - Math.sin(Math.PI * flight) * 16
    }
    (glow > 0 ? lit : plain).push(rect(x, y, w, h))
  }
  const sweep = plan.sweeps.find(([from, to]) => now > from && now < to)
  const line0 = sweep ? share(now, sweep) * width : 0
  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={pick(
        'A field of 544 tiles, one per dataset property. Check by check they fall away, until two are left.',
        'Ein Feld aus 544 Kacheln, eine je Eigenschaft eines Datensatzes. Prüfung für Prüfung fallen sie weg, bis zwei übrig sind.',
      )}
      className="pointer-events-none absolute left-0 top-0 [overflow-x:visible] [overflow-y:clip]"
    >
      <g opacity={1 - flight}><Slots width={width} height={height} band={band} columns={columns} rows={rows} /></g>
      <path d={plain.join('')} className="fill-slate-400 dark:fill-slate-500" />
      <path d={lit.join('')} className="fill-violet-600 dark:fill-violet-400" />
      {sweep && <rect x={line0 - 2} y={band - 4} width={4} height={height - band + 8} rx={2} className="fill-slate-700 dark:fill-slate-200" />}
    </svg>
  )
}

const STEPS = [
  ['Eigenschaften berechnet', 'properties calculated'],
  ['oft genug berechenbar, nicht fast konstant', 'computable often enough, not near constant'],
  ['ohne Beinahe-Kopien', 'without near-copies'],
  ['bestehen den strengen Test gegen Zufall', 'pass the strict test against chance'],
  ['bestehen zwei weitere Prüfungen', 'pass two further checks'],
]

// How many are left after each check, counting along while it runs.
const Ledger = memo(({ counts: joined, active, counting }) => {
  const { pick } = useLanguage()
  const counts = joined.split(',')
  return (
    <ol className="grid grid-cols-5 gap-x-2 lg:gap-x-4">
      {STEPS.map((label, step) => (
        <li key={step} className={`relative border-t-[3px] pt-1 transition-colors lg:flex lg:items-start lg:gap-2 ${step === active ? 'border-violet-600 dark:border-violet-400' : 'border-slate-300'}`}>
          <span className={`block font-heading text-xl font-bold leading-7 tabular-nums lg:min-w-[2.6rem] lg:text-2xl ${step === active && counting ? 'text-slate-600' : 'text-slate-950'}`}>
            {counts[step] ?? <span className="text-slate-500">·</span>}
          </span>
          {/* On a phone only the label of the current check, over the whole width. */}
          <span
            className={`text-xs leading-[1rem] text-slate-700 max-sm:absolute max-sm:top-9 max-sm:w-[62vw] ${step === active ? '' : 'max-sm:hidden'} ${step > 2 ? 'max-sm:right-0 max-sm:text-right' : step === 2 ? 'max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:text-center' : 'max-sm:left-0'}`}
          >
            {pick(label[1], label[0])}
          </span>
        </li>
      ))}
    </ol>
  )
})
Ledger.displayName = 'Ledger'

const UNITS = (count) => Array.from({ length: count }, (_, i) => `M${i + 0.1} 0h.8v1h-.8z`).join('')
const ALL_UNITS = UNITS(DATASETS)

// Right picks out of 51 datasets, one unit each; -1 while its turn has not come.
// The dark mark is the count of the simple rule, the thin line below the 95
// percent interval. Without `picks` there is nothing to try.
const Picks = memo(({ way, count, picks, simple, tall }) => {
  const { pick } = useLanguage()
  const [final, low, high] = picks ?? []
  const done = count === final
  const at = (value) => `${(value / DATASETS) * 100}%`
  const right = (value) => pick(`${value} of ${DATASETS} right`, `${value} von ${DATASETS} richtig`)
  return (
    <div>
      <p className="flex items-baseline justify-between gap-2 text-[13px] leading-[1.05rem] text-slate-800">
        <span>{pick(WAYS[way][1], WAYS[way][0])}</span>
        {/* The widest text keeps the room, so that no line breaks anew. */}
        <span className={`grid shrink-0 text-right tabular-nums ${done ? 'font-bold text-slate-950' : 'text-slate-600'}`}>
          <span className="col-start-1 row-start-1">{!picks ? pick('none', 'keine') : count >= 0 ? right(count) : '\u00a0'}</span>
          {picks && <span className="invisible col-start-1 row-start-1 font-bold" aria-hidden="true">{right(final)}</span>}
        </span>
      </p>
      <div className={`relative mt-0.5 ${tall ? 'h-3.5' : 'h-2.5'} ${picks ? '' : 'border border-dashed border-slate-400'}`} aria-hidden="true">
        {picks && (
          <svg viewBox={`0 0 ${DATASETS} 1`} preserveAspectRatio="none" className="absolute h-full w-full">
            <path d={ALL_UNITS} className="fill-slate-200 dark:fill-slate-700" />
            <path d={UNITS(Math.max(count, 0))} className={way === 2 ? 'fill-violet-600 dark:fill-violet-400' : 'fill-slate-500 dark:fill-slate-400'} />
          </svg>
        )}
        {picks && way > 0 && count >= 0 && <span className="absolute -inset-y-0.5 w-0.5 -translate-x-1/2 bg-slate-950 dark:bg-[#fff]" style={{ left: at(simple) }} />}
      </div>
      <div className={`relative mt-[3px] h-[5px] transition-opacity motion-reduce:transition-none ${done && picks ? '' : 'opacity-0'}`} aria-hidden="true">
        {picks && (
          <span className="absolute inset-y-0 border-x-2 border-slate-400" style={{ left: at(low), width: at(high - low) }}>
            <span className="absolute inset-x-0 top-1/2 h-px bg-slate-500" />
          </span>
        )}
      </div>
    </div>
  )
})
Picks.displayName = 'Picks'

// One comparison: its head replays it, below stands what is left of the 544 and
// what that is good for. While another one is replayed it is `waiting`. `first` to `third` are the right picks so far.
const Comparison = memo(({ index, chosen, waiting, landed, first, second, third, body, tall, onReplay, marker }) => {
  const { pick } = useLanguage()
  const { name, left, picks, verdict, helps } = COMPARISONS[index]
  const counts = [first, second, third]
  const over = picks.every(([final], way) => counts[way] === final)
  return (
    <li className="relative flex min-w-0 flex-col">
      <span className={`absolute inset-0 rounded-lg border bg-white ${chosen ? 'border-slate-500' : 'border-slate-200'}`} style={{ opacity: body }} aria-hidden="true" />
      <button
        type="button"
        aria-pressed={chosen}
        onClick={() => onReplay(index)}
        className={`group relative flex min-h-[2.5rem] w-full items-center justify-between gap-1.5 rounded-t-lg px-3 text-left text-sm font-bold leading-[1.1rem] ${waiting ? 'text-slate-500' : 'text-slate-950'} transition hover:text-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-600 lg:min-h-[2.1rem]`}
      >
        <span className="min-w-0">
          {pick(name[1], name[0])}
          <span className="sr-only">{pick(', replay', ', noch einmal zeigen')}</span>
        </span>
        <FaRedo className="h-3 w-3 shrink-0 text-primary-700 transition-transform group-hover:rotate-45 motion-reduce:transition-none" aria-hidden="true" />
      </button>
      <div
        className="relative flex flex-1 flex-col justify-between gap-1.5 px-3 pb-2 sm:max-lg:grid sm:max-lg:grid-cols-[2fr_3fr] sm:max-lg:gap-x-6 lg:gap-1 lg:pb-1.5"
        style={{ opacity: body }}
      >
        <p className="flex items-start gap-2 text-[13px] leading-[1.05rem] text-slate-700 lg:min-h-[2.1rem]">
          <span
            ref={marker}
            data-place={index}
            aria-hidden="true"
            className={`mt-[3px] h-[11px] w-5 shrink-0 ${picks.length < 3 ? 'border-2 border-dashed border-slate-400' : landed ? 'bg-violet-600 dark:bg-violet-400' : ''}`}
          />
          {pick(left[1], left[0])}
        </p>
        <div className="flex flex-1 flex-col justify-evenly gap-1 sm:max-lg:row-span-2 lg:gap-0">
          {WAYS.map((_, way) => <Picks key={way} way={way} count={counts[way]} picks={picks[way]} simple={picks[0][0]} tall={tall} />)}
        </div>
        <p className={`flex items-center gap-1.5 text-[13px] font-bold leading-[1.1rem] text-slate-950 transition-opacity motion-reduce:transition-none ${over ? '' : 'opacity-0'}`}>
          {helps ? <FaCheck className="h-3 w-3 shrink-0" aria-hidden="true" /> : <FaTimes className="h-3 w-3 shrink-0" aria-hidden="true" />}
          {pick(verdict[1], verdict[0])}
        </p>
      </div>
    </li>
  )
})
Comparison.displayName = 'Comparison'

const Answer = ({ index }) => {
  const { pick } = useLanguage()
  const { title, text } = ANSWERS[index]
  return (
    <>
      <strong className="block font-bold text-slate-950">{pick(title[1], title[0])}</strong>
      {pick(text[1], text[0])}
    </>
  )
}

// All three on top of each other: they keep the height the longest needs.
const LONGEST = (
  <div className="grid">
    {ANSWERS.map((_, index) => <p key={index} className="col-start-1 row-start-1"><Answer index={index} /></p>)}
  </div>
)

// From this width on the comparisons stand side by side and all fits the window.
const BESIDE = '(min-width: 1024px)'
const TEXT = 'text-[15px] font-medium leading-[1.35rem] text-slate-800'
const BAND = 40
// Stacked, the field is no taller than what a phone shows below the caption, and
// its legend takes more lines. A replay fills the whole of it, because the
// comparison chosen may be the lowest.
const BAND_STACKED = 60
const FIELD_STACKED = 420

// One large field over the whole width. It empties check by check, and in its
// place appear the three comparisons, each with the property that is left.
const MetaFeaturesVisual = ({ paper }) => {
  const { pick } = useLanguage()
  const story = useStory(STORY.length)
  const { ref, progress, done, still, finish, speed } = story
  const room = useRoom()
  const box = useRef(null)
  const markers = useRef([])
  const [wide, setWide] = useState(() => window.matchMedia(BESIDE).matches)
  const [size, setSize] = useState({ width: 1000, height: 260, targets: [] })
  const [trial, setTrial] = useState({ chosen: null, time: REPLAY.length })
  const { chosen } = trial
  const replaying = chosen !== null && trial.time < REPLAY.length

  useEffect(() => {
    const media = window.matchMedia(BESIDE)
    const follow = () => setWide(media.matches)
    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [])

  // How large the field is, and where the two tiles that are left belong.
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const outer = box.current.getBoundingClientRect()
      setSize({
        width: Math.round(outer.width),
        height: Math.round(outer.height),
        targets: markers.current.slice(0, 2).map((element) => {
          const inner = element.getBoundingClientRect()
          return { x: inner.left - outer.left + inner.width / 2, y: inner.top - outer.top + inner.height / 2, w: inner.width, h: inner.height }
        }),
      })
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

  // Played again, the story is about all three.
  if (!done && chosen !== null) setTrial({ chosen: null, time: REPLAY.length })
  const replay = useCallback((index) => {
    finish()
    setTrial({ chosen: index, time: still ? REPLAY.length : 0 })
  }, [finish, still])
  const setMarker = useCallback((element) => {
    if (element) markers.current[Number(element.dataset.place)] = element
  }, [])

  const plan = chosen === null ? STORY : REPLAY
  const now = chosen === null ? (still ? STORY.length : progress * STORY.length) : trial.time
  const band = wide ? BAND : BAND_STACKED
  const layout = layoutFor(size.width, wide || chosen !== null ? size.height : Math.min(size.height, FIELD_STACKED), band)
  const tiles = tilesOf(chosen, layout.columns)
  const arrived = ease(clamp((now - plan.fly[0] - 300) / 600))
  const landed = now >= plan.fly[1]

  const left = tiles.filter((tile) => tile.gone > now).length
  const step = plan.sweeps.filter(([from]) => now >= from).length + (now >= plan.checks ? 1 : 0)
  const sweeping = plan.sweeps.some(([from, to]) => now > from && now < to + 500)
  const counts = [
    step ? TILES : tiles.filter((tile) => now >= tile.born + 200).length,
    step === 1 ? left : 492,
    step === 2 ? left : TESTED,
    left,
    left,
  ].slice(0, step + 1)

  const picksOf = (index, way) => {
    const values = COMPARISONS[index].picks[way]
    if (!values) return -1
    if (chosen !== null && chosen !== index) return values[0]
    if (now < plan.picks[index] + way * PICK_MS) return -1
    return Math.round(values[0] * clamp((now - plan.picks[index] - way * PICK_MS) / PICK_MS))
  }
  const lighting = now >= plan.light[0]

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:py-2">
        <div className="min-w-0">
          <PaperMeta paper={paper} />
          <h4 className="text-xl font-bold leading-snug text-slate-950">{paper.title}</h4>
          <PaperAuthors paper={paper} />
        </div>
        <PaperLink paper={paper} className="shrink-0 self-start lg:self-end" />
      </div>

      <div ref={ref} data-stage className="flex flex-col">
        <div className="border-y border-slate-200 bg-slate-50 px-4 py-2.5 max-lg:order-last sm:px-6 lg:py-2">
          <div className="max-sm:pb-9"><Ledger counts={counts.join()} active={step} counting={now < plan.wave[1] || sweeping} /></div>
          <div ref={box} className="relative mt-2" style={wide ? { height: Math.min(420, Math.max(226, room - 272)) } : undefined}>
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center text-[13px] leading-[1.05rem] text-slate-700" style={{ height: band - 6, opacity: chosen !== null && wide ? 0 : clamp(1 - 2.5 * arrived) }}>
              <p aria-hidden={arrived > 0.5}>
                {lighting
                  ? pick('Lit: seems linked to which model does better when tested alone.', 'Leuchtend: scheint einzeln getestet damit zusammenzuhängen, welches Modell besser ist.')
                  : pick('Each tile is one property of a dataset, such as its size or how alike its columns are.', 'Jede Kachel ist eine Eigenschaft eines Datensatzes, etwa seine Größe oder wie ähnlich sich seine Spalten sind.')}
              </p>
            </div>
            <ul className="grid h-full gap-2.5 lg:grid-cols-3 lg:gap-4" inert={!done && arrived < 0.5} style={{ opacity: chosen !== null && wide ? 1 : arrived }}>
              {COMPARISONS.map((_, index) => (
                <Comparison
                  key={index}
                  index={index}
                  chosen={chosen === index}
                  waiting={chosen !== null && chosen !== index && !landed}
                  landed={landed}
                  first={picksOf(index, 0)}
                  second={picksOf(index, 1)}
                  third={picksOf(index, 2)}
                  body={arrived}
                  tall={size.height > 300}
                  onReplay={replay}
                  marker={setMarker}
                />
              ))}
            </ul>
            {!landed && <Field plan={plan} tiles={tiles} now={now} layout={layout} targets={size.targets} />}
          </div>
        </div>

        <div className="grid gap-x-10 gap-y-3 px-4 py-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:py-2">
          <div className="min-w-0">
            {still ? (
              // Nothing moves: the sentences at once, on a wide screen the last,
              // and the answer in their place.
              <div className={`grid ${TEXT}`}>
                <div className={`col-start-1 row-start-1 space-y-2 ${chosen === null ? '' : 'invisible'}`}>
                  {(wide ? CAPTIONS.slice(-1) : CAPTIONS).map(({ at, text }) => <p key={at}>{pick(text[1], text[0])}</p>)}
                </div>
                <div aria-hidden="true" className="invisible col-start-1 row-start-1">{LONGEST}</div>
                <div aria-live="polite" className="col-start-1 row-start-1">{chosen !== null && <Answer index={chosen} />}</div>
              </div>
            ) : (
              <Captions story={story} captions={CAPTIONS} answer={chosen !== null && <Answer index={chosen} />} longest={LONGEST} className={TEXT} />
            )}
            <p className={`mt-1 text-sm font-bold leading-5 text-primary-700 transition-opacity lg:text-right ${done ? '' : 'opacity-0'}`}>
              {pick('Click a comparison to replay it alone.', 'Vergleich anklicken, um ihn einzeln zu sehen.')}
            </p>
          </div>
          <div>
            <Playback story={story} />
            {wide && <Note className="mt-1.5" />}
          </div>
        </div>
      </div>
      {!wide && <Note className="px-4 py-3 sm:px-6" />}
    </article>
  )
}

const Note = ({ className }) => (
  <DataNote
    className={className}
    short={[
      'Echte Zahlen (Abb. 1, Tab. 4–6 und 10–12), Plätze der Kacheln erfunden. Dünne Linien: 95-%-Spannen. Marken im Balken: häufigerer Sieger.',
      'Real numbers (Figure 1, Tables 4–6 and 10–12); places of the tiles made up. Thin lines: 95% ranges. Marks in the bars: the usual winner.',
    ]}
    more={[
      'Die 51 Datensätze stammen aus dem Benchmark TabArena. Es leuchten die 29 Eigenschaften, die die Tabellen 4 bis 6 mit p unter 0,05 nennen, höchstens zehn je Vergleich; es können mehr sein. „Rund 14“ sind 5 Prozent von 282, eigene Rechnung für den Fall, dass keine Eigenschaft eine Rolle spielt. Besser heißt: im Mittel kleinerer Fehler; in einer Gruppe tritt an, wer auf Validierungsdaten vorn lag. Für die Tipps lernte ein Modell jeweils aus 50 Datensätzen und sagte den 51. voraus; der häufigere Sieger ist die Seite, die auf diesen 50 öfter besser war. Die übrigen Eigenschaften waren aber auf allen ausgewählt worden, der Test ist also nicht ganz unabhängig. Fünf Grundeigenschaften wie die Größe allein ergaben 41, 23 und 24 richtige Tipps. Den Abstand zwischen Foundation-Modellen und anderen sagte die übrige Eigenschaft mit einem Fehler von 0,217 voraus, der mittlere Abstand allein mit 0,241. Abbildung 2 des Papers zeigt einige Zahlen um ein bis zwei Datensätze anders als die Tabellen.',
      'The 51 datasets are those of the TabArena benchmark. Lit are the 29 properties that Tables 4 to 6 list with p below 0.05, at most ten per comparison; there may be more. “About 14” is 5 percent of 282, our own calculation for the case that no property matters. Better means a lower error on average; a group is represented by the member that did best on validation data. For the picks, a model learned from 50 datasets at a time and predicted the 51st; the usual winner is the side that did better more often on those 50. The remaining properties had been chosen on all of them, so the test is not fully independent. Five basic properties such as size alone gave 41, 23 and 24 right picks. The remaining property predicted the gap between foundation models and others with an error of 0.217, the average gap alone with 0.241. Figure 2 of the paper shows some counts one or two datasets off the tables.',
    ]}
  />
)

export default MetaFeaturesVisual
