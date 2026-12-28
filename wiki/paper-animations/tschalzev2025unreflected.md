# Unreflected Use: why the animation says what it says

For `src/components/coretab/UnreflectedVisual.jsx` with `UnreflectedSheet.jsx` (the
table) and `UnreflectedGauge.jsx` (the scores). The rules behind it are in
[paper-animations.md](../paper-animations.md).

- **Paper:** Tschalzev, Purucker, Lüdtke, Hutter, Bartelt, Stuckenschmidt, *Unreflected
  Use of Tabular Data Repositories Can Undermine Research Quality*, workshop paper at
  ICLR 2025.
- **Pages** are pages of the PDF arXiv 2503.09159v1, 1 to 22, the same as the printed
  numbers.
- **Data:** `UnreflectedCases.js`, typed in from the paper.
  `scripts/unreflected-scores.py <pdf>` compares every score with Tables 1, 8 and 9 and
  works out the averages from Table 7 again. It passes.
- **Author's OK:** not asked yet.

## What comes from the paper

| On screen | Page | The paper |
|---|---|---|
| Taking over datasets unchecked can lead to wrong conclusions about which model is better | 7, 10 | "target leaks can impact the conclusion of a study"; "compromised by the unreflected use of data repositories, leading to less reliable conclusions" |
| Three traps: checked only once, too weak a comparison, data poorly prepared | 1 | "(1) using suboptimal model selection strategies, (2) overlooking strong baselines, and (3) inappropriate preprocessing" |
| Taxi: the total already includes the tip; OpenML advised leaving it out | 18 | "the total amount—of which the tip is a component—is included"; "as suggested in the OpenML description for the dataset" |
| LightGBM is ahead; without the total all fall and it goes from first to last | 22 | Table 8: 0.570, 0.534, 0.508, 0.550, then 0.202, 0.204, 0.219, 0.226 for LightGBM, XGBoost, MLP, TabM |
| With the trip duration all improve, LightGBM leads, the tree models overtake the networks | 19, 22 | "the difference between the two original datetime values"; "reverses the performance tendencies of tree-based models versus neural networks"; Table 9: 0.621, 0.608, 0.571, 0.578 |
| Houses: rent, tax and insurance made the task trivial; without them all four are level | 18, 22 | "are part of the inputs making the task trivial"; Table 8. The paper calls the target "the total house value", the screen "total amount" |
| Chips: three of four answers stood in the table; without them hardly better than guessing | 18, 22 | "four target features, three of which were mistakenly included as inputs"; "do not allow to learn anything better than a random baseline"; Table 8: 0.012 |
| Two more datasets: almost perfect as long as telltale columns stay in | 22 | Table 8, houses and chips: 0.993 to 1.000 |
| Soil: the wrong, easy column was asked for; tree models lead; the authors suspect further flaws | 18, 22 | "uses the wrong target, making the task trivial"; "we hypothesize that there are other issues remaining"; Table 8 |
| Sulfur: a second, related answer stood in the table; without it three models are level | 18, 22 | "Two related targets exist, one of which was mistakenly used as an input feature"; Table 8 |
| "First" and "level" follow a statistical test | 22 | the bold values of Tables 8 and 9: "the best results per row as well as those not significantly different from the best" (Table 8). "Last" is the lowest mean |
| Checked five times, five models are averaged | 3 | "5-fold cross-validation (5CV)"; "averaging the predictions of all fold models" |
| One check often underestimates; five do not always solve it | 4, 5 | "it frequently leads to underestimating models"; "5CV does not always solve the issue" |
| 31 datasets with both procedures | 4, 17 | 36 less five: "we excluded one dataset"; "four large datasets"; listed on page 17 |
| MLP better tuned: from place 10.8 to 2.1; 6.09 if checked only once; XGBoost stays ahead with 1.77 | 5, 6 | Table 1, average rank; "XGBoost is still better on average than MLPs" |
| It beats all 18 models of the study on average, and it is the same MLP | 6 | "a simple MLP outperforms all 18 models from the TabZilla benchmark"; "We do not change the models themselves" |
| 100 trials, the others as published with at most 30; TabPFN is left out | 5, 6 | "with 100 HPO trials and 5CV"; Table 2, "≤ 30, holdout"; "we excluded TabPFN"; "The remaining results are taken from McElfresh et al. (2023)" |
| Later studies that compared only with these results had too weak a yardstick | 6 | "misled by an underestimated evaluation baseline" |
| Repositories offer a reviewed default task; a reference, not an obligation | 9, 10 | "expert-reviewed default evaluation tasks for datasets"; "we do not propose a fixed evaluation setup that all researchers must follow" |
| The authors credit repositories and the studies | 1, 2 | "despite great achievements in usability"; "we acknowledge the significant effort and exceptional attention to experimental details demonstrated in both studies" |
| They do not hold repositories ultimately responsible | 8 | "they are not ultimately responsible for issues in research papers" |
| The cases come from Grinsztajn et al.; who found which | 7, 18 | "we identified three more"; "The leaks for the sulfur, visualizing soil, and SGEMM dataset were found by Rubachev et al. (2024)" |
| Hospital costs: no column was left at all | 18 | "no features are left after removing those" |
| An average over several splits, 15 in Table 8 | 3 | "repeat it 15 times with different random seeds for each dataset" |
| The paper does not say how much the study held back for its one check | 3, 14 | searched: it uses the splits "provided by the benchmark" and names no share |

