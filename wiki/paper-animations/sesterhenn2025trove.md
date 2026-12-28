# TroVE on MATH: why the animation says what it says

For `src/components/coretab/TroveVisual.jsx` and `TroveScale.jsx`. The rules behind
it are in [paper-animations.md](../paper-animations.md). The paper is not about tables, so
the animation is not on `/core-tab`: it has an unlisted page,
`/paper-animations/sesterhenn2025trove`.

- **Paper:** Sesterhenn, Berlot-Attwell, Zenkner, Bartelt, *A Compute-Matched
  Re-Evaluation of TroVE on MATH*, AI for MATH Workshop at ICML 2025.
- **Pages** are pages of arXiv 2507.22069v2 (31 July 2025), 1 to 13, the newest
  version on 2026-12-28.
- **Data:** `TroveScores.js`, typed from Tables 1 and 6.
  `node scripts/trove-scores.mjs paper.pdf` compares every number with the PDF and
  works the overall scores out again from the seven areas, weighted by their size
  (Table 9).
- **Author's OK:** not asked yet.

## Words

| On screen | In the paper |
|---|---|
| tools of its own | functions in TroVE's "toolbox" (page 1) |
| without self-made tools; same language model, asked directly | the PRIMITIVE baseline, which "implements the same prompting mode as SKIP" (page 2) |
| use tools, build some, directly | the modes IMPORT, CREATE and SKIP, a third of the attempts each (page 2) |
| attempt, sheet | one LLM call for one task; the paper's budget K |
| the vote; the most frequent answer counts | "the most frequent answer is chosen" among programs that run; ties go to the shortest program (page 2) |
| old vote, repaired vote | two-stage and one-stage selection (page 3, Algorithms 1 and 2) |

## What comes from the paper

| On screen | Page | The paper |
|---|---|---|
| Given equally many attempts, the tested language model solves almost as many math tasks without tools of its own | 6 | "exclusively using the CodeLLaMA2-7B-Instruct model"; "the baseline approach that simply samples more candidate programs … performs comparable to TroVE" |
| Its published lead, measured again here: 8 points | 2, 10 | "achieving 20% on MATH compared to PRIMITIVE only solving 12%". Measured again by the authors: 22 (Table 1, "Reproduced") and 14 (Table 6, one attempt). The 8 between them is our subtraction |
| TroVE had 15 attempts per task | 9 | Table 4: 5 calls for each of the three modes |
| The other side probably only one | 9 | "probably were produced by prompting PRIMITIVE only once"; page 10, Table 6. It is the authors' inference, hence "probably" |
| The left side gets 1, 3, 6, 9, 12, 15 attempts: 14, 18, 21, 23, 23, 24% | 10 | Table 6, row MATH |
| With equal attempts, the side without tools is 2 points ahead | 2 | Table 1: 0.24 and 0.22 |
| All 15 answers count at once, not group by group first; 22 becomes 25% | 3, 4 | "the performance increases by 3% on MATH"; Table 1 |
| In the end TroVE is 1 point ahead, not significant; repaired TroVE 25%, without self-made tools 24% | 4 | "slightly outperforms PRIMITIVE by 1%, although these results are not significant" |
| The old lead came mainly from more attempts | 2 | "its main advantage comes from a higher computational budget rather than the toolbox mechanism itself" |
| Five runs, one language model, 3,201 tasks | 3 | Section 3 |

Behind "More about the data": areas from −1 to +5 points (Table 1, compute-matched
against improved; the script checks it); 5.50 and 4.76 different answers (page 4,
Table 3); 148 and 84 hours (page 9, Table 5); the other side may use Python libraries (page 2,
"can call numpy or sympy functions"); the repair brings the program to the selection the
TroVE study describes (page 2); no study of the tools themselves (page 6, "We do not
perform a qualitative investigation"); one language model and other tasks only preliminary (page 6,
Limitations); "we remain optimistic about the long-term potential" (page 6).

## What the control shows

Every pair of 1, 3, 6, 9, 12 or 15 attempts without tools and 3, 6, 9, 12 or 15 with
TroVE. All scores are from Table 6; none is interpolated. The points are the
difference between two rounded percentages. TroVE always has the repaired vote here,
as in that table. "Fair" means equally many attempts, nothing more. The answer says
"not significant" for 15 against 15 only, since the paper says it only there.

## What the movements stand for

| Movement | Real or presentation |
|---|---|
| The scale tilts | follows the difference between the two numbers of attempts, never the scores. The words above it say so. The small swing at the start is presentation |
| Sheets land one after the other | presentation; the numbers of sheets are real |
| Scores count up at the start | presentation, up to the scores of 1 and 15 attempts |
| Later the scores jump | they exist only for the numbers of attempts in the tables |
| The right side stands still while the left is filled | it keeps its 15 attempts, as written under it |
| Three frames become one | first a choice in each of the three modes and then among the three, afterwards one choice among all 15 |
| Squares: 100 for all tasks, filled from the left | shares, rounded. They are not particular tasks. The note says so |

## What is picked

- The story shows the overall scores. The areas differ: TroVE does best in
  precalculus, 20 against 15%. That is in the note.
- The numbers under the pans are the authors' own runs from the start, so that all
  numbers of the picture come from the same runs. The published 12 and 20% are in
  the note.
- Above 15 attempts (Figure 4) nothing is shown: the paper gives no table for it.
