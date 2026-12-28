# Editing content

How to change what the site says: people, papers, news, contacts, positions.
Each section names the one file to edit and what to write there. No knowledge
of React is needed for most of it.

Two things hold everywhere:

- **Text comes in pairs, German first:** `['Deutscher Text', 'English text']`.
  The site shows the one that matches the language button. If a text is the
  same in both, write it twice.
- **A path to a picture starts with `/` and names a file under `public/`:**
  `/members/jane-doe.webp` is `public/members/jane-doe.webp`.

When you are done, see [Check and publish](#check-and-publish) at the end.

## People

Every person is one file: `src/data/people/<slug>.js`. Those files are the
only place people are described; `src/data/team.js` gathers them, and the team
grid on the network home page, the group pages, the contact cards and each
person's business card all read them.

**Your own card:** hand [your-business-card.md](your-business-card.md) to
your coding agent. It asks you for what goes on the card, writes your file
and your papers, and opens the pull request. By hand: edit your own file and
nothing else, then open a pull request. Your papers are not in this file; see
[Publications](#publications).

**A new person:** create `src/data/people/<slug>.js`, then add one line for it
to `src/data/people/index.js`, in the group where they belong:

```js
import { institutions } from '../institutions.js'

export default {
  id: 27,                      // a number no other member has: search src/data/people first
  name: 'Jane Doe',
  slug: 'doe',                 // short, lower case, unique; links use it, so never rename it later
  card: true,                  // the business card; leave it out and there is none
  prefix: 'Dr.',               // optional: 'Prof. Dr.', 'Dr.', 'Dr. Ing.'
  title: 'PhD Student',        // shown as the role; German labels in src/data/titles.js
  roleCategory: 'phd_student', // see the list below
  affiliations: [
    { institution: institutions.TUC, department: 'Institute for Software and Systems Engineering' },
  ],
  photo: '/members/jane-doe.webp',   // or leave it out: a placeholder is shown
  bio: [                       // a few sentences about your work, German first; or null
    'Promoviert zu …',
    'PhD student working on …',
  ],
  researchTopics: [            // a few short topics, each German first; or []
    ['Erklärbare KI', 'Explainable AI'],
  ],
  email: 'jane.doe@tu-clausthal.de', // or ''
  links: {
    scholar: 'https://scholar.google.com/citations?user=…',  // required with card: true
    orcid: 'https://orcid.org/0000-0000-0000-0000',          // required with card: true
    website: '…', linkedin: '…', x: '…', github: '…',       // each optional: only what the person chose
  },
}
```

**The business card.** A person whose file has `card: true` has one at
`/network/member/<slug>`. Clicked on the site it opens as a modal over the
page; opened from outside, it is a page of its own, so the address can go on
a profile or in a mail signature. It shows the fields above and every paper
the person co-wrote. An empty `bio` or `researchTopics` reads "TBD" on the
card; a person without papers on file gets their Scholar link there instead.

- **Without `card: true` there is no card:** no page, nothing links to one,
  and the person's links show beside their name in the team grid and on
  their group's page instead. New people start without. As of 2026-12-21
  the card is on for Kolthoff, Brinkmann, Szilagyi, Knab, Grams, Zenkner,
  Sesterhenn, Birsan, Herre and Koenig.
- **A card must link Google Scholar and ORCID.** `npm run check-cards`
  checks every person file a branch adds or changes, and the pull request
  check on GitHub runs it, so a card without both cannot be merged.
  `npm run check-cards -- --all` shows every card that still lacks them.
- **Other links are the person's own choice.** In December 2026 the website,
  LinkedIn, X and GitHub links on file for the card holders were taken out
  (Git keeps them); a link is back once its owner adds it in their own pull
  request. The site does not check or second-guess what a member writes on
  their card.

- **`roleCategory`** is one of `professor`, `assistant_professor`, `lecturer`,
  `postdoc`, `phd_student`, `research_assistant`, `support_staff`,
  `network_member`. It decides the group a person is listed under. Research
  assistants and support staff appear on their group's page but not in the
  network's team grid.
- **The order of `src/data/people/index.js` is the order on the site.** Add
  `external: true` to move someone to the end of their role group.
- **Institutions** are defined in `src/data/institutions.js` (`TUC`, `UBB`,
  `ROSTOCK`, …). A person can have two affiliations.
- **Photo:** square or portrait, as WebP, in `public/members/`, named
  `first-last.webp`.
- **An email set here shows everywhere that person appears,** as a mail icon in
  the team grid, on the business card and written out on contact cards. Only
  add an address the person wants public.
- **Links appear on the business card only.** Person cards elsewhere on the
  site link to the email address and the business card, nothing else.

To remove someone, delete their file and its line in `people/index.js`, then
search `src/` for their `slug`: contact cards, news items and `memberSlug` in
the paper files may name it.

## Publications

Every paper is one file: `src/data/papers/<id>.json`, stored once with all
its authors. Nothing else: the publication list, the CORE Labs carousel, the
group pages, the home page and the business cards all read them, through
`src/data/publications.js`.

**Add a paper from its DOI** (or arXiv id):

```bash
npm run add-paper -- 10.1109/ICTAI62512.2024.00067
npm run add-paper -- arXiv:2509.20899
```

It asks doi.org for the paper's record and writes the file with title,
authors, venue, year, date, type, status and link. Authors who are members
get their `memberSlug`. It then lists what is left to you: `topics`, a short
`venue` name where the list uses one, and anything the record lacked. Read
the file before you commit it. Add `--dry-run` to see the entry without
writing it. A paper without a DOI: copy any file in `src/data/papers`, rename
it to the new id and fill it in.

A paper by two members is still one file: it appears on both cards.

```jsonc
{
  "id": "doe2026example",           // unique; also the file name for its PDF page image
  "title": "…",
  "authors": [
    { "name": "Doe, Jane", "memberSlug": "doe" },      // memberSlug: their slug in src/data/people, or null
    { "name": "Smith, A.", "memberSlug": null }
  ],
  "venue": "Proceedings of the 2026 CHI Conference on Human Factors in Computing Systems",
  "year": 2026,
  "date": "2026-04",                 // sorts the list, newest first
  "type": "Conference",              // Conference | Journal | Workshop | Preprint | Thesis
  "status": "Published",             // Published | Accepted | Preprint
  "url": "https://doi.org/…",        // or ""
  "code": null,                      // or a link
  "image": null,                     // or "/papers/<file>.webp": a figure, see below
  "abstract": null,                  // or one or two sentences
  "topics": ["robotics"]             // one or two topic ids, see below
}
```

### The picture beside a paper

A paper shows, in this order of preference:

1. **`image`: a figure from the paper,** shown whole. Save it as WebP in
   `public/papers/` and write the path in `image`. Wide diagrams come out
   small in the slot; a figure that is closer to square reads better.
2. **`page`: the first page of the PDF.** Do not write this field by hand. Put
   the PDF in a folder, named `<id>.pdf`, and run
   `node scripts/paper-pages.mjs <folder>`. It writes the image and the field.
   It needs `pdftoppm` (part of Poppler or MiKTeX) on the PATH.
3. **Neither: a green cover with the venue's short name** ("CHI", "UbiComp").
   The short names are rules in `src/data/venueShortNames.js`. A venue without
   a rule shows its publication type ("Journal") instead, so add a rule for a
   new venue. Only add a name the venue uses for itself.

[paper-pdfs-needed.md](paper-pdfs-needed.md) lists the papers that still have
neither a figure nor a first page.

### Topics

`topics` holds one or two ids from `src/data/publicationTopics.js`: `xai`,
`llm`, `ml`, `tabular`, `robotics`, `wearables`, `xr`, `health`, `design`. They drive the
topic filter on `/publications`.

**A paper tagged `robotics` also appears on the CORE Labs page.** That is the
only switch for it: to put a paper on `/core-robotics`, give it that topic; to take
it off, remove the topic.

The topic list and most assignments were drafted from the titles in November
2026 and have not been checked by the authors. Fix wrong ones as you find them.

### The paper list on CORE Tab

`/core-tab` lists every paper with the topic `tabular`, newest first. What its
row says (the question it answers, its short name, its line of work) is in
`src/data/coreTabPapers.js`; a paper without an entry is listed by its title.
The small drawing beside it is in `components/coretab-hub/PaperThumb.jsx`.

A click on a paper opens a window over the page with its preview (next
section), or with its abstract if it has none. A paper with a preview has a
"Watch" button and a small drawing that moves in a loop. A mouse that rests on
such a paper for three seconds opens it too; the button fills up meanwhile, and
moving away stops it (`useRestToOpen.js`). A shorter wait without that sign was
tried and annoyed people. To make a drawing move, give its parts one of the
`thumb-*` classes at the end of `src/index.css`.

The paper that the blog post beside the list is about (`paper` in
`blogPosts.js`) leads to the post instead. Where it is the first of the list,
its row and the post are drawn as one dark piece. "How it was built" under the opening table scrolls
there and lights it up.

### Previews that explain a paper on CORE Tab

On `/core-tab` a paper can have a preview, shown in the window of that paper: a
short animation of its main idea, then one control to try it. `components/coretab/PaperPreview.jsx` shows the
preview of any paper listed in `visuals.js`; it is complete in itself (title,
authors, type, venue, year, link) and fits the width it gets.

The PhD thesis (`marton2026thesis`) has none on purpose: GradTree and GRANDE
already show its idea. Decided 2026-12.

To add one, write a component in its own file beside the others and list it in
`visuals.js` with its idea in one sentence and its rough height.

- **Give it a layout of its own.** With many on one page a shared layout gets
  dull. Take what every preview needs from `parts.jsx` (which paper it is,
  playback and speed, captions) and arrange it freely.
- **It fits one screen on a laptop,** from 1280 x 600 px of window upwards and
  in both languages. Take the height there is from `useRoom.js` and size the
  picture by it. Long explanations go behind "More about the data"
  (`DataNote`). Nothing sticks or moves along while the visitor scrolls.
- **Derive every movement from `story.progress`** (`useStory.js`), so that
  pause, speed, replay and reduced motion work, and call `story.finish()` when
  the visitor uses the control. Something must move from the first moment.
- **Keep it light.** The file is fetched only when the visitor comes near it,
  and only one preview plays at a time. Put parts that rest in `memo`, so that
  they are not drawn again with every frame. The static page holds the text only.
- **A first page of the PDF** can stand in the preview; see above for how to
  make it.

A preview speaks for the authors. Read the whole paper first, not the abstract;
have a second person who has also read it check every sentence, number and
movement; and ask an author before it goes live. Say in a note what comes from
the paper and what is a made-up example.

### The survey on CORE Tab

The family tree of tabular foundation models comes from the records of
tfm-survey.org. When the survey has new models, run

```
node scripts/survey-tree.mjs
```

and look at the page. It writes `src/data/tfmFamily.json`; the headline ("49 of
53 …") is counted from that file. The companies to pick from are in
`components/coretab-hub/SurveyTree.jsx`.

### Which group a paper belongs to

The "TUC" / "UBB" / "Rostock" badge and the institution filter come from the
authors: an author with a `memberSlug` counts for the institutions that member
has in their file in `src/data/people`. Two ways to override that:

- for one author of one paper, add `"institution": "UBB"` to that author's
  entry;
- for the whole paper, add `"institutions": ["UBB"]` to the paper.

One person has a fixed default: David Szilagyi is affiliated with both
TU Clausthal and Babeș-Bolyai, and his papers count for TU Clausthal unless
the paper says otherwise (`memberInstitutionDefaults` in
`components/publications/PublicationsSection.jsx`).

## News

File: `src/data/news.js`. Each item gets its own page at `/news/<slug>`, and
the network home page shows four: the newest, then any `featured` ones.

```js
{
  slug: 'my-news-item',            // the address; never change it once published
  date: '2026-11',                 // year and month
  tag: ['Publikationen', 'Publications'],
  title: ['…', '…'],
  teaser: ['…', '…'],              // the short text on cards
  lead: ['…', '…'],                // the first paragraph of the article
  body: [                          // further paragraphs
    ['…', '…'],
  ],
  image: '/images/news/….webp',
  imageAlt: ['…', '…'],            // what the picture shows, for screen readers
},
```

- **Links inside text** are written `[label](address)`. An address starting
  with `/` stays on the site; anything else opens in a new tab.
- **Headline style for an accepted paper:** "Our paper … has been accepted at
  …".
- **Optional fields:** `featured: true` (stays on the home page, in the last
  of its four places, when newer items would push it off), `imageFit: 'figure'`
  (a paper figure, shown whole) or `'contain'` (a logo, shown whole with air),
  `imageFocus`, `imageCredit`, `logo`, `cta`, `people` (slugs from `src/data/people`).
  The comment at the top of the file explains each.

## Blog posts

A blog post is a page of its own, for an article with figures or interactive
parts that a news item cannot hold. A new one needs three things:

1. the page, in `src/pages/blog/<Name>.jsx`, with its text in both languages;
2. an entry in `src/data/blogPosts.js`, which also makes the entry in
   `routes.js`. The comment at the top of the file explains the fields;
3. a `<Route>` for its address in `src/App.jsx`.

**A new post does not appear on `/core-tab` by itself.** The post beside the
papers is fixed to CoreWSP in `pages/CoreTab.jsx`, by decision (2026-12): how a
second one is shown will be decided when there is one. Three things there belong
to CoreWSP and would need a new home or a counterpart: the chart
(`components/coretab-hub/BlogChart.jsx`), the link "How it was built" under the
opening table, and the row of its paper, which is joined to the post.

Parts used by one post only go in `src/components/blog/<post>/`, its pictures
in `public/images/blog/<post>/`.

## Contacts and positions

| What | Where |
|---|---|
| Who to write to for a PhD or a club at a group, on the network's Join Us page | `GROUPS` in `src/pages/tuc/JoinUs.jsx`: each group's `contacts` names a member by slug |
| The PhD position and student assistant jobs in Goslar | `PHD`, `HIWI` and `APPLY` in the same file; shown on `/join-us/tuc` |
| The contacts on the CORE Cluj page | `contacts` in `src/pages/ubb/Home.jsx` |
| The Robotics Club text and photo | `club` in the same file |
| The TU Clausthal group's address, email and research text | `src/pages/tuc/home/content.js` |
| The operations contact on CORE Labs | `OPERATIONS_CONTACT_ID` in `src/pages/CoreLabs.jsx` |
| The operator in the Impressum | `src/data/legal.js` |

A contact is a person from `src/data/people`: the name, photo and email come
from their file. Change an email there, not on the page.

**A position belongs to a group.** Do not put Goslar's positions on the
network's Join Us page, and do not list someone under a group they are not a
member of ([site-structure.md](site-structure.md)).

## Projects

| What | Where |
|---|---|
| Industry and funded projects (`/industry-projects`) | `src/data/industryProjects.js` |
| Student projects (`/ai-team-projects`) | `activeProjects`, `upcomingProjects` (start next semester) and `archiveProjects` in `src/pages/tuc/AiTeamProjects.jsx`; each project page is `src/pages/tuc/projects/<Name>Project.jsx` |
| Lab demonstrations on CORE Labs | `src/data/demonstrations.js` |

A new project page is a new address: it needs a `<Route>` in `App.jsx` and an
entry in `routes.js` ([routing-and-seo.md](routing-and-seo.md)).

## Pictures and video

- **Pictures:** WebP, under `public/`. Anything larger than about 250 KB
  should be converted: `npm run optimize-images`. Loading rules are in
  [assets.md](assets.md).
- **Phone photos carry the place they were taken.** Convert them to WebP
  (which drops that) and do not upload the original.
- **A third party's logo or branding in a photo** (a partner's sign in a lab)
  is that partner's call. Ask before publishing.
- **Video has strict rules that the build enforces.** A clip without an entry
  and a description in `src/data/videos.js` stops the build. Read
  [video.md](video.md) first and follow [video-workflow.md](video-workflow.md).
- **YouTube** is embedded through `youtube-nocookie.com` only
  ([legal-pages.md](legal-pages.md)).

## Hiding something without deleting it

`src/config/features.js` holds switches for parts of the site that are turned
off but kept: the contributor avatars on project cards and the student
testimonials. Each has a comment saying what it hides and what else to change
when turning it back on. Set the value and rebuild.

## Check and publish

1. Look at your change: `npm run dev`, then open the address it prints. Check
   the page in German and in dark mode as well (the buttons at the bottom
   left).
2. `npm run lint` must pass.
3. `npm run build` must pass. It takes about a minute and needs a browser for
   the last step (`npx playwright install chromium`, once). On Windows the
   first step, the video check, currently fails for a reason unrelated to your
   change ([open-issues.md](open-issues.md)); `npm run build:fast` then at
   least proves the site compiles.
4. Commit on a branch. **Pushing to `main` publishes the site,** so do not push
   there directly; open a pull request or ask.
