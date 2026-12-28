import { useEffect, useId, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import VisualFrame from './VisualFrame'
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
// What the control offers; null keeps every model.
const OPTIONS = [null, ...['TabPFN-2.6', 'TabICLv2', 'RealMLP', 'CatBoost', 'ModernNCA'].map((name) => MODELS.find((model) => model.name === name))]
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

const layoutFor = (width) => {
  const wide = width >= 400
  const tiny = width < 260
  const columns = wide ? 26 : 13
  const cell = Math.min(width / columns, 24)
  const line = wide ? 24 : 18
  const poolTop = 28
  const listTop = poolTop + (DATASETS / columns > 2 ? 4 : 2) * line + 34
  const rowHeight = wide ? 34 : 32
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

const Stage = ({ progress, gone }) => {
  const { pick } = useLanguage()
  const box = useRef(null)
  const [width, setWidth] = useState(520)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const at = layoutFor(width)
  // Something moves from the first moment on: the marks pop up in a wave, the
  // ranking fills row by row, then the stars light up one after the other.
  const popped = (index) => phase(progress, index * 0.0012, index * 0.0012 + 0.035)
  const lit = (order) => phase(progress, 0.22 + order * 0.004, 0.27 + order * 0.004)
  const flight = (order) => phase(progress, 0.42 + order * 0.009, 0.52 + order * 0.009)
  const settle = phase(progress, 0.74, 0.82)
  const compare = phase(progress, 0.82, 0.88)
  const small = width < 260 ? 'text-xs' : 'text-[13px]'

  return (
    <div
      ref={box}
      role="img"
      aria-label={pick(
        'The overall ranking next to the datasets on which a model is alone at the top. TabPFN-2.6, place 1: one dataset. TabICLv2, place 2: eight. TabPFN-2.5, place 3: six. RealMLP, place 4: none. TabDPT, place 5: two. TabM, place 6: one. CatBoost, place 9: three. ModernNCA, place 10: one. SAP-RPT-OSS, place 17: one. TabSTAR, place 23: two. On 26 of the 51 datasets several models share the top.',
        'Die Gesamtrangliste neben den Datensätzen, auf denen ein Modell allein an der Spitze steht. TabPFN-2.6, Platz 1: ein Datensatz. TabICLv2, Platz 2: acht. TabPFN-2.5, Platz 3: sechs. RealMLP, Platz 4: keiner. TabDPT, Platz 5: zwei. TabM, Platz 6: einer. CatBoost, Platz 9: drei. ModernNCA, Platz 10: einer. SAP-RPT-OSS, Platz 17: einer. TabSTAR, Platz 23: zwei. Auf 26 der 51 Datensätze teilen sich mehrere Modelle die Spitze.',
      )}
      className="relative w-full"
      style={{ height: at.height }}
    >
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

      {MODELS.map((model, row) => {
        const shown = phase(progress, 0.01 + row * 0.018, 0.045 + row * 0.018)
        const landed = MARKS.filter((mark) => mark.row === row && flight(mark.order) > 0.95).length
        const removed = gone === model
        const marked = gone ? Number(removed) : COMPARED.includes(model.name) ? compare : 0
        return (
          <div
            key={model.name}
            className="absolute inset-x-0"
            style={{ top: at.rows[row], height: at.rowHeight }}
          >
            {row > 0 && model.place - MODELS[row - 1].place > 1 && (
              <span className="absolute inset-x-2 -top-2 border-t-2 border-dotted border-slate-300" />
            )}
            <span className="absolute inset-0 rounded-lg bg-white" />
            <span className="absolute inset-0 rounded-lg border-2 border-slate-400" style={{ opacity: marked }} />
            <span
              className={`absolute inset-y-0 left-1.5 flex items-center gap-1.5 sm:gap-2.5 ${at.wide ? 'text-[15px]' : small}`}
              style={{ opacity: shown, transform: `translateX(${(1 - shown) * 40}px)` }}
            >
              <span className="w-5 text-right font-bold tabular-nums text-slate-500">{model.place}</span>
              <span className={`font-semibold ${removed ? 'text-slate-500 line-through decoration-2' : 'text-slate-900'}`}>
                {model.name}{model.mark}
              </span>
            </span>
            {model.alone === 0 && (
              <span className={`absolute inset-y-0 flex items-center text-slate-600 ${small}`} style={{ left: at.starsLeft - at.size, opacity: compare }}>
                {pick('never', 'nie')}
              </span>
            )}
            <span
              className={`absolute inset-y-0 right-2 flex items-center font-bold tabular-nums text-slate-900 ${at.wide ? 'text-lg' : 'text-sm'}`}
              style={{ opacity: model.alone ? Number(landed > 0) : compare }}
            >
              {removed && model.alone > 0 ? `−${model.alone}` : landed}
            </span>
          </div>
        )
      })}

      <svg width={width} height={at.height} className="pointer-events-none absolute left-0 top-0 max-w-full overflow-visible" aria-hidden="true">
        {MARKS.map((mark) => {
          const from = at.pool(mark.index)
          const pop = popped(mark.index)
          const dot = at.dot * (0.5 + 0.5 * pop + 0.5 * Math.sin(Math.PI * pop))
          if (mark.row === undefined) {
            const to = at.pool(mark.order)
            return (
              <circle
                key={mark.index}
                cx={mix(from.x, to.x, settle)}
                cy={mix(from.y, to.y, settle)}
                r={dot}
                className="fill-slate-400 dark:fill-slate-500"
              />
            )
          }
          const move = flight(mark.order)
          const reveal = lit(mark.order)
          const lines = Math.ceil(MODELS[mark.row].alone / at.perLine)
          const to = {
            x: at.starsLeft + (mark.slot % at.perLine) * at.step,
            y: at.rows[mark.row] + at.rowHeight / 2 + (Math.floor(mark.slot / at.perLine) - (lines - 1) / 2) * 14,
          }
          const lost = gone === MODELS[mark.row]
          const size = mix(at.dot + 1.5, at.size, move) * (1 + 0.5 * Math.sin(Math.PI * reveal))
          return (
            <g key={mark.index} transform={`translate(${mix(from.x, to.x, move)} ${mix(from.y, to.y, move)}) scale(${size})`}>
              <circle r={dot / size} className="fill-slate-400 dark:fill-slate-500" opacity={1 - reveal} />
              <g opacity={reveal}>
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
  if (!model) return pick('Take out one model and see on how many datasets the best result is lost.', 'Nehmen Sie ein Modell heraus und sehen Sie, auf wie vielen Datensätzen das beste Ergebnis verloren geht.')
  const { name, place, alone, shared } = model
  return (
    <>
      <strong className="block text-base text-slate-900">
        {alone === 0
          ? pick(`Without ${name} (place ${place}), no best result is lost.`, `Ohne ${name} (Platz ${place}) geht kein bestes Ergebnis verloren.`)
          : pick(
            `Without ${name} (place ${place}), the best result is lost on ${alone} of ${DATASETS} datasets.`,
            `Ohne ${name} (Platz ${place}) geht auf ${alone} von ${DATASETS} Datensätzen das beste Ergebnis verloren.`,
          )}
      </strong>
      {alone > 0 && pick('None of the other models tested matches it there. ', 'Keines der anderen getesteten Modelle erreicht dort seine Leistung. ')}
      {shared > 0 && pick(
        `On ${shared} ${alone ? 'more ' : ''}datasets it shares the top, so another model can step in.`,
        `Auf ${shared} ${alone ? 'weiteren ' : ''}Datensätzen teilt es sich die Spitze, dort kann ein anderes Modell einspringen.`,
      )}
    </>
  )
}

const AggregationVisual = ({ paper }) => {
  const { pick } = useLanguage()
  const base = useStory(12000)
  const [gone, setGone] = useState(null)
  const group = useId()
  const story = {
    ...base,
    replay: () => {
      setGone(null)
      base.replay()
    },
  }
  const choose = (model) => {
    setGone(model)
    base.finish()
  }

  return (
    <VisualFrame
      paper={paper}
      story={story}
      title={[
        'Gesamtranglisten können verdecken, welche Modelle auf einzelnen Datensätzen unersetzlich sind.',
        'Overall rankings can hide which models are irreplaceable on particular datasets.',
      ]}
      captions={[
        { at: 0, text: ['27 Modelle, getestet auf 51 Datensätzen. Die Gesamtrangliste belohnt vor allem Modelle, die selten schlecht abschneiden.', '27 models, tested on 51 datasets. The overall ranking mainly rewards models that rarely do badly.'] },
        { at: 0.21, text: ['Auf rund der Hälfte der Datensätze liegen mehrere Modelle gleichauf vorn. Auf den übrigen steht eines allein vorn: ein Stern.', 'On about half the datasets, several models are level at the top. On the rest, one stands alone: a star.'] },
        { at: 0.47, text: ['Wer allein vorn steht, ist dort unersetzlich. Das gilt für neun der 27 Modelle, jeweils auf mindestens einem Datensatz.', 'A model alone at the top is irreplaceable there. That holds for nine of the 27 models, each on at least one dataset.'] },
        { at: 0.81, text: ['CatBoost liegt nur auf Platz 9, ist aber auf drei Datensätzen unersetzlich. RealMLP liegt auf Platz 4 und ist es auf keinem.', 'CatBoost, only in place 9, is irreplaceable on three datasets. RealMLP, in place 4, on none.'] },
      ]}
      control={(
        <fieldset>
          <legend className="text-sm font-semibold text-slate-800">{pick('Remove one model', 'Ein Modell herausnehmen')}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {OPTIONS.map((model) => (
              <label
                key={model?.name ?? 'all'}
                className={`relative inline-flex min-h-[2.5rem] cursor-pointer items-center rounded-full border px-3.5 text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-600 ${gone === model ? 'border-primary-700 bg-primary-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-primary-600 hover:text-primary-700'}`}
              >
                <input type="radio" name={group} checked={gone === model} onChange={() => choose(model)} className="absolute inset-0 cursor-pointer opacity-0" />
                {model ? model.name : pick('Keep all', 'Alle behalten')}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      result={(
        // Every answer in one grid cell, so the panel keeps its height.
        <div className="grid">
          {OPTIONS.map((model) => (
            <div key={model?.name ?? 'all'} className={`col-start-1 row-start-1 ${gone === model ? '' : 'invisible'}`}>
              <Result model={model} />
            </div>
          ))}
        </div>
      )}
      note={[
        'Echte Zahlen aus Abbildung 4 des Papers (Benchmark TabArena, 27 Einzelmodelle). Gezeigt sind die neun Modelle mit Stern und RealMLP; die übrigen 17 stehen nirgends allein vorn. Vorn liegt, wer das beste mittlere Ergebnis hat oder im statistischen Test nicht signifikant schlechter ist. Elo ist eine Wertung aus paarweisen Vergleichen. Kommen weitere Modelle hinzu, können sich die Zahlen ändern. Um ein robustes Standardmodell zu wählen, bleibt die Rangliste nützlich. * TabSTAR wurde mit einem Teil dieser Datensätze vortrainiert; seine Stärke kann laut Paper daher kommen.',
        'Real counts from Figure 4 of the paper (TabArena benchmark, 27 individual models). Shown are the nine models with a star, and RealMLP; the other 17 are never alone at the top. At the top: the best average result, or not significantly worse in a statistical test. Elo is a rating built from pairwise comparisons. The counts can change when models are added. The ranking stays useful for choosing a robust default model. * TabSTAR was pretrained on some of these datasets; according to the paper, its strength may come from that.',
      ]}
    >
      <Stage progress={story.progress} gone={gone} />
    </VisualFrame>
  )
}

export default AggregationVisual
