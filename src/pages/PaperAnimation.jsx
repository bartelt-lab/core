import { Navigate, useParams } from 'react-router-dom'
import PaperPreview from '../components/coretab/PaperPreview'
import { PAPER_VISUALS } from '../components/coretab/visuals'
import { publications } from '../data/publications'

// The animation of one paper on a page of its own, for papers that have no place
// on /core-tab. Nothing links here; see "A paper that is not on CORE Tab" in
// wiki/paper-animations.md.
const PaperAnimation = () => {
  const { id } = useParams()
  const paper = PAPER_VISUALS[id] && publications.find((entry) => entry.id === id)
  if (!paper) return <Navigate to="/publications" replace />
  return (
    <div data-opened className="min-h-screen bg-slate-50 px-2 pb-10 pt-20 sm:px-6 sm:pt-24 lg:pt-[8.5rem]">
      <h1 className="sr-only">{paper.title}</h1>
      <div className="mx-auto max-w-[72rem]"><PaperPreview paper={paper} /></div>
    </div>
  )
}

export default PaperAnimation
