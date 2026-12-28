import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { GREEDY, POINTS, RUNS } from './GradTreeExample'
import { Captions, DataNote, PaperAuthors, PaperLink, PaperMeta, PaperPage, Playback } from './parts'
import useRoom from './useRoom'
import useStory from './useStory'

// Two trees with three cuts each on the same points: on the left the greedy one,
// cut by cut, on the right one whose cuts all move together under gradient
// descent. Both are replays of recorded computations (GradTreeExample.js), a
// training run up to its lowest loss on these points; the
// regions and the wrong points are worked out from the lines on screen.
const TRIAL_MS = 4200
const MARGIN = 11
const INK = 'rgb(var(--tx-slate-800))'
const HALO = 'rgb(var(--bg-white))'
const SQUARE = { x0: 0, x1: 1000, y0: 0, y1: 1000 }

// The story in milliseconds: the dots pop up and the first cut follows at once,
// so that it is seen to play; then the other greedy cuts one by one, then the right side
// with its first start, then the other starts by themselves, the first two of
// them more slowly. It ends on the first start again, one of the best.
const GREEDY_AT = [900, 3100, 4500]
const CUT_TIME = 850
const LINES_AT = 6300
const FIRST = { begin: LINES_AT, from: 7100, to: 11200, end: 14200 }
const PACE = (start) => (start === 1 ? [500, 1800, 900] : start === 2 ? [500, 1800, 3900] : [350, 1150, 600])
const STARTS = RUNS.slice(1).reduce((list, _, index) => {
  const begin = list[index].end
  const [wait, train, hold] = PACE(index + 1)
  return [...list, { begin, from: begin + wait, to: begin + wait + train, end: begin + wait + train + hold }]
}, [FIRST])
const CLOSING_AT = STARTS[STARTS.length - 1].end
const STORY_MS = CLOSING_AT + 3500

const clamp = (value) => Math.min(1, Math.max(0, value))
const ease = (t) => t * t * (3 - 2 * t)

// Divides a region: `high` is the side at or above the threshold.
const divide = (box, [feature, threshold]) => {
  const [from, to] = feature ? ['y0', 'y1'] : ['x0', 'x1']
  const at = Math.min(box[to], Math.max(box[from], threshold))
  return { high: { ...box, [from]: at }, low: { ...box, [to]: at }, line: { feature, at, box, inside: at > box[from] && at < box[to] } }
}

const holds = (box, [x, y]) => x >= box.x0 && x < box.x1 && y >= box.y0 && y < box.y1
const majority = (box) => {
  const inside = POINTS.filter((point) => holds(box, point))
  return inside.filter((point) => point[2] === 1).length * 2 >= inside.length ? 1 : 0
}
const countWrong = (regions) => POINTS.filter((point) => regions.some(({ box, kind }) => kind !== point[2] && holds(box, point))).length

// The greedy tree after its first `count` cuts.
const greedyTree = (count) => {
  const root = divide(SQUARE, GREEDY[0])
  const sides = [divide(root.high, GREEDY[1]), divide(root.low, GREEDY[2])]
  const boxes = count === 0 ? [] : [root.high, root.low].flatMap((box, i) => (count > i + 1 ? [sides[i].high, sides[i].low] : [box]))
  return { lines: [root.line, sides[0].line, sides[1].line], regions: boxes.map((box) => ({ box, kind: majority(box) })) }
}
const GREEDY_TREES = [0, 1, 2, 3].map(greedyTree)
const GREEDY_WRONG = countWrong(GREEDY_TREES[3].regions)

