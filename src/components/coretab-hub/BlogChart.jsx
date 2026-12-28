import { useLanguage } from '../../i18n/useLanguage'
import { RESULTS } from '../blog/corewsp/results'

// Accuracy against prediction time, small: a few models from the chart of the
// CoreWSP post (components/blog/corewsp). Always on a dark ground.
//   result  the English name in results.js
//   side    where the name stands
const SHOWN = [
  { result: 'TabPFN-3.5, KV cache', name: ['TabPFN-3.5', 'TabPFN-3.5'], side: 'left' },
  { result: 'CatBoost, tuned', side: 'above' },
  { result: 'RealMLP, tuned', side: 'right' },
  { result: 'CoreWSP', side: 'ours' },
  { result: 'Random forest', side: 'right' },
  { result: 'CoreWSP, gradient-trained', name: ['Gleiches Netz, trainiert', 'Same network, trained'], side: 'right' },
  { result: 'Decision tree, tuned', side: 'right' },
  { result: 'Linear model', side: 'right' },
].map((entry) => {
  const found = RESULTS.find(({ name }) => name[1] === entry.result)
  return { ...found, ...entry, name: entry.name ?? found.name }
})

const FASTEST = 0.5
const SLOWEST = 600
const across = (ms) => (Math.log(ms / FASTEST) / Math.log(SLOWEST / FASTEST)) * 100
const AUCS = [0.86, 0.84, 0.82, 0.8, 0.78]
const down = (auc) => ((AUCS[0] - auc) / (AUCS[0] - AUCS[AUCS.length - 1])) * 100
const TIMES = [1, 10, 100]
const PLACE = {
  left: 'translate(calc(-100% - 9px), -86%)',
  above: 'translate(-50%, -28px)',
  right: 'translate(11px, -50%)',
  ours: 'translate(19px, -50%)',
}

// The narrowest phones have no room for ", tuned" behind the longest name.
const Name = ({ text }) => {
  const [, model, tuned] = text.match(/^(.*?)(, (?:tuned|getunt))?$/)
  return <>{model}{tuned && <span className="max-[359px]:hidden">{tuned}</span>}</>
}

const BlogChart = () => {
  const { pick } = useLanguage()
  const decimal = (value) => pick(value, value.replace('.', ','))
  return (
    <figure className="mt-[22px] flex flex-1 flex-col">
      <div className="grid flex-1 grid-cols-[26px_42px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto_auto]" role="img" aria-label={pick(
        'Prediction quality, measured as AUC, against prediction time for tabular models. CoreWSP is among the fastest at 0.76 milliseconds with an AUC of 0.831. TabPFN-3.5 is the most accurate at 0.854 and takes 207 milliseconds.',
        'Güte der Vorhersage, gemessen als AUC, gegen die Zeit für die Vorhersage. CoreWSP gehört mit 0,76 Millisekunden zu den schnellsten Modellen und erreicht eine AUC von 0,831. TabPFN-3.5 ist mit 0,854 am genauesten und braucht 207 Millisekunden.',
      )}>
        <p className="relative">
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-[15px] font-semibold leading-tight text-white">
            {pick('Better predictions (AUC) →', 'Bessere Vorhersagen (AUC) →')}
          </span>
        </p>
        <div className="relative text-sm tabular-nums leading-tight text-[#cbd5e1]">
          {AUCS.map((auc) => <span key={auc} className="absolute right-2.5 -translate-y-1/2" style={{ top: `${down(auc)}%` }}>{decimal(auc.toFixed(2))}</span>)}
        </div>
        <div className="relative min-h-[17rem] border-b-2 border-l-2 border-[#94a3b8]">
          {AUCS.slice(0, -1).map((auc) => <span key={auc} className="absolute inset-x-0 h-px bg-[#2b3a52]" style={{ top: `${down(auc)}%` }} />)}
          {TIMES.map((ms) => <span key={ms} className="absolute inset-y-0 w-px bg-[#2b3a52]" style={{ left: `${across(ms)}%` }} />)}
          {SHOWN.map(({ name, ms, auc, side }) => {
            const at = { left: `${across(ms)}%`, top: `${down(auc)}%` }
            const ours = side === 'ours'
            return (
              <span key={name[1]}>
                {ours && <span className="absolute -ml-[19px] -mt-[19px] h-[38px] w-[38px] rounded-full border-[3px] border-secondary-300/50 motion-safe:animate-pulse" style={at} />}
                <span className={`absolute rounded-full ${ours ? '-ml-[11px] -mt-[11px] h-[22px] w-[22px] bg-secondary-300' : '-ml-[6.5px] -mt-[6.5px] h-[13px] w-[13px] bg-[#94a3b8]'}`} style={at} />
                <span className={`absolute whitespace-nowrap rounded bg-[#0f172a] px-[3px] leading-tight dark:bg-slate-950 ${ours ? 'text-[19px] font-bold text-secondary-300' : 'text-sm font-medium text-[#cbd5e1]'}`} style={{ ...at, transform: PLACE[side] }}>
                  <Name text={pick(name[1], name[0])} />
                </span>
              </span>
            )
          })}
        </div>
        <div className="relative col-start-3 mt-2 h-[22px] text-sm tabular-nums leading-tight text-[#cbd5e1]">
          {TIMES.map((ms) => <span key={ms} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${across(ms)}%` }}>{ms} ms</span>)}
        </div>
        <p className="col-start-3 mt-1 flex justify-center whitespace-nowrap text-sm font-semibold text-white sm:text-[15px]">{pick('Time for 1,000 rows, slower →', 'Zeit für 1.000 Zeilen, langsamer →')}</p>
      </div>
      <figcaption className="mt-3 text-sm leading-normal text-[#94a3b8]">
        {pick(
          'AUC: 1 is perfect, 0.5 is guessing. Selected models, medians over 30 tasks. TabPFN and RealMLP ran on a GPU.',
          'AUC: 1 ist perfekt, 0,5 ist geraten. Ausgewählte Modelle, Mediane über 30 Aufgaben. TabPFN und RealMLP liefen auf einer GPU.',
        )}
      </figcaption>
    </figure>
  )
}

export default BlogChart
