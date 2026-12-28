# Working on the CORE website for a person: the steps every guide shares

For the agent. A person gave you one of the guides for a single job, such as
[a page for an AI Team Project](new-ai-team-project.md) or
[your business card](your-business-card.md). This page holds what is the same in all
of them. The guide says what to build; where the two differ, the guide wins. The rules
of the repository (`PROJECT_CONTEXT.md`, `AGENTS.md`) win over both: tell the person
when that happens.

**You lead, the person supplies the content.** They may not know Git, React or this
repository. Their part is to answer questions, hand over material and look at the
result. Ask in plain words, in the language they use with you. Ask what everything else
hangs on first and by itself. Put the rest into short groups of questions that belong
together, each with a suggestion they can simply accept. "I don't know" and "leave it
out" are fine answers.

## 1. Set up

Ask whether they have write access to <https://github.com/bartelt-lab/core>. If they
do not know, they have none.

**Without write access,** the work happens in their own copy, a fork:

1. Have them sign in to GitHub, open <https://github.com/bartelt-lab/core>, press
   **Fork**, and send you their GitHub user name. Wait for that.
2. Clone the fork, not the original:

   ```bash
   git clone https://github.com/<their-user>/core.git
   cd core
   git remote add upstream https://github.com/bartelt-lab/core.git
   ```

**With write access,** clone `bartelt-lab/core` itself. Then `origin` takes the place
of `upstream` in every command below, and no fork is needed.

The download is about 600 MB; talk about the content while it runs. If this folder
already is a copy of the repository, use it: check the remotes with `git remote -v`
and leave alone whatever is uncommitted.

Then, skipping what is there already (Git and Node.js 20 or newer are needed; install
them or walk the person through it):

```bash
npm ci
npx playwright install chromium
git config core.hooksPath .githooks
git fetch upstream
git switch --no-track -c <branch> upstream/main
```

The guide names the branch. Never commit to `main`: what reaches it is published.

## 2. Ask for the material

Make a folder for it **beside** the repository, not inside it, so that nothing is
published by accident. Tell the person where it is and what to put in. Rough is fine;
they can also type or paste. Read all of it, also the text, pictures and speaker notes
in slides, and ask only for what is still missing.

**The repository is public, and so is a fork.** Before you build, list the pictures,
diagrams and files you want to publish, and have the person confirm that they may be.
Slides often hold other people's figures, partner logos, internal numbers or names.

## 3. What holds for every text and picture

- **Invent nothing.** Every fact traces back to something the person told or gave you,
  to this repository, or to a public source that you name to them. If a part would be
  stronger with something you were not told, leave it out and ask at the end.
- **Two languages.** Everything a visitor sees or hears exists in German and English,
  also `alt` texts, `aria-label`s, buttons and words inside a drawing. In components it
  is `pick('English', 'Deutsch')`, in data files `['Deutsch', 'English']`: mind the
  order. A missing text shows as a blank. Draft the second language yourself and show
  both.
- **Words:** groups are not labs, CORE is a network of researchers, "Cognitive
  Software" stays untranslated (`AGENTS.md`). The AI Team Projects are
  "AI-Team-Projekte" in German, as in the menu.
- **Pictures** are WebP, about 1200 px wide, under `public/`, named in lower case with
  hyphens, and referenced with `assetUrl()`. Convert them with `sharp` from
  `node_modules`, only the person's files; `npm run optimize-images` goes through all of
  `public/`. Never commit an original phone photo: it
  records where it was taken. No stock photos and no AI-generated pictures.
- **Video** has rules that the build enforces: read
  [video-workflow.md](video-workflow.md) first. YouTube only through
  `youtube-nocookie.com`.
- **Nothing else from other servers:** no Google Fonts, no scripts, no linked pictures.
- **Change only what the job needs,** and nobody else's content. If something else
  looks wrong, tell the person instead.

## 4. Check

```bash
npm run lint
npm run build      # on Windows: npm run build:fast, and say so in the pull request
npm run dev
```

The first two must pass. Then open what you changed at the address the third prints:

- in English and in German, reading the German from top to bottom for blanks;
- in light and in dark mode;
- at 375 px and at desktop width, with nothing overflowing sideways.

The switches for language and dark mode float at the bottom left. Scroll through the
page and see that they cover no text. In a script, set `core-language` to `DE` (capital
letters) and `core-theme` to `dark` in `localStorage`, and make sure that the page
really is German: `<html lang>` says `de`.

If you cannot open a browser, say so. Do not report a check you did not do.

## 5. Stop and show

Commit on the branch: one topic, the first line as an instruction ("Add the FastMile
project page"), no "generated by" or co-author lines from AI tools. Add the files by
name, not with `git add -A`. Show the person the name and email address that Git puts
into the commit: both become public with it.

Then stop. **Do not push yet.** Tell the person:

- the local address where they can look at it;
- what you changed, in plain words;
- what you were unsure about, and the source of everything you looked up;
- what you left out because you were not told.

Ask them to check what only they can judge: that every sentence is true, that both
languages read well, that the people and partners shown agreed, and that nothing is
confidential. From the push on, anyone can read it, even before the review.

## 6. Open the pull request, once they say so

1. Push the branch: `git push -u origin <branch>`.
2. Open a pull request to `bartelt-lab/core`, branch `main`. From a fork, with the
   GitHub CLI if it is installed and signed in:
   `gh pr create --repo bartelt-lab/core --base main --head <their-user>:<branch>`.
   Otherwise give them this link:
   `https://github.com/bartelt-lab/core/compare/main...<their-user>:<branch>?expand=1`
3. Fill in `.github/pull_request_template.md` as its description. Tick only what was
   really checked. Leave "Allow edits by maintainers" on.
4. Give them the link. **Do not merge it:** the CORE team reviews and merges, and
   merging publishes.

If the review asks for changes, commit them to the same branch and push again. Do not
open a second pull request.
