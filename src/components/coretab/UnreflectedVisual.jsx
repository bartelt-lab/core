import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { CASES, ease, layout } from './UnreflectedCases'
import UnreflectedGauge from './UnreflectedGauge'
import UnreflectedSheet from './UnreflectedSheet'
import { Captions, DataNote, PaperAuthors, PaperLink, PaperMeta, Playback } from './parts'
import useRoom from './useRoom'
import useStory from './useStory'

// Laid out as a test bench: the table of a dataset under a magnifying glass,
// and beside it, over the whole height, a gauge with the scores of four models.
// Below the table stand the three traps the paper names, with every result.

// The story in milliseconds. In each scene the scores come from the scene
// before (until `enter`), the glass moves over the columns (`look`) and down the
// last of them until the table is put right (`change`).
const SCENES = [
  { id: 'taxi', begin: 0, enter: 1900, look: [250, 4900], change: [7000, 9000] },
  { id: 'duration', begin: 10700, enter: 10900, look: null, change: [11000, 13200] },
  { id: 'soil', begin: 14300, enter: 14650, look: [14300, 14750], change: [14750, 15400] },
  { id: 'houses', begin: 15500, enter: 15850, look: [15500, 16050], change: [16050, 16700] },
  { id: 'sulfur', begin: 16800, enter: 17150, look: [16800, 17250], change: [17250, 17900] },
  { id: 'gpu', begin: 18000, enter: 18350, look: [18000, 18550], change: [18550, 19500] },
  { id: 'cv', begin: 20000, enter: 20500, look: null, change: [20900, 23000] },
  { id: 'tuned', begin: 24200, enter: 24700, look: null, change: [25000, 26800] },
  { id: 'taxi', begin: 28000, enter: 28400, look: [28000, 28500], change: [28500, 29400] },
]
const STORY_MS = 29500
// A case the visitor picked plays like a scene of its own.
const TRIAL_MS = 3600
const TRIAL = { begin: 0, enter: 600, look: [300, 1500], change: [1600, 3500] }

const CAPTIONS = [
  { from: 0, text: ['Vier Modelle schätzen Trinkgeld im Taxi. LightGBM liegt vorn.', 'Four models predict the tip in a taxi. LightGBM is ahead.'] },
  { from: 3400, text: ['Doch in der Spalte „Gesamt“ steckt das Trinkgeld schon drin.', 'But the “Total” column already includes the tip.'] },
  { from: 7000, text: ['Ohne sie fallen alle, und LightGBM wird vom Ersten zum Letzten.', 'Without it all fall, and LightGBM goes from first to last.'] },
  { from: 10700, text: ['Mit der Fahrtdauer als neuer Spalte führt LightGBM wieder.', 'With the trip duration as a new column, LightGBM leads again.'] },
  { from: 14300, text: ['Andere Datensätze: Manche Werte fallen wenig, manche fast auf null.', 'Other datasets: some scores fall a little, some almost to zero.'] },
  { from: 20000, text: ['Fünfmal geprüft rückt das neuronale Netz MLP von Platz vier auf zwei.', 'Checked five times, the neural network MLP moves from fourth to second.'] },
  { from: 24200, text: ['Besser eingestellt schlägt das MLP im Mittel alle 18 veröffentlichten.', 'Better tuned, the MLP beats all 18 published models on average.'] },
  { from: 28000, text: ['Vorschlag: Datenportale bieten je Datensatz eine geprüfte Standardaufgabe an.', 'The proposal: repositories offer a reviewed default task for each dataset.'] },
].map(({ from, text }) => ({ at: from / STORY_MS, text }))

// Stands in for them under reduced motion, where the last picture is all there is.
const SUMMARY = [
  'In der Spalte „Gesamt“ steckt das Trinkgeld schon drin. Ohne sie wird LightGBM vom Ersten zum Letzten.',
  'The “Total” column already includes the tip. Without it, LightGBM goes from first to last.',
]

const clamp = (value) => Math.min(1, Math.max(0, value))
const within = (now, [start, end]) => clamp((now - start) / (end - start))

const sceneAt = ({ begin, enter, look, change }, now) => ({
  enter: ease(within(now, [begin, enter])),
  look: look ? within(now, look) : null,
  scan: look ? within(now, [look[1], change[0]]) : 0,
  change: within(now, change),
})

// The columns a glass stops at: up to the last one that tells the answer.
const stops = (id) => {
  const { columns } = CASES[id]
  const last = columns.findLastIndex(({ before, tells }) => before === 'tells' || tells)
  return columns.slice(0, last + 1)
}

