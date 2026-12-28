import { FaExternalLinkAlt, FaMinus, FaPause, FaPlay, FaPlus, FaRedo } from 'react-icons/fa'
import { useLanguage } from '../../i18n/useLanguage'
import assetUrl from '../../utils/assetUrl'
import MemberLink from '../team/MemberLink'
import { SPEEDS } from './useStory'

// Building blocks for the paper previews on /core-tab. They carry what every
// preview must have (which paper this is, and how to steer it); how they are
// arranged is up to each preview, so that no two look alike.

const TYPES = {
  Conference: ['Konferenzbeitrag', 'Conference paper'],
  Journal: ['Zeitschriftenartikel', 'Journal article'],
  Workshop: ['Workshop-Beitrag', 'Workshop paper'],
  Preprint: ['Preprint', 'Preprint'],
  Thesis: ['Dissertation', 'PhD thesis'],
}

// "Conference paper · AAAI 2024"; the year is added where the venue lacks it.
export const PaperMeta = ({ paper, className = '' }) => {
  const { pick } = useLanguage()
  const type = TYPES[paper.type]
  const venue = paper.venue.replace(/^arXiv preprint /, '')
  const parts = [type && pick(type[1], type[0]), venue, !venue.includes(String(paper.year)) && paper.year].filter(Boolean)
  return <p className={`text-[13px] font-bold leading-5 text-primary-700 ${className}`}>{parts.join(' · ')}</p>
}

// Names as "Sascha Marton"; members of the network link to their card.
export const PaperAuthors = ({ paper, className = '' }) => (
  <p className={`text-sm leading-6 text-slate-700 ${className}`}>
    {paper.authors.map(({ name, memberSlug }, index) => {
      const shown = name.split(/\s*,\s*/).reverse().join(' ')
      return (
        <span key={name}>
          {index > 0 && ', '}
          {memberSlug
            ? <MemberLink slug={memberSlug} className="font-semibold text-slate-900 transition hover:text-primary-700 hover:underline">{shown}</MemberLink>
            : shown}
        </span>
      )
    })}
  </p>
)

export const PaperLink = ({ paper, className = '' }) => {
  const { pick } = useLanguage()
  return (
    <a
      href={paper.url}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex min-h-[2.75rem] items-center justify-center gap-2 rounded-full bg-primary-700 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800 ${className}`}
    >
      {pick('Read the paper', 'Zum Paper')}
      <FaExternalLinkAlt className="h-3 w-3" aria-hidden="true" />
    </a>
  )
}

// The first page of the PDF, where the paper has one (scripts/paper-pages.mjs).
export const PaperPage = ({ paper, className = '' }) => paper.page && (
  <img src={assetUrl(paper.page)} alt="" width="520" height="673" loading="lazy" decoding="async" className={`h-auto rounded-sm bg-[#fff] shadow-lg ${className}`} />
)

const ROUND = 'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 transition hover:border-primary-600 hover:text-primary-700 aria-disabled:cursor-default aria-disabled:border-slate-300 aria-disabled:text-slate-800 aria-disabled:opacity-40'

// Play, pause and replay, how far the story is, and its speed. The speed holds
// for all visuals of the page.
export const Playback = ({ story, className = '' }) => {
  const { pick } = useLanguage()
  const { progress, running, done, still, speed, setSpeed, play, pause } = story
  if (still) return null
  const [Icon, label] = running
    ? [FaPause, pick('Pause', 'Anhalten')]
    : done
      ? [FaRedo, pick('Play again', 'Nochmal abspielen')]
      : [FaPlay, pick('Play', 'Abspielen')]
  // At either end the button stays in place for the keyboard, it only does nothing.
  const step = SPEEDS.indexOf(speed)
  const change = (by) => SPEEDS[step + by] && setSpeed(SPEEDS[step + by])
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <button type="button" onClick={running ? pause : play} aria-label={label} title={label} className={ROUND}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        <span data-progress className="block h-full origin-left bg-primary-600" style={{ transform: `scaleX(${progress})` }} />
      </span>
      <div role="group" aria-label={pick('Speed', 'Geschwindigkeit')} className="flex shrink-0 items-center">
        <button type="button" aria-disabled={step === 0} onClick={() => change(-1)} aria-label={pick('Slower', 'Langsamer')} title={pick('Slower', 'Langsamer')} className={ROUND}>
          <FaMinus className="h-3 w-3" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="w-11 text-center text-sm font-bold tabular-nums text-slate-800">
          {pick(String(speed), String(speed).replace('.', ','))}×
        </span>
        <button type="button" aria-disabled={step === SPEEDS.length - 1} onClick={() => change(1)} aria-label={pick('Faster', 'Schneller')} title={pick('Faster', 'Schneller')} className={ROUND}>
          <FaPlus className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

// The sentences of the story, [{ at, text }], `at` being the progress from which
// one shows. All share one grid cell, so nothing jumps when they change.
// `answer` takes their place once the visitor uses the control, and `longest`
// is the longest it can get.
export const Captions = ({ story, captions, answer, longest, className = '' }) => {
  const { pick } = useLanguage()
  const { progress, still } = story
  const current = captions.reduce((found, caption, index) => (progress >= caption.at ? index : found), 0)
  if (still) {
    return (
      <div className={className}>
        <ol className="list-decimal space-y-1.5 pl-5">
          {captions.map(({ at, text }) => <li key={at}>{pick(text[1], text[0])}</li>)}
        </ol>
        <div aria-live="polite" className="mt-3">{answer}</div>
      </div>
    )
  }
  return (
    <div className={`grid ${className}`}>
      {captions.map(({ at, text }, index) => {
        const shown = index === current && !answer
        return (
          <p key={at} data-caption={shown || undefined} aria-hidden={!shown} className={`col-start-1 row-start-1 transition-opacity duration-150 ${shown ? '' : 'opacity-0'}`}>
            {pick(text[1], text[0])}
          </p>
        )
      })}
      {longest && <div aria-hidden="true" className="invisible col-start-1 row-start-1">{longest}</div>}
      <div aria-live="polite" data-answer className="col-start-1 row-start-1">{answer}</div>
    </div>
  )
}

// Where the numbers come from: what a visitor must know is always readable, the
// rest opens on demand.
export const DataNote = ({ short, more, className = '' }) => {
  const { pick } = useLanguage()
  return (
    <div className={`text-xs leading-[1.15rem] text-slate-600 ${className}`}>
      {pick(short[1], short[0])}
      <details className="mt-1">
        <summary className="cursor-pointer font-semibold text-primary-700 hover:underline">{pick('More about the data', 'Mehr zu den Daten')}</summary>
        <p className="mt-1">{pick(more[1], more[0])}</p>
      </details>
    </div>
  )
}
