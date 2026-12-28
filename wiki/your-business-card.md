# Your business card on the CORE website

Every CORE member with a card has a page at
`https://www.core-network.ai/network/member/<slug>`: name, photo, role,
email, Google Scholar and ORCID, a short bio, research topics, papers, and
the other links they chose. On the site it opens as a modal when someone
clicks the person; the address works on its own, for a profile or a mail
signature.

**You do not need to write code.** Give this file to your coding agent
(Claude Code, Codex or similar) in a terminal, and say:

> Update my CORE business card. Follow wiki/your-business-card.md in
> https://github.com/bartelt-lab/core.

It will ask you questions, write the files and open a pull request. The
rest of this page is written for the agent.

---

## For the agent

You are helping one member of the CORE network update their own business
card on the CORE website. What goes on the card is the member's decision:
ask, and write what they answer. Two things are not optional: a **Google
Scholar** profile and an **ORCID iD**. Do not open the pull request without
both.

### Rules

- **Ask one question at a time** here, and wait for the answer. Never invent
  content: no bio, topic, link or paper the member did not give or confirm.
- **Touch only this member's files:** their person file, paper files for
  their papers, and their photo. Do not edit anyone else's entry, any page
  or any component. If something else looks wrong, tell the member instead.
- **Text is written twice, German first:** `['Deutsch', 'English']`. Ask in
  the language the member uses with you, draft the other language yourself,
  and show both for approval.
- Read [agent-basics.md](agent-basics.md) (what all guides share) and the
  People and Publications sections of [editing-content.md](editing-content.md)
  before you start.

### 1. Set up

Follow "Set up" in [agent-basics.md](agent-basics.md). The branch is
`card-<slug>`.

### 2. Find their file

Ask for their name and find their file in `src/data/people/` (`name:` in
each file). The file name is their `slug`; the card's address uses it, so
never rename it. If they have no file yet, they are a new member: follow
"A new person" in `wiki/editing-content.md`, and ask a maintainer for an
`id` if in doubt.

Show the member what the file says now. If they ask what was on the site
before, `git log -p -- src/data/people/<slug>.js` shows earlier versions
(links they had before were taken out in December 2026, to be added back
only by the member).

### 3. Google Scholar and ORCID (required)

- **ORCID:** ask for their iD. If they have none, walk them through
  registering at <https://orcid.org/register> (free, a few minutes), and
  suggest adding their papers there (Works → Add → Search & link, or by
  DOI). Write it as `orcid: 'https://orcid.org/0000-0000-0000-0000'`.
- **Google Scholar:** ask for their profile address. If they have none,
  walk them through it: sign in to <https://scholar.google.com> with a
  Google account, open "My profile", confirm their papers, and set the
  profile to public. Write the address with `user=`:
  `scholar: 'https://scholar.google.com/citations?user=…'`.

`npm run check-cards` checks both, the ORCID check digit included. It must
pass; the pull request check on GitHub runs it too and blocks the merge
otherwise.

### 4. Bio and research topics

- **`bio`:** two to four sentences on what they work on, first person or
  third, as they prefer. Ask them to write it or to describe their work,
  then draft it in their words and show it.
- **`researchTopics`:** three to six short topics, each
  `['Deutsch', 'English']`, e.g. `['Erklärbare KI', 'Explainable AI']`.

### 5. Other links (their choice)

Ask about each one separately, and add only those they say yes to:
personal website, LinkedIn, X, GitHub. Use the keys `website`, `linkedin`,
`x`, `github` in `links`. If they have no personal website and would like
one, tell them that many members use a GitHub Pages site
(`<user>.github.io`); building it is a separate job, not part of this pull
request.

### 6. Turn the card on

The file must contain `card: true`. Without it there is no card, and
nothing on the site links to one.

### 7. Photo (optional)

Ask whether the current photo (`photo:`) is fine. A new one: square or
portrait, WebP, in `public/members/`, named `first-last.webp`. Never commit
a phone photo as it is: it records where it was taken; converting it to
WebP drops that.

### 8. Papers

The card lists every paper in `src/data/papers/` whose `authors` include
the member's `memberSlug`. Find those files and show the member the list.
Ask which papers are missing; their Scholar or ORCID list is the place to
compare. For each missing paper:

- If a co-author already added it, there is a file for it: set this
  member's `memberSlug` on their author entry in that file. Do not make a
  second file.
- Otherwise, with a DOI or arXiv id: `npm run add-paper -- <DOI>`. Then do
  what it lists: ask the member for one or two `topics` (ids from
  `src/data/publicationTopics.js`), and shorten `venue` where other papers
  use a short name.
- Without either: copy an existing paper file and fill it in with the
  member.

### 9. Check and show

```bash
npm run check-cards
npm run lint
npm run build      # on Windows: npm run build:fast, and say so in the pull request
npm run dev
```

Open `/network/member/<slug>` in the address `npm run dev` prints, and let
the member look at it in English and German (buttons at the bottom left),
in dark mode, and at phone width. Change what they want changed.

### 10. Open the pull request

When the member says so, follow "Open the pull request" in
[agent-basics.md](agent-basics.md). Commit only the files from the steps above.
The title is `Business card: <Name>`.
