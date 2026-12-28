import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { CALCULATIONS, FLATS, LIMIT, NEW_ROWS, TREES } from './TabPrepExample'
import TabPrepPlot from './TabPrepPlot'
import { Captions, DataNote, PaperAuthors, PaperLink, PaperMeta, Playback } from './parts'
import useRoom from './useRoom'
import useStory from './useStory'

// Laid out as a spreadsheet that grows a column. A tree learns from the same
// made-up flats without a new column and with each of four; all trees and
// counts are worked out in TabPrepExample.js. Below it stands what the paper
// measured on real data.
const NAMES = Object.keys(CALCULATIONS)
const NONE = TREES.none
const BEST = TREES.divide

// The story in milliseconds. Each act turns the picture towards a column
// (`turn` long, nothing for the first) and then grows its tree from `grow` on.
// It ends on the division again.
const ACTS = [
  { name: 'none', begin: 0, turn: 0, grow: 700, ready: 5400 },
  { name: 'divide', begin: 6700, turn: 3000, grow: 10200, ready: 11000 },
  { name: 'times', begin: 13200, turn: 800, grow: 14000, ready: 14600 },
  { name: 'minus', begin: 14900, turn: 800, grow: 15700, ready: 16300 },
  { name: 'plus', begin: 16600, turn: 800, grow: 17400, ready: 18000 },
  { name: 'divide', begin: 18400, turn: 800, grow: 19200, ready: 19500 },
]
const KINDS_AT = 18400
const GAP_AT = 21900
const STORY_MS = 25000
const TRIAL_MS = 3000

// Figure 12 of the paper: how often a model with TabPrep beats itself without.
// For LightGBM the text (page 22) says 85, the figure 87 and 13 the other way.
const WIN_RATES = [
  { name: ['Lineares Modell', 'Linear model'], rate: 97 },
  { name: ['LightGBM, Bäume', 'LightGBM, trees'], rate: 87 },
  { name: ['TabM, neuronales Netz', 'TabM, neural network'], rate: 82 },
  { name: ['TabPFN-2.5, Foundation Model', 'TabPFN-2.5, foundation model'], rate: 66 },
]
// Section 4.1 and Figure 1: datasets with a new best result.
const DATASETS = 51
const NEW_BEST = 24

const KINDS = [
  { name: ['Rechnen', 'Calculate'], example: ['Preis ÷ Fläche, wie oben', 'price ÷ size, as above'] },
  { name: ['Gruppenvergleich', 'Compare within a group'], example: ['Preis ÷ Mittel im Stadtteil', 'price ÷ average in the district'] },
  { name: ['Zahlen als Namen', 'Numbers as names'], example: ['mittleres Ergebnis je PLZ und Etage', 'average outcome per postcode and floor'] },
]

const CAPTIONS = [
  { from: 0, text: ['Ist eine Wohnung teuer für ihre Größe? Ein Entscheidungsbaum schneidet die Daten gerade, immer nach einer Spalte.', 'Is a flat expensive for its size? A decision tree cuts the data straight, by one column at a time.'] },
  { from: 3300, text: [
    `Die wahre Grenze verläuft schräg. Die Schnitte bilden eine Treppe: ${NONE.cuts} Stück, und trotzdem sind ${NONE.wrong[NONE.cuts]} von 1.000 neuen Wohnungen falsch.`,
    `The true border is slanted. The cuts form a staircase: ${NONE.cuts} of them, and still ${NONE.wrong[NONE.cuts]} of 1,000 new flats are wrong.`,
  ] },
  { from: 6700, text: ['TabPrep ändert nicht das Modell, sondern ergänzt Spalten, die aus den alten berechnet sind. Hier: Preis geteilt durch Fläche.', 'TabPrep does not change the model. It adds columns computed from the old ones. Here: price divided by size.'] },
  { from: 10200, text: [
    `In der neuen Spalte liegt die Grenze waagerecht: ${BEST.cuts} Schnitt genügt, ${BEST.wrong[BEST.cuts]} von 1.000 neuen Wohnungen sind falsch.`,
    `In the new column the border lies level: ${BEST.cuts} cut is enough, ${BEST.wrong[BEST.cuts]} of 1,000 new flats are wrong.`,
  ] },
  { from: 13200, text: [
    'Welche Spalte hilft, weiß man vorher nicht. TabPrep ergänzt viele, das Modell wählt aus: × und + lässt dieser Baum liegen, − hilft wenig.',
    'Which column helps is not known beforehand. TabPrep adds many and the model picks: this tree leaves × and + unused, and − helps little.',
  ] },
  { from: KINDS_AT, text: [
    'Rechnen ist nur eine von drei Arten. Im Paper werden damit alle vier getesteten Modelle besser, im Mittel über 51 echte Datensätze.',
    'Calculating is only one of three kinds. In the paper, all four models tested get better with them, on average over 51 real datasets.',
  ] },
  { from: GAP_AT, text: [
    'Auf 24 Datensätzen übertrifft ein Modell mit TabPrep den bisherigen Bestwert, auf 27 keines. Vergleiche, die nur Modelle testen, übersehen diesen Gewinn.',
    'On 24 datasets a model with TabPrep beats the best earlier result, on 27 none does. Comparisons that only test models miss this gain.',
  ] },
].map(({ from, text }) => ({ at: from / STORY_MS, text }))

