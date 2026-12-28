import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { Captions, DataNote, PaperAuthors, PaperLink, PaperMeta, Playback } from './parts'
import useRoom from './useRoom'
import useStory from './useStory'

// Figure 4 of the paper: 27 models on the 51 datasets of TabArena, places by
// Elo. `alone` counts the datasets where the model is the only one at the top
// (irreplaceable), `shared` those where others are level with it (sufficient).
// Listed are the nine models with `alone` above zero, and RealMLP.
// Figure 5 (at alpha 0.05) and Figure 8 count TabPFN-2.5 as 5, Figure 8 and
// the text TabICLv2 as 9;
// Figure 4 is used throughout.
const DATASETS = 51
const MODELS = [
  { place: 1, name: 'TabPFN-2.6', alone: 1, shared: 10 },
  { place: 2, name: 'TabICLv2', alone: 8, shared: 13 },
  { place: 3, name: 'TabPFN-2.5', alone: 6, shared: 9 },
  { place: 4, name: 'RealMLP', alone: 0, shared: 2 },
  { place: 5, name: 'TabDPT', alone: 2, shared: 4 },
  { place: 6, name: 'TabM', alone: 1, shared: 3 },
  { place: 9, name: 'CatBoost', alone: 3, shared: 2 },
  { place: 10, name: 'ModernNCA', alone: 1, shared: 0 },
  { place: 17, name: 'SAP-RPT-OSS', alone: 1, shared: 3 },
  { place: 23, name: 'TabSTAR', mark: '*', alone: 2, shared: 3 },
]
const COMPARED = ['RealMLP', 'CatBoost']

// One mark per dataset. The figure gives counts, not which dataset is which,
// so the marks that become stars are simply spread evenly over the 51.
const STARS = MODELS.flatMap((model, row) => Array.from({ length: model.alone }, (_, slot) => ({ row, slot })))
const SHARED = DATASETS - STARS.length
const isStar = (index) => (index * STARS.length) % DATASETS < STARS.length
const MARKS = Array.from({ length: DATASETS }, (_, index) => {
  const starsBefore = Array.from({ length: index }, (_, i) => i).filter(isStar).length
  return isStar(index) ? { index, order: starsBefore, ...STARS[starsBefore] } : { index, order: index - starsBefore }
})
const STAR = Array.from({ length: 10 }, (_, i) => {
  const radius = i % 2 ? 0.5 : 1.15
  const angle = (Math.PI * i) / 5
  return `${(radius * Math.sin(angle)).toFixed(3)},${(-radius * Math.cos(angle)).toFixed(3)}`
}).join(' ')

