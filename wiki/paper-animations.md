# Animations that explain a paper

A paper on `/core-tab` can have an animation: ten to forty seconds that show its
main idea, then one control to try it. It opens in a window over the page when a
visitor picks the paper from the list. A paper that is not about tables can have one
on a page of its own. This page is what you, or your agent, need
to know to build one; [new-paper-animation.md](new-paper-animation.md) is the way in for
a person who wants one. The two briefs at the end are ready to paste.

An animation speaks for the authors in public. That it is true matters more than
that it is beautiful, and most of the rules below come from that.

The PhD thesis (`marton2026thesis`) has none on purpose: GradTree and GRANDE
already show its idea. Decided 2026-12.

## Order of work

1. **Read the whole paper:** every page, every table, the appendix, and each
   figure as an image. The abstract is not enough. Take the version the site
   links to; if there is a newer one, note where they differ.
2. **Write a claim list before drawing anything.** The main contribution in your
   own words. Every claim the animation might make, with page and a short exact
   quote. The conditions and limits the paper states. What a careless picture
   would get wrong.
3. **Decide on the picture.** One idea, the main contribution, not a side point.
4. **Build it,** then run the check (below) and look at the captures.
5. **Have it reviewed by someone who did not build it:** a person or a fresh
   agent that reads the whole paper first, then checks every sentence, number and
   movement and works the numbers out again by its own method.
6. **Fix what the review found,** and check any wording the reviewer proposes
   against the paper too.
7. **Write the proof file** `wiki/paper-animations/<paper id>.md`: which page
   supports which sentence, number and movement, and what is computed or made up.
   Write it from the final texts, and change it whenever a text changes.
8. **Ask an author** before it goes live.

This repository is public. Doubts about a paper, and places where its numbers do
not agree with each other, go to its authors directly, not into a file here. If the
picture needs one of these numbers, take the ones that are counted the same way,
name their table or run on screen, and write in the proof file which you took.

## What must be true

- **Claim no more than the paper does.** No superlatives, no "always". Keep every
  condition whose absence would mislead: "among the models tested", "on average",
  "on datasets with two classes".
- **Compute what is shown, do not choreograph it.** If a model learns or fails on
  screen, a script really trained it. Keep that script in `scripts/`, let it write
  the data file, and list it in `AGENTS.md`.
- **Say on screen what is made up and what is real.** Real numbers name their
  table or figure.
- **Say on screen when you picked something** because it shows the effect: an
  example, a selection of rows, the moment a run is stopped. Never call a picked
  example typical.
- **Say whether mistakes are counted on training data or on new data.**
- **Show the weak side in the story itself,** not behind a click: runs that fail,
  datasets where the older method wins, the limits the authors name.
- **Be fair to the other side.** It gets equal means, and the picture shows what
  it does well.
- **Compare like with like.** Numbers from different counts do not stand side by
  side.
- **Test the claims you add yourself,** such as "a linear model does better here",
  with a script.
- **Check every plain word against the paper's definition,** and every technical
  word for what it means in everyday life ("leak" sounds like a burglary).
- **What a movement suggests must be true as well.** A line that glides, a dot
  that crosses over and a bar that grows each make a claim. Steps that jump in
  reality jump on screen.
- **Redraw figures,** do not copy them.

## What it must be like

- **It explains itself in ten seconds** to someone who is curious but not from the
  field. One sentence with the idea, one caption at a time, labels, one or two
  lines of note. The rest goes behind "More about the data". Every specialist word
  is explained or avoided.
- **It reads as a research paper:** type, venue, year, title, all authors, link.
- **It has a layout of its own.** Open the others first and compose something
  clearly different. Only the building blocks are shared.
- **It fits one laptop screen,** whole, in every state and in both languages, from
  a window of 1280 x 600 px up. That leaves about 530 px of height. Between 1024 and
  1279 px wide it may scroll a little. Below 1024 px it may stack and be taller, and
  it works down to 320 px. On a phone the moving part stands near the top, since it
  starts when 40 % of it is visible.
- **Something moves from the first moment** (within 0.3 s), and nothing rests for
  more than a second during the first five.
- **All cases play by themselves.** Whoever only watches has seen everything,
  including a failure early on. The control repeats a case or lets one explore;
  it is not needed to understand.