// Stands in for them under reduced motion, where the last picture is all there is.
const SUMMARY = [
  `Ein Entscheidungsbaum schneidet gerade und braucht für die schräge Grenze ${NONE.cuts} Schnitte, mit der neuen Spalte Preis ÷ Fläche nur ${BEST.cuts}. TabPrep ergänzt viele solche Spalten, das Modell wählt aus. Das bringt neue Bestwerte auf 24 von 51 echten Datensätzen.`,
  `A decision tree cuts straight and needs ${NONE.cuts} cuts for the slanted border, but only ${BEST.cuts} with the new column price ÷ size. TabPrep adds many such columns and the model picks. That gives new best results on 24 of 51 real datasets.`,
]

const clamp = (value) => Math.min(1, Math.max(0, value))
const ease = (t) => t * t * (3 - 2 * t)

// What the sheet and the picture show at a moment of the story.
const actAt = (now) => {
  const index = ACTS.findLastIndex(({ begin }) => now >= begin)
  const { name, begin, turn, grow, ready } = ACTS[index]
  return {
    from: index ? ACTS[index - 1].name : name,
    to: name,
    turned: turn ? clamp((now - begin) / turn) : 1,
    grown: TREES[name].cuts * clamp((now - grow) / (ready - grow)),
  }
}

const useFormula = () => {
  const { pick } = useLanguage()
  return (name) => (CALCULATIONS[name]
    ? pick(`Price ${CALCULATIONS[name].sign} size`, `Preis ${CALCULATIONS[name].sign} Fläche`)
    : pick('No new column', 'Ohne neue Spalte'))
}

