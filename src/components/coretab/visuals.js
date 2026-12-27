import AggregationVisual from './AggregationVisual'
import GradTreeVisual from './GradTreeVisual'

// Papers whose main idea has an interactive picture on /core-tab, by paper id.
// Each component gets the paper and renders a VisualFrame.
export const PAPER_VISUALS = {
  marton2024gradtree: GradTreeVisual,
  tschalzev2026aggregation: AggregationVisual,
}