// Eased share of the way from `from` to `to`, both in story progress.
const phase = (progress, from, to) => {
  const t = Math.min(1, Math.max(0, (progress - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
const mix = (a, b, t) => a + (b - a) * t

const layoutFor = (width, room) => {
  const wide = width >= 400
  const tiny = width < 260
  const columns = wide ? 26 : 13
  const cell = Math.min(width / columns, 24)
  const line = wide ? 20 : 18
  const poolTop = 28
  const listTop = poolTop + (DATASETS / columns > 2 ? 4 : 2) * line + 34
  // Beside the paper, the rows share the height that is left on the screen.
  const rowHeight = room ? Math.min(42, Math.max(24, Math.floor((room - listTop - 57) / MODELS.length))) : 38
  // A wider gap where the list skips places.
  let y = listTop
  const rows = MODELS.map((model, index) => {
    if (index) y += rowHeight + (model.place - MODELS[index - 1].place > 1 ? 13 : 3)
    return y
  })
  return {
    wide,
    rows,
    rowHeight,
    listTop,
    height: y + rowHeight,
    perLine: tiny ? 4 : 8,
    step: wide ? 25 : 13,
    starsLeft: wide ? 190 : tiny ? 130 : 146,
    size: wide ? 9 : tiny ? 5.5 : 6,
    dot: wide ? 6 : 5,
    labelTop: poolTop + (wide ? 1 : 2) * line,
    pool: (index) => ({ x: cell * ((index % columns) + 0.5), y: poolTop + line * (Math.floor(index / columns) + 0.5) }),
  }
}

const CAPTIONS = [
  { at: 0, text: ['27 Modelle, getestet auf 51 Datensätzen. Die Gesamtrangliste belohnt vor allem Modelle, die selten schlecht abschneiden.', '27 models, tested on 51 datasets. The overall ranking mainly rewards models that rarely do badly.'] },
  { at: 0.21, text: ['Auf rund der Hälfte der Datensätze liegen mehrere Modelle statistisch gleichauf vorn. Auf den übrigen steht eines allein vorn: ein Stern.', 'On about half the datasets, several models are statistically level at the top. On the rest, one stands alone: a star.'] },
  { at: 0.47, text: ['Wer allein vorn steht, ist dort unersetzlich. Das gilt für neun der 27 Modelle, jeweils auf mindestens einem Datensatz.', 'A model alone at the top is irreplaceable there. That holds for nine of the 27 models, each on at least one dataset.'] },
  { at: 0.81, text: ['CatBoost liegt nur auf Platz 9, ist aber auf drei Datensätzen unersetzlich. RealMLP liegt auf Platz 4 und ist es auf keinem.', 'CatBoost, only in place 9, is irreplaceable on three datasets. RealMLP, in place 4, on none.'] },
]

const Dot = memo(({ x, y, r }) => <circle cx={x} cy={y} r={r} className="fill-slate-400 dark:fill-slate-500" />)
Dot.displayName = 'Dot'

const Star = memo(({ x, y, size, dot, lit, lost }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <circle r={dot / size} className="fill-slate-400 dark:fill-slate-500" opacity={1 - lit} />
    <g opacity={lit}>
      <polygon
        points={STAR}
        strokeDasharray="0.35 0.2"
        strokeWidth={0.16}
        className={`fill-transparent stroke-slate-500 transition-opacity duration-500 motion-reduce:transition-none ${lost ? 'opacity-100' : 'opacity-0'}`}
      />
      <polygon
        points={STAR}
        className={`fill-amber-600 transition duration-500 ease-in motion-reduce:transition-none dark:fill-amber-400 ${lost ? 'opacity-0' : 'opacity-100'}`}
        style={{ transform: lost ? 'translateY(2.5px) rotate(50deg)' : 'none' }}
      />
    </g>
  </g>
))
Star.displayName = 'Star'

// One place of the ranking, and the button that takes its model out.
const Row = memo(({ row, top, height, starsLeft, wide, small, shown, landed, marked, never, removed, onToggle }) => {
  const { pick } = useLanguage()
  const model = MODELS[row]
  return (
    <li className="absolute inset-x-0" style={{ top, height }}>
      {row > 0 && model.place - MODELS[row - 1].place > 1 && (
        <span className="absolute inset-x-2 -top-2 border-t-2 border-dotted border-slate-300" />
      )}
      <button
        type="button"
        aria-pressed={removed}
        aria-label={pick(
          `${model.name}, place ${model.place}, alone at the top on ${model.alone} of ${DATASETS} datasets.${model.mark ? ' See the note on the data.' : ''} Take out`,
          `${model.name}, Platz ${model.place}, auf ${model.alone} von ${DATASETS} Datensätzen allein vorn.${model.mark ? ' Siehe Hinweis zu den Daten.' : ''} Herausnehmen`,
        )}
        onClick={() => onToggle(row)}
        className={`absolute inset-0 rounded-lg border-2 bg-slate-50 transition-colors hover:border-primary-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-600 ${marked ? 'border-slate-400' : 'border-transparent'}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-1.5 flex items-center gap-1.5 sm:gap-2.5 ${wide ? 'text-base' : small}`}
        style={{ opacity: shown, transform: `translateX(${(1 - shown) * 40}px)` }}
      >
        <span className="w-5 text-right font-bold tabular-nums text-slate-500">{model.place}</span>
        <span className={`font-semibold ${removed ? 'text-slate-500 line-through decoration-2' : 'text-slate-900'}`}>
          {model.name}{model.mark}
        </span>
      </span>
      {model.alone === 0 && (
        <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 flex items-center text-slate-600 ${small}`} style={{ left: starsLeft, opacity: never }}>
          {pick('never', 'nie')}
        </span>
      )}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-2.5 flex items-center font-bold tabular-nums text-slate-900 ${wide ? 'text-lg' : 'text-sm'}`}
        style={{ opacity: model.alone ? Number(landed > 0) : never }}
      >
        {removed && model.alone > 0 ? `−${model.alone}` : landed}
      </span>
    </li>
  )
})
Row.displayName = 'Row'

const Ranking = ({ progress, gone, onToggle, room }) => {
  const { pick } = useLanguage()
  const box = useRef(null)
  const [width, setWidth] = useState(520)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const at = layoutFor(width, room)
  // Something moves from the first moment on: the marks pop up in a wave, the
  // ranking fills row by row, then the stars light up one after the other.
  const popped = (index) => phase(progress, index * 0.0012, index * 0.0012 + 0.035)
  const lit = (order) => phase(progress, 0.22 + order * 0.004, 0.27 + order * 0.004)
  const flight = (order) => phase(progress, 0.42 + order * 0.009, 0.52 + order * 0.009)
  const settle = phase(progress, 0.74, 0.82)
  const compare = phase(progress, 0.82, 0.88)
  const small = width < 260 ? 'text-xs' : 'text-[13px]'

  return (
    <div ref={box} className="relative w-full" style={{ height: at.height }}>
      <p className={`absolute left-0 top-0 font-semibold text-slate-800 ${small}`}>
        {pick('51 datasets, one mark each', '51 Datensätze, je ein Zeichen')}
      </p>
      <p className={`absolute inset-x-0 leading-[1.15rem] text-slate-700 ${small}`} style={{ top: at.labelTop + 2, opacity: settle }}>
        {pick(`${SHARED} datasets: several models share the top`, `${SHARED} Datensätze: mehrere Modelle teilen sich die Spitze`)}
      </p>
      <p className={`absolute left-0 font-semibold text-slate-800 ${small}`} style={{ top: at.listTop - 24 }}>
        {pick('Place (Elo)', 'Platz (Elo)')}
      </p>
      <p className={`absolute right-0 font-semibold text-slate-800 ${small}`} style={{ top: at.listTop - 24, opacity: phase(progress, 0.22, 0.3) }}>
        {pick('Alone at the top', 'Allein vorn')}
      </p>

      <ol>
        {MODELS.map((model, row) => (
          <Row
            key={model.name}
            row={row}
            top={at.rows[row]}
            height={at.rowHeight}
            starsLeft={at.starsLeft - at.size}
            wide={at.wide}
            small={small}
            shown={phase(progress, 0.01 + row * 0.018, 0.045 + row * 0.018)}
            landed={MARKS.filter((mark) => mark.row === row && flight(mark.order) > 0.95).length}
            marked={gone === null ? COMPARED.includes(model.name) && compare > 0.5 : gone === row}
            never={compare}
            removed={gone === row}
            onToggle={onToggle}
          />
        ))}
      </ol>

      <svg width={width} height={at.height} className="pointer-events-none absolute left-0 top-0 max-w-full overflow-visible" aria-hidden="true">
        {MARKS.map((mark) => {
          const from = at.pool(mark.index)
          const pop = popped(mark.index)
          const dot = at.dot * (0.5 + 0.5 * pop + 0.5 * Math.sin(Math.PI * pop))
          if (mark.row === undefined) {
            const to = at.pool(mark.order)
            return <Dot key={mark.index} x={mix(from.x, to.x, settle)} y={mix(from.y, to.y, settle)} r={dot} />
          }
          const move = flight(mark.order)
          const light = lit(mark.order)
          const lines = Math.ceil(MODELS[mark.row].alone / at.perLine)
          return (
            <Star
              key={mark.index}
              x={mix(from.x, at.starsLeft + (mark.slot % at.perLine) * at.step, move)}
              y={mix(from.y, at.rows[mark.row] + at.rowHeight / 2 + (Math.floor(mark.slot / at.perLine) - (lines - 1) / 2) * 14, move)}
              size={mix(at.dot + 1.5, at.size, move) * (1 + 0.5 * Math.sin(Math.PI * light))}
              dot={dot}
              lit={light}
              lost={gone === mark.row}
            />
          )
        })}
      </svg>
    </div>
  )
}

// What removing one model means, by the paper's definitions: where it was alone
// at the top, every other model is significantly worse; where it shared the
// top, another model that is level remains.
const Result = ({ model }) => {
  const { pick } = useLanguage()
  const { name, place, alone, shared } = model
  return (
    <>
      <strong className="block font-bold text-slate-950">
        {alone === 0
          ? pick(`Without ${name} (place ${place}), no best result is lost.`, `Ohne ${name} (Platz ${place}) geht kein bestes Ergebnis verloren.`)
          : pick(
            `Without ${name} (place ${place}), the best result is lost on ${alone} of ${DATASETS} datasets.`,
            `Ohne ${name} (Platz ${place}) geht auf ${alone} von ${DATASETS} Datensätzen das beste Ergebnis verloren.`,
          )}
      </strong>
      <span className="text-base leading-6">
        {alone > 0 && pick('None of the other models tested matches it there. ', 'Keines der anderen getesteten Modelle erreicht dort seine Leistung. ')}
        {shared > 0 && pick(
          `On ${shared} ${alone ? 'more ' : ''}datasets it shares the top, so another model can step in.`,
          `Auf ${shared} ${alone ? 'weiteren ' : ''}Datensätzen teilt es sich die Spitze, dort kann ein anderes Modell einspringen.`,
        )}
      </span>
    </>
  )
}
const LONGEST = MODELS.find((model) => model.name === 'TabPFN-2.6')

const Note = ({ className }) => (
  <DataNote
    className={className}
    short={[
      'Echte Zahlen aus Abbildung 4 des Papers (Benchmark TabArena). Gezeigt sind die neun Modelle mit Stern und RealMLP; die übrigen 17 von 27 stehen nirgends allein vorn. * TabSTAR wurde mit einem Teil dieser Datensätze vortrainiert; seine Stärke kann laut Paper daher kommen.',
      'Real counts from Figure 4 of the paper (TabArena benchmark). Shown are the nine models with a star, and RealMLP; the other 17 of 27 are never alone at the top. * TabSTAR was pretrained on some of these datasets; according to the paper, its strength may come from that.',
    ]}
    more={[
      'Vorn liegt, wer das beste mittlere Ergebnis hat oder im statistischen Test nicht signifikant schlechter ist. Elo ist eine Wertung aus paarweisen Vergleichen. Kommen weitere Modelle hinzu, können sich die Zahlen ändern. Um ein robustes Standardmodell zu wählen, bleibt die Rangliste nützlich. Andere Abbildungen des Papers zählen etwas anders: TabPFN-2.5 auf 5, TabICLv2 auf 9 Datensätzen.',
      'At the top: the best average result, or not significantly worse in a statistical test. Elo is a rating built from pairwise comparisons. The counts can change when models are added. The ranking stays useful for choosing a robust default model. Other figures in the paper count slightly differently: TabPFN-2.5 on 5 datasets, TabICLv2 on 9.',
    ]}
  />
)

// From this width on, paper, ranking and commentary stand side by side.
const BESIDE = '(min-width: 1024px)'

// Laid out as a sheet of paper beside its result, a large ranking, and the
// commentary on it. The ranking itself is the control: a click takes a model
// out. On a wide screen the whole of it fits the window.
const AggregationVisual = ({ paper, idea }) => {
  const { pick } = useLanguage()
  const story = useStory(12000)
  const { ref, progress, done, finish } = story
  const height = useRoom()
  const [wide, setWide] = useState(() => window.matchMedia(BESIDE).matches)
  const [gone, setGone] = useState(null)
  // Played again, every model is back.
  if (!done && gone !== null) setGone(null)
  const toggle = useCallback((row) => {
    finish()
    setGone((current) => (current === row ? null : row))
  }, [finish])

  useEffect(() => {
    const media = window.matchMedia(BESIDE)
    const follow = () => setWide(media.matches)
    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [])

  return (
    <article className="grid gap-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-[14rem_minmax(0,1fr)_15rem] lg:items-center lg:gap-6 lg:py-4 xl:grid-cols-[16rem_minmax(0,1fr)_18.5rem] xl:gap-9">
      <div className="relative">
        <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rotate-[1.6deg] rounded-sm border border-slate-200 bg-slate-100" aria-hidden="true" />
        <div className="relative rounded-sm border border-slate-200 bg-slate-50 px-4 py-4 text-center shadow-md">
          <PaperMeta paper={paper} />
          <h4 className="mt-3 text-lg font-bold leading-6 text-slate-950">{paper.title}</h4>
          <PaperAuthors paper={paper} className="mt-2.5" />
          <p className="mt-4 border-t border-slate-300 pt-4 text-left text-[15px] leading-6 text-slate-700">{pick(idea[1], idea[0])}</p>
          <PaperLink paper={paper} className="mt-4 w-full" />
        </div>
      </div>
      <div className="min-w-0 lg:order-last">
        <Captions
          story={story}
          captions={CAPTIONS}
          answer={gone !== null && <Result model={MODELS[gone]} />}
          longest={<Result model={LONGEST} />}
          className="text-base font-medium leading-6 text-slate-800"
        />
        <Playback story={story} className="mt-4" />
        <p className={`mt-4 text-sm font-bold leading-5 text-primary-700 transition-opacity ${done ? '' : 'opacity-0'}`}>
          {pick('Choose a model in the ranking to take it out.', 'Wählen Sie ein Modell in der Rangliste, um es herauszunehmen.')}
        </p>
        {wide && <Note className="mt-4 border-t border-slate-200 pt-3" />}
      </div>
      <div ref={ref} data-stage className="min-w-0">
        <Ranking progress={progress} gone={gone} onToggle={toggle} room={wide ? height - 34 : 0} />
      </div>
      {!wide && <Note className="border-t border-slate-200 pt-3" />}
    </article>
  )
}

export default AggregationVisual