const Glass = ({ x, y, opacity }) => (
  <svg viewBox="0 0 80 80" className="pointer-events-none absolute left-0 top-0 h-20 w-20" style={{ transform: `translate(${x - 32}px, ${y - 32}px)`, opacity }} aria-hidden="true">
    <path d="M52 52L73 73" className="stroke-slate-800 dark:stroke-slate-200" strokeWidth="8" strokeLinecap="round" />
    <circle cx="32" cy="32" r="26" className="fill-sky-400/20 stroke-slate-800 dark:stroke-slate-200" strokeWidth="4" />
  </svg>
)

const TRAPS = [
  { name: ['Nur einmal geprüft', 'Checked only once'], cases: ['cv'] },
  { name: ['Starke Gegner übersehen', 'Strong rivals overlooked'], cases: ['tuned'] },
  { name: ['Daten unpassend aufbereitet: bester Wert vorher → nachher', 'Data poorly prepared: best score before → after'], cases: ['taxi', 'duration', 'soil', 'houses', 'sulfur', 'gpu'] },
]
const RESULTS = {
  cv: ['Einstellungen fünfmal geprüft: MLP von Platz 4 auf 2', 'Settings checked five times: MLP from 4th to 2nd'],
  tuned: ['MLP besser eingestellt: von Platz 10,8 auf 2,1', 'MLP better tuned: from place 10.8 to 2.1'],
}

const CASE_BUTTON = 'border text-left text-[13px] leading-[1.05rem] hover:border-primary-600 hover:text-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-600 rounded-md'

