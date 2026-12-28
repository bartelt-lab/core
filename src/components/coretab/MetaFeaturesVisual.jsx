import { PaperAuthors, PaperLink, PaperMeta, Playback } from './parts'
import useStory from './useStory'

const MetaFeaturesVisual = ({ paper }) => {
  const story = useStory(12000)
  const { ref } = story
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6">
      <PaperMeta paper={paper} />
      <h4 className="text-lg font-bold text-slate-950">{paper.title}</h4>
      <PaperAuthors paper={paper} />
      <div ref={ref} data-stage className="my-4 h-40 bg-slate-50" />
      <Playback story={story} />
      <PaperLink paper={paper} className="mt-4" />
    </article>
  )
}

export default MetaFeaturesVisual
