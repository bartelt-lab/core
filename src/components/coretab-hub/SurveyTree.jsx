import { useState } from 'react'
import family from '../../data/tfmFamily.json'
import { useLanguage } from '../../i18n/useLanguage'
import { formatNewsDate } from '../news/newsText'
import { GREEN_BUTTON, choice } from './styles'

// Our survey, introduced by one thing it shows: nearly every tabular foundation
// model goes back to TabPFN v1. The tree comes from the survey's own records
// (scripts/survey-tree.mjs writes data/tfmFamily.json); the counts are worked
// out here, so the headline follows the data. Text pairs are [German, English].
const { models, years, date } = family
const WIDTH = 1200
const HEIGHT = 430
const ROOT = models.findIndex(({ name }) => name === 'TabPFN v1')
const FIRMS = [
  ['Google', 'TabFM'],
  ['NVIDIA', 'Kumo Tabular'],
  ['Amazon', 'Mitra v2'],
  ['Microsoft', 'TabFlex'],
  ['SAP', 'SAP-RPT-1-OSS'],
  ['LG', 'EXAONE Tabular 1.0'],
  ['Xiaomi', 'Xiaomi-TabLDM'],
].map(([firm, model]) => ({ firm, index: models.findIndex(({ name }) => name === model) }))

// A model and everything it goes back to.
const lineage = (index, found = new Set()) => {
  if (!found.has(index)) {
    found.add(index)
    models[index].parents.forEach((parent) => lineage(parent, found))
  }
  return found
}
const DESCENDANTS = models.filter((_, index) => index !== ROOT && lineage(index).has(ROOT)).length

const line = (from, to) => {
  const middle = (from.x + to.x) / 2
  return `M${from.x} ${from.y}C${middle} ${from.y} ${middle} ${to.y} ${to.x} ${to.y}`
}
const lines = (indexes) => indexes.flatMap((index) => models[index].parents.map((parent) => line(models[parent], models[index]))).join('')
const ALL = lines(models.map((_, index) => index))
const place = ({ x, y }) => ({ left: `${(x / WIDTH) * 100}%`, top: `${(y / HEIGHT) * 100}%` })
const labelShift = (x) => (x < 90 ? 'translate(-12px, -36px)' : x > 1080 ? 'translate(calc(-100% + 14px), -36px)' : 'translate(-50%, -34px)')

const sentence = (index, chain, language) => {
  const { name, org, year, parents } = models[index]
  const root = models[ROOT].name
  const german = language === 'DE'
  const who = `${name} (${org}, ${year})`
  if (index === ROOT) return german ? `Mit ${who} fängt die Familie an.` : `${who} is where the family starts.`
  if (!parents.length) return german ? `${who} baut auf keinem anderen Modell im Survey auf.` : `${who} builds on no other model in the survey.`
  const names = new Intl.ListFormat(german ? 'de' : 'en-GB').format(parents.map((parent) => models[parent].name))
  const further = chain.has(ROOT) && !parents.includes(ROOT)
  if (german) return `${who} baut auf ${names} auf${further ? ` und damit auch auf ${root}` : ''}.`
  return `${who} builds on ${names}${further ? `, and through ${parents.length > 1 ? 'them' : 'it'} on ${root}` : ''}.`
}

