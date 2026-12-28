# GradTree: why the animation says what it says

For `src/components/coretab/GradTreeVisual.jsx`. The rules behind it are in
[paper-animations.md](../paper-animations.md).

- **Paper:** Marton, Lüdtke, Bartelt, Stuckenschmidt, *GradTree: Learning
  Axis-Aligned Decision Trees with Gradient Descent*, AAAI 2024.
- **Pages** are pages of the published PDF, 1 to 9 (printed 14323 to 14331).
  "arXiv" is the longer version 2305.03515v7 with its appendix, used only for
  training settings.
- **Data:** `GradTreeExample.js`, written by `scripts/gradtree-example.py`. Running
  the script again gives the same file.
- **Author's OK:** not asked yet.

## What comes from the paper

| On screen | Page | The paper |
|---|---|---|
| GradTree learns all cuts of a decision tree together, the way neural networks are trained | 1 | "learning hard, axis-aligned DTs based on a joint optimization of all tree parameters using gradient descent" |
| The usual way: make the cut that is best right now, then keep it | 1, 2 | "the prevailing method to learn a DT is a greedy procedure that minimizes the impurity at each internal node"; "sequentially selecting the optimal split at each node" |
| GradTree improves random cuts all together, in many small moves (gradient descent) | 1, 5 | as in the first row; "random restarts to avoid bad initial parametrizations" |
| That is why GradTree, in the paper, makes several starts and keeps the best | 5 | "random restarts …, where the best parameters are selected based on the validation loss" |
| How it ends depends on the random cuts at the start | 5 | "bad initial parametrizations", and computed: see the twelve starts below |
| Three cuts make a small decision tree | 3 | "2^d − 1 equals the number of internal nodes": depth 2 has three |
| On new data, GradTree came first on 13 of 22 two-class datasets, CART on 6 | 5, 6 | "achieving the best performance on 13 datasets as compared to only 6 datasets for CART"; recounted in Table 1 (five methods, macro F1 on test data, tuned settings) |
| With more classes CART was ahead overall | 6, 7 | "For multi-class datasets, GradTree achieved the second-best overall performance"; Table 2, mean reciprocal rank 0.774 for CART and 0.619 for GradTree |

## What is computed from the example

The mistakes are counted in the browser from the lines on screen, on the 90 dots
that both trees learn from.

| On screen | How it comes about |
|---|---|
| Left: 42, 36, 27, 21 of 90 wrong after 0, 1, 2, 3 cuts (the picture shows "–" before the first) | CART's rule: every feature and every threshold is tried, the lowest Gini impurity wins, then the cut stays |
| Right: start 1 ends with 1 wrong; the twelve starts with 1, 4, 26, 1, 1, 1, 27, 31, 1, 1, 1, 30 | gradient descent on the whole tree, in the manner of the paper's Algorithm 1 |
| 4 of 12 starts end worse than step by step | those with 26, 27, 31 and 30, against 21 |
| The step-by-step tree is always the same | nothing in it is random |

The training on the right keeps the paper's hard cuts with straight-through
gradients, 1.5-entmax for the choice of the feature, and the starting ranges of
its Algorithm 2 (arXiv, page 10). It is simplified, as the note on screen says:
all dots at once instead of batches, depth 2, a learning rate of 0.05 for
everything, no averaging of weights and no pruning. There is no validation set, so
each run is shown up to its lowest training loss within 600 steps ("the state the
training itself scores best").

## What the movements stand for

| Movement | Real or presentation |
|---|---|
| Left: three lines, one after the other; each turns white and stays | the real order and place of the greedy cuts. How a line is drawn is presentation |
| Right: three lines appear, then move at the same time | the recorded run, up to 40 moments each, more of them early on. Between two moments a threshold glides |
| A line on the right jumps from upright to level | the cut changes to the other feature, which is a switch in the method too |
| Lines are always straight along one axis and split only their own region | page 1, "hard, axis-aligned"; page 5, the tree "can be converted into an equivalent vanilla DT representation at each point in time" |
| The number of wrong dots goes up and down on the right | the real course of the training |
| Dots pop up at the start | presentation |

## What is made up or picked

- **The 90 dots are made up:** an uneven checkerboard of two by two fields, so that
  the best place for one cut depends on the other feature. This is the situation
  of Figure 1 (page 2).
- **They were picked:** out of about 360 such sets, one where the step-by-step tree
  stays far behind at three cuts. The note says "chosen so that the difference is
  large". With one more level the step-by-step tree gets 6 wrong, with two more 1.
  The search itself was not kept; the script holds the set that was chosen.
- **The twelve starts are not picked:** they are the random seeds 0 to 11. Seed 4 is
  moved up to third place, so that a start that fails is seen early.
