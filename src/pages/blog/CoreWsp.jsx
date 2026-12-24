import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowLeft, FaExternalLinkAlt } from 'react-icons/fa'
import AccuracyChart from '../../components/blog/corewsp/AccuracyChart'
import ChurnNetwork from '../../components/blog/corewsp/ChurnNetwork'
import { RESULTS } from '../../components/blog/corewsp/results'
import { formatNewsDate } from '../../components/news/newsText'
import MemberLink from '../../components/team/MemberLink'
import { blogPosts } from '../../data/blogPosts'
import { useLanguage } from '../../i18n/useLanguage'
import assetUrl from '../../utils/assetUrl'

// The blog post on the CoreWSP paper (arXiv:2612.01168). Its title, date and
// card on /core-tab come from data/blogPosts.js; the numbers in the chart and
// the table from components/blog/corewsp/results.js.

const POST = blogPosts.find((post) => post.path === '/core-tab/blog/corewsp')
const IMAGES = '/images/blog/corewsp'
const PAPER = 'https://arxiv.org/abs/2612.01168'
const CODE = 'https://github.com/CORE-COgnitive-softwaRE-Labs/corewsp'

const AUTHORS = [
  { slug: 'zenkner', name: 'Janis Zenkner', equal: true },
  { slug: 'bartelt', name: 'Christian Bartelt', equal: true },
  { slug: 'herre', name: 'Markus Herre', equal: true },
  { slug: 'birsan', name: 'Mihail Birsan' },
]

const COMMANDS = `git clone https://github.com/CORE-COgnitive-softwaRE-Labs/corewsp
cd corewsp && pip install -e .
corewsp run my_table.csv --target churned --positive Yes
corewsp predict runs/my_table/locked new_rows.csv > predictions.csv`

const BIBTEX = `@article{zenkner2026corewsp,
  title   = {Neural Engineering with Weight-Space Programming:
             Efficient Tabular Predictors Built by {LLMs}},
  author  = {Zenkner, Janis and Bartelt, Christian and
             Herre, Markus and Birsan, Mihail},
  journal = {arXiv preprint arXiv:2612.01168},
  year    = {2026},
  url     = {https://arxiv.org/abs/2612.01168}
}`

const linkClass = 'font-medium text-primary-700 underline decoration-primary-300 underline-offset-4 transition hover:decoration-2'

const A = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>
)

const H2 = ({ id, children }) => (
  <h2 id={id} className="scroll-mt-28 border-b-2 border-primary-100 pb-3 pt-10 font-heading text-2xl font-bold leading-tight tracking-tight text-slate-950 md:text-3xl">
    {children}
  </h2>
)

const Caption = ({ label, children }) => (
  <figcaption className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-slate-600">
    <b className="font-semibold text-slate-800">{label}:</b> {children}
  </figcaption>
)

// A figure with small lettering: wider than the text on large screens, and
// scrolled sideways on a phone instead of shrunk until nobody can read it.
const WideFigure = ({ label, caption, children }) => {
  const { pick } = useLanguage()
  return (
    <figure className="py-4">
      <div className="overflow-x-auto lg:-mx-24" tabIndex={0} role="region" aria-label={label}>
        <div className="min-w-[720px]">{children}</div>
      </div>
      <Caption label={label}>
        {caption} <span className="md:hidden">{pick('Swipe sideways to see all of it.', 'Zum vollständigen Bild seitlich wischen.')}</span>
      </Caption>
    </figure>
  )
}

const CopyBlock = ({ text, label }) => {
  const { pick } = useLanguage()
  const [state, setState] = useState('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('done')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 2500)
  }
  return (
    <div>
      <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[13px] leading-6 text-slate-800">{text}</pre>
      <button type="button" onClick={copy} className="mt-3 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:border-primary-600 hover:text-primary-700">
        {state === 'done' ? pick('Copied', 'Kopiert') : state === 'failed' ? pick('Please copy it by hand', 'Bitte von Hand kopieren') : label}
      </button>
    </div>
  )
}