// Some flats as a sheet, from a place on where both kinds come early. Column C
// opens and fills from top to bottom.
const LISTED = FLATS.slice(4)
const Sheet = memo(({ from, to, turned, rows, narrow }) => {
  const { pick } = useLanguage()
  const formula = useFormula()
  const opening = from === 'none' && to !== 'none'
  const closing = from !== 'none' && to === 'none'
  const open = opening ? ease(clamp(turned * 4)) : closing ? 1 - ease(turned) : Number(to !== 'none')
  const columns = { gridTemplateColumns: `${narrow ? 1.25 : 1.75}rem minmax(0,0.9fr) minmax(0,0.85fr) minmax(0,${1.2 * open}fr) minmax(0,1fr)` }
  const cell = 'flex items-center justify-end overflow-hidden whitespace-nowrap border-b border-r border-slate-200 px-1 sm:px-1.5'
  const fresh = 'bg-yellow-100 font-semibold text-slate-950'
  const locale = pick('en-GB', 'de-DE')
  const shown = to === 'none' ? from : to
  const valueOf = (name, { size, price }) => CALCULATIONS[name].value(size, price).toLocaleString(locale, name === 'divide' ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})

  return (
    <div
      role="img"
      aria-label={pick(
        `Table of ${FLATS.length} made-up flats with size, price and whether each is expensive for its size${to === 'none' ? '' : `, and a new column C: ${formula(to)}`}.`,
        `Tabelle mit ${FLATS.length} erfundenen Wohnungen: Fläche, Preis und ob sie teuer für ihre Größe sind${to === 'none' ? '' : `, dazu eine neue Spalte C: ${formula(to)}`}.`,
      )}
      className="border-l border-t border-slate-200 bg-white text-[13px] tabular-nums text-slate-800"
    >
      <div className="grid h-5 bg-slate-100 text-xs font-semibold text-slate-600" style={columns}>
        {['', 'A', 'B', 'C', open > 0.5 ? 'D' : 'C'].map((letter, index) => (
          <span key={index} className={`${cell} justify-center ${index === 3 ? 'bg-yellow-100 text-slate-950' : ''}`} style={index === 3 && !open ? { border: 0, padding: 0 } : undefined}>{letter}</span>
        ))}
      </div>
      {Array.from({ length: rows + 1 }, (_, index) => {
        const flat = LISTED[index - 1]
        const filled = turned * 1.35 - 0.3 > (index - 1) / rows
        return (
          <div key={index} className={`grid h-6 ${flat ? '' : 'text-xs font-bold text-slate-900'}`} style={columns}>
            <span className={`${cell} justify-center bg-slate-100 !px-0 text-xs font-semibold text-slate-600`}>{index + 1}</span>
            <span className={cell}>{flat ? flat.size : pick('Size', 'Fläche')}</span>
            <span className={cell}>{flat ? flat.price : pick('Price', 'Preis')}</span>
            <span className={`${cell} ${fresh}`} style={open ? undefined : { border: 0, padding: 0 }}>
              {!flat ? (narrow ? `B ${CALCULATIONS[shown]?.sign ?? ''} A` : formula(shown)) : closing || (!filled && from !== 'none') ? valueOf(from, flat) : filled && to !== 'none' ? valueOf(to, flat) : ''}
            </span>
            <span className={`${cell} justify-start gap-1.5`}>
              {flat && (
                <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0" aria-hidden="true">
                  {flat.expensive
                    ? <path d="M6 0.5L11.5 6L6 11.5L0.5 6z" className="fill-rose-600 dark:fill-rose-400" />
                    : <circle cx="6" cy="6" r="4.5" className="fill-blue-600 dark:fill-blue-400" />}
                </svg>
              )}
              {!flat ? pick(narrow ? 'Pricey?' : 'Expensive?', 'Teuer?') : flat.expensive ? pick('yes', 'ja') : pick('no', 'nein')}
            </span>
          </div>
        )
      })}
      <p className="h-5 border-b border-r border-slate-200 bg-slate-50 px-2 text-xs leading-5 text-slate-600">
        {pick(`${rows} of ${FLATS.length} flats; all of them are dots`, `${rows} von ${FLATS.length} Wohnungen; alle sind Punkte`)}
      </p>
    </div>
  )
})
Sheet.displayName = 'Sheet'

