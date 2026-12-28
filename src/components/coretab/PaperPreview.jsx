import { Component, Suspense, createElement, useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/useLanguage'
import { PaperAuthors, PaperLink, PaperMeta } from './parts'
import { PAPER_VISUALS } from './visuals'

// How far below the window a preview starts to load, so that it is there in time.
const AHEAD = '900px'

// The paper without its picture: what the prerendered page holds, what shows
// until the picture has loaded, and what stays if it cannot be loaded.
const Plain = ({ paper, idea }) => {
  const { pick } = useLanguage()
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <PaperMeta paper={paper} />
      <h4 className="mt-2 text-xl font-bold leading-snug text-slate-950">{paper.title}</h4>
      <PaperAuthors paper={paper} className="mt-2" />
      <p className="mt-5 max-w-2xl text-base leading-7 text-slate-700">{pick(idea[1], idea[0])}</p>
      <PaperLink paper={paper} className="mt-5" />
    </article>
  )
}

// A page left open during a new release asks for files that are gone by then.
class KeepPlain extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onSettled()
  }

  render() {
    return this.state.failed ? this.props.plain : this.props.children
  }
}

// Mounts together with the picture, when its file has arrived.
const Arrived = ({ onSettled }) => {
  useEffect(onSettled, [onSettled])
  return null
}

// One paper with the interactive picture of its idea, complete in itself. It
// fits the width it gets; the page around it decides where it stands.
const PaperPreview = ({ paper }) => {
  const box = useRef(null)
  const [near, setNear] = useState(false)
  const [settled, setSettled] = useState(false)
  const settle = useCallback(() => setSettled(true), [])
  const { idea, height, Visual } = PAPER_VISUALS[paper.id]
  const plain = <Plain paper={paper} idea={idea} />

  useEffect(() => {
    // scripts/prerender.mjs sets this: the static page gets the text only.
    if (window.__PRERENDER__) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNear(true)
      observer.disconnect()
    }, { rootMargin: `${AHEAD} 0px` })
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} data-paper-visual={paper.id} className={`min-w-0 ${settled ? '' : height}`}>
      {near ? (
        <KeepPlain plain={plain} onSettled={settle}>
          <Suspense fallback={plain}>
            {createElement(Visual, { paper, idea })}
            <Arrived onSettled={settle} />
          </Suspense>
        </KeepPlain>
      ) : plain}
    </div>
  )
}

export default PaperPreview
