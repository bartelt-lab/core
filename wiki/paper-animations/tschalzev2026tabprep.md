# TabPrep: why the animation says what it says

For `src/components/coretab/TabPrepVisual.jsx` and its plot `TabPrepPlot.jsx`. The
rules behind it are in [paper-animations.md](../paper-animations.md).

- **Paper:** Tschalzev, Erickson, Wang, Rangwala, Lüdtke, Stuckenschmidt, Bartelt,
  *TabPrep: Closing the Feature Engineering Gap in Tabular Benchmarks*, preprint,
  arXiv 2606.02384v1, 2026.
- **Pages** are pages of that PDF, 1 to 61. The printed numbers are the same.
- **Data:** `TabPrepExample.js` draws the made-up flats and grows the trees in the
  browser. `scripts/tabprep-example.mjs` repeats it for other draws and prints the
  numbers named below.
- **Author's OK:** not asked yet.

## What comes from the paper

| On screen | Page | The paper |
|---|---|---|
| Today's tabular benchmarks leave out feature engineering | 1, 2 | "entirely absent from modern benchmarks"; "recent tabular benchmarks omit feature engineering baselines" |
| TabPrep shows what they miss; comparisons without new columns miss this | 2 | "making the feature engineering gap in current tabular evaluations explicit"; "purely model-centric comparisons can underestimate peak performance" |
| A decision tree checks one column per cut, so it cuts straight | 4 | "Tree-based models rely on axis-aligned partitions" |
| A slanted border takes many cuts | 39 | "smooth algebraic relationships generally require many splits to approximate" |
| TabPrep adds columns computed from the old ones; the four calculations and their order ÷, ×, −, + | 4 | "Impose a fixed order over operators, starting with division (/, ×, −, +)" |
| It adds many | 7 | "add up to the following numbers of features: 2000 arithmetic features", and up to 100, 500 and 50 of the other kinds |
| The model picks | 5, 43 | "reducing the learning problem to feature selection"; "Delegates usefulness assessment to the downstream learner and HPO procedure" |
| Three kinds of columns | 2, 4 | "three recurring structural patterns in tabular datasets"; Figure 2 |
| Kind 1, calculate: price ÷ size | 4 | Figure 2, "ratios" |
| Kind 2, by group: price ÷ average in the district | 6, 32 | "numerical features are reinterpreted relative to group-specific reference levels"; Table 11, ratio to the mean |
| Kind 3, numbers as names: share of expensive flats by postcode, floor | 6, 7 | "by value instead of range"; "Combine each sampled subset into a single categorical feature", then encode it with the average outcome |
| On 51 real datasets, all four models tested get better on average | 7 | "TabPrep improves all augmented models on average across datasets" |
| How often with TabPrep beats without: 97, 87, 82, 66 % | 24 | Figure 12, each model with TabPrep against the same model without, both "T+E" |
| "In the rest it was level or worse" | 24 | follows from the rates |
| Tested with equally many settings and combined; TabPrep on in a quarter of them | 7, 18 | "tune 200 configurations"; "sampling 25% out of 200 configurations where TabPrep is enabled"; "tuned and post-hoc ensembled versions" |
| New best on 24 of 51 datasets, against 25 earlier models of TabArena; 19 with the two newest | 1, 8 | "previous best out of 25 TabArena models"; "on 24/51 TabArena datasets (19 with TabPFN-2.6 and TabICLv2)" |
| LightGBM trains about 6 times as long, the linear model 17 times, in the median | 9, 45 | "only 6× for TabPrep with LightGBM"; Table 15, medians 6.0 and 16.7, for one model |
| With so few rows the authors advise against it | 48 | "(< 500 samples), we do not recommend feature engineering" |
| In three such tests, neural networks coped better than trees without new columns | 38, 39 | Figure 18 at "None": on each of the three datasets TabPFN-2.5 and TabM have a lower error than LightGBM and CatBoost; "Tree-based models perform poorly relative to neural models on these tasks" |
| Always on, it was not always better for TabM and TabPFN-2.5 | 25 | "for TabM and TabPFN-2.5, just relying on TabPrep is not always better than the baseline" |

The four rates on the bars are those of Figure 12.

"Adds" is short for the default pipeline: it adds columns made from numbers, and
replaces a column of categories by its average outcome (pages 7 and 31).

## What is computed from the example

The tree is an ordinary one (CART): every column and every threshold is tried, the
lowest Gini impurity wins, until all 60 flats are right. Mistakes are counted on
1,000 new flats that the tree has not seen.

| On screen | How it comes about |
|---|---|
| Without a new column: 7 cuts, 110 of 1,000 wrong | grown on the 60 flats on screen |
| Price ÷ size: 1 cut, 3 wrong | the one cut is made on the new column |
| Price × size and price + size: 7 cuts, 110 wrong, "leaves the column unused" | no cut uses the new column, so the tree is the same as without |
| Price − size: 7 cuts, 97 wrong | the new column is used, but helps little |
| "Other columns help this tree little or not at all" | the three rows above |
| Limited to two or three levels it makes more mistakes | 287 and 152 wrong |
| A linear model with usual settings makes far fewer mistakes than the tree | logistic regression with penalty 1: 65 wrong |
| Learning from 1,000 flats: 33 cuts, 26 wrong | the middle result of 41 draws |
| With another rule, another calculation helps | tried with rules on the difference and on the product: then one cut on price − size, or on price × size, is enough |

The summary for less motion and the answers of the control use the same counts.

## What the movements stand for

| Movement | Real or presentation |
|---|---|
| Lines grow into the plot one after the other | the real cuts of the tree, the most useful next one first. How a line is drawn is presentation |
| The tint behind the dots | what the tree says for that region at that stage |
| Dots with a dark ring | flats on screen that the tree gets wrong at that stage |
| Cuts and wrong flats count along | the real counts after each cut |
| The dotted line | the rule itself, €4,000 per m² |
| Column C opens and fills from top to bottom | the values are computed from the row. The filling is presentation |
| The dots, the border and the upward axis change to the new column, from left to right | start and end are exact. The way between has no meaning |
| With price ÷ size the dotted border lies flat | the border is one fixed value of that column |
| Bars grow, 51 fields fill, percentages count up | presentation of fixed numbers. The fields do not stand for particular datasets |
| Dots pop up at the start | presentation |

## What is made up or picked

- **The flats are made up:** 30 to 120 m², 2 to 8 thousand euros per m². "Expensive"
  means above €4,000 per m². That is our rule, and since it is a ratio, the ratio is
  the column that helps.
- **The draw was picked** from the middle of 201: it is the only one that lies near
  the middle result for all five trees (7 cuts and 112 wrong, 1 and 5, 7 and 112, 7
  and 103, 7 and 112). The note says "picked from the middle of 201 draws".
- **The table shows some of the 60 rows,** from the fifth on, so that both kinds of
  flats come early. It says how many of the 60 it shows.
- **One tree, not a real model:** LightGBM, which the paper tests, combines many trees.
- **The examples for the three kinds** (district, postcode, floor) are ours.