// One content for column C: its result, and the button that puts it there.
// While its tree grows, it counts along.
const COLUMNS = 'grid grid-cols-[minmax(0,1fr)_3.25rem_4.25rem] px-1 min-[380px]:grid-cols-[minmax(0,1fr)_3.5rem_5.5rem] min-[380px]:px-3'
const Choice = memo(({ name, cuts, wrong, state, current, narrow, onChoose }) => {
  const { pick } = useLanguage()
  const formula = useFormula()
  const tree = TREES[name]
  return (
    <li>
      <button
        type="button"
        aria-pressed={current}
        aria-label={pick(
          `${formula(name)}: ${tree.cuts} ${tree.cuts === 1 ? 'cut' : 'cuts'}, ${tree.wrong[tree.cuts]} of ${NEW_ROWS} new flats wrong. Try it.`,
          `${formula(name)}: ${tree.cuts} ${tree.cuts === 1 ? 'Schnitt' : 'Schnitte'}, ${tree.wrong[tree.cuts]} von ${NEW_ROWS} neuen Wohnungen falsch. Ausprobieren.`,
        )}
        onClick={() => onChoose(name)}
        className={`${COLUMNS} h-10 w-full items-center whitespace-nowrap border-b border-slate-200 text-left text-[13px] min-[380px]:text-sm transition-colors hover:text-primary-700 focus-visible:relative focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-600 lg:h-[var(--choice)] ${current ? 'bg-yellow-100 font-bold text-slate-950' : 'bg-white text-slate-800'}`}
      >
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className={`h-3 w-3 shrink-0 rounded-full border-2 border-primary-600 ${current ? 'bg-primary-600' : ''}`} />
          {narrow && name === 'none' ? pick('None', 'Keine') : formula(name)}
        </span>
        <span className="text-right tabular-nums">{state === 'open' ? '–' : cuts}</span>
        <span className={`text-right tabular-nums ${state === 'known' && name === 'divide' ? 'text-primary-800' : ''}`}>{state === 'open' ? '–' : wrong}</span>
      </button>
    </li>
  )
})
Choice.displayName = 'Choice'

