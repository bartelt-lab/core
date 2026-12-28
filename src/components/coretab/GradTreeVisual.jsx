import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { GREEDY, POINTS, RUNS } from './GradTreeExample'
import VisualFrame from './VisualFrame'
import useStory from './useStory'

// Two trees with three cuts each on the same points: on the left the greedy one,
// cut by cut, on the right one whose cuts all move together under gradient
// descent. Both are replays of recorded computations (GradTreeExample.js), a
// training run up to its lowest loss on these points; the
// regions and the wrong points are worked out from the lines on screen.
const STORY_MS = 17000
const TRIAL_MS = 4200
const MARGIN = 11
const INK = 'rgb(var(--tx-slate-800))'
const HALO = 'rgb(var(--bg-white))'
const SQUARE = { x0: 0, x1: 1000, y0: 0, y1: 1000 }

// When each greedy cut is drawn, when the right side appears and trains, and
// when the results of the other starts come in.
const GREEDY_AT = [0.2, 0.28, 0.36]
const CUT_TIME = 0.05
const LINES_AT = 0.45
const TRAINING = [0.5, 0.71]
const RESULTS = [0.84, 0.94]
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

// The first start does the talking, but the story ends with how all of them went.
const CAPTIONS = [
  { at: 0, text: ['Drei gerade Schnitte sollen Kreise von Rauten trennen: ein kleiner Entscheidungsbaum.', 'Three straight cuts should separate circles from diamonds: a small decision tree.'] },
  { at: 0.19, text: ['Üblich ist ein Schnitt nach dem anderen: Jeder ist im Moment der beste und bleibt dann fest.', 'The usual way goes step by step: each cut is the best one at that moment, then it stays put.'] },
  { at: 0.44, text: ['GradTree beginnt mit zufälligen Schnitten und verbessert alle gemeinsam in vielen kleinen Schritten, wie beim Training neuronaler Netze (Gradientenabstieg).', 'GradTree starts with random cuts and improves them all together in many small steps, the way neural networks are trained (gradient descent).'] },
  { at: 0.72, text: [
    `Bester Stand des ersten Starts: ${RUN_WRONG[0]} Punkt falsch statt ${GREEDY_WRONG}, bei gleich vielen Schnitten.`,
    `Best state of the first start: ${RUN_WRONG[0]} dot wrong instead of ${GREEDY_WRONG}, with the same number of cuts.`,
  ] },
  { at: 0.84, text: [
    `Nicht jeder Start gelingt: ${FAILED} von ${RUNS.length} enden schlechter als Schritt für Schritt. Darum macht GradTree im Paper mehrere Starts und behält den besten.`,
    `Not every start works out: ${FAILED} of ${RUNS.length} end worse than step by step. That is why GradTree, in the paper, makes several starts and keeps the best.`,
  ] },
]

const KIND_FILL = ['fill-blue-600 dark:fill-blue-400', 'fill-orange-600 dark:fill-orange-400']

