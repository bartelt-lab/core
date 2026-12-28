# An animation for your paper

A short animation shows the main idea of a paper in a few seconds and lets the visitor
try one thing. Papers about tables have theirs on
<https://www.core-network.ai/core-tab>; any other paper gets a page of its own that you
can link to.

**You do not need to write code.** Give your coding agent (Claude Code, Codex or
similar; a strong model pays off here) this sentence:

> Make an animation for my paper on the CORE website. Follow
> wiki/new-paper-animation.md in https://github.com/bartelt-lab/core.

**Have ready:** the PDF of the paper, and the one thing a visitor should remember. An
idea for the picture helps but is not needed. The agent reads the whole paper, proposes
a picture, builds it, has it checked by a second agent, and shows it to you.

**An author has to agree** before it goes online, since it speaks for the authors. If
you are not one, ask one before you start.

The rest of this page is for the agent.

---

## For the agent

Follow [agent-basics.md](agent-basics.md) for everything around the animation: setup,
languages, checks, showing it, the pull request. The branch is
`animation-<short name>`. How to build it, what must be true and how it is checked is
in [paper-animations.md](paper-animations.md): read that page whole and keep its order
of work. Here is how to go through it with the person.

1. **Ask three things,** one at a time: the PDF; what a visitor should remember; whether
   the person is an author, or which author has agreed. Then look for the paper in
   `src/data/papers`. If it is missing, add it first
   ([new-paper-or-news.md](new-paper-or-news.md)).
2. **Read the whole paper and write the claim list.** Keep it beside the repository.
3. **Propose the picture before you build it:** two or three sentences on what one sees,
   which claim it shows, and which weakness or limit of the paper it shows as well. Wait
   for the person's word. This is the cheapest moment to change direction.
4. **Build it,** run `scripts/check-paper-animation.mjs`, and look at the captures.
5. **Have it reviewed** by a new agent with the reviewer's brief from
   `paper-animations.md`. If you cannot start one, give the person the brief for a new
   session. Fix what it finds.
6. **Write the proof file.**
7. **Show it,** with the captures, what the review found, and the proof file. An author
   reads every sentence on screen. When they agree, change the line "Author's OK" in the
   proof file to their name and the month.

Where the paper does not agree with itself, tell the person, with the pages. Do not
write it into the repository or the pull request: both are public.