// What the paper found, below the example. `kinds`, `rates` and `gap` run from
// 0 to 1 as each part comes up.
const Findings = memo(({ kinds, rates, gap, wide }) => {
  const { pick } = useLanguage()
  const heading = 'text-[13px] font-bold leading-[1.15rem] text-slate-950'
  const counted = Math.round(gap * NEW_BEST)
  return (
    <div className={`grid gap-x-7 gap-y-5 border-t border-slate-300 bg-slate-50 px-4 py-4 text-xs leading-[1.1rem] text-slate-700 sm:px-6 ${wide ? 'grid-cols-[1.1fr_1fr_0.95fr] !py-2' : 'sm:grid-cols-2'}`}>
      <div>
        <p className={heading}>{pick('TabPrep adds three kinds of columns, e.g.', 'TabPrep ergänzt drei Arten von Spalten, z. B.')}</p>
        <ol className="mt-1 space-y-0.5">
          {KINDS.map(({ name, example }, index) => (
            <li key={name[1]} className={`flex gap-2 rounded px-1 ${kinds * 3 > index && kinds * 3 <= index + 1 ? 'bg-yellow-100' : ''}`}>
              <span className="font-bold text-slate-900">{index + 1}</span>
              <span><strong className="font-semibold text-slate-900">{pick(name[1], name[0])}</strong>: {pick(example[1], example[0])}</span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <p className={heading}>{pick('Real data: win rate with vs. without TabPrep', 'Echte Daten: Siegquote mit gegen ohne TabPrep')}</p>
        <ul className="mt-1 grid grid-cols-[fit-content(62%)_minmax(1.5rem,1fr)_2.25rem] items-center gap-x-2">
          {WIN_RATES.map(({ name, rate }) => (
            <li key={rate} className="contents">
              <span className="font-medium text-slate-800">{pick(name[1], name[0])}</span>
              <span className="h-2.5 overflow-hidden rounded-sm border border-slate-400 bg-white" aria-hidden="true">
                <span className="block h-full origin-left bg-slate-600 dark:bg-slate-400" style={{ transform: `scaleX(${(rate / 100) * rates})` }} />
              </span>
              <span className="text-right font-bold tabular-nums text-slate-900">{rates ? `${Math.round(rate * rates)}${pick('%', '\u00a0%')}` : '–'}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={wide ? '' : 'sm:col-span-2'}>
        <p className={heading}>
          {pick('Real data: new best on', 'Echte Daten: Bestwert auf')}
          <span className="ml-1 inline-block w-[1.4em] text-center tabular-nums">{gap ? counted : '–'}</span>
          {pick(` of ${DATASETS} datasets`, ` von ${DATASETS} Datensätzen`)}
        </p>
        <div className="mt-1.5 grid max-w-md gap-[3px]" style={{ gridTemplateColumns: 'repeat(17, minmax(0, 1fr))' }} aria-hidden="true">
          {Array.from({ length: DATASETS }, (_, index) => (
            <span key={index} className={`h-3 rounded-[2px] border ${index < counted ? 'border-slate-700 bg-slate-600 dark:border-slate-300 dark:bg-slate-400' : 'border-slate-400 bg-white'}`} />
          ))}
        </div>
        <p className="mt-1.5">{pick('The cost: LightGBM trains about 6 times as long.', 'Dafür trainiert LightGBM etwa 6-mal so lange.')}</p>
      </div>
    </div>
  )
})
Findings.displayName = 'Findings'

// Sentence for the column the visitor chose, from its counts.
const Answer = ({ name, busy }) => {
  const { pick } = useLanguage()
  const formula = useFormula()
  const { cuts, wrong, used } = TREES[name]
  const missed = wrong[cuts]
  const before = NONE.wrong[NONE.cuts]
  if (busy) {
    return name === 'none'
      ? pick('Without the new column: the tree learns again from size and price alone.', 'Ohne die neue Spalte: Der Baum lernt noch einmal, nur aus Fläche und Preis.')
      : pick(`Column C now holds ${formula(name).toLowerCase()}, and the tree learns again.`, `In Spalte C steht jetzt ${formula(name)}, und der Baum lernt noch einmal.`)
  }
  if (name === 'none') {
    return pick(
      `Without a new column this tree needs ${cuts} cuts, and ${missed} of 1,000 new flats are wrong.`,
      `Ohne neue Spalte braucht dieser Baum ${cuts} Schnitte, und ${missed} von 1.000 neuen Wohnungen sind falsch.`,
    )
  }
  if (!used) {
    return pick(
      `${formula(name)} says little about expensive or not. The tree leaves the column unused, so the result stays the same: ${cuts} cuts, ${missed} of 1,000 wrong.`,
      `${formula(name)} sagt wenig über teuer oder nicht. Der Baum lässt die Spalte liegen, darum bleibt das Ergebnis gleich: ${cuts} Schnitte, ${missed} von 1.000 falsch.`,
    )
  }
  const same = cuts === NONE.cuts
  return pick(
    `${formula(name)}: ${same ? `still ${cuts} cuts` : `${cuts} cut instead of ${NONE.cuts}`}, and ${missed} of 1,000 new flats wrong instead of ${before}.`,
    `${formula(name)}: ${same ? `weiterhin ${cuts} Schnitte` : `${cuts} Schnitt statt ${NONE.cuts}`}, und ${missed} von 1.000 neuen Wohnungen falsch statt ${before}.`,
  )
}

const CAPTION = 'min-h-[2.8rem] min-w-0 flex-1 items-center text-base font-medium leading-[1.4rem] text-slate-950'

const TabPrepVisual = ({ paper, idea }) => {
  const { pick } = useLanguage()
  const story = useStory(STORY_MS)
  const { ref, progress, done, still, finish, speed } = story
  const room = useRoom()
  const box = useRef(null)
  const [width, setWidth] = useState(() => (window.innerWidth >= 1024 ? 1120 : 340))
  // The column the visitor put in, the one before it, and how far that is.
  const [trial, setTrial] = useState({ from: 'divide', to: 'divide', time: 1, chosen: false })
  const busy = trial.time < 1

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
      setTrial((current) => ({ ...current, time: Math.min(1, current.time + step / TRIAL_MS) }))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [busy, speed])

  // Played again, the story ends on the division as before.
  if (!done && trial.chosen) setTrial({ from: 'divide', to: 'divide', time: 1, chosen: false })
  const choose = useCallback((name) => {
    finish()
    setTrial((current) => ({ from: current.to, to: name, time: still ? 1 : 0, chosen: true }))
  }, [finish, still])

  const now = progress * STORY_MS
  const act = done
    ? {
      from: trial.from,
      to: trial.to,
      turned: trial.from === trial.to ? 1 : clamp(trial.time / 0.45),
      grown: TREES[trial.to].cuts * clamp((trial.time - 0.5) / 0.5),
    }
    : actAt(now)
  const made = Math.floor(act.grown)
  const growing = act.grown < TREES[act.to].cuts
  const upward = act.turned < 0.5 ? act.from : act.to

  // On a wide screen everything fits the window: the sheet and the picture get
  // the height that the rest leaves.
  const wide = width >= 900
  const beside = width >= 600
  const height = wide ? Math.min(340, Math.max(160, room - 318)) : 232
  const rows = wide ? Math.floor((height - 64) / 24) : beside ? 7 : 4
  const inner = width - (width >= 640 ? 48 : 32)
  const sheetWidth = wide ? 372 : beside ? 330 : inner
  const choiceWidth = 312
  const plotWidth = Math.floor(wide ? inner - sheetWidth - choiceWidth - 40 : beside ? inner - sheetWidth - 20 : inner)

  return (
    <article ref={box} className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm" style={{ '--choice': `${Math.min(40, Math.max(26, Math.floor((height - 40) / 5)))}px` }}>
      <div className={`px-4 pb-3 pt-4 sm:px-6 ${wide ? 'grid grid-cols-[minmax(0,1fr)_18.5rem] items-center gap-6 !py-1.5' : ''}`}>
        <div className="min-w-0">
          <PaperMeta paper={paper} />
          <h4 className="text-lg font-bold leading-snug text-slate-950">{paper.title}</h4>
          <PaperAuthors paper={paper} className={wide ? '!text-[13px] !leading-5' : 'mt-1'} />
        </div>
        <p className={`text-sm font-medium leading-[1.15rem] text-slate-800 ${wide ? '' : 'mt-3'}`}>{pick(idea[1], idea[0])}</p>
      </div>
      <div ref={ref} data-stage>
        <div className={`flex border-y border-slate-300 bg-slate-100 px-4 sm:px-6 ${wide ? 'items-center gap-5 py-1' : 'flex-col gap-3 py-3'}`}>
          {wide && <span className="border-r border-slate-300 pr-4 font-serif text-lg italic text-slate-600" aria-hidden="true">fx</span>}
          {still ? (
            <p aria-live="polite" className={CAPTION}>{trial.chosen ? <Answer name={trial.to} /> : pick(SUMMARY[1], SUMMARY[0])}</p>
          ) : (
            <Captions
              story={story}
              captions={CAPTIONS}
              answer={done && trial.chosen && <Answer name={trial.to} busy={busy} />}
              longest={<Answer name="times" />}
              className={CAPTION}
            />
          )}
          <Playback story={story} className={wide ? 'w-72 shrink-0' : ''} />
        </div>
        <div className={`px-4 py-3 sm:px-6 ${wide ? 'flex items-start gap-5 !py-2' : ''}`}>
          <div className={`flex gap-x-5 gap-y-3 ${beside ? 'items-start' : 'flex-col-reverse'}`}>
            <div className="shrink-0" style={{ width: sheetWidth }}><Sheet from={act.from} to={act.to} turned={act.turned} rows={rows} narrow={!beside} /></div>
            <TabPrepPlot
              from={act.from}
              to={act.to}
              turned={act.turned}
              grown={act.grown}
              born={clamp((now + 60) / 1300)}
              border={ease(clamp((now - 3300) / 500))}
              width={plotWidth}
              height={height}
              label={pick(
                `${FLATS.length} flats as dots. Upwards: ${upward === 'none' ? 'price' : 'the new column'}, to the right: size. Tree with ${TREES[act.to].cuts} ${TREES[act.to].cuts === 1 ? 'cut' : 'cuts'}. Dotted: the true border.`,
                `${FLATS.length} Wohnungen als Punkte. Nach oben: ${upward === 'none' ? 'Preis' : 'die neue Spalte'}, nach rechts: Fläche. Baum mit ${TREES[act.to].cuts} ${TREES[act.to].cuts === 1 ? 'Schnitt' : 'Schnitten'}. Gepunktet: die wahre Grenze.`,
              )}
            />
          </div>
          <div className={wide ? 'min-w-0 flex-1' : 'mt-4'}>
            <div className={`${COLUMNS} min-h-9 items-end border-b border-slate-300 pb-1 text-xs leading-4 text-slate-700`}>
              <strong className="text-[13px] font-bold text-primary-700">{pick('Choose column C', 'Spalte C wählen')}</strong>
              <span className="text-right">{pick('Cuts', 'Schnitte')}</span>
              <span className="text-right">{pick('Wrong of 1,000 new', 'Falsch von 1.000 neuen')}</span>
            </div>
            <ul aria-label={pick('What column C holds', 'Was in Spalte C steht')}>
              {NAMES.map((name) => {
                const current = name === act.to
                const first = ACTS.find((one) => one.name === name)
                const live = current && growing && (done || now < first.ready)
                const known = done || now >= first.ready
                return (
                  <Choice
                    key={name}
                    name={name}
                    cuts={live ? made : TREES[name].cuts}
                    wrong={TREES[name].wrong[live ? made : TREES[name].cuts]}
                    state={live && (done || now >= first.grow) ? 'live' : known ? 'known' : 'open'}
                    current={current}
                    narrow={width < 300}
                    onChoose={choose}
                  />
                )
              })}
            </ul>
          </div>
        </div>
      </div>
      <Findings
        kinds={done ? 0 : clamp((now - KINDS_AT) / (GAP_AT - KINDS_AT))}
        rates={ease(clamp((now - KINDS_AT - 600) / 1600))}
        gap={ease(clamp((now - GAP_AT) / 1600))}
        wide={wide}
      />
      <div className={`flex flex-col gap-3 border-t border-slate-300 px-4 py-4 sm:px-6 ${wide ? '!flex-row items-start gap-8 !py-2' : ''}`}>
        <DataNote
          className="flex-1"
          short={[
            `Oben: erfundene Wohnungen mit unserer Regel, teuer über ${LIMIT}.000 € pro m²; eine typische von 201 Ziehungen. Ein Baum, der wächst, bis alle Punkte stimmen. Auf drei Datensätzen dieser Art im Paper kamen neuronale Netze besser zurecht (Abb. 18). Echte Zahlen: Abb. 1 und 12, Tab. 15.`,
            `Above: made-up flats with our own rule, expensive over €${LIMIT},000 per m²; a typical one of 201 draws. One tree, grown until every dot is right. On three datasets of this kind in the paper, neural networks coped better (Figure 18). Real numbers: Figures 1 and 12, Table 15.`,
          ]}
          more={[
            'Lernt der Baum aus 1.000 statt 60 Wohnungen, wird die Treppe feiner: im Mittel noch 26 von 1.000 falsch, bei 33 Schnitten. Mit einer anderen Regel hilft eine andere Rechnung. Siegquote: Anteil der gewonnenen Vergleiche über 51 Datensätze gegen dasselbe Modell ohne TabPrep, beide mit gleich vielen Einstellungen getestet und kombiniert; im Rest war es gleich gut oder schlechter. Neues bestes Ergebnis: besser als die 25 früheren Modelle des Benchmarks TabArena; zählt man die zwei neuesten Modelle dazu, sind es 19. TabPrep war in einem Viertel der getesteten Einstellungen an. Ein LightGBM trainiert im Median 6-mal so lange. Immer eingeschaltet, war TabPrep für TabM und TabPFN-2.5 nicht immer besser. Unter 500 Zeilen raten die Autoren davon ab.',
            'If the tree learns from 1,000 flats instead of 60, the staircase gets finer: typically 26 of 1,000 wrong, with 33 cuts. With another rule, another calculation helps. Win rate: share of comparisons won over 51 datasets against the same model without TabPrep, both tested with equally many settings and combined; in the rest it was level or worse. New best result: better than the 25 earlier models of the TabArena benchmark; counting the two newest models as well, it is 19. TabPrep was on in a quarter of the settings tested. One LightGBM trains 6 times as long in the median. Always on, TabPrep was not always better for TabM and TabPFN-2.5. Below 500 rows the authors advise against it.',
          ]}
        />
        <PaperLink paper={paper} className="shrink-0" />
      </div>
    </article>
  )
}

export default TabPrepVisual