- **The paper's real result can be read within about 3 s,** even if the story comes
  to it later. A fixed line for it, apart from the numbers that count, does that.
- **Numbers count along** while something runs, neutral at first, coloured when
  final.
- **Whatever stays the same says why,** when the thing beside it changes.
- **Captions can be read:** 15 to 20 characters per second in both languages,
  about 60 characters in 3 s. Each names the thing that is moving right now. If one
  is too fast, shorten it before you lengthen the story.
- **The height never changes** while it plays or when the control is used.
- **Nothing sticks or moves along** while the visitor scrolls.
- **The last picture explains the idea by itself.** It is also all that people see
  who have asked their system for less motion. `Captions` then lists all captions at
  once; where that does not fit, show a summary of two or three sentences instead
  (`SUMMARY` in `UnreflectedVisual.jsx`).
- **It is light:** under about 10 KB gzipped with its data, fetched only when it is
  needed, no new dependencies, nothing loaded from other sites.

## The code

Everything is in `src/components/coretab/`. Copy the structure from an existing
animation, not the look.

| File | What it gives you |
|---|---|
| `visuals.js` | the list of animations: idea, height, file. Add yours here |
| `PaperPreview.jsx` | loads the file when it is needed, shows the text until then |
| `parts.jsx` | `PaperMeta`, `PaperAuthors`, `PaperLink`, `PaperPage`; `Playback` (play, pause, speed); `Captions`; `DataNote` |
| `useStory.js` | the clock: starts on screen, pause, speed, one at a time, less motion |
| `useRoom.js` | the height of the window less 100 px, and changes with it. On wide screens, take off what your header and notes need and give the picture the rest |

`components/coretab-hub/PaperWindow.jsx` is the window around it. Do not edit the
shared files for one paper.

To add one:

1. The paper needs its file in `src/data/papers` with the topic `tabular` and an
   entry in `src/data/coreTabPapers.js` ([editing-content.md](editing-content.md)).
   Its `name` there must not be part of another paper's row. A paper that is not
   about tables does not go there; see the next section.
2. Write `src/components/coretab/<Name>Visual.jsx`. It gets `paper` and `idea`.
   Data goes in a file beside it that starts with the same name.
3. List it in `visuals.js`: `idea` in one sentence of about 14 words,
   [German, English], and `height`, about as tall as it turned out on a phone, a
   tablet and a wide screen.
4. Give it a small drawing in `coretab-hub/PaperThumb.jsx` that moves, with the
   `thumb-*` classes at the end of `src/index.css`.

Rules for the component:

- **Every movement follows from `story.progress`** (0 to 1). Then pause, speed,
  replay and less motion work by themselves. Keep the times as named constants in
  milliseconds and divide by the length of the story.
- Put `ref={ref}` and `data-stage` on the part that moves. Take `ref` out of the
  story first (`const { ref, progress } = story`), or lint fails.
- Call `story.finish()` when the visitor uses the control. A replay it starts runs
  on its own clock: multiply its steps by `story.speed`, jump to the end when
  `story.still` is set, and drop it when the story plays again. `GradTreeVisual.jsx`
  shows the pattern (`trial`).
- Give `Captions` the longest answer of the control as `longest`, so that its place
  is kept free.
- Wrap parts that rest in `memo` and pass them plain values, so that they are not
  drawn again with every frame.
- Text is `[German, English]` in data and `pick(english, german)` in components.
  German numbers take a comma. The two languages say the same, each naturally.
- Colours by role, so that dark mode works ([dark-mode.md](dark-mode.md)). In SVG,
  `fill-*` and `stroke-*` classes do not flip: give each a `dark:` twin, or use a
  role colour such as `rgb(var(--tx-slate-800))`. Green is for actions. Colour never
  carries a meaning alone: add a sign, a shape or a word.
- No text under 12 px, buttons 40 px, everything usable by keyboard. A button that
  has reached its limit gets `aria-disabled`, not `disabled`, or the keyboard loses
  its place. A picture has `role="img"` and an `aria-label` in both languages; no
  `<title>` in SVG.

### A paper that is not on CORE Tab

