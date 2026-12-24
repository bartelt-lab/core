import { useState } from 'react'
import { useLanguage } from '../../../i18n/useLanguage'

// The locked churn network of the paper, with its real weights
// (tests/fixtures/churn_split4/network.npz in the CoreWSP repository). The four
// charge inputs share one weight per unit, so their sum stands in for them.
const clip = (value, low, high) => Math.min(high, Math.max(low, value))
const relu = (value) => (value > 1e-6 ? value : 0)

const forward = ({ plan, voicemail, minutes, calls, service, charge }) => {
  const manyMinutes = (clip(minutes, 13.0000001, 13.1) - 13.0000001) * 10.00001
  const fewCalls = 3 - clip(calls, 2, 3)
  const manyService = clip(service, 3, 4) - 3
  const units = [
    relu(2 * plan + manyMinutes + fewCalls - 2),
    relu(25.000025 * charge - 974.500973 * voicemail - 1850.501852),
    relu(473.083805 * manyService - 8.333342 * charge),
  ]
  const logit = 8.93848 * units[0] + 9.784232 * units[1] + 9.041134 * units[2] - 3.718124
  return { units, percent: 100 / (1 + Math.exp(-logit)) }
}

const SWITCHES = [
  { key: 'plan', label: ['Auslandstarif', 'International plan'] },
  { key: 'voicemail', label: ['Mailbox-Tarif', 'Voice-mail plan'] },
]

const SLIDERS = [
  { key: 'minutes', label: ['Auslandsminuten', 'International minutes'], min: 5, max: 20, step: 0.1 },
  { key: 'calls', label: ['Auslandsgespräche', 'International calls'], min: 0, max: 10, step: 1 },
  { key: 'service', label: ['Anrufe beim Kundenservice', 'Service calls'], min: 0, max: 9, step: 1 },
  { key: 'charge', label: ['Gesamtkosten', 'Total charge'], min: 25, max: 95, step: 0.5 },
]

const UNITS = [
  { name: 'h₁', text: ['Auslandstarif mit vielen Minuten oder wenigen Gesprächen', 'International plan with heavy minutes or few calls'] },
  { name: 'h₂', text: ['Hohe Gesamtkosten und kein Mailbox-Tarif', 'High total charge and no voice-mail plan'] },
  { name: 'h₃', text: ['Viele Anrufe beim Kundenservice, niedrige Gesamtkosten', 'Many service calls, low total charge'] },
]

const ChurnNetwork = () => {
  const { pick } = useLanguage()
  const txt = (pair) => pick(pair[1], pair[0])
  const num = (value) => pick(value.toFixed(1), value.toFixed(1).replace('.', ','))
  const [customer, setCustomer] = useState({ plan: 0, voicemail: 0, minutes: 10.5, calls: 4, service: 5, charge: 45 })
  const set = (key, value) => setCustomer((current) => ({ ...current, [key]: value }))
  const { units, percent } = forward(customer)

  return (
    <div className="grid gap-x-10 gap-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7">
      <div className="space-y-4">
        {SWITCHES.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-800">
            {txt(label)}
            <span role="group" aria-label={txt(label)} className="flex gap-1.5">
              {[1, 0].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={customer[key] === value}
                  onClick={() => set(key, value)}
                  className={`min-h-[2.5rem] rounded-full border px-4 text-sm font-semibold transition ${
                    customer[key] === value
                      ? 'border-primary-700 bg-primary-700 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-primary-600'
                  }`}
                >
                  {value ? pick('Yes', 'Ja') : pick('No', 'Nein')}
                </button>
              ))}
            </span>
          </div>
        ))}
        {SLIDERS.map(({ key, label, min, max, step }) => (
          <label key={key} htmlFor={`churn-${key}`} className="block text-sm font-semibold text-slate-800">
            <span className="flex justify-between gap-3">
              {txt(label)}
              <span className="tabular-nums">{step < 1 ? num(customer[key]) : customer[key]}</span>
            </span>
            <input
              id={`churn-${key}`}
              type="range"
              min={min}
              max={max}
              step={step}
              value={customer[key]}
              onChange={(event) => set(key, Number(event.target.value))}
              className="mt-1 h-8 w-full accent-primary-700"
            />
          </label>
        ))}
      </div>
      <div aria-live="polite">
        <ul className="space-y-2">
          {UNITS.map((unit, index) => {
            const fires = units[index] > 0
            return (
              <li
                key={unit.name}
                className={`rounded-xl border px-4 py-2.5 text-sm leading-5 ${fires ? 'border-primary-600 bg-primary-50 text-slate-800' : 'border-slate-200 bg-white text-slate-600'}`}
              >
                <span className={`flex justify-between font-bold ${fires ? 'text-primary-700' : 'text-slate-800'}`}>
                  {unit.name}
                  <span>{fires ? pick('fires', 'aktiv') : pick('silent', 'inaktiv')}</span>
                </span>
                {txt(unit.text)}
              </li>
            )
          })}
        </ul>
        <p className="mt-5 flex flex-wrap items-baseline gap-x-3 text-slate-700">
          <span data-churn className="font-heading text-4xl font-bold tabular-nums text-slate-950">
            {percent > 99.9 ? `>${num(99.9)}` : num(percent)}{pick('%', ' %')}
          </span>
          {pick('predicted churn', 'vorhergesagte Kündigungswahrscheinlichkeit')}
        </p>
      </div>
    </div>
  )
}

export default ChurnNetwork