// The three traps and all results. It is the one control: a click on a case
// plays it above.
const Traps = memo(({ current, onChoose, wide }) => {
  const { pick } = useLanguage()
  const best = (id, side) => {
    const value = Math.max(...CASES[id].scores[side]).toFixed(2)
    return pick(value, value.replace('.', ','))
  }
  return (
    <div className={`grid gap-x-3 gap-y-4 ${wide ? 'grid-cols-[10.25rem_10.25rem_minmax(0,1fr)]' : 'sm:grid-cols-2'}`}>
      {TRAPS.map(({ name, cases }) => (
        <div key={name[1]} role="group" aria-label={pick(name[1], name[0])} className={`flex min-w-0 flex-col gap-1 ${cases.length > 1 && !wide ? 'sm:col-span-2' : ''}`}>
          <p className={`text-xs font-bold leading-4 text-slate-950`}>{pick(name[1], name[0])}</p>
          <div className={cases.length > 1 ? 'grid grid-cols-1 gap-1 min-[380px]:grid-cols-2' : 'flex flex-1'}>
            {cases.map((id) => {
              const { button } = CASES[id]
              const chosen = id === current
              const tone = chosen ? 'border-primary-600 bg-primary-50 font-semibold text-slate-950' : 'border-slate-300 bg-white text-slate-800'
              if (!button) {
                return (
                  <button key={id} type="button" aria-pressed={chosen} onClick={() => onChoose(id)} className={`${CASE_BUTTON} ${tone} min-h-10 flex-1 px-2 py-1`}>
                    {pick(RESULTS[id][1], RESULTS[id][0])}
                  </button>
                )
              }
              return (
                <button key={id} type="button" aria-pressed={chosen} onClick={() => onChoose(id)} className={`${CASE_BUTTON} ${tone} flex h-10 items-center justify-between gap-2 px-2 lg:h-[var(--case)]`}>
                  <span className="min-w-0">{pick(button[1], button[0])}</span>
                  <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums">{best(id, 0)} → {best(id, 1)}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
})
Traps.displayName = 'Traps'

const Family = ({ tree, children }) => (
  <span className="inline-flex items-center gap-1.5">
    <span aria-hidden="true" className={tree ? 'h-3 w-3 rounded-[2px] bg-orange-600 dark:bg-orange-400' : 'h-3 w-3 rounded-full bg-violet-600 dark:bg-violet-400'} />
    {children}
  </span>
)

const UnreflectedVisual = ({ paper, idea }) => {
  const { pick } = useLanguage()
  const story = useStory(STORY_MS)
  const { ref, progress, done, still, finish, speed } = story
  const room = useRoom()
  const box = useRef(null)
  const [width, setWidth] = useState(() => (window.innerWidth >= 1024 ? 1120 : 340))
  // The case the visitor picked, the one shown before it, and its time.
  const [trial, setTrial] = useState({ id: null, from: 'taxi', time: 0 })
  const busy = trial.id !== null && trial.time < TRIAL_MS

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!busy) return undefined
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const step = Math.min(Math.max(now - last, 0), 64) * speed
      last = now
      setTrial((current) => ({ ...current, time: Math.min(TRIAL_MS, current.time + step) }))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [busy, speed])

  // Played again, the story ends on its own last picture as before.
  if (!done && trial.id) setTrial({ id: null, from: 'taxi', time: 0 })
  const choose = useCallback((id) => {
    finish()
    setTrial((current) => ({ id, from: current.id ?? 'taxi', time: still ? TRIAL_MS : 0 }))
  }, [finish, still])

  const now = progress * STORY_MS
  const index = SCENES.findLastIndex(({ begin }) => now >= begin)
  const picked = done && trial.id
  const id = picked || SCENES[index].id
  const from = picked ? trial.from : SCENES[index - 1]?.id ?? null
  const { enter, look, scan, change } = picked ? sceneAt(TRIAL, trial.time) : sceneAt(SCENES[index], now)
  const { title, origin, scale } = CASES[id]

  // On a wide screen everything fits the window: the gauge takes the whole
  // height, the rows and the buttons share what the texts leave.
  const wide = width >= 900
  const tall = Math.min(620, room + 30)
  const spare = Math.max(0, tall - 530)
  const row = wide ? Math.min(30, 20 + Math.floor(spare / 9)) : 22
  const head = wide ? 34 : 48
  const inner = width - (width >= 640 ? 48 : 32)
  const side = 348
  const sheetWidth = wide ? width - side - 44 : inner

  // The glass stops at every column on its way to the last telling one.
  const path = stops(id)
  const places = layout(id, 0, sheetWidth - 2)
  const step = look === null ? 0 : Math.min(look * path.length, path.length - 0.001)
  const column = Math.floor(step)
  const centre = (at) => places[at].left + places[at].width / 2
  const glide = ease(clamp((step - column) * 1.5))
  const glassX = path.length ? (column ? centre(column - 1) + (centre(column) - centre(column - 1)) * glide : 24 + (centre(0) - 24) * glide) : 0
  const found = look === null ? 9 : path.filter(({ before }, at) => before === 'tells' && step >= at + 0.6).length

  return (
    <article
      ref={box}
      className={`overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm ${wide ? 'grid grid-rows-[auto_auto_1fr_auto]' : 'flex flex-col'}`}
      style={wide ? { minHeight: tall, gridTemplateColumns: `minmax(0, 1fr) ${side}px`, '--case': `${26 + Math.floor(spare / 12)}px` } : undefined}
    >
      <div className={wide ? 'pl-6 pr-5 pt-2.5' : 'px-4 pt-4 sm:px-6'}>
        <PaperMeta paper={paper} />
        <h4 className="text-lg font-bold leading-snug tracking-tight text-slate-950">{paper.title}</h4>
        <PaperAuthors paper={paper} className={wide ? '!text-[13px] !leading-5' : 'mt-1'} />
        <p className={`text-[15px] font-semibold leading-5 text-slate-900 ${wide ? 'mt-1' : 'mt-3'}`}>{pick(idea[1], idea[0])}</p>
      </div>

      <div ref={ref} data-stage className={wide ? 'pl-6 pr-5 pt-2' : 'px-4 pt-4 sm:px-6'}>
        <div className={`mb-1 text-xs leading-[1.1rem] text-slate-600 ${wide ? 'flex items-baseline justify-between gap-3' : ''}`}>
          <strong className="block text-[13px] font-bold text-slate-950">{pick(title[1], title[0])}</strong>
          <span>{pick(origin[1], origin[0])}</span>
        </div>
        <div className="relative">
          <UnreflectedSheet id={id} change={change} found={found} width={sheetWidth - 2} row={row} head={head} />
          {look !== null && change < 0.3 && <Glass x={glassX} y={head + row * (1.6 + 0.9 * Math.sin(step * 2.2) + 3 * Math.sin(scan * Math.PI))} opacity={1 - change / 0.3} />}
        </div>
        <div className={`mt-2 flex text-slate-950 ${wide ? 'items-center gap-5' : 'flex-col gap-2'}`}>
          {still ? (
            <p aria-live="polite" className="min-h-[2.5rem] flex-1 text-[15px] font-medium leading-5">{pick((picked ? CASES[id].answer : SUMMARY)[1], (picked ? CASES[id].answer : SUMMARY)[0])}</p>
          ) : (
            <Captions
              story={story}
              captions={CAPTIONS}
              answer={picked && pick(CASES[id].answer[1], CASES[id].answer[0])}
              longest={pick(CASES.soil.answer[1], CASES.soil.answer[0])}
              className="min-w-0 flex-1 items-center text-[15px] font-medium leading-5"
            />
          )}
          {wide && <Playback story={story} className="w-60 shrink-0" />}
        </div>
      </div>

      <div className={`bg-slate-50 ${wide ? 'col-start-2 row-span-4 row-start-1 border-l border-slate-300 px-4 py-3' : 'mt-3 border-y border-slate-300 px-4 py-3 sm:px-6'}`}>
        <p className="text-[15px] font-bold leading-5 text-slate-950">{pick(scale.title[1], scale.title[0])}</p>
        <p className="mb-1 h-8 text-xs leading-4 text-slate-700">{pick(scale.hint[1], scale.hint[0])}</p>
        <UnreflectedGauge id={id} from={from} enter={enter} change={ease(change)} width={wide ? side - 33 : Math.min(inner, 640)} height={wide ? tall - 126 : 236} />
        <p className="mt-2 flex flex-wrap gap-x-3 text-xs leading-[1.1rem] text-slate-700">
          <Family tree>{pick('Tree models', 'Baum-Modelle')}</Family>
          <Family>{pick('Neural networks', 'Neuronale Netze')}</Family>
          <span>{pick('Hollow: before', 'Hohl: vorher')}</span>
        </p>
        {!wide && <Playback story={story} className="mt-3" />}
      </div>

      <div className={wide ? 'pl-6 pr-5 pt-2' : 'px-4 pt-4 sm:px-6'}>
        <p className="mb-0.5 text-[13px] font-bold leading-[1.15rem] text-primary-700">{pick('The paper shows three traps. Pick a case:', 'Das Paper zeigt drei Fallen. Fall ansehen:')}</p>
        <Traps current={id} onChoose={choose} wide={wide} />
      </div>

      <div className={`flex gap-4 ${wide ? 'items-end pb-2.5 pl-6 pr-5 pt-2' : 'flex-col px-4 py-4 sm:px-6'}`}>
        <DataNote
          className="flex-1"
          short={[
            'Werte auf neuen Daten: Tab. 1, 7–9. „Vorn“ und „gleichauf“ nach statistischem Test, außer bei den ersten zwei Fallen. Die Autoren würdigen Datenportale und untersuchte Studien.',
            'Scores on new data: Tables 1, 7–9. “First” and “level” follow a statistical test, except for the first two traps. The authors credit repositories and the studies they examine.',
          ]}
          more={[
            'Jeder Wert ist ein Mittel über mehrere Aufteilungen in Lern- und Testdaten, in Tab. 8 über 15. Die Knöpfe zeigen den besten der vier Werte. Taxi, Häuser und einen Datensatz zu Krankenhauskosten, bei dem gar keine Spalte übrig blieb, fanden die Autoren selbst; Schwefel, Boden und Grafikchips stammen aus Rubachev et al. (2024). Fahrtdauer: Tab. 9, mit vier weiteren Datensätzen. Fünf Prüfungen: Mittel über alle 31 Datensätze mit beiden Verfahren, von uns aus Tab. 7 berechnet. Dabei werden fünf Modelle gemittelt; auch fünf Prüfungen lösen das Problem nicht immer. TabZilla: XGBoost und MLP neu eingestellt mit 100 Versuchen, die übrigen wie veröffentlicht mit höchstens 30; TabPFN fehlt in diesem Vergleich. Abb. 3 zeigt für Schwefel leicht andere Werte als Tab. 8. Die Standardaufgabe soll ein Bezugspunkt sein, keine Pflicht. Für Fehler in Studien machen die Autoren die Datenportale nicht letztlich verantwortlich.',
            'Each score is an average over several splits into training and test data, 15 in Table 8. The buttons show the best of the four scores. The authors found taxi, houses and a dataset on hospital costs, where no column was left at all; sulfur, soil and graphics chips come from Rubachev et al. (2024). Trip duration: Table 9, with four further datasets. Five checks: average over all 31 datasets with both procedures, worked out by us from Table 7. It averages five models, and even five checks do not always solve the problem. TabZilla: XGBoost and MLP tuned anew with 100 trials, the others as published with at most 30; TabPFN is left out of this comparison. For sulfur, Figure 3 shows slightly different values than Table 8. The default task is meant as a reference, not as an obligation. The authors do not hold repositories ultimately responsible for flaws in studies.',
          ]}
        />
        <PaperLink paper={paper} className="shrink-0" />
      </div>
    </article>
  )
}

export default UnreflectedVisual
