# A Data-Centric Perspective: why the animation says what it says

For `src/components/coretab/DataCentricVisual.jsx`. The rules behind it are in
[paper-animations.md](../paper-animations.md).

- **Paper:** Tschalzev, Marton, Lüdtke, Bartelt, Stuckenschmidt, *A Data-Centric
  Perspective on Evaluating Machine Learning Models for Tabular Data*, NeurIPS 2024,
  Datasets and Benchmarks Track.
- **Pages** are pages of the arXiv version 2407.02112v3 of 18 December 2024, 1 to 35.
  The printed numbers are the same. The site links to the version in the NeurIPS
  proceedings, whose pages were not compared.
- **Data:** `DataCentricData.js`, copied from Tables 13 to 16. The script
  `scripts/datacentric-check.mjs` checks it and the numbers in the texts.
- **Author's OK:** not asked yet.

## What comes from the paper

| On screen | Page | The paper |
|---|---|---|
| When experts prepare the data, model rankings change and the gaps shrink on average | 1, 7 | "After dataset-specific feature engineering, model rankings change considerably, performance differences decrease" |
| Higher is better: 80 means ahead of 80 % of the participants in Kaggle's final ranking | 3, 6 | "submitted solution outperforms 90% of all participants" for 0.9; "always a snapshot of the end of each competition" |
| Standard: the same few steps for every table | 4 | "Standardized Preprocessing"; "minimal dataset-specific human effort" |
| Experts: compute new columns to suit each table | 5 | "For most datasets, this pipeline solely consists of feature engineering techniques" |
| Adapted: columns also use rows without an answer, in 6 of 10 | 5 | "the test data is used for feature engineering where applicable"; "for six of the datasets" |
| Not used by the experts here, so the values stay the same | 4 | Table 1, "TTA": No for Mercedes-Benz, Santander customer value, BNP Paribas, Homesite |
| The values of all eight models in ten competitions | 24 to 26 | Tables 13, 14 and 15, rows "Extensive HPO"; Table 16 for AutoGluon |
| With the same steps for every table, CatBoost leads | 7 | Figure 4, 0.79 on average |
| XGBoost catches CatBoost | 8 | "XGBoost performs similarly to CatBoost on average" |
| CatBoost gains less: it builds some such columns itself | 7, 8 | "CatBoost already incorporates specific feature engineering steps in its algorithm"; "CatBoost benefits much less from feature engineering than other models" |
| All eight rise again on average | 7 | "While all models benefit from TTA, the performance increase varies" |
| Tables that seem fixed often grew over time. Adapting to that can help | 1 | "samples are often collected over time, and adapting to distribution shifts can be important even in supposedly static data" |
| Comparisons with standard steps alone give a biased picture | 1 | "such model-centric evaluations are biased" |
| What the experts did, one line per competition | 19 | the list "Feature Engineering Pipelines"; each line names a part of it |
| Tree models, neural networks, a mix (GRANDE), several combined (AutoGluon) | 5, 10, 28 | "hybrid neural-tree models"; "it contains the same models"; "ensembling, which we achieve using AutoGluon" |
| Each value is a single run, small differences may be chance | 9 | "small differences between models on single datasets need to be interpreted with caution" |
| Ten competitions chosen by set criteria, more than 1,000 participants each | 4, 16 | Figure 2, ">1000 participants"; the criteria are listed on page 16 |
| Not all participants are experts | 9 | "Not all leaderboard submissions are made by experts" |
| One test set each | 6 | "one test set per dataset" |
| A large jump can be a small gain in accuracy | 9 | "large gains on a leaderboard may correspond to only minor increases on the actual task metric" |
| 100 trials, AutoGluon 10 hours | 21 | "optimized for 100 trials"; "a time limit of 10 hours" |
| The expert solutions placed 1st to 15th, mostly built with tree models | 16, 31 | Table 4; "specific models, mostly tree-based" |
| Test-time adaptation needs many new rows at once and a model that can be trained again | 20 | "the presence of many test samples at once"; "always requires retraining the model" |
| AutoGluon prepares the data itself in step 1 | 21 | "all the preprocessing is left to the AutoML framework" |
| Rank correlation 0.43 between standard and expert preparation | 7, 27 | Figures 4 and 8 |

## What is computed from the tables

| On screen | How it comes about |
|---|---|
| The averages, such as CatBoost 79, 89, 97 and XGBoost 68, 90, 97 | mean over the ten competitions. Where there is no third step, the second value is used again; for the seven single models this gives the averages of Table 17 |
| FT-Transformer 81 with expert columns | the mean of its ten values in Table 14, as in Table 17 |
| Average gap 13, 9, 11 | difference between two models in points, mean over all 28 pairs of the eight averages (13.3, 8.8, 11.0) |
| 13, 10, 12 without AutoGluon | the same over 21 pairs |
| ▲ In 4 of 10 the gap grew | the same within one competition, step 1 against step 2: Amazon, Santander transactions, IEEE, Porto Seguro |
| In each of the ten competitions, the order changes | in each, 3 to 10 of the 28 pairs swap from step 1 to step 2 |
| CatBoost is 11 points ahead of XGBoost at first; the lead is gone with expert columns | 79 against 68, then 89 against 90 |
| CatBoost gains less | 10 points; the seven others gain 11 to 29 |
| ResNet stays behind | 44, 62, 64, the lowest average in each step |
| 0.43 is over 70 single results without AutoGluon | the paper's value comes out with seven models times ten competitions |
| The averages alone hardly swap places | 3 of 28 pairs from step 1 to step 2 |
| The results under a competition, such as "XGBoost rises from 48 to 95" | the table values as whole points, checked by the script |

Values are rounded to whole points. From 99.5 up the label says ">99", so that it does
not read as ahead of everybody. A gap below 0.5 is shown as "<1" (BNP Paribas).
The summary for less motion and the answer for the average use the same numbers.

## What the movements stand for

| Movement | Real or presentation |
|---|---|
| Dots rise to their value at the start | presentation. The end is the table value |
| Lines run from step to step | only the three points are results. The curve between them has no meaning |
| Numbers count along, the gap in grey | on the way they are in-between values. The final ones are dark |
| Two rings run along CatBoost and XGBoost | they point at the two models the caption speaks of |
| The chart turns from one competition to the next | all ten, in the order of the paper's Table 1. The faint values on the way have no meaning |
| Lines stay level from step 2 to step 3 in four competitions | there is no third step there, and the heading says so |
| The small charts beside it | the same values at a smaller size |

## What is made up or picked

- **Nothing is made up.** All 240 values are shown, none is left out. In the four
  competitions without a third step, 32 of them repeat the second.
- **The highlighted lines are our choice:** CatBoost, XGBoost and ResNet for the
  average, and in each competition the two models its text speaks of.
- **The texts per competition are our short versions.** They name one or two of the
  experts' steps in plain words, not all of them.
- **The measure for the gap is ours.** The paper speaks of the gap without a formula.
