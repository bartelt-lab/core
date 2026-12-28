import { useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { churnForward } from '../blog/corewsp/churnModel'
import { GREEN_BUTTON, UNDERLINED, choice } from './styles'

// The table that opens /core-tab: four made-up phone customers and the real
// churn network of the CoreWSP paper, which predicts each row as it is edited.
// The cells that set off a warning are tinted. On a phone one customer shows at
// a time, with the same cells as a list. Text pairs are [German, English].
const START = [
  { name: 'Ada', plan: 1, voicemail: 0, minutes: 14, calls: 4, charge: 58, service: 1 },
  { name: 'Ben', plan: 0, voicemail: 1, minutes: 9.5, calls: 5, charge: 61, service: 1 },
  { name: 'Cem', plan: 0, voicemail: 0, minutes: 11, calls: 3, charge: 72, service: 2 },
  { name: 'Dana', plan: 0, voicemail: 0, minutes: 10, calls: 4, charge: 45, service: 5 },
]
// The change the button makes: it takes Cem over the threshold of 74.
const TRY = { row: 2, key: 'charge', from: 72, to: 75 }

const COLUMNS = [
  { key: 'plan', label: ['Auslands\u00adtarif', 'International plan'], width: '11%' },
  { key: 'minutes', label: ['Auslands\u00adminuten', 'International minutes'], width: '11%', max: 20, step: 0.5 },
  { key: 'calls', label: ['Auslands\u00adgespräche', 'International calls'], width: '11%', max: 20, step: 1 },
  { key: 'voicemail', label: ['Mailbox-Tarif', 'Voice-mail plan'], width: '10%' },
  { key: 'charge', label: ['Gesamt\u00adkosten', 'Total charge'], width: '9%', max: 110, step: 1 },
  { key: 'service', label: ['Service-Anrufe', 'Service calls'], width: '9%', max: 9, step: 1 },
]
const isSwitch = (column) => !column.max

// Which cells set off the warning, and why, in the order of the network's units.
const reason = (units, { minutes, voicemail }) => {
  if (units[0] > 0) {
    return minutes > 13
      ? { cells: ['plan', 'minutes'], text: ['Auslandstarif und über 13 Auslandsminuten', 'International plan and over 13 international minutes'] }
      : { cells: ['plan', 'calls'], text: ['Auslandstarif und höchstens 2 Auslandsgespräche', 'International plan and at most 2 international calls'] }
  }
  if (units[1] > 0) {
    return voicemail
      ? { cells: ['charge'], text: ['Sehr hohe Gesamtkosten', 'Very high total charge'] }
      : { cells: ['charge', 'voicemail'], text: ['Gesamtkosten über 74, kein Mailbox-Tarif', 'Total charge over 74, no voice-mail plan'] }
  }
  return { cells: ['service', 'charge'], text: ['Viele Service-Anrufe, Gesamtkosten unter 57', '4 or more service calls, total charge under 57'] }
}

const predict = (customer) => {
  const values = Object.fromEntries(COLUMNS.map(({ key }) => [key, Number(customer[key]) || 0]))
  const { units, percent } = churnForward(values)
  const leaves = percent > 50
  return { percent, leaves, ...(leaves ? reason(units, values) : { cells: [], text: ['Kein Warnzeichen in dieser Zeile', 'No warning sign in this row'] }) }
}

const WARN = 'bg-[#ffdcb8] dark:bg-[#5b2f0d]'
const CELL = 'block w-full border-0 bg-transparent px-3.5 text-left text-[17px] font-medium tabular-nums text-slate-900 transition hover:bg-primary-500/10 focus:ring-2 focus:ring-inset focus:ring-primary-600'

const Cell = ({ customer, column, onChange, className }) => {
  const { pick } = useLanguage()
  const value = customer[column.key]
  const label = `${customer.name}, ${pick(column.label[1], column.label[0]).replace(/\u00ad/g, '')}`
  if (isSwitch(column)) {
    return (
      <button type="button" role="switch" aria-checked={Boolean(value)} aria-label={label} onClick={() => onChange(value ? 0 : 1)} className={`${CELL} whitespace-nowrap ${className}`}>
        <span aria-hidden="true" className={`mr-2 inline-block h-5 w-[34px] rounded-full p-0.5 align-[-4px] transition ${value ? 'bg-primary-700' : 'bg-[#64748b]'}`}>
          <span className={`block h-4 w-4 rounded-full bg-[#fff] transition ${value ? 'translate-x-3.5' : ''}`} />
        </span>
        {value ? pick('Yes', 'Ja') : pick('No', 'Nein')}
      </button>
    )
  }
  return (
    <input
      type="number"
      inputMode="decimal"
      min="0"
      max={column.max}
      step={column.step}
      value={value}
      aria-label={label}
      onChange={(event) => onChange(event.target.value)}
      className={`${CELL} pr-2 [&::-webkit-inner-spin-button]:h-8 [&::-webkit-inner-spin-button]:opacity-100 ${className}`}
    />
  )
}

const Prediction = ({ customer, large = false }) => {
  const { pick } = useLanguage()
  const { percent, leaves, text } = predict(customer)
  const number = (value) => pick(`${value}%`, `${value.replace('.', ',')} %`)
  return (
    <>
      <span className={`flex items-baseline justify-between gap-3 font-bold tabular-nums ${large ? 'text-[23px]' : 'text-[19px]'} ${leaves ? 'text-[#7c2d12] dark:text-[#ffd9b0]' : 'text-slate-900'}`}>
        <span>{leaves ? pick('Will cancel', 'Kündigt') : pick('Will stay', 'Bleibt')}</span>
        <span>{percent > 99.9 ? pick(`over ${number('99.9')}`, `über ${number('99.9')}`) : number(percent.toFixed(1))}</span>
      </span>
      <span className="text-sm leading-tight text-slate-700">{pick(text[1], text[0])}</span>
    </>
  )
}

// The frame a spreadsheet draws around the selected cell.
const Selected = () => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0 border-[3px] border-primary-500">
    <span className="absolute -bottom-[3px] -right-[3px] h-[13px] w-[13px] border-l-2 border-t-2 border-white bg-primary-500" />
  </span>
)