const Plot = ({ width, height, regions, lines, label }) => {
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
        const r = wrong ? size + 0.6 : size
        const look = {
          className: `${KIND_FILL[kind]} transition-opacity duration-200 motion-reduce:transition-none`,
          opacity: wrong || regions.length === 0 ? 1 : 0.45,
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

const Panel = ({ name, method, tree, height, width, dimmed, label }) => {
  const { pick } = useLanguage()
  const narrow = width < 160
  const started = tree.regions.length > 0
  return (
    <div className={`min-w-0 transition-opacity duration-500 motion-reduce:transition-none ${dimmed ? 'opacity-40' : ''}`}>
      <p className="text-sm font-bold leading-5 text-slate-900">{name}</p>
      <p className={`text-xs leading-4 text-slate-600 ${narrow ? 'min-h-[2rem]' : ''}`}>{method}</p>
      <p className="mb-1 mt-1 text-sm leading-8 text-slate-700">
        <span className="mr-1.5 text-2xl font-bold tabular-nums text-slate-950">{started ? countWrong(tree.regions) : '–'}</span>
        {narrow
          ? pick(`of ${POINTS.length} wrong`, `von ${POINTS.length} falsch`)
          : pick(`of ${POINTS.length} dots wrong`, `von ${POINTS.length} Punkten falsch`)}
      </p>
      <Plot width={width} height={height} regions={tree.regions} lines={tree.lines} label={label} />
    </div>
  )
}

const GradTreeVisual = ({ paper }) => {
  const { pick } = useLanguage()
  const story = useStory(STORY_MS)
  const { progress, done, still, finish } = story
  const box = useRef(null)
  const [width, setWidth] = useState(520)
  // The start on the right after the story, and how far its replay is (0..1).
  const [trial, setTrial] = useState({ start: 0, time: 1 })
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
      const step = Math.min(Math.max(now - last, 0), 64)
      last = now
      setTrial((current) => ({ ...current, time: Math.min(1, current.time + step / TRIAL_MS) }))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [training])

  // Played again, the story is about the first start.
  if (!done && trial.start !== 0) setTrial({ start: 0, time: 1 })

  const play = (start) => {
    finish()
    setTrial({ start, time: still ? 1 : 0 })
  }

  // Side by side also on most phones, so captions, trees and results fit on one
  // screen; only the narrowest ones stack them.
  const wide = width >= 440
  const beside = width >= 240
  const gap = wide ? 20 : 10
  const plotWidth = beside ? Math.floor((width - gap) / 2) : width
  const plotHeight = beside ? Math.round(Math.min(plotWidth * (wide ? 1.2 : 1.35), 330)) : 180

  const cutsMade = GREEDY_AT.filter((at) => progress >= at + CUT_TIME).length
  const greedy = GREEDY_TREES[cutsMade]
  const left = {
    ...greedy,
    lines: greedy.lines.map((line, index) => ({
      ...line,
      drawn: ease(clamp((progress - GREEDY_AT[index]) / CUT_TIME)),
      fixed: progress >= GREEDY_AT[index] + CUT_TIME + 0.02,
      badge: index + 1,
    })),
  }

  const time = done ? trial.time : clamp((progress - TRAINING[0]) / (TRAINING[1] - TRAINING[0]))
  const appeared = done ? 1 : ease(clamp((progress - LINES_AT) / 0.04))
  const trained = trainedTree(RUNS[trial.start], time)
  const right = {
    regions: appeared === 1 ? trained.regions : [],
    lines: trained.lines.map((line) => ({ ...line, drawn: appeared })),
  }

  const wrong = RUN_WRONG[trial.start]
  const number = trial.start + 1
  const arrived = RUNS.map((_, start) => progress >= (start === 0
    ? TRAINING[1]
    : RESULTS[0] + ((RESULTS[1] - RESULTS[0]) * start) / (RUNS.length - 1)))
  const learning = pick(
    `Start ${number}: all three cuts are learning. The step-by-step tree has no random start, so it stays the same.`,
    `Start ${number}: Alle drei Schnitte lernen. Der schrittweise Baum hat keinen Zufallsstart und bleibt deshalb gleich.`,
  )
  const result = !done
    ? ''
    : training
      ? learning
      : wrong < GREEDY_WRONG
        ? pick(
          `Start ${number}: ${wrong} ${wrong === 1 ? 'dot' : 'dots'} wrong, step by step it was ${GREEDY_WRONG}.`,
          `Start ${number}: ${wrong} ${wrong === 1 ? 'Punkt' : 'Punkte'} falsch, Schritt für Schritt waren es ${GREEDY_WRONG}.`,
        )
        : pick(
          `Start ${number} ends with ${wrong} wrong dots, more than the ${GREEDY_WRONG} of the step-by-step tree.`,
          `Start ${number} endet mit ${wrong} falschen Punkten, mehr als die ${GREEDY_WRONG} des schrittweisen Baums.`,
        )

  return (
    <VisualFrame
      paper={paper}
      story={story}
      title={['GradTree lernt alle Schnitte eines Entscheidungs\u00adbaums gemeinsam, so wie man neuronale Netze trainiert', 'GradTree learns all cuts of a decision tree together, the way neural networks are trained']}
      captions={CAPTIONS}
      control={(
        <p className="text-sm leading-6 text-slate-700">
          {pick(
            'Choose one of the twelve results under the picture and watch how that start learns.',
            'Wählen Sie eines der zwölf Ergebnisse unter dem Bild und sehen Sie zu, wie dieser Start lernt.',
          )}
        </p>
      )}
      result={(
        // The longest answer holds the space, so the panel keeps its height.
        <div className="grid">
          <p aria-hidden="true" className="invisible col-start-1 row-start-1">{learning}</p>
          <p className="col-start-1 row-start-1 font-semibold text-slate-900">{result}</p>
        </div>
      )}
      note={[
        'Erfundene Punkte, so gewählt, dass der Unterschied groß ist. Rechts zwölf aufgezeichnete Läufe eines vereinfachten Trainings, jeder bis zu dem Moment, den das Training selbst am besten bewertet; gezählt wird auf den Punkten, aus denen beide Bäume lernen. Im Paper, auf neuen Daten: GradTree auf 13 von 22 Datensätzen mit zwei Klassen vorn, CART auf 6; bei mehr Klassen lag CART insgesamt vorn.',
        'Made-up dots, chosen so that the difference is large. Right: twelve recorded runs of a simplified training, each shown up to the moment the training itself scores best; mistakes are counted on the dots both trees learn from. In the paper, on new data: GradTree came first on 13 of 22 two-class datasets, CART on 6; with more classes CART was ahead overall.',
      ]}
    >
      <div ref={box} className={`grid gap-y-3 ${beside ? 'grid-cols-2' : ''}`} style={{ columnGap: gap }}>
        <Panel
          name={pick('Step by step', 'Schritt für Schritt')}
          method={pick('greedy, as in CART: always the same', 'greedy, wie bei CART: immer gleich')}
          tree={left}
          width={plotWidth}
          height={plotHeight}
          label={pick(
            `Greedy decision tree with three cuts on ${POINTS.length} dots. Its first cut sits far to the left and stays there. Wrong dots at the end: ${GREEDY_WRONG}.`,
            `Greedy gelernter Entscheidungsbaum mit drei Schnitten auf ${POINTS.length} Punkten. Der erste Schnitt sitzt weit links und bleibt dort. Falsche Punkte am Ende: ${GREEDY_WRONG}.`,
          )}
        />
        <Panel
          name={pick('All together', 'Alle gemeinsam')}
          method={pick(`GradTree, start ${number} of ${RUNS.length}`, `GradTree, Start ${number} von ${RUNS.length}`)}
          tree={right}
          width={plotWidth}
          height={plotHeight}
          dimmed={progress < LINES_AT - 0.01}
          label={pick(
            `Decision tree with three cuts on the same dots, all moved together by gradient descent from random start ${number}. Wrong dots at the end: ${wrong}.`,
            `Entscheidungsbaum mit drei Schnitten auf denselben Punkten, alle gemeinsam per Gradientenabstieg verschoben, Zufallsstart ${number}. Falsche Punkte am Ende: ${wrong}.`,
          )}
        />
        <p className={`text-xs leading-4 text-slate-600 ${beside ? 'col-span-2' : ''}`}>
          {pick('Ringed dots are on the wrong side.', 'Umrandete Punkte liegen auf der falschen Seite.')}
        </p>
        <div className={beside ? 'col-span-2' : ''}>
          <p className="text-sm font-bold leading-5 text-slate-900">
            {pick(`GradTree from ${RUNS.length} random starts: wrong dots`, `GradTree mit ${RUNS.length} Zufallsstarts: falsche Punkte`)}
          </p>
          <ol className={`mt-2 grid gap-1.5 ${wide ? 'grid-cols-12' : beside ? 'grid-cols-6' : 'grid-cols-4'}`}>
            {RUN_WRONG.map((count, start) => {
              const failed = count > GREEDY_WRONG
              const known = arrived[start]
              return (
                <li key={start}>
                  <button
                    type="button"
                    aria-pressed={done && start === trial.start}
                    aria-label={pick(
                      `Start ${start + 1}: ${count} wrong${failed ? ', worse than step by step' : ''}. Watch it learn.`,
                      `Start ${start + 1}: ${count} falsch${failed ? ', schlechter als Schritt für Schritt' : ''}. Beim Lernen zusehen.`,
                    )}
                    onClick={() => play(start)}
                    className={`flex h-11 w-full items-center justify-center rounded-lg border-2 text-base font-bold tabular-nums transition hover:border-primary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
                      !known
                        ? 'border-dashed border-slate-300 bg-white'
                        : failed
                          ? 'border-red-700 bg-red-50 text-red-700 dark:border-red-400'
                          : 'border-primary-200 bg-primary-50 text-primary-800'
                    } ${done && start === trial.start ? 'ring-2 ring-slate-900 ring-offset-2 ring-offset-slate-50 dark:ring-white dark:ring-offset-slate-950' : ''}`}
                  >
                    <span className={`transition-opacity duration-300 motion-reduce:transition-none ${known ? '' : 'opacity-0'}`}>
                      {failed && <span aria-hidden="true" className="mr-0.5 text-xs">✕</span>}{count}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p className={`mt-2 text-xs leading-4 text-slate-600 transition-opacity duration-300 motion-reduce:transition-none ${progress >= RESULTS[1] ? '' : 'opacity-0'}`}>
            {pick(`✕ worse than step by step (${GREEDY_WRONG})`, `✕ schlechter als Schritt für Schritt (${GREEDY_WRONG})`)}
          </p>
        </div>
      </div>
    </VisualFrame>
  )
}

export default GradTreeVisual
