import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaPlay } from 'react-icons/fa'
import { coreTabPapers, LINES } from '../../data/coreTabPapers'
import { useLanguage } from '../../i18n/useLanguage'
import { PAPER_VISUALS } from '../coretab/visuals'
import { formatNewsDate } from '../news/newsText'
import BlogChart from './BlogChart'
import PaperThumb from './PaperThumb'
import PaperWindow from './PaperWindow'
import useRestToOpen, { REST_MS } from './useRestToOpen'
import { BUTTON, HEADING, UNDERLINED } from './styles'

// The papers of CORE Tab beside a blog post. A click on a paper opens
// its window (PaperWindow). So that visitors notice the animations, the papers
// that have one say so with a button, their small pictures move in a loop, and
// a mouse that rests on one opens it (useRestToOpen).
//
// The paper the post is about leads to the post instead, and either lights up
// the post. Where it is the first of the list, its row and the post are one
// dark piece.
const TAGS = {
  llm: 'bg-[#e6f7a0] text-[#1e293b]',
  foundation: 'bg-[#dcebfb] text-[#1e293b] dark:bg-[#1d3f63] dark:text-[#dcebfb]',
  evaluation: 'bg-slate-200 text-slate-800',
  trees: 'bg-[#ffe3c7] text-[#1e293b] dark:bg-[#5b2f0d] dark:text-[#ffe3c7]',
}
const DARK = 'bg-[#0f172a] dark:bg-slate-950'
const ROW = 'group grid w-full grid-cols-[56px_minmax(0,1fr)] items-center gap-x-3.5 gap-y-1 px-4 py-3.5 text-left transition-colors sm:min-h-[4.75rem] sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:gap-x-[18px] sm:py-1.5'

// How long "How it was built" lights up the post.
const LIT_MS = 3200

