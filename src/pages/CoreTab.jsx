import { createElement, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowRight, FaChevronDown, FaExternalLinkAlt } from 'react-icons/fa'
import { PAPER_VISUALS } from '../components/coretab/visuals'
import PublicationsSection from '../components/publications/PublicationsSection'
import { formatNewsDate } from '../components/news/newsText'
import { postsOfLab } from '../data/blogPosts'
import { publications } from '../data/publications'
import { getMemberBySlug } from '../data/team'
import assetUrl from '../utils/assetUrl'
import { useLanguage } from '../i18n/useLanguage'
import MemberLink from '../components/team/MemberLink'

// CORE Tab: the second of the CORE Labs, on machine learning for tabular data
// and tabular foundation models. Everything on this page comes from data the
// site already holds: the papers are the ones tagged `tabular` in
// the paper files in src/data/papers, and the people are the members who wrote them. To add a
// paper, give it the topic; to put it under a thread below, add its id there.
// Blog posts are the ones for this lab in data/blogPosts.js. The visuals that
// explain a paper are in components/coretab, listed in visuals.js.
// Text pairs are [German, English].

const TOPIC = 'tabular'

// Where the hero sends people.
const JUMPS = [
  { href: '#research', label: ['Forschung', 'Research'] },
  { href: '#blog', label: ['Blog', 'Blog'] },
  { href: '#publications', label: ['Publikationen', 'Publications'] },
  { href: '#people', label: ['Beteiligte', 'People'] },
]

// The three lines of work the papers fall into. `papers` are ids in
// the paper files in src/data/papers, newest first.
const THREADS = [
  {
    id: 'foundation-models',
    kicker: ['Foundation Models', 'Foundation models'],
    title: ['Tabellarische Foundation Models', 'Tabular foundation models'],
    text: [
      'Vortrainierte Modelle, die neue Tabellen ohne eigenes Training vorhersagen. Wir untersuchen, wann sie klassischen Modellen überlegen sind und wie man das richtige Modell für einen Datensatz wählt.',
      'Pretrained models that make predictions on a new table without training on it. We study when they beat classical models and how to pick the right model for a dataset.',
    ],
    papers: ['herre2026metafeatures'],
  },
  {
    id: 'evaluation',
    kicker: ['Evaluation', 'Evaluation'],
    title: ['Wie man tabellarische Modelle fair vergleicht', 'Comparing tabular models fairly'],
    text: [
      'Benchmarks entscheiden, welche Modelle als die besten gelten. Wir prüfen, was sie auslassen: Feature Engineering, unkritisch übernommene Datensätze und Stärken, die im Durchschnitt verschwinden.',
      'Benchmarks decide which models count as the best. We look at what they leave out: feature engineering, datasets taken over unchecked, and strengths that vanish in an average.',
    ],
    papers: ['tschalzev2026aggregation', 'tschalzev2026tabprep', 'tschalzev2025unreflected', 'tschalzev2024datacentric'],
  },
  {
    id: 'trees',
    kicker: ['Modelle', 'Models'],
    title: ['Entscheidungs\u00adbäume mit Gradientenabstieg', 'Decision trees learned by gradient descent'],
    text: [
      'Baumbasierte Modelle sind auf Tabellen oft noch am stärksten und bleiben lesbar. Wir lernen sie mit Gradientenabstieg statt gieriger Suche, einzeln und als Ensemble.',
      'Tree-based models are often still the strongest on tables, and they stay readable. We learn them with gradient descent instead of greedy search, as single trees and as ensembles.',
    ],
    papers: ['marton2026thesis', 'marton2024grande', 'marton2024gradtree'],
  },
]

// Teaching that belongs to this lab, on the TU Clausthal teaching page.
const TEACHING = [
  {
    kicker: ['Seminar', 'Seminar'],
    title: ['Context Optimisation for Tabular Foundation Models', 'Context Optimisation for Tabular Foundation Models'],
    text: [
      'Wie sich tabellarische Foundation Models verbessern lassen, indem man den Kontext wählt, den sie bei der Vorhersage sehen.',
      'How tabular foundation models improve when you choose the context they see at prediction time.',
    ],
  },
  {
    kicker: ['Abschlussarbeiten', 'Theses'],
    title: ['Tabellarische Daten und Foundation Models', 'Tabular data and foundation models'],
    text: [
      'Themen für Bachelor- und Masterarbeiten zu Deep Learning auf Tabellen und zu tabellarischen Foundation Models.',
      'Bachelor and master thesis topics on deep learning for tables and tabular foundation models.',
    ],
  },
]