`/core-tab` is for papers about tables, and the topic `tabular` also changes the
filter on `/publications`. Any other paper gets its animation on a page of its own,
`/paper-animations/<paper id>` (`src/pages/PaperAnimation.jsx`). Write the component
and list it in `visuals.js` as above; leave the topic, `coreTabPapers.js` and
`PaperThumb.jsx` alone. Then add the address to `src/routes.js`. With
`unlisted: true` it opens for people who have the link, and stays out of the menus,
the sitemap and search engines. TroVE (`sesterhenn2025trove`) is one. The page is
public all the same, so the author's OK comes first.

## The check

With the dev server running:

```
npm run dev
node scripts/check-paper-animation.mjs <paper id>
```

For a server on another port, add its address:
`node scripts/check-paper-animation.mjs <paper id> http://127.0.0.1:5197`.

It opens the animation the way a visitor does, at eight window sizes and twice with
less motion, and fails when it does not fit, changes its height, has text lying on
other text, rests too long at the start, or has a caption faster than 21 characters
per second (the last caption stays, so it is not timed). It takes about a minute and
prints the folder with its captures; those named `story` show the whole story at
1280 x 600 px in both languages.

It never uses the control, and it cannot see whether the picture is clear or true.
Look at the captures yourself and try by hand, on a laptop and at phone width: every
state of the control by mouse and by keyboard, pause, replay and another speed. The
height must stay the same. Then `npm run lint` and `npm run build`.

## Brief for the agent that builds it

Use a strong model. Give it a branch of its own, the PDF, and this text:

```
Build the animation for the paper <paper id> in this repository.
The PDF is at <path>.

Read AGENTS.md and wiki/paper-animations.md first and follow its order of work:
steps 1 to 4 and 7 are yours, a separate reviewer does step 5. Read the entire
paper before you draw anything. Keep the claim list outside the repository, at
<path>. If the full read suggests a better picture than this idea, take that and
say why: <your idea, or "none">.

Open two or three of the existing animations and make yours clearly different.
Change only your own component, files beside it with the same first word, your
entry in visuals.js, your drawing in PaperThumb.jsx, a script in scripts/ with
its line in AGENTS.md, and your proof file; if the paper has no place yet, also
what the guide says it needs for /core-tab or for a page of its own. If a shared
file stops you, say so.

You are done when scripts/check-paper-animation.mjs, npm run lint and
npm run build pass, you have looked at the captures in both languages, both
themes and at phone width, and you have tried every state of the control, pause,
replay and less motion.
Commit on your branch. Do not push.

Report: the outcome; the picture in two sentences and why; what you ran and its
result, apart from what you only read; what you are unsure about; places where
the paper's numbers do not agree with each other (these go to the authors, not
into the repository); where the claim list and the best captures are.
```

## Brief for the agent that reviews it

A new agent, at least as strong, that has not seen the builder's reasoning:

```
Review the animation for the paper <paper id> in this repository.
You did not build it. Assume nothing in it is right. The PDF is at <path>.

Order matters, so that the builder's notes do not steer you:
1. Read the entire paper: every page, table and figure, and the appendix. Write
   down outside the repository, at <path>: the main contribution, definitions,
   conditions, limits, key numbers with page and exact quote.
2. Read wiki/paper-animations.md. Then read the component and watch it: both
   languages, the control in every state, a laptop and a phone.
3. Check every sentence (German and English apart, and that they say the same),
   number, label, aria-label, note and code comment, and what every movement
   suggests. Work the numbers out again by your own method.
4. Last, read the proof file and the claim list, and say where they are wrong.

Judge as well: is this the main contribution? What would an author object to?
What could a layman wrongly conclude after ten seconds? Is a condition missing?
Is the choice of what is shown fair, and is it said on screen? Which words are
not explained? What could be cut? Is the German natural? Do control, pause,
replay, keyboard, less motion and phone width work? Try them.

Do not change any file in the repository.

Report: publish, publish after fixes, or wrong idea. Findings by severity, each
with the exact sentence or file and line, the page and quote that decide it, and
replacement text in both languages, checked against the paper as well. A table of
every sentence, number and movement: supported, supported with a condition, or
not. What you ran, what you only read, what you could not check. Places where the
paper's numbers do not agree with each other, listed apart: they go to the
authors, not into the repository.
```