const CoreWsp = () => {
  const { pick, language } = useLanguage()
  const txt = (pair) => pick(pair[1], pair[0])
  const comma = (value) => pick(String(value), String(value).replace('.', ','))

  const buttons = [
    { href: PAPER, label: 'Paper' },
    { href: CODE, label: pick('Code and transcripts', 'Code und Transkripte') },
  ]

  return (
    <article className="min-h-screen bg-white">
      <header className="border-b border-primary-100 bg-primary-50">
        <div className="mx-auto max-w-3xl px-6 pb-12 pt-32 md:pt-36">
          <Link to="/core-tab#blog" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-primary-700">
            <FaArrowLeft className="h-3 w-3" aria-hidden="true" />
            CORE Tab
          </Link>
          <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,1fr)_7.5rem] sm:items-center sm:gap-10">
            <div className="order-2 sm:order-1">
              <p className="text-lg text-slate-600">{pick('CoreWSP: LLMs as neural engineers', 'CoreWSP: LLMs als Ingenieure neuronaler Netze')}</p>
              <h1 className="mt-2 text-balance font-heading text-3xl font-bold leading-tight tracking-tight text-slate-950 md:text-[2.6rem]">{txt(POST.title)}</h1>
            </div>
            <img
              src={assetUrl(`${IMAGES}/mark.svg`)}
              alt={pick('CoreWSP logo: a small neural network drawn inside an avocado', 'CoreWSP-Logo: ein kleines neuronales Netz in einer Avocado')}
              width="136"
              height="170"
              className="order-1 h-auto w-20 sm:order-2 sm:w-full"
            />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {buttons.map((button) => (
              <a
                key={button.href}
                href={button.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white px-5 py-2.5 text-sm font-bold text-primary-700 transition hover:border-primary-600"
              >
                {button.label}
                <FaExternalLinkAlt className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
            <a href="#cite" className="inline-flex items-center rounded-full border border-primary-200 bg-white px-5 py-2.5 text-sm font-bold text-primary-700 transition hover:border-primary-600">
              {pick('Cite', 'Zitieren')}
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-6 px-6 pb-20 pt-8 text-base leading-8 text-slate-700 md:text-[1.0625rem]">
        <dl className="grid gap-5 border-b border-slate-200 pb-7 text-sm leading-6 sm:grid-cols-[2fr_1.4fr_1fr]">
          <div>
            <dt className="font-bold text-slate-950">{pick('Authors', 'Autoren')}</dt>
            <dd>
              {AUTHORS.map((author, index) => (
                <span key={author.slug}>
                  {index > 0 && ', '}
                  <MemberLink slug={author.slug} className="transition hover:text-primary-700">{author.name}</MemberLink>
                  {author.equal && '*'}
                </span>
              ))}
              <span className="block text-slate-500">* {pick('equal contribution', 'zu gleichen Teilen beteiligt')}</span>
            </dd>
          </div>
          <div>
            <dt className="font-bold text-slate-950">{pick('Group', 'Gruppe')}</dt>
            <dd>Cognitive Software, TU Clausthal</dd>
          </div>
          <div>
            <dt className="font-bold text-slate-950">{pick('Published', 'Veröffentlicht')}</dt>
            <dd><time dateTime={POST.date}>{formatNewsDate(POST.date, language)}</time></dd>
          </div>
        </dl>

        <section className="space-y-4 rounded-2xl border border-primary-200 bg-primary-50 p-6 leading-7 [&_strong]:font-semibold [&_strong]:text-slate-950">
          <h2 className="font-heading text-base font-bold text-slate-950">TL;DR</h2>
          <p>
            {pick(
              <>We gave an LLM agent a table and asked it to <strong>engineer every weight of a small neural network</strong>, with no gradient descent. Only that network is deployed. It needs no LLM, GPU or training data to predict.</>,
              <>Wir haben einem LLM-Agenten eine Tabelle gegeben und ihn gebeten, <strong>jedes Gewicht eines kleinen neuronalen Netzes selbst zu setzen</strong>, ohne Gradientenabstieg. Eingesetzt wird nur dieses Netz. Für Vorhersagen braucht es weder LLM noch GPU noch Trainingsdaten.</>,
            )}
          </p>
          <p>
            {pick(
              <>Across 30 real-world classification tasks, the networks have a median of <strong>238 nonzero weights</strong> and score 1,000 rows in <strong>0.76 ms on a CPU</strong>. They beat random forests on 24 of 30 tasks and are 19 times faster.</>,
              <>Über 30 reale Klassifikationsaufgaben haben die Netze im Median <strong>238 Gewichte ungleich null</strong> und bewerten 1.000 Zeilen in <strong>0,76 ms auf einer CPU</strong>. Sie schlagen Random Forests bei 24 von 30 Aufgaben und sind 19-mal schneller.</>,
            )}
          </p>
          <p>
            {pick(
              <>When we trained the same architectures with gradient descent, <strong>they did worse on 22 of 30 tasks</strong>.</>,
              <>Dieselben Architekturen, mit Gradientenabstieg trainiert, <strong>schnitten bei 22 von 30 Aufgaben schlechter ab</strong>.</>,
            )}
          </p>
        </section>

        <figure className="py-4">
          <AccuracyChart />
          <Caption label={pick('Figure 1', 'Abbildung 1')}>
            {pick(
              'Accuracy against inference time, as medians over 30 TabArena tasks. The dashed line is the Pareto front. TabPFN, RealMLP and HyperFast ran on a GPU, the rest on 8 CPU threads. Some tuned and default variants are left out here; the paper’s Figure 1 shows them all.',
              'Genauigkeit gegen Inferenzzeit, als Mediane über 30 TabArena-Aufgaben. Die gestrichelte Linie ist die Pareto-Front. TabPFN, RealMLP und HyperFast liefen auf einer GPU, der Rest auf 8 CPU-Threads. Einige getunte und Standardvarianten fehlen hier; Abbildung 1 des Papers zeigt alle.',
            )}
          </Caption>
        </figure>

        <H2 id="why">{pick('Why engineer the predictor?', 'Warum den Prädiktor selbst konstruieren?')}</H2>
        <p>
          {pick(
            'Tabular foundation models have changed machine learning on tables. Models such as TabPFN-3.5 learn from examples in their context, so they predict very well without being trained on your dataset. The price comes at inference, when they have to process those examples or a cache of them. A model that is built once may be queried millions of times.',
            'Tabellarische Foundation Models haben das maschinelle Lernen auf Tabellen verändert. Modelle wie TabPFN-3.5 lernen aus Beispielen in ihrem Kontext und sagen deshalb sehr gut vorher, ohne auf dem eigenen Datensatz trainiert zu werden. Der Preis fällt bei der Inferenz an: Dann müssen sie diese Beispiele oder einen Cache davon verarbeiten. Ein Modell, das einmal gebaut wird, wird womöglich millionenfach abgefragt.',
          )}
        </p>
        <p>
          {pick(
            <>LLM agents have started to help with the work around these models. <A href="https://arxiv.org/abs/2609.37989">TabFM-Auto</A> and Prior Labs’ Autofit, for example, improve the data science pipeline. The predictions still come from the foundation model.</>,
            <>Bei der Arbeit rund um diese Modelle helfen inzwischen LLM-Agenten. <A href="https://arxiv.org/abs/2609.37989">TabFM-Auto</A> und Autofit von Prior Labs etwa verbessern die Data-Science-Pipeline. Die Vorhersagen kommen weiterhin vom Foundation Model.</>,
          )}
        </p>
        <p>
          {pick(
            <>What if the LLM engineered the predictor itself? In November, Takehi et al. showed that frontier LLMs can <A href="https://rikiyat.github.io/blog/weight-space-programming/">read and write neural network weights</A> directly, which they call weight-space programming. We wanted to know whether that carries over to real tables.</>,
            <>Was wäre, wenn das LLM den Prädiktor selbst konstruiert? Im November haben Takehi et al. gezeigt, dass führende LLMs <A href="https://rikiyat.github.io/blog/weight-space-programming/">die Gewichte neuronaler Netze</A> direkt lesen und schreiben können. Sie nennen das Weight-Space Programming. Wir wollten wissen, ob sich das auf reale Tabellen übertragen lässt.</>,
          )}
        </p>

        <H2 id="how">{pick('How CoreWSP works', 'So funktioniert CoreWSP')}</H2>
        <p>
          {pick(
            'The agent, Claude Opus 5.5 running in Claude Code, gets the development rows, the column names and a sandboxed shell. It explores the data, forms hypotheses and writes a program that sets each weight of a sparse ReLU network. Thresholds become biases, conjunctions become units and log-odds become output weights.',
            'Der Agent, Claude Opus 5.5 in Claude Code, bekommt die Entwicklungszeilen, die Spaltennamen und eine abgeschottete Shell. Er untersucht die Daten, stellt Hypothesen auf und schreibt ein Programm, das jedes Gewicht eines dünn besetzten ReLU-Netzes setzt. Aus Schwellenwerten werden Biases, aus Und-Verknüpfungen Neuronen und aus Log-Odds Ausgabegewichte.',
          )}
        </p>
        <div className="grid gap-x-8 gap-y-4 [&_b]:text-slate-950 sm:grid-cols-2">
          <p>
            {pick(
              <><b>It may use</b> any descriptive statistic of the data, literal weights, and formulas that turn a statistic into a weight.</>,
              <><b>Erlaubt sind</b> beliebige beschreibende Statistiken der Daten, direkt hingeschriebene Gewichte und Formeln, die aus einer Statistik ein Gewicht machen.</>,
            )}
          </p>
          <p>
            {pick(
              <><b>It may not use</b> gradient descent, solvers, automated search, fitted or pretrained models, or memorised rows.</>,
              <><b>Verboten sind</b> Gradientenabstieg, Solver, automatische Suche, angepasste oder vortrainierte Modelle und auswendig gelernte Zeilen.</>,
            )}
          </p>
        </div>
        <p>
          {pick(
            'Each round is scored by five-fold cross-validation, and the agent studies the errors before the next one. It has up to 20 rounds. We then lock the smallest network within 0.001 AUC of the best round and score it once on the test rows.',
            'Jede Runde wird mit fünffacher Kreuzvalidierung bewertet, und der Agent untersucht die Fehler vor der nächsten. Er hat bis zu 20 Runden. Danach legen wir das kleinste Netz fest, das höchstens 0,001 AUC hinter der besten Runde liegt, und bewerten es ein einziges Mal auf den Testzeilen.',
          )}
        </p>
        <WideFigure
          label={pick('Figure 2', 'Abbildung 2')}
          caption={pick('The CoreWSP pipeline, with one real run traced below it.', 'Die CoreWSP-Pipeline, darunter ein echter Durchlauf.')}
        >
          <img
            src={assetUrl(`${IMAGES}/pipeline.webp`)}
            width="1280"
            height="373"
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded-xl bg-[#fff]"
            alt={pick(
              'A tabular task goes to the LLM agent, which writes the weights. The environment runs a five-fold check and returns feedback for up to 20 rounds. The smallest near-best network is locked, tested once and deployed without LLM or data. A lower row traces the churn run.',
              'Eine tabellarische Aufgabe geht an den LLM-Agenten, der die Gewichte schreibt. Die Umgebung prüft mit fünf Folds und gibt bis zu 20 Runden lang Rückmeldung. Das kleinste fast beste Netz wird festgelegt, einmal getestet und ohne LLM und Daten eingesetzt. Eine zweite Zeile zeigt den Churn-Durchlauf.',
            )}
          />
        </WideFigure>

        <H2 id="churn">{pick('A network you can read', 'Ein Netz, das man lesen kann')}</H2>
        <p>
          {pick(
            <>That run was on <em>churn</em>, a table of 3,333 phone customers. The agent wrote down this hypothesis before it had seen any score:</>,
            <>Dieser Durchlauf galt <em>churn</em>, einer Tabelle mit 3.333 Telefonkunden, von denen einige gekündigt haben. Der Agent notierte diese Hypothese, bevor er ein Ergebnis gesehen hatte:</>,
          )}
        </p>
        <blockquote lang="en" className="rounded-2xl border border-primary-200 bg-primary-50 px-6 py-4 leading-7 text-slate-800">
          “churn is the OR of four conjunctions […] each 100% churn on dev rows; the remaining ~2.4% churn looks like label noise.”
        </blockquote>
        <p>
          {pick(
            'Its first network had 55 nonzero weights. In the second round it found that three hidden units could express the same four rules, which cut the count to 19 with the same cross-validation score.',
            'Sein erstes Netz hatte 55 Gewichte ungleich null. In der zweiten Runde stellte er fest, dass drei verdeckte Neuronen dieselben vier Regeln ausdrücken können. Damit sank die Zahl auf 19, bei gleichem Ergebnis in der Kreuzvalidierung.',
          )}
        </p>
        <WideFigure
          label={pick('Figure 3', 'Abbildung 3')}
          caption={pick('The complete locked network. Orange weights are positive, blue ones negative.', 'Das vollständige festgelegte Netz. Orange Gewichte sind positiv, blaue negativ.')}
        >
          {['light', 'dark'].map((theme) => (
            <img
              key={theme}
              src={assetUrl(`${IMAGES}/churn-circuit-${theme}.svg`)}
              width="1000"
              height="640"
              loading="lazy"
              decoding="async"
              className={`h-auto w-full ${theme === 'light' ? 'dark:hidden' : 'hidden dark:block'}`}
              alt={pick(
                'Nine inputs, three ReLU units and one output, 19 nonzero weights. h1: international plan with more than 13.0 international minutes or at most 2 international calls. h2: total charge above 74.02 without a voice-mail plan. h3: at least 4 service calls with total charge below 56.77.',
                'Neun Eingaben, drei ReLU-Neuronen und eine Ausgabe, 19 Gewichte ungleich null. h1: Auslandstarif mit mehr als 13,0 Auslandsminuten oder höchstens 2 Auslandsgesprächen. h2: Gesamtkosten über 74,02 ohne Mailbox-Tarif. h3: mindestens 4 Anrufe beim Kundenservice bei Gesamtkosten unter 56,77.',
              )}
            />
          ))}
        </WideFigure>
        <p>
          {pick(
            'On the test rows it reaches an AUC of 0.941. TabPFN-3.5 reaches 0.944 on the same split, CatBoost 0.942 and a tuned decision tree 0.887.',
            'Auf den Testzeilen erreicht es eine AUC von 0,941. TabPFN-3.5 kommt bei derselben Aufteilung auf 0,944, CatBoost auf 0,942 und ein getunter Entscheidungsbaum auf 0,887.',
          )}
        </p>
        <figure className="py-4">
          <ChurnNetwork />
          <Caption label={pick('Figure 4', 'Abbildung 4')}>
            {pick(
              'The same network, running in your browser with its real weights. Change the customer and see which rule fires. With none active, the output bias alone gives 2.4%.',
              'Dasselbe Netz, im Browser mit seinen echten Gewichten. Ändern Sie die Angaben zum Kunden und sehen Sie, welche Regel aktiv wird. Ist keine aktiv, ergibt allein der Ausgabe-Bias 2,4 %.',
            )}
          </Caption>
        </figure>

        <H2 id="results">{pick('Fast, small and close on accuracy', 'Schnell, klein und fast so genau')}</H2>
        <p>
          {pick(
            'Churn is an unusually compact case. The typical network has 238 nonzero weights and takes up 5.8 KB. It is level with explainable boosting machines (EBM) and tuned RealMLP, and well ahead of a single decision tree.',
            'Churn ist ein ungewöhnlich kompakter Fall. Das typische Netz hat 238 Gewichte ungleich null und belegt 5,8 KB. Es liegt gleichauf mit Explainable Boosting Machines (EBM) und getuntem RealMLP und deutlich vor einem einzelnen Entscheidungsbaum.',
          )}
        </p>
        <p>
          {pick(
            'TabPFN-3.5 remains the most accurate, winning 27 of 30 tasks by a median of 0.011 AUC. With its cache, on a GPU, it takes a median 238 times as long per prediction as CoreWSP on a CPU. CatBoost is ahead on 20 tasks, by a median of 0.002 AUC, and takes about three times as long.',
            'TabPFN-3.5 bleibt am genauesten: Es gewinnt 27 von 30 Aufgaben, im Median mit 0,011 AUC Vorsprung. Mit Cache und auf einer GPU braucht es pro Vorhersage im Median 238-mal so lange wie CoreWSP auf einer CPU. CatBoost liegt bei 20 Aufgaben vorn, im Median um 0,002 AUC, und braucht etwa dreimal so lange.',
          )}
        </p>
        <figure className="py-4">
          <table className="w-full border-collapse text-[12px] leading-5 tabular-nums text-slate-700 sm:text-sm">
            <thead>
              <tr className="border-b-2 border-slate-300 align-bottom text-slate-950 [&>th]:py-2 [&>th]:font-semibold">
                <th scope="col" className="pl-1.5 sm:pl-3 text-left">{pick('Model', 'Modell')}</th>
                <th scope="col" className="pl-1.5 sm:pl-3 text-right">{pick('Median AUC', 'Mediane AUC')}</th>
                <th scope="col" className="pl-1.5 sm:pl-3 text-right">{pick('ms per 1,000 rows', 'ms pro 1.000 Zeilen')}</th>
                <th scope="col" className="px-1.5 sm:px-3 text-right">{pick('CoreWSP better on', 'CoreWSP besser bei')}</th>
              </tr>
            </thead>
            <tbody>
              {RESULTS.map((row) => (
                <tr key={row.name[1]} className={`border-b border-slate-200 [&>*]:py-2.5 ${row.ours ? 'bg-primary-100 font-bold text-slate-950' : ''}`}>
                  <th scope="row" className={`pl-1.5 sm:pl-3 text-left ${row.ours ? 'font-bold' : 'font-normal'}`}>{txt(row.name)}</th>
                  <td className="pl-1.5 sm:pl-3 text-right">{comma(row.auc.toFixed(3))}</td>
                  <td className="pl-1.5 sm:pl-3 text-right">{comma(row.ms >= 100 || !Number.isInteger(row.ms) ? row.ms : row.ms.toFixed(1))}</td>
                  <td className="whitespace-nowrap px-1.5 sm:px-3 text-right">{row.wins}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Caption label={pick('Table 1', 'Tabelle 1')}>
            {pick(
              'Medians over 30 tasks, each the median of four splits. HyperFast failed on one task. Speed-ups in the text are medians of per-task ratios, so they differ slightly from dividing the columns.',
              'Mediane über 30 Aufgaben, je Aufgabe der Median aus vier Aufteilungen. HyperFast scheiterte an einer Aufgabe. Die Geschwindigkeitsfaktoren im Text sind Mediane der Verhältnisse je Aufgabe und weichen deshalb leicht vom Quotienten der Spalten ab.',
            )}
          </Caption>
        </figure>

        <H2 id="weights">{pick('Architecture or weights?', 'Architektur oder Gewichte?')}</H2>
        <p>
          {pick(
            'We think the most interesting result goes beyond tables. We kept each network’s architecture and engineered features, threw away its weights and trained it with gradient descent. Median AUC fell from 0.831 to 0.816.',
            'Das interessanteste Ergebnis reicht unserer Meinung nach über Tabellen hinaus. Wir haben Architektur und konstruierte Merkmale jedes Netzes behalten, seine Gewichte verworfen und es mit Gradientenabstieg trainiert. Die mediane AUC fiel von 0,831 auf 0,816.',
          )}
        </p>
        <figure className="py-4">
          <div className="flex overflow-hidden rounded-xl text-sm font-semibold leading-5 text-white">
            <div className="bg-[#b8431a] px-4 py-3.5" style={{ width: `${(22 / 30) * 100}%` }}>
              <span className="block font-heading text-3xl font-bold">22</span>
              {pick('tasks where engineered weights are better', 'Aufgaben: konstruierte Gewichte besser')}
            </div>
            <div className="bg-[#7a45c6] px-4 py-3.5" style={{ width: `${(8 / 30) * 100}%` }}>
              <span className="block font-heading text-3xl font-bold">8</span>
              {pick('gradient descent', 'Gradient besser')}
            </div>
          </div>
          <Caption label={pick('Figure 5', 'Abbildung 5')}>
            {pick('The same 30 architectures, with weights obtained in two ways.', 'Dieselben 30 Architekturen, mit Gewichten aus zwei verschiedenen Wegen.')}
          </Caption>
        </figure>
        <p>
          {pick(
            <>So a better solution existed in these small networks, and gradient descent did not find it. <strong className="font-semibold text-slate-950">Are some limits of small neural networks a consequence of how we obtain their weights, and not of their architecture?</strong></>,
            <>In diesen kleinen Netzen gab es also eine bessere Lösung, und der Gradientenabstieg hat sie nicht gefunden. <strong className="font-semibold text-slate-950">Liegen manche Grenzen kleiner neuronaler Netze daran, wie wir zu ihren Gewichten kommen, und nicht an ihrer Architektur?</strong></>,
          )}
        </p>
        <p>
          {pick(
            'The features matter too. A plain logistic regression on the agent’s engineered features trails CoreWSP by a median of only 0.004 AUC. The engineered networks are also fragile: with further training at a learning rate of 10⁻³, 8 of 30 lost at least 0.05 AUC at their worst point. None of the gradient-trained ones did.',
            'Auch die Merkmale zählen. Eine einfache logistische Regression auf den konstruierten Merkmalen des Agenten liegt im Median nur 0,004 AUC hinter CoreWSP. Außerdem sind die konstruierten Netze empfindlich: Beim Weitertrainieren mit einer Lernrate von 10⁻³ verloren 8 von 30 an ihrem schlechtesten Punkt mindestens 0,05 AUC. Bei den mit Gradientenabstieg trainierten Netzen geschah das nie.',
          )}
        </p>

        <H2 id="limits">{pick('What it can’t do yet', 'Was es noch nicht kann')}</H2>
        <p>
          {pick(
            'We see this as an early exploration of neural engineering. It does not replace tabular foundation models.',
            'Wir verstehen das als frühe Erkundung. CoreWSP ersetzt tabellarische Foundation Models nicht.',
          )}
        </p>
        <ul className="list-disc space-y-2.5 pl-6 marker:text-primary-600 [&_b]:text-slate-950">
          <li>
            {pick(
              <><b>Smooth or high-dimensional targets are hard.</b> On hazelnut, Bioresponse and qsar-biodeg, CoreWSP trails the best fitted model by 0.02 to 0.06 AUC.</>,
              <><b>Glatte oder hochdimensionale Zusammenhänge sind schwierig.</b> Bei hazelnut, Bioresponse und qsar-biodeg liegt CoreWSP 0,02 bis 0,06 AUC hinter dem besten angepassten Modell.</>,
            )}
          </li>
          <li>
            {pick(
              <><b>Building has a cost.</b> One run takes a median of 40 minutes and $11, so it suits models that stay in service.</>,
              <><b>Das Bauen kostet etwas.</b> Ein Durchlauf braucht im Median 40 Minuten und 11 US-Dollar. Es lohnt sich also für Modelle, die lange im Einsatz bleiben.</>,
            )}
          </li>
          <li>
            {pick(
              <><b>The agent reads your training rows.</b> Sensitive data would call for a locally run open-weight model, which we have not tested.</>,
              <><b>Der Agent liest die Trainingszeilen.</b> Vertrauliche Daten bräuchten ein lokal betriebenes Modell mit offenen Gewichten. Das haben wir nicht getestet.</>,
            )}
          </li>
          <li>
            {pick(
              <><b>The benchmark is public.</b> The LLM may have seen some of these datasets. With names anonymised, it still recognised the specific one in 7 of 36 runs.</>,
              <><b>Der Benchmark ist öffentlich.</b> Das LLM kann einige dieser Datensätze schon gesehen haben. Mit anonymisierten Namen erkannte es den konkreten Datensatz noch in 7 von 36 Durchläufen.</>,
            )}
          </li>
          <li>
            {pick(
              <><b>The scope is narrow.</b> We tested binary classification with one LLM.</>,
              <><b>Der Rahmen ist eng.</b> Wir haben binäre Klassifikation mit einem einzigen LLM getestet.</>,
            )}
          </li>
        </ul>

        <H2 id="try">{pick('Come build with us', 'Bauen Sie mit')}</H2>
        <p>
          {pick(
            <>The code is on <A href={CODE}>GitHub</A>. You need Claude Code logged in, and the tool shows a cost estimate before it starts.</>,
            <>Der Code liegt auf <A href={CODE}>GitHub</A>. Sie brauchen ein angemeldetes Claude Code. Vor dem Start zeigt das Werkzeug eine Kostenschätzung.</>,
          )}
        </p>
        <CopyBlock text={COMMANDS} label={pick('Copy commands', 'Befehle kopieren')} />
        <p>
          {pick(
            <>Next, we want to combine engineered rules with trained components, and to try multiclass tasks, regression and other LLMs. We would love to work on this with people from the LLM, weight-space programming and tabular learning communities. Join the discussion on <A href="https://x.com/CoreAIResearch/status/2128901714547765456">X</A> or <A href="https://www.linkedin.com/feed/update/urn:li:ugcPost:7534685068292861952/">LinkedIn</A>, or open an issue on GitHub.</>,
            <>Als Nächstes wollen wir konstruierte Regeln mit trainierten Bausteinen verbinden und Aufgaben mit mehreren Klassen, Regression und andere LLMs ausprobieren. Wir freuen uns auf die Zusammenarbeit mit allen, die an LLMs, Weight-Space Programming oder tabellarischem Lernen arbeiten. Diskutieren Sie mit auf <A href="https://x.com/CoreAIResearch/status/2128901714547765456">X</A> oder <A href="https://www.linkedin.com/feed/update/urn:li:ugcPost:7534685068292861952/">LinkedIn</A>, oder eröffnen Sie ein Issue auf GitHub.</>,
          )}
        </p>

        <H2 id="cite">{pick('Citation', 'Zitieren')}</H2>
        <CopyBlock text={BIBTEX} label={pick('Copy BibTeX', 'BibTeX kopieren')} />
      </div>
    </article>
  )
}

export default CoreWsp
