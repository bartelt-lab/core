import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FaCheck, FaTimes } from 'react-icons/fa'
import { useLanguage } from '../../i18n/useLanguage'
import { PARCELS, TRAINING } from './GrandeExample'
import { Captions, DataNote, PaperAuthors, PaperLink, PaperMeta, Playback } from './parts'
import useRoom from './useRoom'
import useStory from './useStory'

// A forest at night. Every tree is a small decision tree with three cuts; a
// parcel climbs each of them to one leaf, and the light there is as large as
// the tree's share of the decision for this parcel. First the forest learns, then four parcels
// pass. All of it is recorded from real training runs (GrandeExample.js).
const LEARNT = 7700
const CLIMB = 1300
// When each parcel comes, in milliseconds. The last one stays for the end.
const COMES = [8200, 12800, 16500, 20300]
const CLOSING = 24600
const STORY_MS = 29400
const LAST = TRAINING.length - 1
// Room for the parcel's card left of the trees on a wide screen.
const CARD = 212
const TREES = Array.from({ length: 24 }, (_, tree) => tree)
const BACK_TO_FRONT = [...TREES].reverse()

const CAPTIONS = [
  { from: 0, text: ['24 Bäume lernen an 2.000 erfundenen Paketen: Kommt eines zu spät?', '24 trees learn from 2,000 made-up parcels: will one arrive late?'] },
  { from: 3200, text: ['XGBoost baut Baum für Baum. Hier lernen alle gemeinsam, Schritt für Schritt (Gradientenabstieg).', 'XGBoost builds tree after tree. Here all learn together, step by step (gradient descent).'] },
  { from: COMES[0], text: ['In jedem Baum erreicht das Paket ein Blatt. Das größte Licht trägt 89 % der Entscheidung.', 'In every tree the parcel reaches one leaf. The largest light carries 89% of the decision.'] },
  { from: COMES[1], text: ['Wieder Express, nun mit Zoll: Andere Bäume teilen sich die Entscheidung.', 'Express again, but with customs: now other trees share the decision.'] },
  { from: COMES[2], text: ['Viel Gewicht ist keine Garantie: Dieses Paket kommt doch zu spät.', 'Much weight is no guarantee: this parcel arrives late after all.'] },
  { from: COMES[3], text: ['Schnee, weiter Weg: Nun führt ein anderer Baum. Unten bleibt jedes Licht gleich groß.', 'Snow, a long way: now another tree leads. Below, each light keeps its size.'] },
  { from: CLOSING, text: ['Mal entscheidet fast ein Baum allein, mal entscheiden viele. Wer wann zählt, lernt GRANDE mit.', 'Sometimes one tree nearly decides alone, sometimes many do. GRANDE learns which count when.'] },
].map(({ from, text }) => ({ at: from / STORY_MS, text }))

// What the paper measured, [number, meaning], each [German, English].
const FACTS = [
  [['10 von 19', '10 of 19'], ['Mal vorn unter vier Verfahren: 7 der 9 Tabellen unter 3.000 Zeilen, 3 der 10 größeren', 'times first of four methods: 7 of the 9 tables under 3,000 rows, 3 of the 10 larger ones']],
  [['47 s', '47 s'], ['Rechenzeit im Mittel; NODE 131 s, CatBoost 3,7 s, XGBoost 0,2 s', 'mean runtime; NODE 131 s, CatBoost 3.7 s, XGBoost 0.2 s']],
]

const NAMES = [['Express, nah', 'Express, near'], ['Express, Zoll', 'Express, customs'], ['Express, leicht', 'Express, light'], ['Schnee, weit', 'Snow, far']]

const SENTENCE = 'min-h-[4.5rem] items-center px-4 text-center text-base font-semibold leading-6 text-slate-950 sm:min-h-[3rem] sm:px-6 lg:min-h-[1.5rem]'

const clamp = (value) => Math.min(1, Math.max(0, value))
const ease = (t) => t * t * (3 - 2 * t)
const mix = (from, to, t) => from + (to - from) * t
const percent = (share) => Math.round(share / 10)

