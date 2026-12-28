import { lazy } from 'react'

// Papers whose main idea has an interactive picture, by paper id.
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
    height: 'min-h-[67rem] sm:min-h-[48rem] lg:min-h-[min(41rem,calc(100vh-5.5rem))]',
    Visual: lazy(() => import('./GradTreeVisual')),
  },
  tschalzev2026aggregation: {
    idea: [
      'Gesamtranglisten können verdecken, welche Modelle auf einzelnen Datensätzen unersetzlich sind.',
      'Overall rankings can hide which models are irreplaceable on particular datasets.',
    ],
    height: 'min-h-[91rem] sm:min-h-[74rem] lg:min-h-[min(38rem,calc(100vh-6.5rem))]',
    Visual: lazy(() => import('./AggregationVisual')),
  },
  tschalzev2026tabprep: {
    idea: [
      'Heutige Tabellen-Benchmarks lassen Feature Engineering aus, das Berechnen neuer Spalten. TabPrep zeigt, was fehlt.',
      'Today’s tabular benchmarks leave out feature engineering: computing new columns. TabPrep shows what they miss.',
    ],
    height: 'min-h-[108rem] sm:min-h-[79rem] lg:min-h-[min(42rem,calc(100vh-5.25rem))]',
    Visual: lazy(() => import('./TabPrepVisual')),
  },
  herre2026metafeatures: {
    idea: [
      'Von 544 Eigenschaften halten auf 51 Datensätzen nur 2 einer strengen Prüfung stand, und nur eine davon hilft bei der Modellwahl.',
      'Of 544 properties, only 2 hold up under strict testing on 51 datasets, and only one of them helps to choose a model.',
    ],
    height: 'min-h-[92rem] sm:min-h-[72rem] lg:min-h-[min(44rem,calc(100vh-5.75rem))]',
    Visual: lazy(() => import('./MetaFeaturesVisual')),
  },
  marton2024grande: {
    idea: [
      'GRANDE trainiert viele Entscheidungsbäume gemeinsam statt nacheinander; welche am meisten zählen, hängt vom Fall ab.',
      'GRANDE trains many decision trees together, not one after another; which ones count most depends on the case.',
    ],
    height: 'min-h-[84rem] sm:min-h-[67rem] lg:min-h-[min(48rem,calc(100vh-4.4rem))]',
    Visual: lazy(() => import('./GrandeVisual')),
  },
  tschalzev2024datacentric: {
    idea: [
      'Bereiten Fachleute die Daten auf, ändert sich die Rangfolge der Modelle und ihre Abstände schrumpfen im Mittel.',
      'When experts prepare the data, model rankings change and the gaps shrink on average.',
    ],
    height: 'min-h-[87rem] sm:min-h-[74rem] lg:min-h-[min(45rem,calc(100vh-4.4rem))]',
    Visual: lazy(() => import('./DataCentricVisual')),
  },
  tschalzev2025unreflected: {
    idea: [
      'Wer Datensätze ungeprüft übernimmt, kann zu falschen Schlüssen kommen, welches Modell besser ist.',
      'Taking over datasets unchecked can lead to wrong conclusions about which model is better.',
    ],
    height: 'min-h-[93rem] sm:min-h-[77rem] lg:min-h-[min(38.75rem,calc(100vh-4.375rem))]',
    Visual: lazy(() => import('./UnreflectedVisual')),
  },
  // Not on /core-tab; see "A paper that is not on CORE Tab" in wiki/paper-animations.md.
  sesterhenn2025trove: {
    idea: [
      'Bei gleich vielen Versuchen löst das getestete Sprachmodell ohne eigene Werkzeuge fast genauso viele Mathe-Aufgaben.',
      'Given equally many attempts, the tested language model solves almost as many math tasks without tools of its own.',
    ],
    height: 'min-h-[70rem] sm:min-h-[57rem] lg:min-h-[min(41rem,calc(100vh-4.2rem))]',
    Visual: lazy(() => import('./TroveVisual')),
  },
}
