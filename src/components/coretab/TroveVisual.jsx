import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { FaMinus, FaPlus } from 'react-icons/fa'
import { useLanguage } from '../../i18n/useLanguage'
import { Captions, DataNote, PaperAuthors, PaperLink, PaperMeta, Playback } from './parts'
import TroveScale, { Glyph } from './TroveScale'
import { MOST, PLAIN, TROVE, TROVE_BEFORE, budgetAt, budgets } from './TroveScores'
import useRoom from './useRoom'
import useStory from './useStory'

// Laid out as a pair of scales on squared paper: a pan of attempts on each side,
// the result of each side under its pan, and between them, on the foot of the
// scales, the lead that is left and the words to it.

// The story in milliseconds.
const STORY_MS = 27000
const LAND = [50, 1750] // TroVE's sheets, one after the other
const FIRST = [700, 900] // the one sheet of the baseline
const COUNT = [1500, 3500] // the solved tasks are counted up
const LEAD_AT = 3600
const TALLY = [4400, 7400] // the sheets are counted
// The baseline gets the budgets the paper tested, one after the other.
const REFILL = [[8900, 9400, 1, 3], [10100, 10600, 3, 6], [11200, 11700, 6, 9], [12300, 12800, 9, 12], [13400, 13900, 12, 15]]
const GROUPS = [19200, 19800]
const JOIN = [21300, 22000]
const REPAIRED = 22300
const FADE = [23400, 24200] // the frame around the 15 answers goes
const FINAL = 24400
const TRIAL_MS = 900

const CAPTIONS = [
  { at: 0, text: ['TroVE baut sich Werkzeuge. Der veröffentlichte Vorsprung, hier nachgemessen: 8 Punkte.', 'TroVE builds its own tools. Its published lead, measured again here: 8 points.'] },
  { at: 4400, text: ['Aber TroVE hatte 15 Versuche je Aufgabe, die andere Seite wohl nur einen.', 'But TroVE had 15 attempts per task, the other side probably only one.'] },
  { at: 8800, text: ['Das Paper gleicht das aus: Schritt für Schritt bekommt auch die linke Seite 15 Versuche.', 'The paper evens this out: step by step, the left side gets 15 attempts too.'] },
  { at: 14600, text: ['Bei gleich vielen Versuchen liegt die Seite ohne eigene Werkzeuge 2 Punkte vorn.', 'With equal attempts, the side without self-made tools is 2 points ahead.'] },
  { at: 19000, text: ['Dann repariert das Paper TroVEs Abstimmung: Alle 15 Antworten zählen auf einmal, nicht erst je Gruppe.', 'Then the paper repairs TroVE’s vote: all 15 answers count at once, not group by group first.'] },
  { at: FINAL, text: ['Am Ende liegt TroVE 1 Punkt vorn, nicht signifikant. Der alte Vorsprung kam vor allem von mehr Versuchen.', 'In the end TroVE is 1 point ahead, not significant. The old lead came mainly from more attempts.'] },
].map(({ at, text }) => ({ at: at / STORY_MS, text }))

// Without movement there is one picture, so one text has to say it all.
const SUMMARY = [
  'TroVE baut sich Werkzeuge und lag 8 Punkte vorn, mit 15 Versuchen je Aufgabe gegen wohl nur einen. Bei 15 gegen 15 und reparierter Abstimmung bleibt 1 Punkt, nicht signifikant.',
  'TroVE builds its own tools and was 8 points ahead, with 15 attempts per task against probably one. At 15 against 15, and with its vote repaired, 1 point is left, not significant.',
]

const clamp = (value) => Math.min(1, Math.max(0, value))
const share = (now, [from, to]) => clamp((now - from) / (to - from))
const ease = (t) => t * t * (3 - 2 * t)