// The leaf a tree leads to and what it says, from one digit of the recording.
const read = (digits, tree) => ({ leaf: digits[tree] % 4, late: digits[tree] > 3 })
const strongest = (shares) => shares.indexOf(Math.max(...shares))

// The forest between two recorded moments of the training: cuts and shares glide,
// a change of leaf is a switch.
const learning = (position) => {
  const [now, next] = [TRAINING[Math.floor(position)], TRAINING[Math.ceil(position)]]
  const t = position % 1
  const glide = (part) => now[part].map((value, index) => mix(value, next[part][index], t))
  return { wrong: Math.round(mix(now[0], next[0], t)), leans: glide(1), digits: now[2], shares: glide(3), fixedVotes: now[4], fixedShares: glide(5) }
}
const FINAL = learning(LAST)

// Where the trees stand: in rows, the first trees in front, every other row moved
// by half a gap.
const plant = (left, width, height) => {
  const columns = width < 560 ? 6 : 8
  const rows = 24 / columns
  const gap = width / (columns + 0.5)
  const size = Math.min(height * 0.5, gap * 1.25)
  return TREES.map((tree) => {
    const row = rows - 1 - Math.floor(tree / columns)
    const far = row / (rows - 1)
    const tall = size * (1 - 0.22 * (1 - far))
    return { x: left + gap * ((tree % columns) + (row % 2 ? 0.75 : 0.5)), y: mix(26 + size * 0.78, height - 7, far), tall }
  }).map((spot) => ({ ...spot, reach: Math.min(52, size * 0.5) }))
}

