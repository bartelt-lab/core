/**
 * News items for the CORE Network homepage (`/`) and the news pages
 * (`/news`, `/news/<slug>`).
 *
 * Plain data, no bundler imports: src/routes.js imports this file so every item
 * gets its own prerendered page, title and og:image, and the build scripts load
 * routes.js with plain Node.
 *
 * Text fields are [German, English] pairs, like src/data/industryProjects.js.
 * Body paragraphs may contain links written as [label](href). An href starting
 * with "/" stays inside the site; anything else opens in a new tab.
 *
 * `date` is 'YYYY-MM': news shows month and year only. Newest first is not
 * required: consumers sort by `date`.
 *
 * Optional per item: `imageCredit` ([de, en] caption under the article photo),
 * `featured: true` keeps the item on the homepage, in the last of its four
 * places, when newer ones would push it off, `logo` ({ src, alt }) for an organisation badge,
 * `imageFocus` (CSS object-position), `imageFit` ('contain': logo shown whole with air; 'figure': paper figure
 * shown whole, edge to edge),
 * `cta`, `people` (team.js slugs).
 */

export const news = [
    {
        slug: 'medicar-field-trial-freiburg',
        featured: true,
        // Field trial month, as given by the project team. The detail text
        // comes from the MediCar page (src/pages/tuc/industry/MediCar.jsx).
        date: '2026-07',
        tag: ['Projekte', 'Projects'],
        title: [
            'MediCar 4.0: Autonomer Transport im Feldversuch am Universitätsklinikum Freiburg',
            'MediCar 4.0: autonomous hospital transport in a field trial at the University Medical Center Freiburg',
        ],
        teaser: [
            'Im Juli 2026 wurde MediCar 4.0 am Universitätsklinikum Freiburg im Feldversuch erprobt. Unser Teil: Sprachmodelle, die Routen live anpassen, und Roboter, die Transportboxen selbst be- und entladen.',
            'In July 2026, MediCar 4.0 was tested in a field trial at the University Medical Center Freiburg. Our part: language models that adapt routes live, and robots that load and unload the transport boxes themselves.',
        ],
        lead: [
            'Blutproben, Medikamente, Material: [MediCar 4.0](/industry-projects/medicar) bringt sie im Krankenhaus mit autonomen Transportfahrzeugen bedarfsgerecht ans Ziel. Im Juli 2026 wurde das System am Universitätsklinikum Freiburg im Feldversuch erprobt.',
            'Blood samples, medication, supplies: [MediCar 4.0](/industry-projects/medicar) gets them where they are needed in the hospital, with autonomous transport vehicles. In July 2026 the system was tested in a field trial at the University Medical Center Freiburg.',
        ],
        body: [
            [
                'Klassische Routenführung kennt nur, was vorab definiert wurde. Eine blockierte Zufahrt, ein Unfall auf dem Parkplatz oder eine Baustelle bringen sie aus dem Takt. Bei MediCar 4.0 werten große Sprachmodelle die Meldungen von Klinikmitarbeitenden aus und erzeugen kleine Programme, die einzelne Wegabschnitte in Echtzeit neu bewerten. Ein Routenalgorithmus berechnet daraus laufend die beste Strecke, und das Klinikpersonal sieht auf der Karte, warum sich eine Route geändert hat.',
                'Classic route guidance only knows what was defined in advance. A blocked access road, an accident in the car park or a construction site throws it off. In MediCar 4.0, large language models evaluate reports from hospital staff and generate small programs that re-score individual path segments in real time. A routing algorithm continuously computes the best route from them, and staff can see on the map why a route has changed.',
            ],
            [
                'Bislang be- und entladen Menschen die Transportboxen. Wir erproben Roboter, die Objekte erkennen, greifen und ablegen: Ein Sprachmodell zerlegt jede Aufgabe in einzelne Schritte, eine trainierte Steuerung führt die Greifbewegungen aus. Trainiert und getestet wird zunächst in virtuellen, zufällig variierten Krankenhausräumen. So lassen sich viele Situationen sicher durchspielen, bevor ein Roboter in der realen Welt arbeitet. Beide Bausteine brauchen viel Rechenleistung: Auf dem [GenAI-Cluster](/compute-cluster) der TU Clausthal trainieren wir Sprachmodelle und evaluieren das Routing in zahlreichen Szenarien.',
                'Today, people still load and unload the transport boxes. We are testing robots that recognise, grasp and place objects: a language model breaks each task into individual steps, and a trained controller carries out the grasping motions. Training and testing start in virtual, randomly varied hospital rooms, so many situations can be played through safely before a robot works in the real world. Both building blocks need a lot of computing power: on the TU Clausthal [GenAI-Cluster](/compute-cluster) we train language models and evaluate the routing across many scenarios.',
            ],
            [
                'Unsere Komponenten wurden mit den Systemen der Projektpartner zusammengeführt und am Universitätsklinikum Freiburg im Feldversuch erprobt. Sie sind modular aufgebaut und lassen sich nach dem Plug&Work-Prinzip in bestehende Systeme einbinden. Künftig sollen auch Pflege- und Betreuungseinrichtungen profitieren.',
                'Our components were integrated with the partners’ systems and tested in the field trial at the University Medical Center Freiburg. They are modular and plug into existing systems following the plug-and-work principle. In future, care and nursing facilities are meant to benefit as well.',
            ],
        ],
        cta: {
            heading: ['Mehr zu MediCar 4.0', 'More on MediCar 4.0'],
            text: [
                'Projektfilm, Partner und Details zu unserem Beitrag stehen auf der [MediCar-Projektseite](/industry-projects/medicar).',
                'The project film, the partners and details of our contribution are on the [MediCar project page](/industry-projects/medicar).',
            ],
            href: '/industry-projects/medicar',
            label: ['Zum Projekt', 'Explore the project'],
        },
        image: '/images/projects/industry/medicar/corridor.webp',
        imageAlt: [
            'MediCar-Transportroboter mit blauen Transportboxen im Foyer einer Klinik',
            'MediCar transport robot carrying blue transport boxes in a hospital lobby',
        ],
        imageFocus: '61% 50%',
        people: ['bartelt'],
    },
    {
        slug: 'sascha-marton-nvidia',
        date: '2026-11',
        tag: ['Team', 'Team'],
        title: [
            'Von CORE zu NVIDIA: Sascha Marton forscht künftig an Tabular Foundation Models',
            'From CORE to NVIDIA: Sascha Marton to research tabular foundation models',
        ],
        // Short form for cards and the meta description.
        teaser: [
            'Dr. Sascha Marton wechselt im November 2026 zu NVIDIA. Dort wird er an Tabular Foundation Models forschen, die neue Möglichkeiten für maschinelles Lernen auf tabellarischen Daten eröffnen.',
            'Dr. Sascha Marton joins NVIDIA in November 2026. There he will research tabular foundation models, which open up new possibilities for machine learning on tabular data.',
        ],
        lead: [
            'Dr. [Sascha Marton](https://scholar.google.com/citations?user=5PQJ3sEAAAAJ) wechselt im November 2026 zu NVIDIA. Dort wird er an Tabular Foundation Models forschen: vortrainierten KI-Modellen, die neue Möglichkeiten für maschinelles Lernen auf tabellarischen Daten eröffnen.',
            'Dr. [Sascha Marton](https://scholar.google.com/citations?user=5PQJ3sEAAAAJ) joins NVIDIA in November 2026. He will research tabular foundation models: pretrained AI models that open up new ways to apply machine learning to data stored in tables.',
        ],
        body: [
            [
                'Während seiner Promotion in der Forschungsgruppe AI Systems Engineering von Prof. Dr. Christian Bartelt an der Universität Mannheim untersuchte Marton, wie sich Entscheidungsbäume und Deep Learning miteinander verbinden lassen. Daraus entstanden unter anderem die Verfahren [GradTree](https://ojs.aaai.org/index.php/AAAI/article/view/29345) und [GRANDE](https://openreview.net/forum?id=XEFWBxi075), die auf den internationalen KI-Konferenzen AAAI und ICLR veröffentlicht wurden.',
                'During his doctorate in Prof. Dr. Christian Bartelt’s AI Systems Engineering group at the University of Mannheim, Marton studied how to bring decision trees and deep learning together. His work led to methods including [GradTree](https://ojs.aaai.org/index.php/AAAI/article/view/29345) and [GRANDE](https://openreview.net/forum?id=XEFWBxi075), published at the international AI conferences AAAI and ICLR.',
            ],
            [
                'Nach seiner Promotion wechselte Marton als Postdoc in die Forschungsgruppe COgnitive SoftwaRE (CORE). Diese gründete [Prof. Dr. Christian Bartelt](https://scholar.google.de/citations?user=9FcF1gwAAAAJ&hl=de) nach seinem Wechsel an die TU Clausthal am [Institute for Software and Systems Engineering (ISSE)](https://www.isse.tu-clausthal.de/). Hier verlagerte Marton seinen Forschungsschwerpunkt auf Tabular Foundation Models.',
                'After completing his doctorate, Marton joined the COgnitive SoftwaRE (CORE) research group as a postdoctoral researcher. [Prof. Dr. Christian Bartelt](https://scholar.google.de/citations?user=9FcF1gwAAAAJ&hl=de) founded the group at the [Institute for Software and Systems Engineering (ISSE)](https://www.isse.tu-clausthal.de/) after moving to TU Clausthal. Here, Marton shifted his research focus to tabular foundation models.',
            ],
            [
                'Bei NVIDIA wird er diesen Schwerpunkt weiterverfolgen und gemeinsam mit seinem Team an Open-Source-Modellen arbeiten, die andere einsetzen und weiterentwickeln können.',
                'At NVIDIA, he will continue this work with his team, developing open-source models that others can use and build on.',
            ],
            [
                'Wir als Forschungsgruppe CORE danken Sascha Marton für die schöne und erfolgreiche Zusammenarbeit. Für seine weitere Forschungskarriere wünschen wir ihm viel Erfolg. Zugleich freuen wir uns auf weitere gemeinsame Forschungsprojekte und darauf, dass er uns als Mitglied im [CORE-Forschernetzwerk](/) verbunden bleibt.',
                'We at CORE thank Sascha Marton for the enjoyable and successful time working together. We wish him every success in his research career and look forward to further joint projects as he stays connected with us as a member of the [CORE research network](/).',
            ],
            [
                'Sein Weg zeigt eine Perspektive, die universitäre KI-Forschung eröffnet: eigene Ideen entwickeln, international sichtbare Beiträge leisten und diese Erfahrung in die industrielle Forschung einbringen. Für angehende Promovierende bietet CORE ein Umfeld, das Grundlagenforschung, praktische Anwendungen und den Austausch mit internationalen Forschungs- und Industriepartnern verbindet.',
                'His path shows one of the opportunities that university AI research offers: developing original ideas, making internationally visible contributions, and bringing that experience into industrial research. For prospective doctoral researchers, CORE combines fundamental research, practical applications, and collaboration with international academic and industry partners.',
            ],
        ],
        cta: {
            heading: ['Du möchtest selbst an KI forschen?', 'Want to research AI?'],
            text: [
                'Informationen zu einer Promotion bei CORE und Kontaktmöglichkeiten findest du auf unserer Seite [Promotion und Mitarbeit bei CORE](/join-us).',
                'Find information about a doctorate at CORE and how to get in touch on our [PhD opportunities and joining CORE](/join-us) page.',
            ],
            href: '/join-us',
            label: ['Zur Promotion bei CORE', 'Do a PhD at CORE'],
        },
        image: '/logos/nvidia.webp',
        imageAlt: ['NVIDIA-Logo', 'NVIDIA logo'],
        imageFit: 'contain',
        people: ['marton', 'bartelt'],
    },
    {
        // Listed after the Sascha Marton item on purpose: same month, and the
        // sort is stable, so array order decides.
        slug: 'neurips-2026',
        date: '2026-11',
        tag: ['Publikationen', 'Publications'],
        title: [
            'Drei unserer Paper wurden auf der NeurIPS 2026 angenommen',
            'Three of our papers have been accepted at NeurIPS 2026',
        ],
        teaser: [
            'SAD zeigt, dass die Qualität einer Aufgabenzerlegung vom Synthesizer abhängt, der die Teilaufgaben löst. MoTIF und TRACE-CBM machen Videomodelle über verständliche Konzepte nachvollziehbar und korrigierbar.',
            'SAD shows that the quality of a task decomposition depends on the synthesizer that solves the parts. MoTIF and TRACE-CBM make video models traceable and correctable through human-understandable concepts.',
        ],
        lead: [
            'Drei unserer Paper wurden auf der Conference on Neural Information Processing Systems (NeurIPS, CORE-Rang A*) angenommen: zwei im Hauptprogramm, eines auf dem Workshop FMTS.',
            'Three of our papers have been accepted at the Conference on Neural Information Processing Systems (NeurIPS, CORE Rank A*): two in the main conference, one at the FMTS workshop.',
        ],
        body: [
            [
                'Die NeurIPS ist eine der weltweit führenden Konferenzen für maschinelles Lernen und künstliche Intelligenz. Die NeurIPS 2026 findet vom 6. bis 12. Dezember 2026 in Sydney, Australien, statt, mit Satellitenveranstaltungen in Atlanta und Paris vom 9. bis 13. Dezember.',
                'NeurIPS is one of the world’s leading conferences for machine learning and artificial intelligence. NeurIPS 2026 will be held in Sydney, Australia, from December 6 to 12, 2026, with satellite events in Atlanta and Paris from December 9 to 13.',
            ],
            [
                '[Solver-Aware Decompositions for Programming-by-Example: When Dividing Requires Knowing How to Conquer](https://arxiv.org/abs/2608.03461) von Janis Zenkner, Tobias Sesterhenn, Tim Grams und Christian Bartelt, im Hauptprogramm. Zerlegungsbasiertes Programming by Example teilt eine Aufgabe in Teilaufgaben auf: Ein Decomposer sagt Zwischenziele vorher, und ein gelernter Synthesizer erzeugt für jedes Zwischenziel ein Programm. Ansätze der Execution Decomposition trainieren den Decomposer darauf, Ground-Truth-Zwischenziele (GT) nachzuahmen, und behandeln die Qualität einer Zerlegung damit als Eigenschaft der Aufgabe allein. Ein gelernter Synthesizer hat jedoch eigene induktive Verzerrungen, und GT-Zwischenziele spiegeln wider, wie die annotierende Person die Aufgabe zerlegt hat, nicht, was dieser Synthesizer lösen kann. Ein Decomposer, der sie nachahmt, kann daher Zwischenziele vorschlagen, die logisch korrekt, für den Synthesizer aber nicht lösbar sind.',
                '[Solver-Aware Decompositions for Programming-by-Example: When Dividing Requires Knowing How to Conquer](https://arxiv.org/abs/2608.03461) by Janis Zenkner, Tobias Sesterhenn, Tim Grams and Christian Bartelt, in the main conference. Decomposition-based Programming-by-Example splits a task into subtasks: a decomposer predicts intermediate subgoals, and a learned synthesizer generates a program for each subgoal. Execution-decomposition approaches train the decomposer to imitate ground-truth (GT) subgoals and thereby treat decomposition quality as a property of the task alone. A learned synthesizer, however, has its own inductive biases, and GT subgoals reflect how the annotator factorized the task, not what this synthesizer can solve. A decomposer that imitates them can therefore propose subgoals that are logically valid but intractable for the synthesizer.',
            ],
            [
                'Ausgehend von dieser Beobachtung schlagen wir Solver-Aware Decompositions (SAD) vor. SAD behält das überwachte Training auf GT-Zwischenzielen als strukturelles Gerüst bei und trainiert den Decomposer zusätzlich online mit Self-Critical Policy Gradients gegen einen eingefrorenen Synthesizer. Jedes gesampelte Zwischenziel wird mit der negativen Kreuzentropie des Synthesizers auf dem Zielprogramm belohnt: ein kontinuierliches Signal dafür, wie schwierig die Teilaufgabe für diesen Synthesizer ist.',
                'Motivated by this observation, we propose Solver-Aware Decompositions (SAD), which keeps supervised training on GT subgoals as a structural scaffold and additionally trains the decomposer online with self-critical policy gradients against a frozen synthesizer. Each sampled subgoal is rewarded with the negative cross-entropy of the synthesizer on the target program, a continuous signal of how difficult the subtask is for this synthesizer.',
            ],
            [
                'Unsere Experimente zeigen ein Genauigkeitsparadox: Bei festem Synthesizer stimmt ein GT-überwachter Decomposer häufiger mit den GT-Zwischenzielen überein, seine Zwischenziele führen aber zu geringerer Synthesegenauigkeit, obwohl der Synthesizer auf denselben GT-Daten trainiert wurde. Auf zwei Domänen der Listenverarbeitung verbessert SAD die Synthese- und Aufgabengenauigkeit gegenüber dem GT-überwachten Decomposer, sowohl innerhalb der Trainingsverteilung als auch bei Längengeneralisierung; dasselbe gilt beim Zero-Shot-Transfer auf einen externen Benchmark und für ein feinabgestimmtes Sprachmodell.',
                'Our experiments show an accuracy paradox: with the synthesizer fixed, a GT-supervised decomposer agrees more often with the GT subgoals, yet its subgoals lead to lower synthesis accuracy, although the synthesizer was trained on the same GT data. On two list-processing domains, SAD improves synthesis and task accuracy over the GT-supervised decomposer, both in-distribution and under length generalization; the same holds under zero-shot transfer to an external benchmark and for a fine-tuned language model.',
            ],
            [
                'Selbst ein Orakel, das die GT-Zwischenziele zur Inferenzzeit erhält, scheitert mit demselben Synthesizer und derselben Suche an Aufgaben, die SAD löst, und weniger als 2 % der Lösungen von SAD für diese Aufgaben stimmen mit dem GT-Programm überein. Die Qualität einer Zerlegung ist also keine Eigenschaft der Aufgabe: Sie hängt vom Synthesizer ab, der die Zwischenziele ausführt. [Code](https://github.com/jzenkner/SAD), [OpenReview](https://openreview.net/forum?id=SffA3K1Xus).',
                'Even an oracle that receives the GT subgoals at inference time, with the same synthesizer and search, fails on tasks that SAD solves, and fewer than 2% of SAD’s solutions to these tasks match the GT program. Decomposition quality is therefore not a property of the task: it depends on the synthesizer that executes the subgoals. [Code](https://github.com/jzenkner/SAD), [OpenReview](https://openreview.net/forum?id=SffA3K1Xus).',
            ],
            [
                '[Concepts in Motion: Temporal Concept Bottleneck Model for Interpretable Video Classification](https://arxiv.org/abs/2509.20899) von Patrick Knab, Sascha Marton, Philipp J. Schubert, Drago Guggiana und Christian Bartelt, im Hauptprogramm. Das Paper stellt MoTIF vor, ein transformerbasiertes Concept-Bottleneck-Modell für Videos. Ein Vision-Language-Modell findet objekt- und handlungsbezogene Konzepte in den Trainingsvideos, ohne dass jemand sie annotieren muss, und MoTIF modelliert, wie sich jedes Konzept über die Zeit entwickelt. So lässt sich jede Klassifikation auf diese Konzepte zurückführen. MoTIF übertrifft Concept-Bottleneck-Modelle, die ein Video als Ganzes betrachten, und verkleinert den Abstand zu Black-Box-Videomodellen. Zuvor erhielt MoTIF in diesem Jahr den Best Paper Award auf dem CompLearn-Workshop der ICML 2026 und war Spotlight-Paper auf dem XAI4CV-Workshop der CVPR 2026. [Code](https://github.com/patrick-knab/MoTIF), [Projektseite](https://patrick-knab.github.io/MoTIF/).',
                '[Concepts in Motion: Temporal Concept Bottleneck Model for Interpretable Video Classification](https://arxiv.org/abs/2509.20899) by Patrick Knab, Sascha Marton, Philipp J. Schubert, Drago Guggiana and Christian Bartelt, in the main conference. The paper introduces MoTIF, a transformer-based concept bottleneck model for video. A vision-language model finds object- and action-centric concepts in the training videos without manual annotation, and MoTIF models how each concept unfolds over time, so every classification can be traced back to those concepts. MoTIF improves over concept bottlenecks that treat a video as a whole and narrows the gap to black-box video models. Earlier this year, MoTIF received the Best Paper Award at the CompLearn workshop at ICML 2026 and was a spotlight paper at the XAI4CV workshop at CVPR 2026. [Code](https://github.com/patrick-knab/MoTIF), [project page](https://patrick-knab.github.io/MoTIF/).',
            ],
            [
                '[Intervenable Concept Dynamics for Video Activity Forecasting](https://arxiv.org/abs/2611.00020) von Patrick Knab, David Steinmann, Giovanni De Felice, Felix Divo, Udo Schlegel, Wolfgang Stammer, Sascha Marton und Christian Bartelt, auf dem Workshop FMTS. Concept-Bottleneck-Modelle leiten ihre Vorhersagen über Konzepte, die Menschen verstehen. Das Paper stellt TRACE-CBM vor: Es sagt künftige Aktivitäten in Videos vorher, indem es Schritt für Schritt vorhersagt, wie sich diese Konzepte über die Zeit entwickeln. Weil die Vorhersage über die Konzepte läuft, lässt sie sich korrigieren: Wer Konzepte berichtigt, berichtigt damit ein Viertel bis ein Drittel der zunächst falschen Vorhersagen.',
                '[Intervenable Concept Dynamics for Video Activity Forecasting](https://arxiv.org/abs/2611.00020) by Patrick Knab, David Steinmann, Giovanni De Felice, Felix Divo, Udo Schlegel, Wolfgang Stammer, Sascha Marton and Christian Bartelt, at the FMTS workshop. Concept bottleneck models route their predictions through concepts that people can understand. The paper introduces TRACE-CBM, which forecasts future activities in video by predicting, step by step, how those concepts evolve over time. Because the forecast runs through the concepts, it can be corrected: editing concepts fixes a quarter to a third of the initially wrong forecasts.',
            ],
        ],
        cta: {
            heading: ['Alle Publikationen', 'All publications'],
            text: [
                'Paper, Preprints und Workshop-Beiträge aus dem Netzwerk stehen auf der [Publikationsseite](/publications).',
                'Papers, preprints and workshop contributions from the network are on the [publications page](/publications).',
            ],
            href: '/publications',
            label: ['Publikationen ansehen', 'Browse publications'],
        },
        image: '/papers/sad.webp',
        imageFit: 'figure',
        imageAlt: [
            'Zwei Balkendiagramme aus dem SAD-Paper: SAD erreicht eine geringere Zerlegungsgenauigkeit als der Solver-blinde Decomposer, aber eine höhere Synthesegenauigkeit',
            'Two bar charts from the SAD paper: SAD reaches lower decomposition accuracy than the solver-blind decomposer, but higher synthesis accuracy',
        ],
        people: ['zenkner', 'sesterhenn', 'grams', 'knab', 'marton', 'bartelt'],
    },
    {
        slug: 'tfm-survey-website',
        // The site went online in December 2026; the paper is not out yet.
        // When it is, add it to src/data/papers and data/coreTabPapers.js.
        // `people` also puts them among the people on /core-tab.
        date: '2026-12',
        tag: ['Forschung', 'Research'],
        title: [
            'tfm-survey.org ist online: ein Living Survey zu tabellarischen Foundation Models',
            'tfm-survey.org is online: a living survey of tabular foundation models',
        ],
        teaser: [
            'Die Website zu unserem Survey beschreibt tabellarische Foundation Models nach einer gemeinsamen Taxonomie: Architekturen, Benchmarks und Abstammung, mit einem Kurationseintrag pro Modell. Das Paper folgt.',
            'The website of our survey describes tabular foundation models by one shared taxonomy: architectures, benchmarks and ancestry, with one curation record per model. The paper will follow.',
        ],
        lead: [
            '[tfm-survey.org](https://tfm-survey.org) ist online: die Website zu „Tabular Foundation Models for Prediction: A Living Survey“. Tabellarische Foundation Models sind vortrainierte Modelle, die eine neue Tabelle anhand ihrer gelabelten Zeilen vorhersagen, ohne auf ihr trainiert zu werden.',
            '[tfm-survey.org](https://tfm-survey.org) is online: the website of “Tabular Foundation Models for Prediction: A Living Survey”. Tabular foundation models are pretrained models that make predictions on a new table from its labelled rows, without training on it.',
        ],
        body: [
            [
                'Der Survey beschreibt jedes Modell anhand derselben sechs Module: Pretraining, Input, Compression, In-Context Learning, Output und Harness. Die [Taxonomie](https://tfm-survey.org/curation/taxonomy/) zeigt, welche Entscheidungen die Modelle in jedem Modul treffen. Die [Architekturen](https://tfm-survey.org/curation/architectures) sind in einem einheitlichen Standard gezeichnet und lassen sich nebeneinander vergleichen.',
                'The survey describes every model by the same six modules: pretraining, input, compression, in-context learning, output and harness. The [taxonomy](https://tfm-survey.org/curation/taxonomy/) shows which choices the models make in each module. The [architectures](https://tfm-survey.org/curation/architectures) are drawn in one common standard and can be compared side by side.',
            ],
            [
                'Weitere Seiten zeigen, wo die Modelle auf öffentlichen [Benchmarks](https://tfm-survey.org/curation/benchmarks) stehen, wann sie erschienen sind, [welches Modell auf welchem aufbaut](https://tfm-survey.org/curation/ancestry) und woher sie kommen. Hinter jedem Modell steht ein Kurationseintrag, dessen Werte mit Belegen aus Paper und Code hinterlegt sind: Die [Kurationstabelle](https://tfm-survey.org/curation/) zeigt sie alle, und jedes Modell hat [eine eigene Seite](https://tfm-survey.org/models/).',
                'Further pages show where the models stand on public [benchmarks](https://tfm-survey.org/curation/benchmarks), when they were released, [which model builds on which](https://tfm-survey.org/curation/ancestry) and where they come from. Behind every model is a curation record whose values are backed by evidence from the paper and the code: the [curation table](https://tfm-survey.org/curation/) shows all of them, and every model has [a page of its own](https://tfm-survey.org/models/).',
            ],
            [
                'Der Survey ist als Living Survey angelegt: Er wächst mit jedem neuen Modell. Er ist die gemeinsame Arbeit von 15 Autorinnen und Autoren. Aus dem CORE-Netzwerk sind Markus Herre als Erstautor, Sascha Marton, Patrick Knab und Christian Bartelt beteiligt. Das zugehörige Paper folgt.',
                'The survey is a living one: it grows with every new model. It is the joint work of 15 authors. From the CORE network, Markus Herre as first author, Sascha Marton, Patrick Knab and Christian Bartelt are among them. The accompanying paper will follow.',
            ],
        ],
        image: '/images/news/tfm-survey-website.webp',
        imageFit: 'figure',
        imageAlt: [
            'Die Taxonomie des Surveys als Diagramm: Das Pretraining-Modul liefert den Prior; im Harness-Modul folgen Input-, Compression-, ICL- und Output-Modul aufeinander, von den Zieldaten bis zur Vorhersage',
            'The survey’s taxonomy as a diagram: the pretraining module provides the prior; inside the harness module, the input, compression, ICL and output modules follow one another, from the target data to the prediction',
        ],
        people: ['herre', 'marton', 'knab', 'bartelt'],
    },
    {
        slug: 'ecml-pkdd-2026-transduction-induction',
        date: '2026-09',
        tag: ['Publikationen', 'Publications'],
        title: [
            'Unser Paper „Beyond Either-Or Reasoning“ wurde auf der ECML PKDD 2026 angenommen',
            'Our paper “Beyond Either-Or Reasoning” has been accepted at ECML PKDD 2026',
        ],
        teaser: [
            'Janis Zenkner, Tobias Sesterhenn und Christian Bartelt stellen TIIPS vor: ein Verfahren, in dem sich Transduktion und Induktion bei der Programmsynthese gegenseitig leiten.',
            'Janis Zenkner, Tobias Sesterhenn and Christian Bartelt introduce TIIPS, a method in which transduction and induction guide each other during program synthesis.',
        ],
        lead: [
            'Unser Paper [Beyond Either-Or Reasoning: Transduction and Induction as Cooperative Problem-Solving Paradigms](https://arxiv.org/abs/2505.14744) wurde auf der ECML PKDD 2026 angenommen.',
            'Our paper [Beyond Either-Or Reasoning: Transduction and Induction as Cooperative Problem-Solving Paradigms](https://arxiv.org/abs/2505.14744) has been accepted at ECML PKDD 2026.',
        ],
        body: [
            [
                'Beim Programming by Example sieht ein System wenige Ein- und Ausgabepaare und soll ein Programm finden, das sie erklärt. Bisher wird meist eines von zwei Vorgehen gewählt: Induktion schreibt das Programm, Transduktion sagt die Ausgaben direkt vorher. TIIPS verschränkt beide, sodass sie die Programmsynthese gemeinsam leiten und das Verhalten der gefundenen Lösungen verbessern.',
                'In programming by example, a system sees a few input–output pairs and has to find a program that explains them. Usually one of two approaches is chosen: induction writes the program, transduction predicts the outputs directly. TIIPS interleaves the two, so that together they guide program synthesis and improve how the resulting solutions behave.',
            ],
        ],
        cta: {
            heading: ['Alle Publikationen', 'All publications'],
            text: [
                'Paper, Preprints und Workshop-Beiträge aus dem Netzwerk stehen auf der [Publikationsseite](/publications).',
                'Papers, preprints and workshop contributions from the network are on the [publications page](/publications).',
            ],
            href: '/publications',
            label: ['Publikationen ansehen', 'Browse publications'],
        },
        image: '/papers/tiips.webp',

        imageFit: 'figure',
        imageAlt: ['Abbildung aus dem TIIPS-Paper', 'Figure from the TIIPS paper'],
        people: ['zenkner', 'sesterhenn', 'bartelt'],
    },
    {
        slug: 'icml-cvpr-2026-workshops',
        date: '2026-07',
        tag: ['Publikationen', 'Publications'],
        title: [
            'Zwei unserer Paper wurden auf Workshops der ICML und CVPR 2026 angenommen',
            'Two of our papers have been accepted at ICML and CVPR 2026 workshops',
        ],
        teaser: [
            'BARISTA, ein Benchmark für egozentrisches Videoverstehen, und Concepts in Motion, ein erklärbares Modell zur Videoklassifikation, wurden auf drei Workshops angenommen.',
            'BARISTA, a benchmark for egocentric video understanding, and Concepts in Motion, an interpretable model for video classification, were accepted at three workshops.',
        ],
        lead: [
            'Zwei Paper mit Patrick Knab als Erstautor wurden im Juli 2026 auf Workshops der ICML und der CVPR angenommen.',
            'Two papers with Patrick Knab as first author were accepted at ICML and CVPR workshops in July 2026.',
        ],
        body: [
            [
                '[BARISTA: A Multi-Task Egocentric Benchmark for Compositional Visual Understanding](https://openreview.net/forum?id=xtnrFDmu1O) ist ein Benchmark mit mehreren Aufgaben für das Verstehen von Videos aus der Ich-Perspektive. Angenommen auf dem ICML-2026-Workshop Combining Theory and Benchmarks.',
                '[BARISTA: A Multi-Task Egocentric Benchmark for Compositional Visual Understanding](https://openreview.net/forum?id=xtnrFDmu1O) is a multi-task benchmark for understanding video from the first-person view. Accepted at the ICML 2026 workshop Combining Theory and Benchmarks.',
            ],
            [
                '[Concepts in Motion: Temporal Concept Bottleneck Model for Interpretable Video Classification](https://arxiv.org/abs/2509.20899) stellt MoTIF vor: Das Modell findet mit Vision-Language-Modellen Konzepte in Videos und modelliert, wie sie sich über die Zeit verändern. So lässt sich jede Klassifikation über diese Konzepte nachvollziehen. Angenommen auf dem CVPR-2026-Workshop XAI4CV und dem ICML-2026-Workshop CompLearn; [Projektseite](https://patrick-knab.github.io/MoTIF/).',
                '[Concepts in Motion: Temporal Concept Bottleneck Model for Interpretable Video Classification](https://arxiv.org/abs/2509.20899) introduces MoTIF. It discovers concepts in videos with vision-language models and models how they change over time, so each classification can be traced back to those concepts. Accepted at the CVPR 2026 XAI4CV workshop and the ICML 2026 CompLearn workshop; [project page](https://patrick-knab.github.io/MoTIF/).',
            ],
        ],
        image: '/papers/barista.webp',

        imageFit: 'figure',
        imageAlt: ['Abbildung aus dem BARISTA-Paper', 'Figure from the BARISTA paper'],
        people: ['knab', 'marton', 'bartelt'],
    },
    {
        slug: 'tmlr-2026-concept-bottleneck-survey',
        date: '2026-05',
        tag: ['Publikationen', 'Publications'],
        title: [
            'Unsere Übersichtsarbeit „What’s in the Bottle?“ ist in TMLR erschienen',
            'Our survey “What’s in the Bottle?” has been published in TMLR',
        ],
        teaser: [
            'Concept Bottleneck Models treffen Vorhersagen über verständliche Konzepte. Eine Übersichtsarbeit in Transactions on Machine Learning Research ordnet das Feld und zeigt, wo es hingehen kann.',
            'Concept bottleneck models make predictions through human-understandable concepts. A survey in Transactions on Machine Learning Research maps the field and where it can go next.',
        ],
        lead: [
            '[What’s in the Bottle? A Survey and Roadmap of Concept Bottleneck Models](https://openreview.net/forum?id=IF5vnqxBEW) ist in Transactions on Machine Learning Research (TMLR) erschienen, mit Patrick Knab als Erstautor und Christian Bartelt als Koautor.',
            '[What’s in the Bottle? A Survey and Roadmap of Concept Bottleneck Models](https://openreview.net/forum?id=IF5vnqxBEW) has been published in Transactions on Machine Learning Research (TMLR), with Patrick Knab as first author and Christian Bartelt as co-author.',
        ],
        body: [
            [
                'Ein Concept Bottleneck Model sagt nicht direkt das Ergebnis vorher, sondern zuerst Konzepte, die Menschen verstehen, und entscheidet dann auf deren Grundlage. So bleibt sichtbar, worauf eine Entscheidung beruht. Die Übersichtsarbeit benennt die Kernbausteine und offenen Probleme solcher Modelle und schlägt eine einheitliche Taxonomie und eine Roadmap für künftige Forschung vor.',
                'A concept bottleneck model does not predict the result directly: it first predicts concepts that people understand, then decides on that basis, so it stays visible what a decision rests on. The survey names the core components and open problems of these models and proposes a unified taxonomy and a roadmap for future research.',
            ],
            [
                'Die Arbeit knüpft an unsere eigenen Modelle an, etwa [DCBM](https://arxiv.org/abs/2412.11576) für dateneffiziente visuelle Concept Bottleneck Models auf der ICML 2025.',
                'It builds on our own models, such as [DCBM](https://arxiv.org/abs/2412.11576), data-efficient visual concept bottleneck models at ICML 2025.',
            ],
        ],
        image: '/papers/whats-in-the-bottle.webp',

        imageFit: 'figure',
        imageAlt: ['Abbildung aus der Übersichtsarbeit zu Concept Bottleneck Models', 'Figure from the concept bottleneck model survey'],
        people: ['knab', 'bartelt'],
    },
    {
        slug: 'iclr-icse-2025',
        date: '2025-04',
        tag: ['Publikationen', 'Publications'],
        title: ['Acht unserer Paper wurden auf der ICLR und ICSE 2025 angenommen', 'Eight of our papers have been accepted at ICLR and ICSE 2025'],
        teaser: [
            'Acht Paper von CORE-Mitgliedern oder mit ihrer Beteiligung wurden auf der ICLR 2025 in Singapur und der ICSE 2025 in Ottawa angenommen, auf den Hauptkonferenzen und auf Workshops.',
            'Eight papers authored or co-authored by CORE members were accepted at ICLR 2025 in Singapore and ICSE 2025 in Ottawa, at the main conferences and at workshops.',
        ],
        lead: [
            'Acht Paper von CORE-Mitgliedern oder mit ihrer Beteiligung wurden auf der International Conference on Learning Representations (ICLR 2025) in Singapur und der International Conference on Software Engineering (ICSE 2025) in Ottawa angenommen.',
            'Eight papers authored or co-authored by CORE members were accepted at the International Conference on Learning Representations (ICLR 2025) in Singapore and the International Conference on Software Engineering (ICSE 2025) in Ottawa.',
        ],
        body: [
            [
                'Auf der ICLR-Hauptkonferenz stellt [SYMPOL](https://arxiv.org/pdf/2408.08761) eine Methode vor, die Entscheidungsbäume direkt in gängigen On-Policy-Verfahren des Reinforcement Learning optimiert. Die Policy bleibt so als Baum lesbar, ohne den Informationsverlust, der entsteht, wenn man ein neuronales Netz nachträglich in einen Baum übersetzt. Ebenfalls auf der ICLR: NNsight und NDIF, die Forschenden Zugang zum Innenleben großer Open-Weight-Modelle geben.',
                'At the ICLR main conference, [SYMPOL](https://arxiv.org/pdf/2408.08761) optimises decision trees directly inside standard on-policy reinforcement learning algorithms. The policy stays readable as a tree, without the information loss of translating a neural network into one afterwards. Also at ICLR: NNsight and NDIF, which give researchers access to the internals of large open-weight models.',
            ],
            [
                'Auf der ICSE-Hauptkonferenz zeigt GUIDE, wie große Sprachmodelle aus Textbeschreibungen Prototypen von Benutzeroberflächen erzeugen. Alle acht Paper stehen auf unserer [Seite zur ICLR und ICSE 2025](/iclr-2025).',
                'At the ICSE main conference, GUIDE shows how large language models generate user interface prototypes from text descriptions. All eight papers are on our [ICLR and ICSE 2025 page](/iclr-2025).',
            ],
        ],
        image: '/papers/mitigating.webp',

        imageFit: 'figure',
        imageAlt: ['Abbildung aus dem SYMPOL-Paper', 'Figure from the SYMPOL paper'],
        people: ['marton', 'grams', 'ludtke', 'bartelt'],
    },
    {
        slug: 'genai-cluster',
        // Month the cluster page gives for commissioning ("by Sep 1, 2025"), not a
        // confirmed go-live date. Correct it if the cluster started later.
        date: '2025-09',
        tag: ['Infrastruktur', 'Infrastructure'],
        title: [
            'GenAI-Cluster: eigene GPUs zum Trainieren und Evaluieren von Modellen',
            'GenAI-Cluster: our own GPUs for training and evaluating models',
        ],
        teaser: [
            'Mit über 400.000 Euro aus Mitteln der EU und Niedersachsens hat das CORE-Netzwerk einen eigenen GPU-Cluster: 20 NVIDIA-GPUs, davon 8 vom Typ H200.',
            'With more than €400,000 from the EU and Lower Saxony, the CORE network has its own GPU cluster: 20 NVIDIA GPUs, 8 of them H200.',
        ],
        lead: [
            'Mit über 400.000 Euro aus Mitteln der EU und Niedersachsens hat das CORE-Netzwerk einen eigenen [GPU-Cluster](/compute-cluster) für Forschung und Lehre.',
            'With more than €400,000 from the EU and Lower Saxony, the CORE network has its own [GPU cluster](/compute-cluster) for research and teaching.',
        ],
        body: [
            [
                'Zwei Hochleistungsknoten mit NVIDIA-H200-NVL-GPUs, verbunden über NVLink, sind für das Feintuning von Modellen bis 70 Milliarden Parametern und für die Inferenz offener Modelle wie Llama 3, Qwen 3 und Gemma 3 ausgelegt. Zwei weitere Knoten mit 12 NVIDIA RTX PRO 6000 Blackwell eignen sich für das ressourcenschonende Training kleinerer Modelle und für Vision-Modelle.',
                'Two high-performance nodes with NVIDIA H200 NVL GPUs, connected via NVLink, are built for fine-tuning models up to 70 billion parameters and for inference of open models such as Llama 3, Qwen 3 and Gemma 3. Two further nodes with 12 NVIDIA RTX PRO 6000 Blackwell GPUs handle resource-efficient training of smaller models and vision models.',
            ],
            [
                'Weil die Daten auf eigener Infrastruktur bleiben, lassen sich Modelle jederzeit anpassen und Experimente ohne Wartezeit starten. Das nutzt etwa das Projekt [MediCar 4.0](/industry-projects/medicar). Regelmäßige Workshops stellen den Cluster Wissenschaft, Start-ups und Industrie vor.',
                'Because data stays on our own infrastructure, models can be adapted at any time and experiments start without waiting. The [MediCar 4.0](/industry-projects/medicar) project, for example, relies on it. Regular workshops introduce the cluster to researchers, start-ups and industry.',
            ],
        ],
        cta: {
            heading: ['Mehr zum Cluster', 'More on the cluster'],
            text: [
                'Hardware, Standorte und Nutzungsregeln stehen auf der [Seite zum Rechencluster](/compute-cluster).',
                'Hardware, sites and usage policies are on the [compute cluster page](/compute-cluster).',
            ],
            href: '/compute-cluster',
            label: ['Zum Cluster', 'See the cluster'],
        },
        image: '/images/hero/compute-cluster-hero.webp',
        imageAlt: ['Illustration von Server-Racks', 'Illustration of server racks'],
    },
    {
        slug: 'core-labs-opening-tu-clausthal',
        // Month of the TU Clausthal press release (3 July 2026); the release
        // does not date the kick-off event itself.
        date: '2026-07',
        tag: ['Netzwerk', 'Network'],
        title: ['Erstes CORE Lab an der TU Clausthal eröffnet', 'First CORE Lab opens at TU Clausthal'],
        teaser: [
            'Mit der Babeș-Bolyai-Universität Cluj und der Universität Rostock hat die TU Clausthal das erste Labor des europäischen CORE-Labs-Netzwerks in Betrieb genommen: eine Plattform für Embodied AI.',
            'Together with Babeș-Bolyai University in Cluj and the University of Rostock, TU Clausthal has put the first lab of the European CORE Labs network into operation: a platform for embodied AI.',
        ],
        lead: [
            'Bei einer Auftaktveranstaltung ging an der TU Clausthal das erste Labor der [CORE Labs](/core-robotics) offiziell in Betrieb. Die Forschungsgruppe CORE am ISSE hat die Initiative gemeinsam mit der Babeș-Bolyai-Universität in Cluj und der Universität Rostock gestartet ([Pressemitteilung der TU Clausthal](https://www.tu-clausthal.de/pressemitteilungen/pressemitteilungendetail/europaeisches-robotiknetzwerk-fuer-embodied-ai-startet-an-der-tu-clausthal)).',
            'At a kick-off event, the first lab of the [CORE Labs](/core-robotics) went into official operation at TU Clausthal. The CORE research group at the ISSE started the initiative together with Babeș-Bolyai University in Cluj and the University of Rostock ([TU Clausthal press release](https://www.tu-clausthal.de/pressemitteilungen/pressemitteilungendetail/europaeisches-robotiknetzwerk-fuer-embodied-ai-startet-an-der-tu-clausthal), in German).',
        ],
        body: [
            [
                'Ziel ist eine verteilte Laborplattform für Embodied AI, also für KI, die über Roboter in der realen Welt wahrnimmt, entscheidet und handelt. Im Clausthaler Labor stehen ein humanoider Roboter, ein autonomer Transportroboter und eine Testumgebung, die Augmented Reality mit robotischen Greifarmen verbindet. Weitere Labore entstehen in Cluj ([CORE Labs Cluj](/ubb)) und in Rostock.',
                'The aim is a distributed lab platform for embodied AI: AI that perceives, decides and acts through robots in the real world. The Clausthal lab has a humanoid robot, an autonomous transport robot and a test setup that combines augmented reality with robotic gripper arms. Further labs are being set up in Cluj ([CORE Labs Cluj](/ubb)) and Rostock.',
            ],
            [
                'Ein erstes Anwendungsfeld ist die Krankenhauslogistik im Projekt [MediCar 4.0](/industry-projects/medicar). Die Labore dienen auch der Lehre: Die Forschungsgruppen verbinden sie über gemeinsame Experimente, technische Plattformen und Lehrformate, und sie passen zum neuen Bachelorstudiengang AI Engineering an der TU Clausthal, der im Wintersemester 2026/27 startet.',
                'A first application area is hospital logistics in the [MediCar 4.0](/industry-projects/medicar) project. The labs also serve teaching: the research groups connect them through shared experiments, technical platforms and teaching formats, and they fit the new AI Engineering bachelor’s programme at TU Clausthal, which starts in the winter semester 2026/27.',
            ],
        ],
        cta: {
            heading: ['Mehr zu den CORE Labs', 'More on CORE Labs'],
            text: [
                'Laborausstattung, Demonstrationen und Projekte stehen auf der [Seite der CORE Labs](/core-robotics).',
                'Equipment, demonstrations and projects are on the [CORE Labs page](/core-robotics).',
            ],
            href: '/core-robotics',
            label: ['Zu den CORE Labs', 'See CORE Labs'],
        },
        image: '/images/news/core-labs-opening.webp',
        imageAlt: [
            'Gruppenbild zur Eröffnung der CORE Labs mit einem humanoiden Roboter im Clausthaler Labor',
            'Group photo at the CORE Labs opening with a humanoid robot in the Clausthal lab',
        ],
        imageFocus: '45% 50%',
        imageCredit: [
            'Von links: Dr. Christian Săcărea und Dr. Brigitte Breckner (Babeș-Bolyai-Universität), Prof. Joachim Deubener, Sari Abdan, David Szilagyi, Prof. Kai Kunze und Prof. Christian Bartelt (TU Clausthal). Foto: Christian Ernst, CORE',
            'From left: Dr. Christian Săcărea and Dr. Brigitte Breckner (Babeș-Bolyai University), Prof. Joachim Deubener, Sari Abdan, David Szilagyi, Prof. Kai Kunze and Prof. Christian Bartelt (TU Clausthal). Photo: Christian Ernst, CORE',
        ],
        people: ['bartelt', 'sacarea', 'ludtke', 'kai-kunze', 'szilagyi', 'sari-abdan'],
    },
    {
        slug: 'goslar-christmas-market-robot',
        // Visit at the start of the Goslar Christmas market season, late November
        // 2025; the TU Clausthal press release followed on 2 December 2025.
        date: '2025-11',
        tag: ['Robotik', 'Robotics'],
        title: [
            'Humanoider Roboter „Thorsten“ auf dem Goslarer Weihnachtsmarkt',
            'Humanoid robot “Thorsten” at the Goslar Christmas market',
        ],
        teaser: [
            'Als Nikolaus verkleidet verteilte der humanoide Roboter RO101 „Thorsten“ Geschenke auf dem Goslarer Weihnachtsmarkt: sein erster öffentlicher Auftritt und der Start des neuen Labors für kognitive Robotik.',
            'Dressed as Saint Nicholas, the humanoid robot RO101 “Thorsten” handed out gifts at the Goslar Christmas market: its first public appearance, and the start of the new lab for cognitive robotics.',
        ],
        lead: [
            'Zum Start der Weihnachtsmarktsaison war die Forschungsgruppe CORE mit ihrem humanoiden Roboter RO101 „Thorsten“ auf dem Goslarer Weihnachtsmarkt unterwegs ([Pressemitteilung der TU Clausthal](https://www.tu-clausthal.de/pressemitteilungen/pressemitteilungendetail/forschende-mit-humanoidem-kognitivem-roboter-auf-dem-weihnachtsmarkt)).',
            'At the start of the Christmas market season, the CORE research group took its humanoid robot RO101 “Thorsten” to the Goslar Christmas market ([TU Clausthal press release](https://www.tu-clausthal.de/pressemitteilungen/pressemitteilungendetail/forschende-mit-humanoidem-kognitivem-roboter-auf-dem-weihnachtsmarkt), in German).',
        ],
        body: [
            [
                'Als Nikolaus verkleidet verteilte Thorsten Geschenke, lief über das unebene Pflaster und applaudierte dem Publikum: seine ersten Begegnungen mit der Öffentlichkeit. Dabei waren Studierende der Digitalen Technologien, Austauschstudierende der Babeș-Bolyai-Universität in Cluj-Napoca und Schülerinnen und Schüler des Ratsgymnasiums Goslar, die ein Schnupperstudium an der TU Clausthal planen.',
                'Dressed as Saint Nicholas, Thorsten handed out gifts, walked across the uneven paving and applauded the crowd: his first encounters with the public. Students of Digital Technologies, exchange students from Babeș-Bolyai University in Cluj-Napoca and pupils of the Ratsgymnasium Goslar, who are planning a taster study period at TU Clausthal, came along.',
            ],
            [
                'Der Auftritt markierte den Start des neuen Labors für kognitive Robotik unter Leitung von Prof. Christian Bartelt. Dort erforscht die Gruppe Methoden, mit denen Roboter aus ihrer Umgebung und aus der Interaktion mit Menschen lernen, um sich in den Alltag einzufügen. Ende November 2025 gründete die Gruppe mit der Babeș-Bolyai-Universität außerdem die europäische Initiative [CORE Labs](/core-robotics).',
                'The appearance marked the start of the new lab for cognitive robotics led by Prof. Christian Bartelt. There the group researches methods that let robots learn from their surroundings and from interaction with people, so they can fit into everyday life. At the end of November 2025 the group also founded the European [CORE Labs](/core-robotics) initiative with Babeș-Bolyai University.',
            ],
        ],
        image: '/images/news/goslar-christmas-market.webp',
        imageAlt: [
            'Humanoider Roboter im Nikolauskostüm läuft über den Goslarer Weihnachtsmarkt',
            'Humanoid robot in a Saint Nicholas costume walking across the Goslar Christmas market',
        ],
        imageFocus: '45% 50%',
        imageCredit: ['Foto: CORE', 'Photo: CORE'],
        people: ['bartelt', 'szilagyi'],
    },
]

export const newsByDate = [...news].sort((a, b) => b.date.localeCompare(a.date))

/** How many news items the homepage shows. */
const HOMEPAGE_NEWS = 4

const featuredNews = newsByDate.filter((item) => item.featured).slice(0, HOMEPAGE_NEWS)

/** The homepage's items in order: the newest by date, then the featured ones in the last places. */
export const homepageNews = [
    ...newsByDate.filter((item) => !item.featured).slice(0, HOMEPAGE_NEWS - featuredNews.length),
    ...featuredNews,
]

export const findNews = (slug) => news.find((item) => item.slug === slug)
