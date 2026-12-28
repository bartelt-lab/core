# GRANDE: why the animation says what it says

For `src/components/coretab/GrandeVisual.jsx`. The rules behind it are in
[paper-animations.md](../paper-animations.md).

- **Paper:** Marton, Lüdtke, Bartelt, Stuckenschmidt, *GRANDE: Gradient-Based
  Decision Tree Ensembles for Tabular Data*, ICLR 2024.
- **Pages** are pages of the PDF arXiv 2309.17130v3, 1 to 27, the same as the printed
  numbers. It is headed "Published as a conference paper at ICLR 2024". The site links
  to the page of the ICLR proceedings; that PDF was not compared.
- **Data:** `GrandeExample.js`, written by `scripts/grande-example.py`. Running the
  script again gives the same file. With `--seeds` it also trains the 20 random
  starts that the note quotes.
- **Author's OK:** not asked yet.

## What comes from the paper

| On screen | Page | The paper |
|---|---|---|
| GRANDE trains many decision trees together, not one after another | 1, 3 | "learning hard, axis-aligned decision tree ensembles using end-to-end gradient descent"; "GRANDE learns all parameters of the ensemble jointly" |
| XGBoost builds tree after tree | 3 | "the sequential induction of the individual trees and the sequential combination of individual trees via boosting", said of XGBoost and CatBoost |
| Which trees count most depends on the case; GRANDE learns which count when | 4 | "Instead of using one weight per estimator, we use one weight for each leaf"; "instance-wise weights that can be learned within the gradient-based optimization" |
| Each light is a tree's weight for this parcel; the parcel reaches one leaf in every tree | 4 | "a softmax is applied on these chosen weights for each sample"; "computing a weighted average" |
| New parcels, not seen in training, get weights too | 5 | "permits calculating instance-wise weights even for unseen samples" |
| For comparison: one weight per tree, the same for every parcel | 4 | "learning one weight for each estimator and using a softmax over all weights" |
| In the paper worse on 14 of 19 tables, better on 3 | 17 | recounted in Table 11 as printed, with three decimals; the other two are equal |
| 10 of 19 times first of four methods | 6 | recounted in Table 2: GRANDE, XGBoost, CatBoost, NODE; macro F1 on test data, tuned |
| 7 of the 9 tables under 3,000 rows, 3 of the 10 larger ones | 6, 7, 13 | "the results of GRANDE are especially good for small datasets"; ranks from Table 2, rows from Table 5. The line at 3,000 rows is ours |
| 47 s mean runtime; NODE 131 s, CatBoost 3.7 s, XGBoost 0.2 s | 16 | Table 9, means 46.512, 130.80, 3.66 and 0.175 |
| GRANDE builds on GradTree, which trains a single tree this way | 2 | "We extend GradTree (Marton et al., 2023) from individual trees to an end-to-end gradient-based tree ensemble" |
| The paper's forests have 512 to 2,048 larger trees | 25 | Table 25: number of estimators, and depth 4 or 6 (here depth 2) |
| One picked phishing case in which one of 1,024 trees carries 94% | 8 | "for an exemplary instance"; "accounts for 94% of the prediction"; "1024 total estimators" |
| It does not say what is usual | all | searched: Table 16 (page 20) says how often the same tree is on top, no table says how much the top tree carries on average |
| Whether such specialised trees help depends on the dataset | 21 | "the benefit of learning local expert estimators is dataset-dependent" |
| 19 public datasets with two classes, 500 to 96,320 rows | 5, 13 | "19 binary classification datasets"; Table 5 |
| In all ten first places the lead is smaller than the spread; one is a tie with CatBoost | 6 | recomputed from Table 2: the lead over the second best against GRANDE's own standard deviation; numerai28.6 has 0.519 twice |
| With default settings first 9 times | 15 | recounted in Table 8 |
| 11 settings tuned for GRANDE, 4 for XGBoost, 3 for CatBoost | 22 | "a total of 11 hyperparameters"; "for XGBoost and CatBoost we only optimized 4 and 3 hyperparameters, respectively" |
| With only 4, GRANDE is first 7 times and CatBoost 6 | 22, 24 | "we similarly only optimized 4 parameters"; recounted in Table 24 |

The two sentences shown to visitors who asked for less motion repeat the first and the
fourth row.

## What is computed from the example

Two forests of 24 trees with three cuts each learn from the same 2,000 parcels. One has
a weight per leaf, the other a weight per tree. Mistakes are counted on 1,000 new
parcels.

| On screen | How it comes about |
|---|---|
| Wrong: 418 of 1,000 at the start, 97 at the end | the forest on screen, at step 0 and step 2,000 |
| With one weight per tree 94, within chance | the second forest. 8 parcels are wrong only in the first forest, 5 only in the second |
| The rule the parcels were made with would miss 88 | each parcel is late with a set probability, so even this rule fails at times |
| The label at the strongest tree and its cuts, for example "from 345 km, snow" | read from the trained forest, thresholds turned back into km and kg. The strongest trees carry 88, 18, 91 and 29 % of the four parcels |
| Parcel 1 to 4: the forest says on time, late, on time, late; parcel 3 arrives late | chance of late 4%, 98%, 4%, 94%; from 50% on it says late |
| Other trees share the decision; another tree leads | the strongest trees of parcels 1 to 4 are numbers 3, 11, 3 and 19, counted from 0 |
| At most 34% for half of the parcels, above 80% for a fifth | median 0.338; 201 of 1,000 |
| Over 20 random starts above 80% for 6% on average, for none in 11 starts | `--seeds`: 63 of 1,000 on average |
| Both forests are wrong about equally often | `--seeds` as well: 93.65 with leaf weights and 92.35 with tree weights on average |

The training keeps the paper's hard cuts with straight-through gradients, the softsign
split function (page 4), the softmax over leaf weights, the sigmoid at the end (Figure
2, page 5), and Adam with batches of 64 and a cosine decay (page 22). It leaves out the
subsets of features and rows, dropout, weight averaging and the focal factor.

## What the movements stand for

| Movement | Real or presentation |
|---|---|
| All trees sway at the same time while they learn | the thresholds of all cuts at 14 recorded steps. In between the picture glides, as the note says. A tree does not show when a cut changes its feature |
| Lights grow and shrink while the forest learns | the recorded share of each tree for parcel 1; the area of a light is the share |
| A light jumps to another leaf | the parcel falls into another leaf at that step |
| The number of wrong parcels changes | recorded at the 14 steps, in between it glides |
| A parcel climbs all trees at once to one leaf each | the leaf is recorded. The climb itself is presentation |
| Paths and lights are brighter in some trees, none is dark | every tree takes part, with its share |
| Round and yellow is late, a blue star is on time | what the leaf says; the sign of its value |
| Row below: colours change, sizes stay | the votes of the second forest; its weights do not depend on the parcel |
| Stars, ground, shape of the trees | presentation |

## What is made up or picked

- **The parcels are made up:** distance, weight, customs, snow, express, and a rule
  for the chance of being late. The note says so.
- **The four parcels are picked** from the new ones: one with a strong tree, an express
  parcel with customs, one with a strong tree that is wrong, and snow on a long way.
  The wrong one comes third, so that a mistake is seen early.
- **The random start is number 1,** the first of four that were looked at. A tree that
  decides almost alone is unusually common in it. The note says so, with the numbers
  over 20 starts.
- **The step size for the weights** (0.02) was picked among four settings. The search
  was not kept; the script holds the one that was chosen.
- **The example does not show a gain from the weights.** The note says so. The gain is
  a result of the paper (Table 11).