The buttons show the best of the four values in Tables 8 and 9, rounded to two
decimals. Before the change no model is marked as first for soil and chips: the four
scores there differ by at most 0.0003. The two sentences shown to visitors who asked
for less motion repeat the taxi rows.

## What is computed from the paper's tables

These are averages of ours over Table 7 (pages 19 to 21), all 31 datasets, without a
statistical test. The screen says so.

| On screen | How it comes about |
|---|---|
| 118 of 124 scores improve | 31 datasets times four models; the other six are one of the MLP and five of TabM |
| Average error 0.390, 0.367, 0.405, 0.335, then 0.362, 0.345, 0.342, 0.320 | mean log loss for LightGBM, XGBoost, MLP, TabM with one check, then with five |
| The MLP gains most on average | 0.063, against 0.028, 0.022 and 0.015 |
| By average place the MLP stays fourth of four | 3.26 with one check, 3.06 with five |
| A few datasets with large errors shape the average | the MLP gains 0.52 on audiology and 0.38 on lymph alone |
| Minutes of a trip | end minus start of the made-up trips |

"0 = no better than always guessing the average" is the definition of R², not a
sentence of the paper.

## What the movements stand for

| Movement | Real or presentation |
|---|---|
| Marks rise at the start | presentation |
| Marks and their numbers glide from before to after | both ends are real scores, hollow is before. The values in between are not results |
| Marks glide from one case to the next | presentation. The scale changes for the five checks (error) and for TabZilla (place); its title says so |
| The magnifying glass stops at the columns up to the last telling one; each telling one turns red | presentation of "critically inspecting the available data" (page 2) |
| A column is struck out, a new one opens | what the paper did: it took the column out, or added the duration |
| Soil: the question moves to another column, the first one stays | page 18: the wrongly used target becomes "a categorical input" |
| Five rounds, each with another part marked "check" | five-fold cross-validation, labelled as a sketch |

## What is made up or picked

- **The rows of the tables are made up,** except the places from Table 1. The screen
  says so. "…" stands for columns that are not shown. The paper's benchmark has the
  start and end of a trip as day, hour and minute; the screen shows a time.
- **Short names are ours:** "Answer 1" to "Answer 4", "Right question", "Rent in
  Brazil", "Graphics chips".
- **The order is picked:** the taxi comes first, because there the best model changes.
  Soil and sulfur are not played in the story, only offered below it.
- **The table for TabZilla is an excerpt** of Table 1: five of the published models
  and the two that were tuned anew.
- **Not on screen:** the four other datasets of Table 9. The note names their number.