// The jointly trained tree at a point (0..1) of a recorded run. Thresholds glide
// between two recorded moments; a change of feature or class is a switch.
const trainedTree = (run, progress) => {
  const position = progress * (run.length - 1)
  const now = run[Math.floor(position)]
  const next = run[Math.ceil(position)]
  const cuts = [0, 1, 2].map((node) => {
    const bit = 4 >> node
    const feature = now[0] & bit ? 1 : 0
    const same = (now[0] & bit) === (next[0] & bit)
    return [feature, now[node + 1] + (same ? (next[node + 1] - now[node + 1]) * (position % 1) : 0)]
  })
  const root = divide(SQUARE, cuts[0])
  const sides = [divide(root.high, cuts[1]), divide(root.low, cuts[2])]
  return {
    lines: [root.line, sides[0].line, sides[1].line],
    regions: sides.flatMap((side) => [side.high, side.low]).map((box, leaf) => ({ box, kind: now[4] & (8 >> leaf) ? 1 : 0 })),
  }
}
const RUN_WRONG = RUNS.map((run) => countWrong(trainedTree(run, 1).regions))
const FAILED = RUN_WRONG.filter((count) => count > GREEDY_WRONG).length

const CAPTIONS = [
  { from: 0, text: ['Drei gerade Schnitte sollen Kreise von Rauten trennen.', 'Three straight cuts should separate circles from diamonds.'] },
  { from: 3000, text: ['Üblich: den im Moment besten Schnitt setzen, dann bleibt er fest.', 'The usual way: make the cut that is best right now, then keep it.'] },
  { from: LINES_AT, text: ['GradTree verbessert zufällige Schnitte gemeinsam, in vielen kleinen Schritten (Gradientenabstieg).', 'GradTree improves random cuts all together, in many small moves (gradient descent).'] },
  { from: FIRST.to, text: [
    `Bester Stand von Start 1: ${RUN_WRONG[0]} Punkt falsch statt ${GREEDY_WRONG}.`,
    `Best state of start 1: ${RUN_WRONG[0]} dot wrong instead of ${GREEDY_WRONG}.`,
  ] },
  { from: STARTS[1].begin, text: ['Wie es ausgeht, hängt von den zufälligen Schnitten am Anfang ab. Also noch einmal, mit anderen.', 'How it ends depends on the random cuts at the start. So once more, with different ones.'] },
  { from: STARTS[2].to, text: [
    `Start 3 misslingt: ${RUN_WRONG[2]} falsche Punkte, mehr als die ${GREEDY_WRONG} des schrittweisen Baums.`,
    `Start 3 fails: ${RUN_WRONG[2]} wrong dots, more than the ${GREEDY_WRONG} of the step-by-step tree.`,
  ] },
  { from: STARTS[3].begin, text: ['Und so gehen die übrigen Starts aus.', 'And this is how the remaining starts turn out.'] },
  { from: CLOSING_AT, text: [
    `${FAILED} von ${RUNS.length} Starts enden schlechter als Schritt für Schritt. Darum macht GradTree im Paper mehrere Starts und behält den besten.`,
    `${FAILED} of ${RUNS.length} starts end worse than step by step. That is why GradTree, in the paper, makes several starts and keeps the best.`,
  ] },
].map(({ from, text }) => ({ at: from / STORY_MS, text }))

// Stands in for them under reduced motion, where the last picture is all there is.
const SUMMARY = [
  `Schritt für Schritt bleiben ${GREEDY_WRONG} von ${POINTS.length} Punkten falsch. GradTree verbessert alle Schnitte gemeinsam: Start 1 endet mit ${RUN_WRONG[0]}, doch ${FAILED} von ${RUNS.length} Starts enden schlechter. Im Paper behält es den besten von mehreren.`,
  `Step by step leaves ${GREEDY_WRONG} of ${POINTS.length} dots wrong. GradTree improves all cuts together: start 1 ends with ${RUN_WRONG[0]}, yet ${FAILED} of ${RUNS.length} starts end worse. In the paper it keeps the best of several.`,
]

const KIND_FILL = ['fill-blue-600 dark:fill-blue-400', 'fill-orange-600 dark:fill-orange-400']

