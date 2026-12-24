// Results of the CoreWSP paper (arXiv:2612.01168), used by the chart and the
// table of the blog post. Names are [German, English].
//
//   ms, auc   medians over the 30 tasks, Table 1 of the paper
//   wins      tasks on which CoreWSP has the higher AUC
//   family    colour in the chart
//   side      where the chart puts the label; none: the dot is named only on hover
//   phone     label kept on narrow screens
export const RESULTS = [
  { name: ['TabPFN-3.5, ohne Cache', 'TabPFN-3.5, no cache'], ms: 292, auc: 0.854, wins: '3 / 30', family: 'foundation' },
  { name: ['TabPFN-3.5, KV-Cache', 'TabPFN-3.5, KV cache'], short: ['TabPFN-3.5', 'TabPFN-3.5'], ms: 207, auc: 0.854, wins: '3 / 30', family: 'foundation', side: 'top', phone: true },
  { name: ['CatBoost, getunt', 'CatBoost, tuned'], ms: 3.0, auc: 0.845, wins: '10 / 30', family: 'tree', side: 'top' },
  { name: ['RealMLP, getunt', 'RealMLP, tuned'], ms: 15.6, auc: 0.842, wins: '16 / 30', family: 'neural', side: 'right', phone: true },
  { name: ['CatBoost', 'CatBoost'], ms: 2.5, auc: 0.84, wins: '10 / 30', family: 'tree', side: 'left', phone: true },
  { name: ['Destilliertes MLP', 'Distilled MLP'], ms: 3.0, auc: 0.835, wins: '9 / 30', family: 'neural', side: 'right' },
  { name: ['CoreWSP', 'CoreWSP'], ms: 0.76, auc: 0.831, wins: '–', family: 'corewsp', ours: true },
  { name: ['EBM', 'EBM'], ms: 3.0, auc: 0.829, wins: '18 / 30', family: 'tree', side: 'right' },
  { name: ['CoreWSP, Zero-Shot', 'CoreWSP, zero-shot'], ms: 0.73, auc: 0.825, wins: '24 / 30', family: 'corewsp', side: 'right' },
  { name: ['Random Forest', 'Random forest'], ms: 14.5, auc: 0.823, wins: '24 / 30', family: 'tree', side: 'right', phone: true },
  { name: ['HyperFast, feinabgestimmt', 'HyperFast, fine-tuned'], ms: 402, auc: 0.82, wins: '19 / 29', family: 'foundation', side: 'left' },
  { name: ['CoreWSP, per Gradient trainiert', 'CoreWSP, gradient-trained'], phoneName: ['Per Gradient trainiert', 'Gradient-trained'], ms: 0.8, auc: 0.816, wins: '22 / 30', family: 'neural', side: 'right', phone: true },
  { name: ['Entscheidungsbaum, getunt', 'Decision tree, tuned'], phoneName: ['Entscheidungsbaum', 'Decision tree'], ms: 1.1, auc: 0.797, wins: '29 / 30', family: 'tree', side: 'right', phone: true },
  { name: ['Lineares Modell', 'Linear model'], ms: 6.1, auc: 0.791, wins: '24 / 30', family: 'linear', side: 'right', phone: true },
  { name: ['HyperFast, generiert', 'HyperFast, generated'], ms: 380, auc: 0.788, wins: '27 / 29', family: 'foundation', side: 'left' },
]

// Approximate: read off the paper's Figure 1, so in the chart but not in the table.
export const CHART_ONLY = [
  { name: ['TabPFN-3.5-Fast, KV-Cache', 'TabPFN-3.5-Fast, KV cache'], short: ['TabPFN-3.5-Fast', 'TabPFN-3.5-Fast'], ms: 80, auc: 0.852, family: 'foundation', side: 'below' },
  { name: ['TabPFN-3.5-Fast, ohne Cache', 'TabPFN-3.5-Fast, no cache'], ms: 104, auc: 0.852, family: 'foundation' },
  { name: ['Lineares Modell, getunt', 'Linear model, tuned'], ms: 4.35, auc: 0.807, family: 'linear', side: 'right' },
]

// The Pareto front as [ms, auc], fastest first.
export const FRONT = [[0.73, 0.825], [0.76, 0.831], [2.5, 0.84], [3.0, 0.845], [80, 0.852], [207, 0.854], [292, 0.854]]

// The colours of the paper's figures; each reads on the light and the dark surface.
export const FAMILIES = {
  corewsp: { color: '#e0622f', label: ['CoreWSP', 'CoreWSP'] },
  foundation: { color: '#3b8bd0', label: ['Foundation Models', 'Foundation models'] },
  neural: { color: '#9a68e0', label: ['Neuronale Netze', 'Neural networks'] },
  tree: { color: '#3f9a45', label: ['Baumbasierte Modelle', 'Tree-based models'] },
  linear: { color: '#85858a', label: ['Lineare Modelle', 'Linear models'] },
}
