# Meta-features: why the animation says what it says

For `src/components/coretab/MetaFeaturesVisual.jsx`. The rules behind it are in
[paper-animations.md](../paper-animations.md).

- **Paper:** Herre, Tschalzev, Marton, Bartelt, *Explaining Tabular Foundation Model
  Differences Through Meta-Features*, arXiv 2605.28418v3, 2026.
- **Pages** are pages of that PDF, 1 to 11, as printed.
- **Data:** the numbers of Figure 1 and Tables 1, 4 to 6 and 10 to 12, in the component
  itself. There is no script: nothing is trained or simulated.
- **Author's OK:** not asked yet.

On screen a meta-feature is called a "property" of a dataset.

## What comes from the paper

| On screen | Page | The paper |
|---|---|---|
| Of 544 properties, only 2 hold up under strict testing on 51 datasets, and only one of them helps to choose a model | 1, 3 | "only two meta-features survive our robust association screen"; "is the only meta-feature that also improves held-out gap prediction"; 544 in Figure 1 |
| Do a dataset's properties tell which model does better on it? Checked on the 51 datasets of TabArena | 1, 7 | "whether global dataset meta-features can explain or predict model-family performance gaps in TabArena"; "51 independently verifiable IID tasks" |
| Each tile is one property, such as size or how alike the columns are | 2 | "basic properties, such as dataset size"; "redundancy meta-features based on pairwise feature correlations" |
| 544, 492, 282, 2 | 3 | Figure 1, "the number of meta-features retained after each step" |
| Computable often enough, not near constant | 2 | "remove features with more than 20% missing values"; "remove near constant features" |
| Without near-copies | 2 | one is kept of each group "whose absolute Spearman correlation exceeds 0.95" |
| Some light up when tested one by one; with so many tests, that can be chance | 2, 3, 9 | "To control for the large number of simultaneous tests"; "show several high correlations"; Tables 4 to 6 list "up to 10 features with raw Spearman p < 0.05" |
| The strict test and two further checks | 3 | "false discovery rate (FDR) level 0.05"; "bootstrap sign consistency of at least 0.90"; "a multivariate covariate adjustment check" |
| Foundation models against others: whether a few columns are far more uniform or more varied than the rest | 3, 4 | Table 1; "whether the entropy distribution across attributes is balanced or dominated by unusually low- or high-entropy attributes" |
| TabICLv2 against TabPFN-2.6: how much one column typically tells about another | 3, 4 | Table 1; "typical mutual predictability between features" |
| Neural networks against trees: no property remains | 1 | "for neural network vs. tree gaps, no meta-feature survives false discovery control" |
| The usual winner | 3 | "the majority baseline predicts the model family that wins more often in the training datasets" |
| The first property does not help to pick; it only predicts the size of the gap a little better, 0.217 against 0.241 | 4, 9 | "does not improve sign accuracy over the majority-sign baseline"; Table 10, mean absolute error |
| The second one helps | 4 | "improves both held-out gap magnitude and held-out gap direction" |
| But it is still uncertain with 51 datasets, and the ranges are wide | 4, 10 | "The most important limitation of our study is sample size"; Table 11 |
| The remaining properties were chosen on the same datasets, so the test is not fully independent | 3, 4 | "features retained by the full association analysis rather than features selected within each leave-one-dataset-out fold"; Table 1 uses the 50 datasets that have a value for the property |
| The authors suspect that similar columns favor TabICLv2, independent ones TabPFN-2.6 | 4 | "we hypothesize that datasets with more redundant features favor TabICLv2, whereas datasets with less redundant and more independently informative features favor TabPFN-2.6" |
| Supported by tests on artificial data | 4, 10 | "The ablations support the hypothesis"; generated data, Appendix B.3 |
| Are datasets too different, or are 51 too few? That stays open | 5 | "may be too heterogeneous for the global meta-features studied here"; "51 datasets may simply be too few to surface stable patterns" |
| Foundation models are not trained anew for each table | 7 | "perform in-context inference without task-specific gradient updates"; "pretrained" is our word for the general reader |
| Better means a lower error on average; a group is represented by the member that did best on validation data | 2 | the gap is "the mean over all" splits; "we select the best-performing method within each family", "by validation error" |
| A model learned from 50 datasets at a time and predicted the 51st | 3 | "one dataset is held out and the remaining datasets form the training set" |

## What is computed

Right picks are the sign accuracy of Tables 10 to 12 (pages 9 and 10) times 51. Every
value gives a whole number of datasets. The thin lines are the 95 % intervals of the
same tables, also times 51.

| On screen | From the tables |
|---|---|
| Foundation models: usual winner 40 (34 to 45), all 282 properties 38 (32 to 44), the remaining one 39 (33 to 45) | Table 10: .784, .745, .765 |
| TabICLv2 and TabPFN-2.6: 26 (19 to 33), 23 (16 to 30), 39 (33 to 45) | Table 11: .510, .451, .765 |
| Neural networks and trees: 28 (21 to 35), 25 (18 to 32) | Table 12: .549, .490 |
| Five basic properties alone: 41, 23 and 24; with the remaining property 40 and 33 | rows "Controls" and "Controls + Robust MF": .804, .451, .471; .784, .647 |
| 29 properties light up | Tables 4 to 6 have ten rows each; one property (`attr_conc.median`) is in two of them |
| About 14 of 282 tests pass by chance, about 42 over three comparisons | our own calculation, 5 % of 282 and three times that, if no property matters |

"All 282 properties" is the row "Controls + MF". The animation uses the tables for these
counts. Figure 2 (page 4) draws the same results.

## What the movements stand for

| Movement | Real or presentation |
|---|---|
| 544 tiles appear, a line sweeps over them three times, and tiles fall | how many are left after each sweep is real (Figure 1). Where a tile lies and when it falls is presentation |
| 29 tiles light up, and all but two of them fall in the last sweep | the number is real, and the two that stay are among the 29 |
| The two last tiles swell twice | the two further checks, which both properties pass |
| One tile goes to the first comparison, one to the second, none to the third | Table 1 (page 3) |
| Bars grow one dataset at a time | the final counts are real. In which order the picks were right is not known |
| A dark mark in a bar | the count of the usual winner in the same comparison |
| A comparison is replayed: 10 tiles light up, and 1, 1 or none stays | the rows of Tables 5, 6 and 4. The replay begins with the 282 properties that were tested |

In the story a property stays when it passes for at least one comparison, as in Figure 1.
The replay shows one comparison alone.

With less motion, the last picture is there from the start. On a wide screen the
sentence with the main idea stands beside it, on a narrow one all six captions.

## What is made up or picked

- **The places of the tiles are made up,** and so is which tile falls when. The paper
  gives the numbers. The note on screen says so.
- **The lit tiles are a lower limit.** The tables list at most ten properties for each
  comparison, so there may be more. The note says this too.
- **Three of the paper's six comparisons are shown,** the ones it calls its main
  comparisons. The others set newer versions of TabPFN and TabICL against older ones.
- **Three of six ways to pick have a bar.** The two with the five basic properties are
  given as numbers under "More about the data". The row "MF", without the basic
  properties, is left out; it gives 39, 23 and 24.
- **The plain names of the two properties are ours.** The paper calls them
  `attr_ent.skewness` and `attr_conc.median`.
