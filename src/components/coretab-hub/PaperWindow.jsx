import { useEffect, useRef } from 'react'
import { FaTimes } from 'react-icons/fa'
import { useLanguage } from '../../i18n/useLanguage'
import PaperPreview from '../coretab/PaperPreview'
import { PaperAuthors, PaperLink, PaperMeta } from '../coretab/parts'
import { PAPER_VISUALS } from '../coretab/visuals'

const FOCUSABLE = 'a[href], button:not([disabled]), input, summary, [tabindex]:not([tabindex="-1"])'

// A paper without an animation: what it is and what it is about.
const PaperText = ({ paper }) => (
  <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
    <PaperMeta paper={paper} />
    <h2 className="mt-2 text-2xl font-bold leading-snug tracking-tight text-slate-950">{paper.title}</h2>
    <PaperAuthors paper={paper} className="mt-2" />
    {paper.abstract && <p lang="en" className="mt-6 text-lg leading-8 text-slate-700">{paper.abstract}</p>}
    <PaperLink paper={paper} className="mt-7" />
  </article>
)

// One paper over the page, with its whole animation. The preview brings title,
// authors and link itself, so the window adds only the way out. It lies below
// a business card (z 80), which an author's name opens on top of it.
const PaperWindow = ({ paper, clicked, close, panel, veil }) => {
  const { pick } = useLanguage()
  const box = useRef(null)

  useEffect(() => {
    if (!clicked) return undefined
    const opener = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    box.current.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = overflow
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [clicked])

  useEffect(() => {
    const onKey = (event) => {
      // The card on top answers the keys while it is open.
      if (document.querySelectorAll('[role="dialog"]').length > 1) return
      if (event.key === 'Escape') close()
      if (event.key !== 'Tab') return
      // Keep Tab inside the window while it is open.
      const items = [...box.current.querySelectorAll(FOCUSABLE)]
      const first = items[0]
      const last = items[items.length - 1]
      const at = document.activeElement
      if (!box.current.contains(at) || (event.shiftKey ? at === first || at === box.current : at === last)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [close])

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" aria-hidden="true" />
      <div className="relative flex min-h-full items-center justify-center px-2 py-2 sm:px-6" {...veil} onClick={(event) => { if (event.target === event.currentTarget) veil.onClick(event) }}>
        <div
          ref={box}
          role="dialog"
          aria-modal="true"
          aria-label={paper.title}
          tabIndex={-1}
          className="w-full max-w-[72rem] focus:outline-none"
          {...panel}
        >
          <div className="mb-1.5 flex justify-end">
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); close(event) }}
              aria-label={pick('Close', 'Schließen')}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/40 bg-slate-900 text-white transition hover:bg-slate-700"
            >
              <FaTimes className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {PAPER_VISUALS[paper.id] ? <PaperPreview paper={paper} /> : <PaperText paper={paper} />}
        </div>
      </div>
    </div>
  )
}

export default PaperWindow
