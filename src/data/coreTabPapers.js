// How the papers of CORE Tab (topic `tabular`) read in the list on /core-tab:
//   name      what the paper is called for short
//   line      the line of work, shown as a label; an id of LINES
//   question  the question it answers
//   venue     only where the venue in the paper's file is too long for a line
// A paper without an entry is listed by its title. Pairs are [German, English].
export const LINES = {
  llm: ['Von LLMs gebaut', 'Built by LLMs'],
  foundation: ['Foundation Models', 'Foundation models'],
  evaluation: ['Evaluation', 'Evaluation'],
  trees: ['Bäume', 'Trees'],
}

export const coreTabPapers = {
  zenkner2026corewsp: {
    name: 'CoreWSP',
    line: 'llm',
    question: ['Kann ein LLM jedes Gewicht eines Netzes von Hand setzen?', 'Can an LLM set every weight of a network by hand?'],
  },
  tschalzev2026aggregation: {
    name: 'Lost in Aggregation',
    line: 'evaluation',
    question: ['Welche Stärken verdeckt eine Gesamtrangliste?', 'Which strengths does an overall ranking hide?'],
  },
  tschalzev2026tabprep: {
    name: 'TabPrep',
    line: 'evaluation',
    question: ['Was entgeht Benchmarks ohne Feature Engineering?', 'How much do benchmarks miss without feature engineering?'],
  },
  herre2026metafeatures: {
    name: 'Meta-Features',
    line: 'foundation',
    question: ['Verraten Eigenschaften eines Datensatzes, welches Modell gewinnt?', 'Do a dataset’s properties reveal which model wins?'],
  },
  marton2026thesis: {
    name: 'Learning Tree-Based Models',
    line: 'trees',
    question: ['Was, wenn man Bäume wie neuronale Netze trainiert?', 'What if trees were trained like neural networks?'],
    venue: ['Dissertation, 2026', 'PhD thesis, 2026'],
  },
  tschalzev2025unreflected: {
    name: 'Unreflected Use',
    line: 'evaluation',
    question: ['Was geht schief, wenn man Datensätze ungeprüft übernimmt?', 'What goes wrong when datasets are reused unchecked?'],
  },
  tschalzev2024datacentric: {
    name: 'A Data-Centric Perspective',
    line: 'evaluation',
    question: ['Halten Ranglisten stand, wenn Fachleute die Daten aufbereiten?', 'Do model rankings survive expert preprocessing?'],
    venue: ['NeurIPS 2024', 'NeurIPS 2024'],
  },
  marton2024grande: {
    name: 'GRANDE',
    line: 'trees',
    question: ['Lässt sich ein ganzes Ensemble von Bäumen in einem Zug lernen?', 'Can a whole tree ensemble be learned end to end?'],
  },
  marton2024gradtree: {
    name: 'GradTree',
    line: 'trees',
    question: ['Kann ein lesbarer Baum per Gradientenabstieg lernen?', 'Can one readable tree learn by gradient descent?'],
  },
}