const WAVE = 1100
const Plot = ({ width, height, regions, lines, label, now }) => {
  const x = (value) => MARGIN + (value / 1000) * (width - 2 * MARGIN)
  const y = (value) => height - MARGIN - (value / 1000) * (height - 2 * MARGIN)
  const size = width < 160 ? 2.4 : width < 240 ? 3.2 : 3.8

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block max-w-full" role="img" aria-label={label}>
      <rect x={MARGIN} y={MARGIN} width={width - 2 * MARGIN} height={height - 2 * MARGIN} fill={HALO} stroke="rgb(var(--bd-slate-300))" />
      {regions.map(({ box, kind }, index) => (
        <rect
          key={index}
          x={x(box.x0)}
          y={y(box.y1)}
          width={x(box.x1) - x(box.x0)}
          height={y(box.y0) - y(box.y1)}
          className={KIND_FILL[kind]}
          fillOpacity={0.17}
        />
      ))}
      {lines.map(({ feature, at, box, inside, drawn, fixed, badge }, index) => {
        if (!inside || drawn === 0) return null
        // The handle sits where the line meets the edge of the square; the line
        // is drawn from there.
        const ends = feature ? [box.x0, box.x1] : [box.y1, box.y0]
        const [from, to] = feature ? (box.x0 > 0 ? [ends[1], ends[0]] : ends) : (box.y1 < 1000 ? [ends[1], ends[0]] : ends)
        const until = from + (to - from) * drawn
        const spot = (value) => (feature ? [x(value), y(at)] : [x(at), y(value)])
        const [x1, y1] = spot(from)
        const [x2, y2] = spot(until)
        const green = fixed ? '' : 'stroke-primary-600 dark:stroke-primary-400'
        return (
          <g key={index}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={HALO} strokeWidth={index ? 5 : 6.5} />
            <line x1={x1} y1={y1} x2={x2} y2={y2} className={green} stroke={INK} strokeWidth={index ? 2.5 : 4} />
            <circle cx={x1} cy={y1} r={badge ? 10 : 6} className={fixed ? '' : 'fill-primary-700'} fill={INK} stroke={HALO} strokeWidth={1.5} />
            {badge && (
              <text x={x1} y={y1 + 4.5} textAnchor="middle" className="text-[13px] font-bold" fill={fixed ? HALO : '#fff'}>{badge}</text>
            )}
          </g>
        )
      })}
      {/* Dots go over the lines, so none is hidden by a cut. */}
      {POINTS.map((point) => {
        const [px, py, kind] = point
        const wrong = regions.some((region) => region.kind !== kind && holds(region.box, point))
        // At the start a wave runs across the dots, left to right.
        const born = ease(clamp((now - px * 0.7) / 400))
        const r = (wrong ? size + 0.6 : size) * (0.5 + 0.5 * born + 0.6 * Math.sin(Math.PI * born))
        const look = {
          className: KIND_FILL[kind],
          opacity: (wrong || regions.length === 0 ? 1 : 0.45) * (0.4 + 0.6 * born),
          stroke: wrong ? INK : 'none',
          strokeWidth: 2,
        }
        return kind
          ? <path key={`${px}-${py}`} d={`M${x(px)} ${y(py) - r * 1.3}l${r * 1.3} ${r * 1.3}l${-r * 1.3} ${r * 1.3}l${-r * 1.3} ${-r * 1.3}z`} {...look} />
          : <circle key={`${px}-${py}`} cx={x(px)} cy={y(py)} r={r} {...look} />
      })}
    </svg>
  )
}

const Panel = ({ name, method, tree, height, width, label, now }) => {
  const { pick } = useLanguage()
  const narrow = width < 220
  return (
    <>
      <div className={narrow ? '' : 'flex h-11 items-end justify-between gap-3 px-3'}>
        <div>
          <p className="text-sm font-bold leading-5 text-slate-900 sm:text-base">{name}</p>
          <p className={`text-xs leading-4 text-slate-600 ${narrow ? 'min-h-[2rem]' : ''}`}>{method}</p>
        </div>
        <p className="whitespace-nowrap text-xs leading-8 text-slate-700">
          <span data-count className={`mr-1 font-bold tabular-nums text-slate-950 ${narrow ? 'text-2xl' : 'text-4xl'}`}>{tree.regions.length ? countWrong(tree.regions) : '–'}</span>
          {pick(`of ${POINTS.length} wrong`, `von ${POINTS.length} falsch`)}
        </p>
      </div>
      <Plot width={width} height={height} regions={tree.regions} lines={tree.lines} label={label} now={now} />
    </>
  )
}

