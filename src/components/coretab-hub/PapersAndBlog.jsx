import { useState } from 'react'
import { Link } from 'react-router-dom'
import { coreTabPapers, LINES } from '../../data/coreTabPapers'
import { useLanguage } from '../../i18n/useLanguage'
import { formatNewsDate } from '../news/newsText'
import BlogChart from './BlogChart'
import PaperThumb from './PaperThumb'
import PaperWindow from './PaperWindow'
import usePaperWindow from './usePaperWindow'
import { BUTTON, HEADING, UNDERLINED } from './styles'

// The papers of CORE Tab beside its newest blog post. Resting on a paper or
// clicking it opens its window (PaperWindow). The paper the post is about leads
// to the post instead; where it is the first of the list, as the newest paper
// is, its row and the post are one dark piece, and either lights up both.
const TAGS = {
  llm: 'bg-[#e6f7a0] text-[#1e293b]',
  foundation: 'bg-[#dcebfb] text-[#1e293b] dark:bg-[#1d3f63] dark:text-[#dcebfb]',
  evaluation: 'bg-slate-200 text-slate-800',
  trees: 'bg-[#ffe3c7] text-[#1e293b] dark:bg-[#5b2f0d] dark:text-[#ffe3c7]',
}
const DARK = 'bg-[#0f172a] dark:bg-slate-950'
const ROW = 'group grid w-full grid-cols-[56px_minmax(0,1fr)] items-center gap-x-3.5 gap-y-1 px-4 py-3.5 text-left transition-colors sm:min-h-[4.75rem] sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:gap-x-[18px] sm:py-1.5'

const RowText = ({ paper, dark = false }) => {
  const { pick, language } = useLanguage()
  const entry = coreTabPapers[paper.id]
  const line = LINES[entry?.line]
  const venue = entry?.venue ? pick(entry.venue[1], entry.venue[0]) : paper.venue.startsWith('arXiv') ? `arXiv, ${formatNewsDate(paper.date, language)}` : `${paper.venue}${paper.venue.includes(paper.year) ? '' : `, ${paper.year}`}`
  return (
    <>
      <PaperThumb id={paper.id} light={dark} className="row-span-2 h-auto w-full transition-transform duration-200 group-hover:scale-110 sm:row-span-1" />
      <span className="min-w-0">
        <span className={`block text-[17px] font-semibold leading-snug ${dark ? 'text-white' : 'text-slate-900'}`}>{entry ? pick(entry.question[1], entry.question[0]) : paper.title}</span>
        <span className={`block text-sm leading-snug ${dark ? 'text-[#cbd5e1]' : 'text-slate-600'}`}>
          {entry && <>{entry.name} · </>}{venue}
        </span>
        {entry && <span className="sr-only">{paper.title}</span>}
      </span>
      {line && <span className={`col-start-2 mt-1 justify-self-start whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-semibold leading-tight sm:col-start-3 sm:mt-0 ${TAGS[entry.line]}`}>{pick(line[1], line[0])}</span>}
    </>
  )
}

