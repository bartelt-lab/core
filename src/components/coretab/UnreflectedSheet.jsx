import { memo } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { CASES, ease, layout } from './UnreflectedCases'

const clamp = (value) => Math.min(1, Math.max(0, value))

const ROLES = {
  answer: ['gesucht', 'to predict'],
  tells: ['verrät es', 'tells it'],
  gone: ['entfernt', 'taken out'],
  new: ['neu', 'new'],
}

// The table of a case. `found` says how many telling columns the magnifying
// glass has passed, `change` runs from 0 to 1 while the table is put right, and
// `head` is the height of the first line.
const UnreflectedSheet = memo(({ id, change, found, width, row, head: top }) => {
  const { pick } = useLanguage()
  const { columns, title } = CASES[id]
  const places = layout(id, change, width)
  const locale = pick('en-GB', 'de-DE')
  const show = (cell, digits) => {
    if (Array.isArray(cell)) return pick(cell[1], cell[0])
    return typeof cell === 'number' ? cell.toLocaleString(locale, digits ? { minimumFractionDigits: digits, maximumFractionDigits: digits } : {}) : cell
  }
  const turned = change > 0.3
  const named = columns.map(({ head, before, after }) => {
    const role = ROLES[turned ? after : before]
    return `${pick(head[1], head[0])}${role ? ` (${pick(role[1], role[0])})` : ''}`.replaceAll('\u00ad', '')
  })
  let telling = 0

  return (
    <div
      role="img"
      aria-label={`${pick(title[1], title[0])} ${pick('Columns', 'Spalten')}: ${named.filter((_, index) => turned || columns[index].before !== 'absent').join(', ')}.`}
      className="relative overflow-hidden rounded-md border border-slate-300 bg-white text-[13px] tabular-nums text-slate-800"
      style={{ height: top + row * 5 + 2 }}
    >
      {columns.map((column, index) => {
        const { head, cells, digits, before, after, marked } = column
        const gone = after === 'gone' ? (before === 'gone' ? 1 : ease(clamp(change * 1.6))) : 0
        const spotted = before === 'tells' && ++telling <= found
        const state = turned ? after : before === 'tells' && !spotted ? undefined : before
        const role = ROLES[state]
        return (
          <div
            key={index}
            className={`absolute inset-y-0 overflow-hidden border-r border-slate-200 text-center ${state === 'answer' ? 'bg-sky-50 font-semibold text-slate-950' : state === 'new' ? 'bg-yellow-100' : state === 'gone' || spotted ? 'bg-red-50 text-red-700' : ''}`}
            style={{ ...places[index], transform: gone ? `translateY(${gone * 6}px)` : undefined }}
          >
            <div className="flex flex-col items-center justify-center border-b border-slate-300 px-0.5 text-xs leading-[0.95rem]" style={{ height: top }}>
              <span className="font-bold text-slate-950">{pick(head[1], head[0])}</span>
              {role && <span className={`whitespace-nowrap ${state === 'gone' || spotted ? 'font-bold text-red-700' : 'font-medium text-slate-700'}`}>{pick(role[1], role[0])}</span>}
            </div>
            <div style={{ opacity: 1 - gone * 0.45 }}>
              {cells.map((cell, line) => (
                <div
                  key={line}
                  className={`overflow-hidden whitespace-nowrap border-b border-slate-100 ${gone > 0.5 ? 'line-through' : ''} ${marked === line ? 'bg-slate-700 font-semibold text-white dark:bg-[#cbd5e1] dark:text-[#0f172a]' : ''}`}
                  style={{ height: row, lineHeight: `${row - 1}px` }}
                >
                  {show(cell, digits)}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
})
UnreflectedSheet.displayName = 'UnreflectedSheet'

export default UnreflectedSheet