// Each side takes plain numbers and draws again only when one of them changes:
// the greedy tree rests while the other one learns.
const GreedySide = memo(({ now, width, height }) => {
  const { pick } = useLanguage()
  const tree = GREEDY_TREES[GREEDY_AT.filter((at) => now >= at + CUT_TIME).length]
  return (
    <Panel
      name={pick('Step by step', 'Schritt für Schritt')}
      method={pick('greedy (CART), always the same', 'greedy (CART), immer gleich')}
      tree={{
        ...tree,
        lines: tree.lines.map((line, index) => ({
          ...line,
          drawn: ease(clamp((now - GREEDY_AT[index]) / CUT_TIME)),
          fixed: now >= GREEDY_AT[index] + CUT_TIME + 300,
          badge: index + 1,
        })),
      }}
      now={now}
      width={width}
      height={height}
      label={pick(
        `Greedy decision tree with three cuts on ${POINTS.length} dots. Its first cut sits far to the left and stays there. Wrong dots at the end: ${GREEDY_WRONG}.`,
        `Greedy gelernter Entscheidungsbaum mit drei Schnitten auf ${POINTS.length} Punkten. Der erste Schnitt sitzt weit links und bleibt dort. Falsche Punkte am Ende: ${GREEDY_WRONG}.`,
      )}
    />
  )
})
GreedySide.displayName = 'GreedySide'
const GREEDY_RESTS = GREEDY_AT[2] + CUT_TIME + 300

const TrainedSide = memo(({ start, time, appeared, now, width, height }) => {
  const { pick } = useLanguage()
  const { regions, lines } = trainedTree(RUNS[start], time)
  return (
    <Panel
      name={pick('All together', 'Alle gemeinsam')}
      method={pick(`GradTree, start ${start + 1} of ${RUNS.length}`, `GradTree, Start ${start + 1} von ${RUNS.length}`)}
      tree={{ regions: appeared === 1 ? regions : [], lines: lines.map((line) => ({ ...line, drawn: appeared })) }}
      now={now}
      width={width}
      height={height}
      label={pick(
        `Decision tree with three cuts on the same dots, all moved together by gradient descent from random start ${start + 1}. Wrong dots at the end: ${RUN_WRONG[start]}.`,
        `Entscheidungsbaum mit drei Schnitten auf denselben Punkten, alle gemeinsam per Gradientenabstieg verschoben, Zufallsstart ${start + 1}. Falsche Punkte am Ende: ${RUN_WRONG[start]}.`,
      )}
    />
  )
})
TrainedSide.displayName = 'TrainedSide'

// One result in the strip, and the button that plays its start again. While the
// start learns, it counts along with the picture.
const Tile = memo(({ start, value, known, current, live, onPlay }) => {
  const { pick } = useLanguage()
  const count = RUN_WRONG[start]
  const failed = count > GREEDY_WRONG
  return (
    <li>
      <button
        type="button"
        aria-pressed={current}
        aria-label={pick(
          `Start ${start + 1}: ${count} wrong${failed ? ', worse than step by step' : ''}. Watch it learn.`,
          `Start ${start + 1}: ${count} falsch${failed ? ', schlechter als Schritt für Schritt' : ''}. Beim Lernen zusehen.`,
        )}
        onClick={() => onPlay(start)}
        className={`flex h-10 w-full items-center justify-center rounded-md lg:h-9 border-2 text-base font-bold tabular-nums hover:border-primary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 ${
          known
            ? failed ? 'border-red-400 bg-red-50 text-red-700' : 'border-primary-200 bg-primary-50 text-primary-800'
            : live ? 'border-slate-400 bg-white text-slate-800' : 'border-dashed border-slate-300'
        } ${current ? 'ring-2 ring-[#fff] ring-offset-2 ring-offset-slate-950' : ''}`}
      >
        {known && failed && <span aria-hidden="true" className="mr-0.5 text-xs">✕</span>}{value}
      </button>
    </li>
  )
})
Tile.displayName = 'Tile'

// Width of the commentary between the two trees.
const MIDDLE = 330

