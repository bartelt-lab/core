# A page for a new AI Team Project

Every AI Team Project can have a page on
<https://www.core-network.ai/ai-team-projects>: what the project is about, what
students build, and what makes it interesting. Have it ready before the semester
starts, so that students can read it when they choose a project.

**You do not need to write code.** Give your coding agent (Claude Code, Codex or
similar) this sentence:

> Make a page for my AI Team Project on the CORE website. Follow
> wiki/new-ai-team-project.md in https://github.com/bartelt-lab/core.

**Have ready,** as far as it exists: the project pitch or slides, notes, diagrams,
photos or screenshots, and an idea of what is still open. A short description you type
is enough to start. The agent asks for the rest, builds the page, shows it to you, and
opens a pull request when you say so. The CORE team reviews and publishes it.

The rest of this page is for the agent.

---

## For the agent

The person supervises the project. Follow [agent-basics.md](agent-basics.md) for
everything around the page: setup, material, languages, pictures, checks, showing it,
the pull request. The branch is `add-<slug>`, the slug a short name in lower case with
hyphens. Here is what is special to this job.

### Ask

After you have read the material, ask only for what is missing:

- **What exists already? Always ask this.** The project is upcoming, so the page
  describes a plan. Is there a prototype, data, hardware?
- What it does, the research question, and what students build.
- Methods and tools, hardware, partners, timeline, what students need to know before.
- What makes it interesting.

### Read

- `AGENTS.md`, [routing-and-seo.md](routing-and-seo.md) ("Adding a page") and
  [dark-mode.md](dark-mode.md) ("Rules when writing new UI").
- `src/pages/tuc/projects/TempoProject.jsx`: a page on the shared `ProjectLayout`.
- `src/pages/tuc/projects/FastMileProject.jsx`: a page with its own markup, for a
  project that had no pictures yet.

Read the two pages for the conventions. Do not copy the order of their sections.

### Build

1. **The page:** `src/pages/tuc/projects/<Name>Project.jsx`. Without `ProjectLayout` it
   needs its own link back to `/ai-team-projects` and room at the top for the floating
   menu (`pt-24 md:pt-28`, as in `FastMileProject.jsx`).
2. **The route** in `src/App.jsx`, inside `CoreShell`, at `/ai-team-projects/<slug>`,
   lazy-loaded like its neighbours.
3. **The entry in `src/routes.js`,** next to the other projects: `path`, `source`,
   `title`, `description`. Without it the page has no title of its own and stays out of
   the sitemap. The title is `<Project name> | AI Team Projects`; the part before the
   `|` is also the link on the other project pages.
4. **The card:** a new object at the end of `upcomingProjects`, not `activeProjects`,
   in `src/pages/tuc/AiTeamProjects.jsx`, with the same fields as the entry there. Its
   description is cut after two lines, so the main thing comes first. The badge "Coming
   next semester" appears by itself.
5. **The number of project pages** in `AGENTS.md` ("+ N project pages"), one higher.

A PDF for download only if the person wants one: `pdfUrl` on the card, the file in
`public/documents/project-descriptions/`. Never publish a slide deck without asking.
Nobody else's project is changed, moved or removed.

### Its own structure

Do not reuse the section order of an existing project page. Two pages from the same
template read like factory output and make both projects look like filler.

Take the structure from what makes **this** project interesting. What does a reader
need in order to understand it? Order the page by that. A hard measurement problem
asks for another page than a system with many parts, or a dataset.

Vary the form too: prose, a small table, a labelled list, numbered steps, a diagram.
Choose for each section.

### Planned is not finished

"The system estimates X" and "students will build a system that estimates X" are very
different promises to a student. Nothing is described as if it existed, unless the
person said that it does.

Do not invent what students need to know, the size of the team, funding, dates,
partners, hardware, accuracy or results. A short honest page beats a padded one.

### Pictures

- Under `public/images/projects/<slug>/`.
- Redraw a diagram from slides in HTML or SVG where you can: its labels then exist in
  both languages and stay readable on a phone. Everything in it has to come from the
  person.
- **No pictures?** Build the page without. The card then takes
  `assetUrl("/logos/core/light-background/core.svg")`, as FastMile does; a card without
  `image` shows a broken picture. At the end, say which pictures would earn their place
  and what each should show.

### Look

- Tailwind only, and what is there already: `rounded-2xl` and `rounded-3xl` cards,
  `border-slate-200`, `text-slate-*` for text, `text-primary-*` for accents,
  `text-[11px] font-bold uppercase tracking-[0.18em]` for the small line above a
  heading. Icons from `react-icons`.
- A colour written as a number (`bg-[#f7fafc]`, a gradient with `rgba()`) does not
  change in dark mode and needs a `dark:` version. Some older project pages miss this:
  do not copy their gradients unchecked.
- No `text-slate-400` on a light background; `text-slate-500` or darker.
- Links inside the site are `<Link to="/…">`.
- Nothing starts from `opacity: 0`: the prerendered page would show blank blocks.
- A wide diagram shrinks on a phone until nobody can read it. Build it in HTML, so that
  it becomes a column, or let it scroll sideways with a minimum width
  (`DiagramScroller` in `TempoProject.jsx`). No text under 11 px at 375 px width.

### Related work

If another project or lab page is really related (same hardware, same method, a
predecessor), link to it and say what the two share. If none is, leave it out.

### Check as well

The card on `/ai-team-projects` opens the page, and the page links back. When you show
it, ask in particular whether anything planned reads as finished.