// Everything the picture shows at a moment of the story.
const sceneAt = (now) => {
  const refill = REFILL.findLast(([from]) => now >= from)
  const plain = refill ? refill[2] + (refill[3] - refill[2]) * share(now, refill) : share(now, FIRST)
  const trove = MOST * share(now, LAND)
  const counting = share(now, COUNT)
  const shown = Math.min(MOST - 1, Math.floor(share(now, TALLY) * MOST))
  return {
    plain,
    trove,
    // The balance swings a little until it rests. Presentation only.
    sway: now < LAND[1] ? 0 : 0.22 * Math.exp(-(now - LAND[1]) / 750) * Math.sin((now - LAND[1]) / 190),
    counted: now >= TALLY[0] && now < TALLY[1] ? shown : null,
    groups: now >= GROUPS[0] ? { apart: ease(share(now, GROUPS)) * (1 - ease(share(now, JOIN))), joined: ease(share(now, JOIN)) * (1 - ease(share(now, FADE))) } : null,
    plainScore: counting < 1 ? Math.floor(counting * PLAIN.voted[1]) : PLAIN.voted[budgetAt(PLAIN, plain)],
    troveScore: counting < 1 ? Math.floor(counting * TROVE_BEFORE) : now < REPAIRED ? TROVE_BEFORE : TROVE.voted[MOST],
    repaired: now >= REPAIRED,
    lead: now >= LEAD_AT,
    final: now >= FINAL,
  }
}

// The share of tasks solved, one square for every percent.
const Hundred = memo(({ solved }) => (
  <svg viewBox="0 0 250 40" className="block h-auto w-full max-w-[17rem]" aria-hidden="true">
    {Array.from({ length: 100 }, (_, index) => {
      const look = index < solved
        ? 'fill-sky-700 stroke-sky-700 dark:fill-sky-400 dark:stroke-sky-400'
        : 'fill-slate-200 stroke-slate-200 dark:fill-slate-700 dark:stroke-slate-700'
      return <rect key={index} x={Math.floor(index / 4) * 10 + 1.25} y={(index % 4) * 10 + 1.25} width="7" height="7" rx="1" strokeWidth="1.5" className={look} />
    })}
  </svg>
))
Hundred.displayName = 'Hundred'

const ROUND = 'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 transition hover:border-primary-600 hover:text-primary-700 aria-disabled:cursor-default aria-disabled:opacity-40'

// The number of attempts of one side, and the buttons that change it. At its
// limit a button is not `disabled`, or it would drop the keyboard's place.
const Attempts = memo(({ side, count, onChange }) => {
  const { pick } = useLanguage()
  const steps = budgets(side)
  const at = steps.indexOf(budgetAt(side, count))
  const who = side === TROVE ? pick('with TroVE', 'mit TroVE') : pick('without self-made tools', 'ohne eigene Werkzeuge')
  const unit = count === 1 ? pick('attempt', 'Versuch') : pick('attempts', 'Versuche')
  return (
    <div className="flex items-center gap-1.5 sm:gap-2.5">
      <button type="button" aria-disabled={at === 0} onClick={() => at > 0 && onChange(side, steps[at - 1])} aria-label={pick(`Fewer attempts ${who}`, `Weniger Versuche ${who}`)} className={ROUND}>
        <FaMinus className="h-3 w-3" aria-hidden="true" />
      </button>
      <span className="min-w-[3.4rem] text-center text-xs leading-4 text-slate-700 sm:min-w-[5.6rem] sm:text-sm">
        <strong className="text-lg font-bold tabular-nums leading-5 text-slate-950 max-sm:block">{count}</strong> {unit}
      </span>
      <button type="button" aria-disabled={at === steps.length - 1} onClick={() => at < steps.length - 1 && onChange(side, steps[at + 1])} aria-label={pick(`More attempts ${who}`, `Mehr Versuche ${who}`)} className={ROUND}>
        <FaPlus className="h-3 w-3" aria-hidden="true" />
      </button>
    </div>
  )
})
Attempts.displayName = 'Attempts'