const ChurnTable = ({ onShowPost }) => {
  const { pick } = useLanguage()
  const [customers, setCustomers] = useState(START)
  const [selected, setSelected] = useState(TRY.row)
  const edit = (row, key, value) => {
    setSelected(row)
    setCustomers((current) => current.map((customer, index) => (index === row ? { ...customer, [key]: value } : customer)))
  }
  const tried = Number(customers[TRY.row][TRY.key]) === TRY.to
  const current = customers[selected]

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
        <div className="max-w-[45rem]">
          <h2 className="font-heading text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-tight tracking-tight text-slate-950">
            {pick('Which customer is about to cancel?', 'Wer wird bald kündigen?')}
          </h2>
          <p className="mt-2.5 text-lg leading-7 text-slate-700">
            {pick(
              'A phone company keeps a table like this. The model reads each row and predicts who will leave. Change any value and the prediction follows.',
              'Ein Telefonanbieter führt eine solche Tabelle. Das Modell liest jede Zeile und sagt vorher, wer kündigen wird. Ändern Sie einen Wert, und die Vorhersage folgt.',
            )}
          </p>
        </div>
        <button type="button" onClick={() => edit(TRY.row, TRY.key, tried ? TRY.from : TRY.to)} className={GREEN_BUTTON}>
          {tried
            ? pick(`Put Cem’s charge back to ${TRY.from}`, `Cems Kosten zurück auf ${TRY.from} setzen`)
            : pick(`Raise Cem’s charge from ${TRY.from} to ${TRY.to}`, `Cems Kosten von ${TRY.from} auf ${TRY.to} erhöhen`)}
        </button>
      </div>

      <div className="hidden lg:block">
        <div aria-hidden="true" className="mb-2 grid grid-cols-[70%_30%] font-heading text-base font-semibold">
          <span className="text-slate-950">{pick('What the company knows', 'Was der Anbieter weiß')}</span>
          <span className="pl-3.5 text-primary-700">{pick('What the model predicts', 'Was das Modell vorhersagt')}</span>
        </div>
        <div className="overflow-clip rounded-xl border border-slate-300 bg-white">
          <table className="w-full table-fixed border-separate border-spacing-0">
            <thead>
              <tr className="[&>th]:border-b [&>th]:border-r [&>th]:border-slate-300 [&>th]:bg-slate-100 [&>th]:px-3.5 [&>th]:py-3 [&>th]:text-left [&>th]:align-bottom [&>th]:text-sm [&>th]:font-semibold [&>th]:leading-tight [&>th]:text-slate-600 [&>th:last-child]:border-r-0">
                <th scope="col" style={{ width: '9%' }}>{pick('Customer', 'Name')}</th>
                {COLUMNS.map((column) => <th key={column.key} scope="col" style={{ width: column.width }}>{pick(column.label[1], column.label[0])}</th>)}
                <th scope="col">
                  <span className="flex justify-between gap-3">
                    <span>{pick('Prediction', 'Vorhersage')}</span>
                    <span>{pick('Risk of cancelling', 'Kündigungsrisiko')}</span>
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="[&>tr:last-child>*]:border-b-0">
              {customers.map((customer, row) => {
                const { cells, leaves } = predict(customer)
                return (
                  <tr key={customer.name} className="[&>*]:border-b [&>*]:border-r [&>*]:border-slate-200 [&>*]:transition-colors [&>*:last-child]:border-r-0">
                    <th scope="row" className="px-3.5 text-left text-base font-semibold text-slate-900">{customer.name}</th>
                    {COLUMNS.map((column) => (
                      <td key={column.key} className={`p-0 ${cells.includes(column.key) ? WARN : ''}`}>
                        <Cell customer={customer} column={column} onChange={(value) => edit(row, column.key, value)} className="h-[4.5rem]" />
                      </td>
                    ))}
                    <td className={`relative p-0 ${leaves ? WARN : ''}`}>
                      <div className="flex min-h-[4.5rem] flex-col justify-center px-3.5 py-1.5" aria-live={row === selected ? 'polite' : undefined}>
                        <Prediction customer={customer} />
                      </div>
                      {row === selected && <Selected />}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lg:hidden">
        <div className="mb-3 flex gap-2">
          {customers.map(({ name }, row) => (
            <button key={name} type="button" aria-pressed={row === selected} onClick={() => setSelected(row)} className={`${choice(row === selected)} flex-1 !px-0`}>{name}</button>
          ))}
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          {COLUMNS.map((column) => (
            <div key={column.key} className={`grid grid-cols-[minmax(0,1fr)_8rem] items-center border-b border-slate-200 pl-4 text-base text-slate-700 transition-colors ${predict(current).cells.includes(column.key) ? WARN : ''}`}>
              <span aria-hidden="true">{pick(column.label[1], column.label[0]).replace(/\u00ad/g, '')}</span>
              <span className="border-l border-slate-200">
                <Cell customer={current} column={column} onChange={(value) => edit(selected, column.key, value)} className="h-12" />
              </span>
            </div>
          ))}
          <div className={`relative flex flex-col px-4 py-3.5 transition-colors ${predict(current).leaves ? WARN : ''}`} aria-live="polite">
            <span className="mb-1 flex justify-between gap-3 text-sm font-semibold text-slate-600">
              <span>{pick('Prediction', 'Vorhersage')}</span>
              <span>{pick('Risk of cancelling', 'Kündigungsrisiko')}</span>
            </span>
            <Prediction customer={current} large />
            <Selected />
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-2">
        <p className="max-w-[45rem] text-base leading-relaxed text-slate-700">
          {pick(
            'The customers are made up. The model is real: a neural network with 19 weights, every one of them set by an LLM. It runs in your browser.',
            'Die Personen sind erfunden. Das Modell ist echt: ein neuronales Netz mit 19 Gewichten, jedes davon von einem LLM gesetzt. Es läuft in Ihrem Browser.',
          )}
        </p>
        <a href="#blog" onClick={onShowPost} className={`${UNDERLINED} text-primary-700 hover:text-slate-950`}>{pick('How it was built', 'Wie es entstanden ist')}&nbsp;<span aria-hidden="true">↓</span></a>
      </div>
    </div>
  )
}

export default ChurnTable
