import { institutions } from '../institutions.js'

export default {
  id: 12,
  name: 'Janis Zenkner',
  slug: 'zenkner',
  card: true,                 // business card at /network/member/<slug>
  title: 'PhD Student',
  roleCategory: 'phd_student',
  affiliations: [
    { institution: institutions.TUC, department: 'Institute for Software and Systems Engineering' }
  ],
  photo: '/members/janis-zenkner.webp',
  bio: [
    'Ich promoviere an der TU Clausthal und entwickle KI-Systeme, die schlussfolgern, planen und komplexe Probleme lösen. Dabei verbinde ich maschinelles Lernen, symbolisches Schlussfolgern und Programmsynthese, mit Schwerpunkt auf Programming by Example und Aufgabenzerlegung. Zuletzt beschäftige ich mich mit Tabellendaten: Ich übertrage Erkenntnisse aus meiner bisherigen Arbeit zu Programming by Example und zeige, dass LLMs in Domänen mit geringer statistischer Evidenz gut funktionieren.',
    'I am a PhD student at TU Clausthal, building AI systems that reason, plan and solve complex problems. My work combines machine learning, symbolic reasoning and program synthesis, with a focus on programming by example and task decomposition. Recently I have turned to tabular data, applying insights from my prior work in programming by example and showing that LLMs work well in domains with low statistical evidence.'
  ],
  researchTopics: [
    ['Programmsynthese aus Beispielen', 'Programming by Example'],
    ['Neurosymbolische KI', 'Neuro-Symbolic AI'],
    ['Automatisches Schlussfolgern', 'Automated Reasoning'],
    ['Schlussfolgern mit LLMs', 'LLM Reasoning'],
    ['Maschinelles Lernen auf Tabellendaten', 'Tabular Machine Learning']
  ],
  email: 'janis.zenkner@tu-clausthal.de',
  links: {
    scholar: 'https://scholar.google.de/citations?user=beX-uhUAAAAJ&hl=de&oi=ao',
    orcid: 'https://orcid.org/0009-0007-5088-8692',
    website: 'https://jzenkner.github.io/',
    linkedin: 'https://www.linkedin.com/in/janis-zenkner-704b8a188/',
    github: 'https://github.com/jzenkner'
  }
}
