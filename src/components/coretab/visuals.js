import { lazy } from 'react'

// Papers whose main idea has an interactive picture on /core-tab, by paper id.
//   idea    the main idea in one sentence, [German, English]; it is on the page
//           before the picture is loaded
//   height  about how tall it is on a phone, a tablet and a wide screen, kept
//           free until it has loaded, so that the page below does not jump
//   Visual  its own file, fetched when the visitor comes near it
export const PAPER_VISUALS = {
  marton2024gradtree: {
    idea: [
      'GradTree lernt alle Schnitte eines Entscheidungs\u00adbaums gemeinsam, so wie man neuronale Netze trainiert',
      'GradTree learns all cuts of a decision tree together, the way neural networks are trained',
    ],
    height: 'min-h-[78rem] sm:min-h-[72rem] lg:min-h-[70rem]',
    Visual: lazy(() => import('./GradTreeVisual')),
  },
  tschalzev2026aggregation: {
    idea: [
      'Gesamtranglisten können verdecken, welche Modelle auf einzelnen Datensätzen unersetzlich sind.',
      'Overall rankings can hide which models are irreplaceable on particular datasets.',
    ],
    height: 'min-h-[105rem] sm:min-h-[85rem] lg:min-h-[63rem]',
    Visual: lazy(() => import('./AggregationVisual')),
  },
}