const Side = memo(({ side, solved, count, final, line, onChange }) => {
  const { pick } = useLanguage()
  const trove = side === TROVE
  const each = Math.floor(count / 3)
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div>
        <p className="text-[15px] font-bold leading-5 text-slate-950 max-sm:min-h-10">{trove ? pick('With TroVE', 'Mit TroVE') : pick('Without self-made tools', 'Ohne eigene Werkzeuge')}</p>
        {trove ? (
          <p className="flex min-h-[3.3rem] flex-wrap content-start gap-x-2.5 text-xs leading-[1.1rem] text-slate-700 sm:min-h-[2.2rem] lg:min-h-[1.1rem]">
            <span className="inline-flex items-center gap-1"><Glyph kind="use" />{pick(`${each} use tools`, `${each} nutzen Werkzeuge`)}</span>
            <span className="inline-flex items-center gap-1"><Glyph kind="build" />{pick(`${each} build some`, `${each} bauen welche`)}</span>
            <span className="inline-flex items-center gap-1"><Glyph kind="plain" />{pick(`${each} directly`, `${each} direkt`)}</span>
          </p>
        ) : (
          <p className="flex min-h-[3.3rem] items-start gap-1 text-xs leading-[1.1rem] text-slate-700 sm:min-h-[2.2rem] lg:min-h-[1.1rem]">
            <Glyph kind="plain" className="mt-0.5" />{pick('same language model, asked directly', 'gleiches Sprachmodell, direkt gefragt')}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <p className={`w-[5.2rem] shrink-0 text-[2rem] font-bold tabular-nums leading-9 ${final ? 'text-sky-700 dark:text-sky-300' : 'text-slate-600'}`}>
          {solved}<span className="text-lg">{pick('%', ' %')}</span>
        </p>
        <Hundred solved={solved} />
      </div>
      <p className="min-h-[3.3rem] text-xs leading-[1.1rem] text-slate-700 sm:min-h-[2.2rem] lg:min-h-[1.1rem]">
        {line}
      </p>
      <Attempts side={side} count={count} onChange={onChange} />
    </div>
  )
})
Side.displayName = 'Side'

const Lead = memo(({ plain, trove, known, final }) => {
  const { pick } = useLanguage()
  const lead = trove - plain
  const who = lead > 0 ? 'TroVE' : pick('Without self-made tools', 'Ohne eigene Werkzeuge')
  return (
    <p className="flex items-baseline justify-center gap-2 whitespace-nowrap text-sm font-semibold text-slate-700 max-[359px]:gap-1.5 max-[359px]:text-xs">
      <span>{!known ? pick('Lead', 'Vorsprung') : lead ? who : pick('Level', 'Gleichauf')}</span>
      <strong className={`text-[1.75rem] font-bold tabular-nums leading-8 ${final ? 'text-sky-700 dark:text-sky-300' : 'text-slate-950'}`}>{!known ? '–' : lead ? `+${Math.abs(lead)}` : '0'}</strong>
      <span>{Math.abs(lead) === 1 ? pick('point', 'Punkt') : pick('points', 'Punkte')}</span>
    </p>
  )
})
Lead.displayName = 'Lead'

// What a pair of budgets shows, in words.
const answerFor = (plain, trove) => {
  // The paper tests the difference for 15 attempts each, and only for these.
  if (plain === MOST && trove === MOST) {
    return ['Fairer Vergleich, je 15 Versuche. TroVE liegt 1 Punkt vorn, nicht signifikant.', 'A fair comparison, 15 attempts each. TroVE is 1 point ahead, not significant.']
  }
  const lead = TROVE.voted[trove] - PLAIN.voted[plain]
  const points = Math.abs(lead)
  const result = lead === 0
    ? ['Beide lösen gleich viele Aufgaben.', 'Both solve equally many tasks.']
    : lead > 0
      ? [`TroVE liegt ${points} ${points === 1 ? 'Punkt' : 'Punkte'} vorn.`, `TroVE is ${points} ${points === 1 ? 'point' : 'points'} ahead.`]
      : [`Ohne eigene Werkzeuge: ${points} ${points === 1 ? 'Punkt' : 'Punkte'} Vorsprung.`, `Without self-made tools: ${points} ${points === 1 ? 'point' : 'points'} ahead.`]
  const fair = plain === trove
    ? [`Fairer Vergleich, je ${plain} Versuche.`, `A fair comparison, ${plain} attempts each.`]
    : [`Kein fairer Vergleich: ${plain} gegen ${trove} Versuche.`, `Not a fair comparison: ${plain} against ${trove} attempts.`]
  return [`${fair[0]} ${result[0]}`, `${fair[1]} ${result[1]}`]
}
const LONGEST = answerFor(15, 3)

const Result = ({ className = '' }) => {
  const { pick } = useLanguage()
  return (
    <p className={`text-[13px] leading-[1.15rem] text-slate-700 ${className}`}>
      <strong className="block font-bold text-slate-950">{pick('Solved with 15 attempts each', 'Gelöst bei je 15 Versuchen')}</strong>
      {pick('without self-made tools 24%, repaired TroVE 25%', 'ohne eigene Werkzeuge 24 %, repariertes TroVE 25 %')}
    </p>
  )
}

const TroveVisual = ({ paper, idea }) => {
  const { pick } = useLanguage()
  const story = useStory(STORY_MS)
  const { ref, progress, done, still, finish, speed } = story
  const room = useRoom()
  const box = useRef(null)
  const [width, setWidth] = useState(() => (window.innerWidth >= 1024 ? 1100 : 340))
  // The attempts the visitor chose, those on the pans when they did, and the time since.
  const [trial, setTrial] = useState(null)
  const busy = trial !== null && trial.time < TRIAL_MS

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
      setTrial((current) => current && { ...current, time: Math.min(TRIAL_MS, current.time + step) })
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [busy, speed])

  // Played again, the story ends on its own last picture as before.
  if (!done && trial) setTrial(null)

  const tried = done && trial
  const scene = sceneAt(progress * STORY_MS)
  if (tried) {
    const way = ease(trial.time / TRIAL_MS)
    scene.plain = trial.from.plain + (trial.plain - trial.from.plain) * way
    scene.trove = trial.from.trove + (trial.trove - trial.from.trove) * way
    scene.plainScore = PLAIN.voted[budgetAt(PLAIN, scene.plain)]
    scene.troveScore = TROVE.voted[budgetAt(TROVE, scene.trove)]
  }
  const plainAt = tried ? trial.plain : budgetAt(PLAIN, scene.plain)
  const troveAt = tried ? trial.trove : MOST
  // A click changes one side and leaves the other where it is going.
  const now = useRef(null)
  useEffect(() => {
    now.current = { plain: scene.plain, trove: scene.trove, plainAt, troveAt }
  })
  const change = useCallback((side, count) => {
    const from = now.current
    finish()
    setTrial({
      plain: side === PLAIN ? count : from.plainAt,
      trove: side === TROVE ? count : from.troveAt,
      from: { plain: from.plain, trove: from.trove },
      time: still ? TRIAL_MS : 0,
    })
  }, [finish, still])

  const wide = width >= 900
  const answer = tried && answerFor(trial.plain, trial.trove)
  const says = still
    ? (
      <div className="grid text-[15px] font-medium leading-[1.35rem] text-slate-950">
        <p className={`col-start-1 row-start-1 ${answer ? 'invisible' : ''}`}>{pick(SUMMARY[1], SUMMARY[0])}</p>
        <p aria-live="polite" className="col-start-1 row-start-1">{answer && pick(answer[1], answer[0])}</p>
      </div>
    )
    : (
      <Captions
        story={story}
        captions={CAPTIONS}
        answer={answer && pick(answer[1], answer[0])}
        longest={pick(LONGEST[1], LONGEST[0])}
        className="text-[15px] font-medium leading-[1.35rem] text-slate-950"
      />
    )

  const sides = [
    <Side
      key="plain"
      side={PLAIN}
      solved={scene.plainScore}
      count={plainAt}
      final={scene.final}
      line={pick('of the tasks solved', 'der Aufgaben gelöst')}
      onChange={change}
    />,
    <Side
      key="trove"
      side={TROVE}
      solved={scene.troveScore}
      count={troveAt}
      final={scene.final}
      line={scene.repaired ? pick('of the tasks solved, repaired vote', 'der Aufgaben gelöst, reparierte Abstimmung') : pick('of the tasks solved, old vote', 'der Aufgaben gelöst, alte Abstimmung')}
      onChange={change}
    />,
  ]

  return (
    <article ref={box} className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
      <div className={`flex gap-x-6 gap-y-3 px-4 pt-4 sm:px-6 ${wide ? 'items-center !pt-3' : 'flex-col'}`}>
        <div className="min-w-0 flex-1">
          <PaperMeta paper={paper} />
          <h4 className="text-lg font-bold leading-snug tracking-tight text-slate-950">{paper.title}</h4>
          <PaperAuthors paper={paper} className="!text-[13px] !leading-5" />
        </div>
        {wide && <Result className="border-l-4 border-sky-700 pl-3 dark:border-sky-400" />}
        {wide && <PaperLink paper={paper} className="shrink-0" />}
      </div>
      <p className={`px-4 text-base font-bold leading-6 text-slate-950 sm:px-6 ${wide ? 'pt-1.5' : 'pt-3'}`}>{pick(idea[1], idea[0])}</p>

      <div ref={ref} data-stage className={`relative mt-2 border-y border-slate-300 ${wide ? 'pb-3' : 'pb-4'}`}>
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <pattern id="trove-squares" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M16 0H0V16" className="fill-none stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#trove-squares)" />
        </svg>
        <div className="relative">
          <TroveScale
            width={width}
            height={wide ? Math.min(270, Math.max(150, room - 350)) : 172}
            plain={scene.plain}
            trove={scene.trove}
            sway={tried ? 0 : scene.sway}
            counted={scene.counted}
            groups={tried ? null : scene.groups}
          />
          <div className={`grid gap-x-4 gap-y-4 px-4 sm:px-6 ${wide ? 'grid-cols-[minmax(0,1fr)_19rem_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_21.5rem_minmax(0,1fr)] xl:gap-x-6' : 'grid-cols-2'}`}>
            {sides[0]}
            <div className={`flex flex-col gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-center ${wide ? '' : 'order-first col-span-2'}`}>
              <Lead plain={scene.plainScore} trove={scene.troveScore} known={scene.lead} final={scene.final} />
              {says}
              <Playback story={story} className="mt-auto" />
            </div>
            {sides[1]}
          </div>
        </div>
      </div>

      {!wide && (
        <div className="flex flex-col gap-4 px-4 pt-4 sm:px-6">
          <Result className="border-l-4 border-sky-700 pl-3 dark:border-sky-400" />
          <PaperLink paper={paper} className="self-start" />
        </div>
      )}
      <DataNote
        className={`px-4 sm:px-6 ${wide ? 'pb-2.5 pt-2' : 'py-4'}`}
        short={[
          'Ein Blatt = ein Versuch: Das Modell schreibt ein Programm, das häufigste Ergebnis zählt. Ein Feld = 1 % der Aufgaben. Echte Mittelwerte aus fünf Läufen der Autoren (Tab. 1 und 6): ein Sprachmodell, 3.201 Mathe-Aufgaben. Mit − und + lassen sich die Versuche ändern.',
          'One sheet = one attempt: the model writes a program, and the most frequent result counts. One square = 1% of the tasks. Real averages of the authors’ five runs (Tables 1 and 6): one language model, 3,201 math tasks. Use − and + to change the attempts.',
        ]}
        more={[
          'Eigene Werkzeuge sind kleine Python-Funktionen, die das Sprachmodell (CodeLlama 7B) selbst schreibt, sammelt und wiederverwendet. Auch die andere Seite darf fertige Python-Bibliotheken nutzen; im Paper heißt sie „Primitive“. Laut Paper kam die TroVE-Studie auf 12 und 20 %; das Bild zeigt die Wiederholung der Autoren mit 14 und 22 %, ebenfalls 8 Punkte auseinander. Dass die linke Seite dort nur einen Versuch hatte, vermuten die Autoren nach ihrer Wiederholung. Die Reparatur lässt das Programm so abstimmen, wie es die TroVE-Studie beschreibt; nach dem Ausprobieren gilt immer diese Abstimmung. Punkte sind Prozentpunkte aus gerundeten Werten, und die Felder zeigen Anteile, nicht bestimmte Aufgaben. In den sieben Teilgebieten reicht TroVEs Abstand von −1 bis +5 Punkte, am meisten in Precalculus (20 gegen 15 %). TroVE findet auch mehr verschiedene Antworten je Aufgabe (im Mittel 5,50 gegen 4,76). Gleich viele Versuche heißt nicht gleiche Rechenzeit: TroVE brauchte 148 Stunden, die andere Seite 84. Wie gut die Werkzeuge selbst sind, haben die Autoren nicht untersucht, andere Sprachmodelle auch nicht und andere Aufgaben nur in ersten Versuchen. Für andere Gebiete bleiben sie optimistisch, was gelernte Werkzeuge angeht.',
          'Self-made tools are small Python functions that the language model (CodeLlama 7B) writes, collects and reuses by itself. The other side may use existing Python libraries too; the paper calls it “Primitive”. According to the paper, the TroVE study reported 12 and 20%; the picture shows the authors’ rerun with 14 and 22%, also 8 points apart. That the left side had only one attempt there is what the authors suspect after their rerun. The repair makes the program vote the way the TroVE study describes it; once you try it yourself, this vote always applies. Points are percentage points between rounded values, and the squares show shares, not particular tasks. Across the seven areas TroVE’s margin runs from −1 to +5 points, largest in precalculus (20 against 15%). TroVE also finds more different answers per task (5.50 against 4.76 on average). Equally many attempts are not equal computing time: TroVE took 148 hours, the other side 84. The authors did not study how good the tools themselves are, nor other language models, and other tasks only in first trials. For other areas, they remain optimistic about learned tools.',
        ]}
      />
    </article>
  )
}

export default TroveVisual