const RowText = ({ paper, dark = false, turn = -1, filling = false, toPost = false }) => {
  const { pick, language } = useLanguage()
  const entry = coreTabPapers[paper.id]
  const line = LINES[entry?.line]
  const venue = entry?.venue ? pick(entry.venue[1], entry.venue[0]) : paper.venue.startsWith('arXiv') ? `arXiv, ${formatNewsDate(paper.date, language)}` : `${paper.venue}${paper.venue.includes(paper.year) ? '' : `, ${paper.year}`}`
  return (
    <>
      <PaperThumb id={paper.id} light={dark} turn={turn} className="row-span-2 h-auto w-full transition-transform duration-200 group-hover:scale-110 sm:row-span-1" />
      <span className="min-w-0">
        <span className={`block text-[17px] font-semibold leading-snug ${dark ? 'text-white' : 'text-slate-900'}`}>{entry ? pick(entry.question[1], entry.question[0]) : paper.title}</span>
        <span className={`block text-sm leading-snug ${dark ? 'text-[#cbd5e1]' : 'text-slate-600'}`}>
          {entry && <>{entry.name} · </>}{venue}
        </span>
        {entry && <span className="sr-only">{paper.title}</span>}
      </span>
      <span className="col-start-2 mt-1 flex flex-wrap items-center gap-2 sm:col-start-3 sm:mt-0 sm:flex-col sm:items-end sm:gap-1.5">
        {line && <span className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-semibold leading-tight ${TAGS[entry.line]}`}>{pick(line[1], line[0])}</span>}
        {toPost && <span className="whitespace-nowrap rounded-md bg-[#0f172a] px-2.5 py-1.5 text-sm font-semibold leading-tight text-secondary-300 dark:bg-slate-950">{pick('Blog post →', 'Blogbeitrag →')}</span>}
        {turn >= 0 && (
          <span className="relative inline-flex items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-md bg-primary-700 px-2.5 py-1.5 text-sm font-semibold leading-tight text-white">
            {filling && <span aria-hidden="true" className="absolute inset-0 origin-left bg-[#0f172a]" style={{ animation: `watch-fill ${REST_MS}ms linear both` }} />}
            <FaPlay className="relative h-2.5 w-2.5" aria-hidden="true" />
            <span className="relative">{pick('Watch', 'Ansehen')}</span>
          </span>
        )}
      </span>
    </>
  )
}

const PapersAndBlog = ({ papers, post, visits }) => {
  const { pick } = useLanguage()
  const [lit, setLit] = useState(false)
  const [openId, setOpenId] = useState(null)
  const [onScreen, setOnScreen] = useState(false)
  const list = useRef(null)
  const blog = useRef(null)
  const joined = papers[0]?.id === post.paper
  const about = papers.find(({ id }) => id === post.paper)
  const light = { onPointerEnter: () => setLit(true), onPointerLeave: () => setLit(false) }
  const glow = lit && joined
  const animated = papers.filter(({ id }) => id !== post.paper && PAPER_VISUALS[id]).map(({ id }) => id)
  const rest = useRestToOpen(setOpenId)
  const open = (id) => {
    rest.stop()
    setOpenId(id)
  }
  const close = () => {
    rest.closed()
    setOpenId(null)
  }

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(list.current)
    return () => observer.disconnect()
  }, [])

  // "How it was built" above leads here: to the row and the post where they
  // stand side by side, to the post where they are stacked.
  const [answered, setAnswered] = useState(0)
  if (visits !== answered) {
    setAnswered(visits)
    setLit(true)
  }
  useEffect(() => {
    if (!visits) return undefined
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    blog.current.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    blog.current.querySelector('article').focus({ preventScroll: true })
    const timer = setTimeout(() => setLit(false), LIT_MS)
    return () => clearTimeout(timer)
  }, [visits])

  return (
    <div className="grid gap-[clamp(28px,3.4vw,52px)] [--gap:clamp(28px,3.4vw,52px)] min-[1100px]:grid-cols-[minmax(0,13fr)_minmax(0,11fr)]">
      <div className="flex flex-col">
        <h2 className={`mb-5 ${HEADING}`}>{pick('Our papers', 'Unsere Paper')}</h2>
        <ul ref={list} data-resting={!onScreen || openId ? '' : undefined} className={`flex flex-1 flex-col rounded-xl border border-slate-300 bg-white ${joined ? 'min-[1100px]:rounded-tr-none' : ''}`}>
          {papers.map((paper, index) => {
            if (joined && index === 0) {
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
            const look = `${ROW} hover:bg-primary-50 ${last ? 'rounded-b-xl' : ''} ${index === 0 ? 'rounded-t-xl' : ''}`
            if (paper.id === post.paper) {
              return (
                <li key={paper.id} className={`flex flex-[1_0_auto] ${last ? '' : 'border-b border-slate-200'}`}>
                  <Link to={post.path} {...light} onFocus={() => setLit(true)} onBlur={() => setLit(false)} className={look}>
                    <RowText paper={paper} toPost />
                  </Link>
                </li>
              )
            }
            const turn = animated.indexOf(paper.id)
            return (
              <li key={paper.id} className={`flex flex-[1_0_auto] ${last ? '' : 'border-b border-slate-200'}`}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => open(paper.id)}
                  {...(turn >= 0 ? rest.row(paper.id) : {})}
                  className={look}>
                  <RowText paper={paper} turn={turn} filling={rest.resting === paper.id} />
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div id="blog" ref={blog} className="flex scroll-mt-28 flex-col">
        <h2 className={`mb-5 ${HEADING}`}>{pick('From our blog', 'Aus unserem Blog')}</h2>
        <article
          tabIndex={-1}
          {...light}
          className={`flex flex-1 flex-col rounded-xl p-[clamp(20px,2.2vw,30px)] text-[#e2e8f0] transition-shadow duration-200 focus:outline-none ${DARK} ${joined ? 'min-[1100px]:rounded-tl-none' : ''} ${lit ? 'shadow-[0_0_0_3px_#c8f200,0_0_44px_4px_rgba(155,190,0,0.55)]' : ''}`}
        >
          <h3 className="font-heading text-[clamp(1.25rem,1.58vw,1.4375rem)] font-semibold leading-[1.25] text-white">{pick(post.title[1], post.title[0])}</h3>
          <p className="mt-3 text-base leading-relaxed">{pick(post.teaser[1], post.teaser[0])}</p>
          {post.paper === 'zenkner2026corewsp' && <BlogChart lit={lit} />}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to={post.path} className={`${BUTTON} text-[#0f172a] hover:bg-[#fff] ${glow ? 'bg-[#fff]' : 'bg-secondary-300'}`}>{pick('Read the post', 'Beitrag lesen')}</Link>
            {about && <a href={about.url} target="_blank" rel="noreferrer" className={`${UNDERLINED} text-white`}>Paper</a>}
            {about?.code && <a href={about.code} target="_blank" rel="noreferrer" className={`${UNDERLINED} text-white`}>Code</a>}
          </div>
        </article>
      </div>

      {openId && <PaperWindow key={openId} paper={papers.find(({ id }) => id === openId)} close={close} />}
    </div>
  )
}

export default PapersAndBlog