// Forks and leaves of a tree. A fork leans by the threshold of its cut; at or
// above the threshold the way goes right.
const shape = ({ x, y, tall }, leans) => {
  const lean = leans.map((value) => (value / 30) * tall * 0.17)
  const root = [x + lean[0], y - tall * 0.4]
  const forks = [1, -1].map((side, index) => [root[0] + side * tall * 0.25 + lean[index + 1], root[1] - tall * 0.24])
  const leaves = [0, 1, 2, 3].map((leaf) => {
    const fork = forks[leaf >> 1]
    return [fork[0] + (leaf % 2 ? -1 : 1) * tall * 0.13, fork[1] - tall * (leaf === 1 || leaf === 2 ? 0.27 : 0.15)]
  })
  return { base: [x, y], root, forks, leaves }
}
const line = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`

const Tree = memo(({ spot, a, b, c }) => {
  const { base, root, forks, leaves } = shape(spot, [a, b, c])
  const thick = spot.tall / 24
  return (
    <g>
      <g fill="#1d453f">
        {leaves.map(([x, y], leaf) => <circle key={leaf} cx={x} cy={y} r={spot.tall * (leaf === 1 || leaf === 2 ? 0.19 : 0.16)} />)}
      </g>
      <g fill="none" stroke="#4b6b63" strokeLinecap="round" strokeLinejoin="round">
        <path d={line([base, root])} strokeWidth={thick * 1.7} />
        <path d={leaves.map((leaf, index) => line([root, forks[index >> 1], leaf])).join('')} strokeWidth={thick * 0.8} />
      </g>
    </g>
  )
})
Tree.displayName = 'Tree'

const star = (x, y, r) => [0, 1, 2, 3].map((k) => {
  const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][k]
  const [ex, ey] = [[1, -1], [1, 1], [-1, 1], [-1, -1]][k]
  return `${k ? 'L' : 'M'}${x + dx * r} ${y + dy * r}L${x + ex * r * 0.3} ${y + ey * r * 0.3}`
}).join('') + 'z'

// Late is a round light, on time a star, so that colour is not alone.
const Light = ({ x, y, r, late }) => (late
  ? <circle cx={x} cy={y} r={r} fill="#fbbf24" />
  : <path d={star(x, y, r * 1.35)} fill="#a5e4ff" />)

// Under the trees: rows of ground, darker towards the front.
const Ground = memo(({ width, height, rows }) => (
  <>
    {rows.map((y, row) => (
      <path
        key={y}
        d={`M0 ${y - 5}Q${width * 0.25} ${y - 15 + row * 4} ${width * 0.5} ${y - 6}T${width} ${y - 8}V${height}H0z`}
        fill={['#1c3a4a', '#16303a', '#11272c', '#0c1d20'][row + 4 - rows.length]}
      />
    ))}
  </>
))
Ground.displayName = 'Ground'

// Stars twinkle with the story, so the night is alive while a parcel rests.
const Stars = memo(({ width, height, now }) => TREES.map((k) => (
  <circle key={k} cx={(k * 397 + 30) % width} cy={(k * 61) % (height * 0.3)} r={k % 4 ? 0.9 : 1.5} fill="#dbeafe" opacity={0.5 + 0.4 * Math.sin(now / 420 + k * 2.4)} />
)))
Stars.displayName = 'Stars'

// The forest for one moment. `climb` runs from 0 to 1 while a parcel goes up; the
// lights of the one before (`before`) go out meanwhile.
const Forest = memo(({ left, width, height, position, parcel, before, climb, words, unit, label }) => {
  const spots = useMemo(() => plant(left, width - left, height), [left, width, height])
  const rows = useMemo(() => [...new Set(spots.map(({ y }) => y))].reverse(), [spots])
  const { leans, ...learnt } = learning(position)
  const [digits, shares] = position < LAST ? [learnt.digits, learnt.shares] : [PARCELS[parcel][3], PARCELS[parcel][4]]
  const shapes = spots.map((spot, tree) => shape(spot, leans.slice(tree * 3, tree * 3 + 3)))
  const up = clamp(climb / 0.6)
  const glow = ease(clamp((climb - 0.5) / 0.5))
  const out = 1 - clamp(climb / 0.3)

  const lights = (source, weights, strength) => TREES.map((tree) => {
    const { leaf, late } = read(source, tree)
    const [x, y] = shapes[tree].leaves[leaf]
    // The area of the light is the share.
    const r = spots[tree].reach * Math.sqrt((weights[tree] / 1000) * strength)
    return (
      <g key={tree}>
        <circle cx={x} cy={y} r={r} fill={late ? 'url(#grande-late)' : 'url(#grande-time)'} />
        <Light x={x} y={y} r={Math.max(1.3 * strength, r * 0.26)} late={late} />
      </g>
    )
  })

  const top = strongest(shares)
  const { leaf } = read(digits, top)
  const [topX, topY] = shapes[top].leaves[leaf]
  const text = `${percent(shares[top])}${unit}${position < LAST || !words ? '' : ` · ${words}`}`
  const half = text.length * 3.7
  const textX = Math.min(width - half - 4, Math.max(left + half + 4, topX))
  const textY = Math.max(15, topY - Math.max(14, spots[top].reach * Math.sqrt(shares[top] / 1000) * 0.62))

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="relative block max-w-full" role="img" aria-label={label}>
      <defs>
        {[['grande-late', '#f59e0b', '#fde68a'], ['grande-time', '#38bdf8', '#e0f7ff']].map(([id, color, core]) => (
          <radialGradient key={id} id={id}>
            <stop offset="0" stopColor={core} stopOpacity="0.95" />
            <stop offset="0.3" stopColor={color} stopOpacity="0.6" />
            <stop offset="0.85" stopColor={color} stopOpacity="0.2" />
            <stop offset="1" stopColor={color} stopOpacity="0.12" />
          </radialGradient>
        ))}
      </defs>
      <Ground width={width} height={height} rows={rows} />
      {BACK_TO_FRONT.map((tree) => <Tree key={tree} spot={spots[tree]} a={leans[tree * 3]} b={leans[tree * 3 + 1]} c={leans[tree * 3 + 2]} />)}
      {/* The way the parcel takes, brighter where the tree counts more. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {TREES.map((tree) => {
          const { leaf: end, late } = read(digits, tree)
          const { base, root, forks, leaves } = shapes[tree]
          const settled = 0.18 + 0.82 * Math.sqrt(shares[tree] / 1000)
          return (
            <path
              key={tree}
              d={line([base, root, forks[end >> 1], leaves[end]])}
              pathLength={1}
              strokeDasharray={`${up} 2`}
              stroke={late ? '#fcd34d' : '#bae6fd'}
              strokeWidth={1 + 2 * settled}
              opacity={up === 0 ? 0 : mix(0.9, settled, glow)}
            />
          )
        })}
      </g>
      {out > 0 && climb > 0 && lights(PARCELS[before][3], PARCELS[before][4], out)}
      {glow > 0 && lights(digits, shares, glow)}
      <text x={textX} y={textY} textAnchor="middle" opacity={glow} className="text-[13px] font-bold tabular-nums" fill="#fff" stroke="#0b1a2b" strokeWidth={4} strokeLinejoin="round" paintOrder="stroke">{text}</text>
    </svg>
  )
})
Forest.displayName = 'Forest'

// The other forest: one weight per tree, so the size of its lights is the same
// for every parcel.
const FixedRow = memo(({ votes, shares }) => {
  const { pick } = useLanguage()
  return (
    <div className="flex flex-col gap-x-5 gap-y-1 border-t border-slate-200 px-4 py-1.5 sm:px-6 lg:h-[2.6rem] lg:flex-row lg:items-center">
      <p className="text-xs leading-4 text-slate-700 lg:w-[23rem] lg:shrink-0">
        <span className="font-bold text-slate-900">{pick('For comparison: one weight per tree, the same for every parcel.', 'Zum Vergleich: ein Gewicht je Baum, für alle Pakete gleich.')}</span>{' '}
        {pick('In the paper worse on 14 of 19 tables, better on 3.', 'Im Paper auf 14 von 19 Tabellen schlechter, auf 3 besser.')}
      </p>
      <svg viewBox="0 0 720 34" className="block w-full min-w-0 lg:h-[2.1rem] lg:flex-1" aria-hidden="true">
        {TREES.map((tree) => {
          const r = 34 * Math.sqrt(shares[tree] / 1000)
          return (
            <g key={tree}>
              <circle cx={15 + tree * 30} cy={17} r={r} fill={votes[tree] === '1' ? '#f59e0b' : '#38bdf8'} opacity={0.35} />
              <Light x={15 + tree * 30} y={17} r={Math.max(1.6, r * 0.4)} late={votes[tree] === '1'} />
            </g>
          )
        })}
      </svg>
    </div>
  )
})
FixedRow.displayName = 'FixedRow'

const Legend = memo(() => {
  const { pick } = useLanguage()
  return (
    <p className="flex flex-wrap gap-x-3">
      {[[true, pick('late', 'zu spät')], [false, pick('on time', 'pünktlich')]].map(([late, word]) => (
        <span key={word} className="flex items-center gap-1.5">
          <svg width="14" height="14" aria-hidden="true"><Light x={7} y={7} r={5} late={late} /></svg>
          {word}
        </span>
      ))}
    </p>
  )
})
Legend.displayName = 'Legend'

const Facts = memo(({ from, to, className }) => {
  const { pick } = useLanguage()
  return (
    <ul className={className}>
      {FACTS.slice(from, to).map(([number, meaning]) => (
        <li key={number[1]} className="flex items-baseline gap-3 lg:block">
          <span className="w-[5.6rem] shrink-0 whitespace-nowrap font-heading text-xl font-bold tabular-nums text-slate-950 lg:text-2xl lg:leading-7">{pick(number[1], number[0])}</span>
          <span className="block text-xs leading-4 text-slate-700">{pick(meaning[1], meaning[0])}</span>
        </li>
      ))}
    </ul>
  )
})
Facts.displayName = 'Facts'

const Verdict = ({ right, className }) => {
  const Icon = right ? FaCheck : FaTimes
  return <Icon className={`inline h-3 w-3 ${className}`} aria-hidden="true" />
}

const GrandeVisual = ({ paper, idea }) => {
  const { pick } = useLanguage()
  const story = useStory(STORY_MS)
  const { ref, progress, done, still, finish, speed } = story
  const room = useRoom()
  const box = useRef(null)
  const [width, setWidth] = useState(340)
  // The parcel chosen after the story, the one before it, and how far it is up.
  const [choice, setChoice] = useState({ parcel: 3, before: 3, climb: 1, chosen: false })
  const climbing = choice.climb < 1

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!climbing) return undefined
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const step = Math.min(Math.max(now - last, 0), 64) * speed
      last = now
      setChoice((current) => ({ ...current, climb: Math.min(1, current.climb + step / CLIMB) }))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [climbing, speed])

  // Played again, the story takes over.
  if (!done && choice.chosen) setChoice({ parcel: 3, before: 3, climb: 1, chosen: false })

  const now = progress * STORY_MS
  const turn = Math.max(0, COMES.filter((at) => now >= at).length - 1)
  const parcel = done ? choice.parcel : turn
  const before = done ? choice.before : Math.max(0, turn - 1)
  const climb = done ? choice.climb : now < COMES[0] ? 1 : clamp((now - COMES[turn]) / CLIMB)
  const position = Math.min(LAST, (now / LEARNT) * LAST)
  const trained = position === LAST
  const { wrong, fixedVotes, fixedShares } = trained ? FINAL : learning(position)

  const send = useCallback((next) => {
    finish()
    setChoice({ parcel: next, before: parcel, climb: still ? 1 : 0, chosen: true })
  }, [finish, parcel, still])

  const number = (value) => value.toLocaleString(pick('en-US', 'de-DE'))
  const outcome = (late) => (late ? pick('late', 'zu spät') : pick('on time', 'pünktlich'))
  const [[km, kg, ...traits], late, chance, , shares, rule, votes] = PARCELS[parcel]
  const says = chance >= 50
  const right = says === Boolean(late)
  const told = climb === 1 && trained
  const share = percent(Math.max(...shares))
  const words = rule.map(([column, above, value]) => [
    pick(`${above ? 'from' : 'under'} ${value} km`, `${above ? 'ab' : 'unter'} ${value} km`),
    pick(`${above ? 'from' : 'under'} ${value} kg`, `${above ? 'ab' : 'unter'} ${value} kg`),
    above ? pick('customs', 'Zoll') : pick('no customs', 'kein Zoll'),
    above ? pick('snow', 'Schnee') : pick('no snow', 'kein Schnee'),
    above ? pick('express', 'Express') : pick('no express', 'kein Express'),
  ][column]).join(', ')

  const wide = width >= 900
  const forestHeight = wide ? Math.min(430, Math.max(190, room - 306)) : width >= 560 ? 330 : 310

  const answer = choice.chosen && done && pick(
    `Parcel ${parcel + 1}: the strongest tree carries ${share}%. The forest says ${outcome(says)}, which is ${right ? 'right' : 'wrong'}.`,
    `Paket ${parcel + 1}: Der stärkste Baum trägt ${share} %. Der Wald sagt ${outcome(says)}, das ist ${right ? 'richtig' : 'falsch'}.`,
  )

  return (
    <article className="dark overflow-hidden rounded-2xl border border-slate-200 bg-[#0b1526] bg-gradient-to-b from-[#0a1022] to-[#12283a] text-slate-900 shadow-xl">
      <div className="px-4 pt-4 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_34rem] lg:gap-x-8 lg:pt-3">
        <div className="min-w-0">
          <PaperMeta paper={paper} />
          <h4 className="text-lg font-bold leading-snug text-slate-950">{paper.title}</h4>
          <PaperAuthors paper={paper} className="leading-5" />
        </div>
        <p className="mt-2 font-heading text-base font-bold leading-snug text-slate-950 lg:order-last lg:col-span-2 lg:mt-1 lg:text-center lg:text-[1.05rem] lg:leading-6">{pick(idea[1], idea[0])}</p>
        <div className="mt-3 lg:mt-0">
          <p className="text-xs font-bold leading-5 text-primary-700">{pick('Measured in the paper, on 19 public tables', 'Im Paper gemessen, an 19 öffentlichen Tabellen')}</p>
          <Facts from={0} to={2} className="mt-0.5 hidden grid-cols-2 gap-6 lg:grid" />
          <Facts from={0} to={1} className="lg:hidden" />
        </div>
      </div>

      <div ref={ref} data-stage className="mt-3 lg:mt-0">
        {/* Without motion one sentence stands for the story; the seven of it would
            push the forest off a small laptop. */}
        {still
          ? <p aria-live="polite" className={SENTENCE}>{answer || pick('24 trees, trained together by gradient descent. Each light: a tree’s weight for this parcel.', '24 Bäume, gemeinsam per Gradientenabstieg trainiert. Jedes Licht: das Gewicht eines Baums für dieses Paket.')}</p>
          : <Captions story={story} captions={CAPTIONS} answer={answer} className={SENTENCE} />}
        <div ref={box} className="relative">
          <svg width={width} height={forestHeight} className="absolute bottom-0 left-0" aria-hidden="true"><Stars width={width} height={forestHeight} now={now} /></svg>
          <div className={wide ? 'absolute inset-y-0 left-6 z-10 flex w-[11.5rem] flex-col justify-center gap-2.5 text-[13px] leading-5' : 'grid grid-cols-2 gap-3 px-4 pb-2 pt-1 text-[13px] leading-5 sm:px-6'}>
            <div className="rounded-lg border border-slate-300 bg-slate-950/50 px-3 py-1.5">
              <p className="font-bold text-slate-950">{pick('Parcel', 'Paket')} {parcel + 1}</p>
              <p className="text-slate-700">{km} km · {number(kg)} kg</p>
              <p className="text-slate-700">
                {[pick('Customs', 'Zoll'), pick('Snow', 'Schnee'), pick('Express', 'Express')].filter((_, index) => traits[index]).join(' · ')}
              </p>
              <p className="mt-0.5 text-slate-700">{pick('Forest:', 'Wald:')} <span aria-hidden={!told} className={`font-bold text-slate-950 transition-opacity ${told ? '' : 'opacity-0'}`}>{outcome(says)}</span></p>
              <p className="text-slate-700">
                {pick('Arrived:', 'Ankunft:')}{' '}
                <span aria-hidden={!told} className={`whitespace-nowrap font-bold transition-opacity ${told ? '' : 'opacity-0'} ${right ? 'text-primary-700' : 'text-red-700'}`}>
                  {outcome(late)} <Verdict right={right} className="-mt-0.5" />
                </span>
              </p>
            </div>
            <div className="tabular-nums text-slate-700">
              <p>{pick('Wrong:', 'Falsch:')} <span data-count className="font-bold text-slate-950">{wrong}</span> {pick('of 1,000 new', 'von 1.000 neuen')}</p>
              <Legend />
            </div>
          </div>
          <Forest
            left={wide ? CARD : 0}
            width={width}
            height={forestHeight}
            position={position}
            parcel={parcel}
            before={before}
            climb={climb}
            words={words}
            unit={pick('%', ' %')}
            label={pick(
              `Forest of 24 small decision trees at night. For parcel ${parcel + 1} the strongest tree carries ${share}% of the decision; its cuts: ${words}.`,
              `Wald aus 24 kleinen Entscheidungsbäumen bei Nacht. Bei Paket ${parcel + 1} trägt der stärkste Baum ${share} % der Entscheidung; seine Schnitte: ${words}.`,
            )}
          />
        </div>
        <div className="bg-[#0c1d20]">
          <FixedRow votes={trained ? votes : fixedVotes} shares={fixedShares} />
        </div>
      </div>

      <div className="border-t border-slate-200 bg-slate-950/40 px-4 pb-4 pt-2.5 sm:px-6 lg:pb-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
          <div role="group" aria-label={pick('Send a parcel through the forest', 'Ein Paket durch den Wald schicken')} className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
            {PARCELS.map((entry, index) => {
              const seen = now >= COMES[index] + CLIMB
              const good = (entry[2] >= 50) === Boolean(entry[1])
              const current = index === parcel
              return (
                <button
                  key={index}
                  type="button"
                  aria-pressed={current}
                  onClick={() => send(index)}
                  className={`flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] font-semibold transition-colors hover:border-primary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400 lg:h-9 ${current ? 'border-primary-600 bg-primary-50 text-slate-950' : 'border-slate-300 text-slate-800'}`}
                >
                  {index + 1} · {pick(NAMES[index][1], NAMES[index][0])}
                  {seen && <span className="sr-only">{good ? pick('forest right', 'Wald richtig') : pick('forest wrong', 'Wald falsch')}</span>}
                  <Verdict right={good} className={`${seen ? '' : 'opacity-0'} ${good ? 'text-primary-700' : 'text-red-700'}`} />
                </button>
              )
            })}
          </div>
          <Playback story={story} className="lg:flex-1" />
        </div>
        <Facts from={1} to={2} className="mt-4 space-y-2 lg:hidden" />
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8 lg:mt-2">
          <PaperLink paper={paper} className="shrink-0 sm:order-last" />
          <DataNote
            short={[
              'Erfundene, ausgewählte Pakete; beide Wälder wirklich trainiert. Das Beispiel zeigt, was die Gewichte tun, nicht, was sie nützen: Beide Wälder irren sich hier etwa gleich oft. Mit anderen Zufallsstarts entscheidet selten ein Baum fast allein.',
              'Made-up, hand-picked parcels; both forests really trained. The example shows what the weights do, not how much they help: here both forests are wrong about equally often. With other random starts, one tree rarely decides almost alone.',
            ]}
            more={[
              'GRANDE baut auf GradTree auf, das einen einzelnen Baum so trainiert. Dieser Wald hat 24 Bäume mit je drei Schnitten, die Wälder im Paper 512 bis 2.048 größere. Zwischen 14 aufgezeichneten Trainingsschritten gleitet das Bild. Der stärkste Baum trägt hier bei der Hälfte der 1.000 neuen Pakete höchstens 34 %, bei einem Fünftel über 80 %. Das ist ungewöhnlich viel: Über 20 Zufallsstarts gilt Letzteres im Mittel für 6 % der Pakete, bei 11 der Starts für keines. Falsch sind 97 Pakete, mit einem Gewicht je Baum 94; das liegt im Zufallsbereich, und selbst die Regel, nach der die Pakete erfunden sind, läge 88-mal daneben. Das Paper zeigt einen ausgewählten Phishing-Fall, in dem einer von 1.024 Bäumen 94 % trägt; was üblich ist, nennt es nicht. Ob solche spezialisierten Bäume helfen, hängt vom Datensatz ab. Ergebnisse des Papers: Macro-F1, Tabellen 2, 8, 9, 11 und 24, 19 Datensätze mit zwei Klassen und 500 bis 96.320 Zeilen, feinabgestimmte Verfahren. Bei allen zehn ersten Plätzen ist der Vorsprung kleiner als die Streuung, einer ist auf drei Stellen ein Gleichstand mit CatBoost. Mit Standardeinstellungen ist GRANDE 9-mal vorn. Abgestimmt wurden bei GRANDE 11 Einstellungen, bei XGBoost 4, bei CatBoost 3; mit nur 4 ist GRANDE 7-mal vorn, CatBoost 6-mal.',
              'GRANDE builds on GradTree, which trains a single tree this way. This forest has 24 trees with three cuts each, the paper’s forests 512 to 2,048 larger ones. The picture glides between 14 recorded training steps. Here the strongest tree carries at most 34% for half of the 1,000 new parcels and above 80% for a fifth. That is unusually much: over 20 random starts the latter holds for 6% of the parcels on average, and for none in 11 of the starts. 97 parcels are wrong, with one weight per tree 94; that is within chance, and even the rule the parcels were made with would miss 88. The paper shows one picked phishing case in which one of 1,024 trees carries 94%; it does not say what is usual. Whether such specialised trees help depends on the dataset. The paper’s results: macro F1, Tables 2, 8, 9, 11 and 24, 19 datasets with two classes and 500 to 96,320 rows, tuned methods. In all ten first places the lead is smaller than the spread, and one is a tie with CatBoost on three decimals. With default settings GRANDE comes first 9 times. For GRANDE 11 settings were tuned, for XGBoost 4, for CatBoost 3; with only 4, GRANDE is first 7 times and CatBoost 6.',
            ]}
          />
        </div>
      </div>
    </article>
  )
}

export default GrandeVisual
