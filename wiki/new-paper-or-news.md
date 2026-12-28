# A paper or a news item

**A paper** shows up on <https://www.core-network.ai/publications> and on the business
cards of its authors. **A news item** gets its own page and, while it is new, a place on
the home page. An accepted paper can have both.

**You do not need to write code.** Give your coding agent (Claude Code, Codex or
similar) one of these sentences:

> Add my paper to the CORE website. Follow wiki/new-paper-or-news.md in
> https://github.com/bartelt-lab/core.

> Add a news item to the CORE website. Follow wiki/new-paper-or-news.md in
> https://github.com/bartelt-lab/core.

**Have ready,** for a paper: its DOI or arXiv number, and the PDF or one figure if you
want a picture. For news: what happened, when, who was involved, a link, and one picture
that may be public.

The rest of this page is for the agent.

---

## For the agent

Follow [agent-basics.md](agent-basics.md) for setup, languages, checks, showing it and
the pull request. The fields and rules are in [editing-content.md](editing-content.md),
under "Publications" and "News": read the section you need. One pull request holds one
paper or one news item, or a paper together with the news about it.

### A paper

1. Ask for the DOI or arXiv number, and look in `src/data/papers` whether a co-author
   has added it already. If so, only set the `memberSlug` that is missing.
2. `npm run add-paper -- <DOI>`, then do what it lists. Without a DOI, copy the file of
   another paper and fill it in with the person.
3. Compare title, authors and their order, venue and year with the PDF. The record can
   be incomplete or wrong.
4. Ask for one or two topics from `src/data/publicationTopics.js`. Two of them put the
   paper on another page as well: `robotics` on `/core-robotics`, `tabular` on
   `/core-tab`. Say so before you choose one.
5. Ask which picture they want: a figure, the first page of the PDF, or none. For the
   first page, prefer the authors' own version of the PDF to the publisher's.
6. Branch: `add-paper-<short name>`.

### A news item

1. Ask what happened and why it matters to someone outside. Then draft headline, teaser
   and text, short and sober, and show both languages.
2. A headline about a paper reads "Our paper … has been accepted at …".
3. The item goes into `src/data/news.js`. Its `slug` is its address: choose it with care,
   it never changes once it is online.
4. Describe the picture in `imageAlt`: what it shows, for someone who cannot see it. Ask
   whether the people in it agreed.
5. Branch: `news-<short name>`. Check the item's page `/news/<slug>`, `/news` and the
   home page.