const PapersAndBlog = ({ papers, post }) => {
  const { pick } = useLanguage()
  const [lit, setLit] = useState(false)
  const paperWindow = usePaperWindow()
  const { open } = paperWindow
  const joined = papers[0]?.id === post.paper
  const about = papers.find(({ id }) => id === post.paper)
  const light = { onPointerEnter: () => setLit(true), onPointerLeave: () => setLit(false) }
  const glow = lit && joined

  return (
    <div className="grid gap-[clamp(28px,3.4vw,52px)] [--gap:clamp(28px,3.4vw,52px)] min-[1100px]:grid-cols-[minmax(0,13fr)_minmax(0,11fr)]">
      <div className="flex flex-col">
        <h2 className={`mb-5 ${HEADING}`}>{pick('Our papers', 'Unsere Paper')}</h2>
        <ul className={`flex flex-1 flex-col rounded-xl border border-slate-300 bg-white ${joined ? 'min-[1100px]:rounded-tr-none' : ''}`}>
          {papers.map((paper, index) => {
            if (paper.id === post.paper && index === 0) {
              return (
                <li key={paper.id} className="relative z-[1] -mx-px -mt-px flex flex-[1_0_auto]">
                  <Link
                    to={post.path}
                    {...light}
                    onFocus={() => setLit(true)}
                    onBlur={() => setLit(false)}
                    className={`${ROW} rounded-t-xl transition-shadow duration-200 min-[1100px]:rounded-tr-none ${DARK} ${glow ? 'min-[1100px]:shadow-[0_0_0_3px_#c8f200]' : ''}`}
                  >
                    <RowText paper={paper} dark />
                    <span className="col-start-2 text-[15px] font-semibold text-secondary-300 sm:col-end-[-1] min-[1100px]:hidden">{pick('Read the blog post →', 'Zum Blogbeitrag →')}</span>
                    {/* Reaches over to the post. Ends at its edge, over both outlines. */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-[calc(100%-4px)] z-[2] hidden w-[calc(var(--gap)+4.5px)] items-center justify-center text-2xl font-semibold text-secondary-300 transition-shadow duration-200 min-[1100px]:flex ${DARK} ${glow ? 'shadow-[0_-3px_0_#c8f200,0_3px_0_#c8f200]' : ''}`}
                    >
                      <span className={`transition-transform duration-300 ${glow ? 'translate-x-1.5' : ''}`}>→</span>
                    </span>
                  </Link>
                </li>
              )
            }
            const last = index === papers.length - 1
            return (
              <li key={paper.id} className={`flex flex-[1_0_auto] ${last ? '' : 'border-b border-slate-200'}`}>
                <button type="button" aria-haspopup="dialog" {...paperWindow.row(paper.id)} className={`${ROW} hover:bg-primary-50 ${last ? 'rounded-b-xl' : ''} ${index === 0 ? 'rounded-t-xl' : ''}`}>
                  <RowText paper={paper} />
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div id="blog" className="flex scroll-mt-28 flex-col">
        <h2 className={`mb-5 ${HEADING}`}>{pick('From our blog', 'Aus unserem Blog')}</h2>
        <article
          {...light}
          className={`flex flex-1 flex-col rounded-xl p-[clamp(20px,2.2vw,30px)] text-[#e2e8f0] transition-shadow duration-200 ${DARK} ${joined ? 'min-[1100px]:rounded-tl-none' : ''} ${glow ? 'min-[1100px]:shadow-[0_0_0_3px_#c8f200,0_0_44px_4px_rgba(155,190,0,0.55)]' : ''}`}
        >
          <h3 className="font-heading text-[clamp(1.25rem,1.58vw,1.4375rem)] font-semibold leading-[1.25] text-white">{pick(post.title[1], post.title[0])}</h3>
          <p className="mt-3 text-base leading-relaxed">{pick(post.teaser[1], post.teaser[0])}</p>
          {post.paper === 'zenkner2026corewsp' && <BlogChart />}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to={post.path} className={`${BUTTON} text-[#0f172a] hover:bg-[#fff] ${glow ? 'bg-[#fff]' : 'bg-secondary-300'}`}>{pick('Read the post', 'Beitrag lesen')}</Link>
            {about && <a href={about.url} target="_blank" rel="noreferrer" className={`${UNDERLINED} text-white`}>Paper</a>}
            {about?.code && <a href={about.code} target="_blank" rel="noreferrer" className={`${UNDERLINED} text-white`}>Code</a>}
          </div>
        </article>
      </div>

      {open && (
        <PaperWindow
          key={open.id}
          paper={papers.find(({ id }) => id === open.id)}
          clicked={open.clicked}
          close={paperWindow.close}
          panel={paperWindow.panel}
          veil={paperWindow.veil}
        />
      )}
    </div>
  )
}

export default PapersAndBlog