// Decoration for the hero: a small table with one column split the way a
// decision tree would split it. Made-up values, hidden from screen readers.
const DEMO_COLUMNS = ['x₁', 'x₂', 'x₃', 'y']
const DEMO_ROWS = [
  ['0.81', '12', '0.17', 'A'],
  ['0.24', '7', '0.63', 'B'],
  ['0.57', '31', '0.29', 'A'],
  ['0.12', '18', '0.88', 'B'],
  ['0.66', '4', '0.41', 'A'],
]
const SPLIT_COLUMN = 2
const SPLIT_AT = 0.42

const byId = new Map(publications.map((paper) => [paper.id, paper]))
const displayName = (member) => (member.prefix ? `${member.prefix} ${member.name}` : member.name)

// Members who wrote at least one paper of this lab, most papers first.
const authorsOf = (papers) => {
  const counts = new Map()
  for (const paper of papers) {
    for (const author of paper.authors) {
      if (author.memberSlug) counts.set(author.memberSlug, (counts.get(author.memberSlug) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([slug, count]) => ({ member: getMemberBySlug(slug), count }))
    .filter((entry) => entry.member)
}

const HeroTable = () => (
  <div aria-hidden="true" className="relative mx-auto w-full max-w-sm rotate-[-1.5deg] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-primary-900/10">
    <div className="mb-3 flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
      <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
      <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
    </div>
    <table className="w-full border-separate border-spacing-0 font-mono text-sm tabular-nums">
      <thead>
        <tr>
          {DEMO_COLUMNS.map((column, index) => (
            <th
              key={column}
              className={`border-b border-slate-200 px-3 pb-2 text-left text-xs font-semibold ${index === SPLIT_COLUMN ? 'text-primary-700' : 'text-slate-500'}`}
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {DEMO_ROWS.map((row) => {
          const left = parseFloat(row[SPLIT_COLUMN]) <= SPLIT_AT
          return (
            <tr key={row.join()}>
              {row.map((cell, index) => (
                <td
                  key={index}
                  className={`border-b border-slate-100 px-3 py-1.5 ${
                    index === SPLIT_COLUMN
                      ? left
                        ? 'bg-primary-100 font-semibold text-primary-800'
                        : 'bg-slate-50 text-slate-600'
                      : 'text-slate-700'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
    <div className="absolute -bottom-4 right-6 rounded-full bg-slate-950 px-3.5 py-1.5 font-mono text-xs font-semibold text-white shadow-lg">
      x₃ ≤ {SPLIT_AT}
    </div>
  </div>
)

const PaperText = ({ paper }) => (
  <span className="min-w-0">
    <span className="block text-sm font-semibold leading-snug text-slate-900 group-hover:text-primary-700">{paper.title}</span>
    <span className="mt-1 block text-xs text-slate-600">
      {paper.venue.replace(/^arXiv preprint arXiv:\S+$/, 'arXiv preprint')} · {paper.year}
    </span>
  </span>
)

const PAPER_LINE = 'group flex w-full items-start justify-between gap-4 rounded-xl border bg-white px-4 py-3 text-left transition hover:border-primary-300 hover:shadow-sm'

// A paper with a visual opens it in the card; any other links to the paper.
const PaperLine = ({ paper, open, onToggle, panelId }) => {
  const { pick } = useLanguage()
  if (!PAPER_VISUALS[paper.id]) {
    return (
      <li>
        <a href={paper.url} target="_blank" rel="noreferrer" className={`${PAPER_LINE} border-slate-200`}>
          <PaperText paper={paper} />
          <FaExternalLinkAlt className="mt-1 h-3 w-3 shrink-0 text-slate-400 group-hover:text-primary-700" aria-hidden="true" />
        </a>
      </li>
    )
  }
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className={`${PAPER_LINE} ${open ? 'border-primary-600 ring-1 ring-primary-600' : 'border-slate-200'}`}
      >
        <PaperText paper={paper} />
        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-primary-700">
          {pick('The idea', 'Die Idee')}
          <FaChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </span>
      </button>
    </li>
  )
}

// One line of work: what it is about, its papers, and the visual of the paper
// that is open. The first paper that has a visual starts open.
const ThreadCard = ({ thread, number }) => {
  const { pick } = useLanguage()
  const txt = (pair) => pick(pair[1], pair[0])
  const papers = thread.papers.map((id) => byId.get(id)).filter(Boolean)
  const [openId, setOpenId] = useState(() => papers.find((paper) => PAPER_VISUALS[paper.id])?.id ?? null)
  const openPaper = papers.find((paper) => paper.id === openId)
  const panelId = `${thread.id}-visual`

  return (
    <article
      id={thread.id}
      className="grid scroll-mt-24 gap-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 md:grid-cols-[0.9fr_1.1fr] md:p-8"
    >
      <div>
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
          <span className="font-mono text-primary-700">{String(number).padStart(2, '0')}</span>
          {txt(thread.kicker)}
        </p>
        <h3 className="mt-3 text-2xl font-heading font-bold leading-snug tracking-tight text-slate-950">{txt(thread.title)}</h3>
        <p className="mt-3 text-base leading-7 text-slate-600">{txt(thread.text)}</p>
      </div>
      <ul className="space-y-2.5">
        {papers.map((paper) => (
          <PaperLine
            key={paper.id}
            paper={paper}
            open={paper.id === openId}
            onToggle={() => setOpenId((current) => (current === paper.id ? null : paper.id))}
            panelId={panelId}
          />
        ))}
      </ul>
      <div id={panelId} className="min-w-0 empty:hidden md:col-span-2">
        {openPaper && createElement(PAPER_VISUALS[openPaper.id], { key: openPaper.id, paper: openPaper })}
      </div>
    </article>
  )
}

const CoreTab = () => {
  const { pick, language } = useLanguage()
  const txt = (pair) => pick(pair[1], pair[0])
  const posts = postsOfLab('core-tab')
  const labPapers = publications.filter((paper) => paper.topics?.includes(TOPIC))
  const people = authorsOf(labPapers)

  return (
    <div className="min-h-screen bg-white">
      {/* Hero: light, with a small table as its picture. */}
      <section id="hero" className="relative overflow-hidden border-b border-slate-200/70 bg-white pb-16 pt-32 md:pb-24 md:pt-44">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(100,116,139,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.06)_1px,transparent_1px)] bg-[size:56px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden="true" />
        <div className="absolute -right-40 top-10 h-[28rem] w-[28rem] rounded-full bg-primary-200/40 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-6 md:px-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-20">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-primary-700">CORE Tab</p>
            <h1 className="mt-4 text-4xl font-heading font-bold leading-tight tracking-tight text-slate-950 md:text-5xl lg:text-6xl">
              {pick('Machine learning for tables', 'Maschinelles Lernen für Tabellen')}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
              {pick(
                'Much of the data that matters in practice sits in tables. CORE Tab works on tabular foundation models, on tree-based models learned by gradient descent, and on how tabular models should be evaluated.',
                'Ein großer Teil der Daten, auf die es in der Praxis ankommt, steht in Tabellen. CORE Tab arbeitet an tabellarischen Foundation Models, an baumbasierten Modellen, die mit Gradientenabstieg gelernt werden, und daran, wie man tabellarische Modelle bewertet.',
              )}
            </p>
            <nav className="mt-8 flex flex-wrap gap-3" aria-label={pick('On this page', 'Auf dieser Seite')}>
              {JUMPS.map((jump, index) => (
                <a
                  key={jump.href}
                  href={jump.href}
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition ${
                    index === 0
                      ? 'bg-primary-700 text-white shadow-lg shadow-primary-900/20 hover:bg-primary-800'
                      : 'border border-slate-300 bg-white text-slate-800 hover:border-primary-600 hover:text-primary-700'
                  }`}
                >
                  {txt(jump.label)}
                  <FaArrowRight className="h-3 w-3 rotate-90" aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>
          <div className="hidden lg:block">
            <HeroTable />
          </div>
        </div>
      </section>

      {/* The three lines of work, each with its papers. */}
      <section id="research" className="scroll-mt-24 bg-slate-50 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-6 md:px-12 lg:px-20">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-700">{pick('Research', 'Forschung')}</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-heading font-bold leading-tight tracking-tight text-slate-950 md:text-4xl">
            {pick('Three lines of work', 'Drei Arbeitsrichtungen')}
          </h2>
          <div className="mt-10 space-y-6">
            {THREADS.map((thread, index) => (
              <ThreadCard key={thread.id} thread={thread} number={index + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* Blog posts of the lab. Each card opens the post on its own page. */}
      <section id="blog" className="scroll-mt-24 border-t border-slate-100 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6 md:px-12 lg:px-20">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-700">Blog</p>
          <h2 className="mt-3 text-3xl font-heading font-bold leading-tight tracking-tight text-slate-950 md:text-4xl">
            {pick('Blog posts', 'Blogbeiträge')}
          </h2>
          <ul className="mt-8 space-y-5">
            {posts.map((post) => (
              <li key={post.path}>
                <Link
                  to={post.path}
                  className="group grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-primary-300 hover:shadow-md sm:grid-cols-[11rem_minmax(0,1fr)]"
                >
                  <span className="flex items-center justify-center bg-primary-50 p-6">
                    <img src={assetUrl(post.mark)} alt="" width="136" height="170" loading="lazy" decoding="async" className="h-28 w-auto sm:h-32" />
                  </span>
                  <span className="block p-6 md:p-8">
                    <time dateTime={post.date} className="block text-xs font-semibold text-slate-500">{formatNewsDate(post.date, language)}</time>
                    <span className="mt-2 block font-heading text-xl font-bold leading-snug tracking-tight text-slate-950 transition group-hover:text-primary-700 md:text-2xl">{txt(post.title)}</span>
                    <span className="mt-3 block max-w-2xl text-base leading-7 text-slate-600">{txt(post.teaser)}</span>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary-700">
                      {pick('Read the post', 'Beitrag lesen')}
                      <FaArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Every paper of the lab, in the same rotator CORE Robotics uses. */}
      <section id="publications" className="scroll-mt-24 border-t border-slate-100 bg-gradient-to-br from-white via-slate-50 to-white py-10 md:py-14">
        <div className="container mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-[1fr_0.82fr] md:items-center md:px-12 lg:px-20">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-primary-700">CORE Tab</p>
            <h2 className="mb-4 text-3xl font-heading font-bold leading-tight tracking-tight text-slate-950 md:text-4xl">{pick('Research publications', 'Forschungs\u00adpublikationen')}</h2>
            <p className="text-sm leading-6 text-slate-600">
              {pick(
                `${labPapers.length} papers by members of the network on tabular data, from 2024 on. The publication list has every paper of the CORE Network, on all topics.`,
                `${labPapers.length} Arbeiten von Mitgliedern des Netzwerks zu tabellarischen Daten, seit 2024. Die Publikationsliste enthält alle Arbeiten des CORE Network, zu allen Themen.`,
              )}
            </p>
            <Link to={`/publications?topic=${TOPIC}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-primary-700">
              {pick('See all of them', 'Alle ansehen')}
              <FaArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
          <div className="mx-auto w-full max-w-lg rounded-2xl border border-white bg-white/75 p-2 shadow-xl shadow-slate-200/70 ring-1 ring-slate-200/70 backdrop-blur">
            <PublicationsSection layout="rotator" title="" subtitle="" compact compactHeightClass="h-[220px]" initialTopics={[TOPIC]} sectionId={null} />
          </div>
        </div>
      </section>

      {/* The members who wrote these papers. Derived, so it stays true when a
          paper is added. */}
      <section id="people" className="scroll-mt-24 border-t border-slate-100 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6 md:px-12 lg:px-20">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-700">{pick('People', 'Beteiligte')}</p>
          <h2 className="mt-3 text-3xl font-heading font-bold leading-tight tracking-tight text-slate-950 md:text-4xl">
            {pick('Who works on it', 'Wer daran arbeitet')}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            {pick(
              'Members of the CORE Network who wrote the papers above, together with colleagues at Mannheim, Freiburg and elsewhere.',
              'Mitglieder des CORE Network, die die Arbeiten oben geschrieben haben, gemeinsam mit Kolleginnen und Kollegen in Mannheim, Freiburg und anderswo.',
            )}
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {people.map(({ member, count }) => (
              <li key={member.slug}>
                <MemberLink
                  slug={member.slug}
                  className="flex h-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md hover:ring-1 hover:ring-primary-200"
                >
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                    <img src={assetUrl(member.photo)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight text-slate-950">{displayName(member)}</span>
                    <span className="mt-1 block text-xs font-semibold text-slate-500">{member.affiliations[0]?.institution.name}</span>
                    <span className="mt-1 block text-xs font-semibold text-primary-700">
                      {pick(`${count} ${count === 1 ? 'paper' : 'papers'} here`, `${count} ${count === 1 ? 'Arbeit' : 'Arbeiten'} hier`)}
                    </span>
                  </span>
                </MemberLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Teaching on the topic, at TU Clausthal. */}
      <section id="teaching" className="scroll-mt-24 border-t border-slate-100 bg-slate-50 py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:px-12 lg:grid-cols-[0.8fr_1.2fr] lg:px-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-700">{pick('Teaching', 'Lehre')}</p>
            <h2 className="mt-3 text-3xl font-heading font-bold leading-tight tracking-tight text-slate-950 md:text-4xl">
              {pick('Study it with us', 'Bei uns studieren')}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {pick(
                'Seminars and thesis topics at TU Clausthal. Topics and dates are on the teaching page.',
                'Seminare und Themen für Abschlussarbeiten an der TU Clausthal. Themen und Termine stehen auf der Seite zur Lehre.',
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/tuc/teaching" className="inline-flex items-center gap-2 rounded-full bg-primary-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800">
                {pick('Teaching at TU Clausthal', 'Lehre an der TU Clausthal')}
                <FaArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
              <Link to="/join-us" className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:border-primary-600 hover:text-primary-700">
                {pick('Join us', 'Mitmachen')}
              </Link>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {TEACHING.map((item) => (
              <li key={item.kicker[1]} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{txt(item.kicker)}</p>
                <p className="mt-2 text-lg font-bold leading-snug text-slate-950">{txt(item.title)}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{txt(item.text)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

export default CoreTab