// Laid out as a duel on a dark stage: one tree on each side, the commentary and
// the results between them. It is dark in both themes.
const GradTreeVisual = ({ paper, idea }) => {
  const { pick } = useLanguage()
  const story = useStory(STORY_MS)
  const { ref, progress, done, still, finish, speed } = story
  const room = useRoom()
  const box = useRef(null)
  const [width, setWidth] = useState(520)
  // The start on the right after the story, and how far its replay is (0..1).
  const [trial, setTrial] = useState({ start: 0, time: 1, chosen: false })
  const training = trial.time < 1

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!training) return undefined
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const step = Math.min(Math.max(now - last, 0), 64) * speed
      last = now
      setTrial((current) => ({ ...current, time: Math.min(1, current.time + step / TRIAL_MS) }))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [training, speed])

  // Played again, the story is about the first start.
  if (!done && trial.chosen) setTrial({ start: 0, time: 1, chosen: false })
  const replayStart = useCallback((start) => {
    finish()
    setTrial({ start, time: still ? 1 : 0, chosen: true })
  }, [finish, still])

  // Side by side also on most phones, so trees, subtitles and results fit on
  // one screen; only the narrowest ones stack them.
  // On a wide screen the commentary stands between them, and the trees are as
  // tall as the window lets them.
  const duel = width >= 780
  const wide = width >= 440
  const beside = width >= 240
  const gap = wide ? 24 : 10
  const plotWidth = duel ? Math.floor((width - MIDDLE - 2 * gap) / 2) : beside ? Math.floor((width - gap) / 2) : width
  const plotHeight = duel
    ? Math.min(Math.max(room - 288, 205), plotWidth)
    : beside ? Math.round(Math.min(plotWidth * (wide ? 0.8 : 1.35), 340)) : 170

  // What the right side shows: in the story the start whose turn it is, after it
  // the one the visitor chose.
  const now = progress * STORY_MS
  const turn = now >= CLOSING_AT ? 0 : Math.max(0, STARTS.filter((slot) => now >= slot.begin).length - 1)
  const shown = done ? trial.start : turn
  const time = done ? trial.time : clamp((now - STARTS[turn].from) / (STARTS[turn].to - STARTS[turn].from))
  const appeared = done ? 1 : ease(clamp((now - LINES_AT) / 600))
  const begun = appeared === 1
  const wrongNow = time < 1 && begun ? countWrong(trainedTree(RUNS[shown], time).regions) : RUN_WRONG[shown]

  const number = trial.start + 1
  const wrong = RUN_WRONG[trial.start]
  const learning = pick(
    `Start ${number}: all three cuts are learning. The step-by-step tree has no random start, so it stays the same.`,
    `Start ${number}: Alle drei Schnitte lernen. Der schrittweise Baum hat keinen Zufallsstart und bleibt deshalb gleich.`,
  )
  const answer = trial.chosen && done && (training
    ? learning
    : wrong < GREEDY_WRONG
      ? pick(
        `Start ${number}: ${wrong} ${wrong === 1 ? 'dot' : 'dots'} wrong, step by step it was ${GREEDY_WRONG}.`,
        `Start ${number}: ${wrong} ${wrong === 1 ? 'Punkt' : 'Punkte'} falsch, Schritt für Schritt waren es ${GREEDY_WRONG}.`,
      )
      : pick(
        `Start ${number} ends with ${wrong} wrong dots, more than the ${GREEDY_WRONG} of the step-by-step tree.`,
        `Start ${number} endet mit ${wrong} falschen Punkten, mehr als die ${GREEDY_WRONG} des schrittweisen Baums.`,
      ))

  return (
    <article className="dark overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-xl">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-slate-200 px-4 py-4 sm:flex-nowrap sm:px-6 sm:py-2.5">
        <PaperPage paper={paper} className="hidden w-[3.25rem] sm:block" />
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
          <PaperMeta paper={paper} />
          <h4 className="text-lg font-bold leading-snug text-slate-950">{paper.title}</h4>
          <PaperAuthors paper={paper} />
        </div>
      </div>
      <div className="px-4 pb-4 pt-4 sm:px-6">
        <p className="mx-auto max-w-2xl text-center font-heading text-lg font-bold leading-snug tracking-tight text-slate-950 lg:max-w-none lg:text-xl">{pick(idea[1], idea[0])}</p>
        <div ref={ref} data-stage className="mt-3">
          <div
            ref={box}
            className="grid gap-y-4"
            style={{
              columnGap: gap,
              gridTemplateColumns: duel ? `minmax(0,1fr) ${MIDDLE}px minmax(0,1fr)` : beside ? 'repeat(2,minmax(0,1fr))' : 'minmax(0,1fr)',
            }}
          >
            <div className="min-w-0"><GreedySide now={Math.min(now, GREEDY_RESTS)} width={plotWidth} height={plotHeight} /></div>
            <div className={`min-w-0 transition-opacity duration-500 motion-reduce:transition-none ${duel ? 'order-last' : ''} ${now < LINES_AT ? 'opacity-40' : ''}`}>
              <TrainedSide start={shown} time={time} appeared={appeared} now={Math.min(now, WAVE)} width={plotWidth} height={plotHeight} />
            </div>
            <div className="flex min-w-0 flex-col justify-center gap-2" style={duel || !beside ? undefined : { gridColumn: 'span 2' }}>
              {still ? (
                <div className="grid items-center text-center text-[15px] font-medium leading-5 text-slate-900">
                  <p className={`col-start-1 row-start-1 ${answer ? 'invisible' : ''}`}>{pick(SUMMARY[1], SUMMARY[0])}</p>
                  <p aria-live="polite" className="col-start-1 row-start-1">{answer}</p>
                </div>
              ) : (
                <Captions
                  story={story}
                  captions={CAPTIONS}
                  answer={answer}
                  longest={learning}
                  className="items-center text-center text-base font-medium leading-[1.4rem] text-slate-900"
                />
              )}
              <Playback story={story} />
              <ol
                aria-label={pick(`GradTree from ${RUNS.length} random starts: wrong dots`, `GradTree mit ${RUNS.length} Zufallsstarts: falsche Punkte`)}
                className={`grid gap-1.5 ${wide && !duel ? 'grid-cols-12' : beside ? 'grid-cols-6' : 'grid-cols-4'}`}
              >
                {STARTS.map((slot, start) => {
                  const current = start === shown && now >= LINES_AT
                  const live = current && time < 1
                  const known = now >= slot.to && !live
                  return (
                    <Tile
                      key={start}
                      start={start}
                      value={known ? RUN_WRONG[start] : live && begun ? wrongNow : ''}
                      known={known}
                      current={current}
                      live={live}
                      onPlay={replayStart}
                    />
                  )
                })}
              </ol>
              <p className="text-center text-xs leading-4 text-slate-700">
                {pick(
                  'Wrong dots per start, ✕ worse than step by step. Click a start to watch it.',
                  'Falsche Punkte je Start, ✕ schlechter als Schritt für Schritt. Zum Ansehen anklicken.',
                )}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-3 border-t border-slate-200 pt-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <PaperLink paper={paper} className="shrink-0 sm:order-last" />
          <DataNote
            short={[
              'Umrandete Punkte liegen auf der falschen Seite. Erfundene Punkte, so gewählt, dass der Unterschied groß ist; zwölf aufgezeichnete Läufe eines vereinfachten Trainings, jeder bis zu dem Stand, den das Training selbst am besten bewertet.',
              'Ringed dots are on the wrong side. Made-up dots, chosen so that the difference is large; twelve recorded runs of a simplified training, each shown up to the state the training itself scores best.',
            ]}
            more={[
              'Gezählt wird auf den Punkten, aus denen beide Bäume lernen. Im Paper, auf neuen Daten: GradTree auf 13 von 22 Datensätzen mit zwei Klassen vorn, CART auf 6; bei mehr Klassen lag CART insgesamt vorn.',
              'Mistakes are counted on the dots both trees learn from. In the paper, on new data: GradTree came first on 13 of 22 two-class datasets, CART on 6; with more classes CART was ahead overall.',
            ]}
          />
        </div>
      </div>
    </article>
  )
}

export default GradTreeVisual