const SurveyTree = () => {
  const { pick, language } = useLanguage()
  const [chosen, setChosen] = useState(FIRMS[1].index)
  const chain = lineage(chosen)
  const text = sentence(chosen, chain, language)

  return (
    <>
      <h2 className="mb-6 text-balance font-heading text-[clamp(1.75rem,3.05vw,2.625rem)] font-bold leading-[1.14] tracking-tight text-slate-950">
        {pick(
          `${DESCENDANTS} of ${models.length} tabular foundation models descend from one`,
          `${DESCENDANTS} von ${models.length} tabellarischen Foundation Models haben denselben Vorfahren`,
        )}
      </h2>
      <div className="overflow-hidden rounded-2xl border border-primary-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-[18px] border-b border-primary-200 bg-primary-50 p-[clamp(20px,2.2vw,30px)]">
          <div className="flex-[1_1_min(560px,100%)]">
            <p className="text-[15px] font-semibold text-primary-700">{pick('We found this in our survey', 'Das zeigt unser Survey')}</p>
            <h3 className="mt-1 font-heading text-[clamp(1.25rem,2vw,1.6875rem)] font-semibold leading-tight text-slate-950">Tabular Foundation Models for Prediction: A Living Survey</h3>
            <p className="mt-2 max-w-[44rem] text-base leading-relaxed text-slate-700">
              {pick(
                'How each model works, where it stands on the benchmarks and what it builds on, with evidence from its paper and code.',
                'Wie jedes Modell funktioniert, wo es auf den Benchmarks steht und worauf es aufbaut, mit Belegen aus Paper und Code.',
              )}
            </p>
          </div>
          <a href="https://tfm-survey.org" target="_blank" rel="noreferrer" className={`${GREEN_BUTTON} min-h-[3.5rem] !px-[26px] !text-lg`}>tfm-survey.org →</a>
        </div>
        <div className="grid gap-[clamp(24px,3vw,44px)] p-[clamp(20px,2.2vw,30px)] md:grid-cols-[190px_minmax(0,1fr)]">
          <div>
            <p className="text-[17px] font-semibold leading-snug text-slate-900">
              {pick('Pick a company and trace its model back to TabPFN v1, from Freiburg, 2022', 'Wählen Sie eine Firma und verfolgen Sie ihr Modell zurück bis zu TabPFN v1, Freiburg, 2022')}
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2 md:flex-col">
              {FIRMS.map(({ firm, index }) => (
                <button key={firm} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)} className={`${choice(index === chosen)} md:text-left`}>{firm}</button>
              ))}
            </div>
          </div>
          <div className="min-w-0">
            <div role="img" aria-label={text} className="relative h-[clamp(300px,30vw,400px)]">
              <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
                <path d={ALL} stroke="rgb(var(--bd-slate-300))" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                <path d={lines([...chain])} stroke="rgb(var(--primary-500))" strokeWidth="4" vectorEffect="non-scaling-stroke" />
              </svg>
              {models.map((model, index) => {
                const on = chain.has(index)
                const size = index === chosen || index === ROOT ? 'h-5 w-5' : on ? 'h-[15px] w-[15px]' : 'h-[11px] w-[11px]'
                const colour = index === chosen ? 'border-slate-950 bg-slate-900 dark:border-white dark:bg-[#fff]' : on ? 'border-slate-900 bg-primary-500' : 'border-slate-400 bg-white'
                return (
                  <span key={model.name} title={`${model.name}, ${model.org}, ${model.year}`} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setChosen(index) }} className="absolute -ml-3.5 -mt-3.5 grid h-7 w-7 place-items-center" style={place(model)}>
                    <span className={`block rounded-full border-2 ${size} ${colour}`} />
                  </span>
                )
              })}
              {[...chain].map((index) => (
                <span
                  key={models[index].name}
                  className={`pointer-events-none absolute whitespace-nowrap rounded bg-white/90 px-1 text-[15px] font-semibold leading-tight text-slate-900 ${index === chosen || index === ROOT ? '' : 'hidden min-[1180px]:block'}`}
                  style={{ ...place(models[index]), transform: labelShift(models[index].x) }}
                >
                  {models[index].name}
                </span>
              ))}
              {years.map(({ year, x }, index) => (
                <span key={year} className={`absolute -bottom-[34px] -translate-x-1/2 text-sm tabular-nums text-slate-600 ${index ? '' : 'hidden min-[1180px]:block'}`} style={{ left: `${(x / WIDTH) * 100}%` }}>{year}</span>
              ))}
            </div>
            <p aria-live="polite" className="mt-[52px] min-h-[2.8em] font-heading text-[clamp(1.0625rem,1.5vw,1.25rem)] font-semibold leading-snug text-slate-950">{text}</p>
          </div>
        </div>
      </div>
      <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
        {pick(
          `A line means that a model builds on an earlier one. Survey data from ${formatNewsDate(date, language)}.`,
          `Eine Linie heißt: Ein Modell baut auf einem früheren auf. Stand der Daten: ${formatNewsDate(date, language)}.`,
        )}
      </p>
    </>
  )
}

export default SurveyTree
