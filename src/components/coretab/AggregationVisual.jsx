import VisualFrame from './VisualFrame'
import useStory from './useStory'

const AggregationVisual = ({ paper }) => {
  const story = useStory(8000)
  return (
    <VisualFrame
      paper={paper}
      story={story}
      title={['Platzhalter', 'Placeholder']}
      captions={[{ at: 0, text: ['Anfang', 'Start'] }, { at: 0.6, text: ['Ende', 'End'] }]}
      control={null}
      note={['Beispieldaten', 'Example data']}
    >
      <div className="h-72 rounded-lg bg-white" />
    </VisualFrame>
  )
}

export default AggregationVisual
