# Lost in Aggregation: why the animation says what it says

For `src/components/coretab/AggregationVisual.jsx`. The rules behind it are in
[paper-animations.md](../paper-animations.md).

- **Paper:** Tschalzev, Lüdtke, Stuckenschmidt, Bartelt, *Lost in Aggregation: How
  Benchmarks Overlook Irreplaceable Model Strengths*, arXiv 2608.18919v1, 2026.
- **Pages** are pages of that PDF, 1 to 15, as printed.
- **Data:** the counts of Figure 4 (page 4), in the component itself (`MODELS`).
  There is no script: nothing is trained or simulated.
- **Author's OK:** not asked yet.

## What comes from the paper

| On screen | Page | The paper |
|---|---|---|
| Overall rankings can hide which models are irreplaceable on particular datasets | 1 | aggregates "can obscure a different question: which models are necessary to attain peak performance on particular datasets?" |
| The ranking mainly rewards models that rarely do badly | 1, 3 | "common aggregation metrics are highly correlated and largely measure consistency and avoiding failures"; "Aggregation rewards failure avoidance" |
| 51 datasets, 27 models, TabArena benchmark | 2 | "27 models evaluated on 51 carefully curated datasets" |
| Place (Elo), and the order of the list | 2, 4 | "ELO is used as the main metric"; Figure 4, "sorted by ELO (rightmost is best)", counted from the right |
| Star: one model alone on top. It is irreplaceable there | 2 | "irreplaceable on dataset d if it is the only member of" the peak set |
| Elsewhere, several are statistically level; they share the top | 2 | the peak set "contains all models that are not statistically separated from the empirical best model" |
| At the top: the best average result, or not significantly worse in a statistical test | 2 | "the model with the lowest average error across folds"; "one-sided Wilcoxon signed-rank test with α = 0.05" |
| That holds for nine of the 27 models | 3 | "9/27 models analyzed are irreplaceable"; the same nine in Figure 4 |
| CatBoost, place 9, is irreplaceable on three datasets | 4, 11 | Figure 4; "only CatBoost remains necessary to obtain peak performance on three datasets" |
| RealMLP, place 4, on none ("never"); it shares the top on 2 | 3, 4 | "is never irreplaceable and reaches the peak-performance frontier on only two datasets"; Figure 4 |
| All other places and counts in the list and in the answers | 4 | Figure 4, "1st (irreplaceable)" for alone, "1st (sufficient)" for shared |
| \* TabSTAR was pretrained on some of these datasets; its strength may come from that | 10 | "TabSTAR’s strong performance may result from leaks since part of the TabArena datasets were used for pretraining the model" |
| Elo is a rating built from pairwise comparisons | 7 | "treats model comparison as a collection of pairwise matches across evaluation units" |
| The counts can change when models are added | 13 | "adding many closely related models can change the frontier" |
| The ranking stays useful for choosing a robust default model | 1, 9 | "Such aggregates are useful for selecting robust default models"; "remain useful for identifying strong default models" |

The animation uses Figure 4 throughout, for the places and for all counts.

## What is computed

| On screen | How it comes about |
|---|---|
| The counts, also those too small to be printed in Figure 4 | the bars are vector graphics. Their heights were measured and divided by the height of one dataset: every part is a whole number, every bar adds up to 51, and the printed numbers agree |
| 25 stars | 1 + 8 + 6 + 2 + 1 + 3 + 1 + 1 + 2, the "alone" counts of the nine models |
| 26 datasets: several models share the top | 51 minus 25 |
| The other 17 of 27 are never alone at the top | 27 minus the ten in the list; Figure 4 shows none for them |
| Without a model, the best result is lost on as many datasets as it has stars. None of the other models tested matches it there | follows from the definition on page 2: where a model is the only member of the peak set, it is significantly better than every other one |
| Where it shares the top, another model can step in | also from the definition: another member of the peak set is left. Page 1 calls such a model sufficient, "although alternatives exist" |

The answers hold for one model at a time. For two models the counts could not simply
be added: a dataset that only these two share would be lost as well.

## What the movements stand for

| Movement | Real or presentation |
|---|---|
| 51 marks pop up, the ranking fills row by row | presentation; one mark is one dataset |
| 25 marks turn into stars | the number is real, which marks they are is not (see below) |
| Each star flies to a model, and the number at the right counts along | the star belongs to a dataset where this model is alone at the top. The final numbers are real, the order is presentation |
| The other 26 marks move together | they are the datasets with several models at the top |
| CatBoost and RealMLP get a frame at the end | the comparison in the last caption |
| A dotted line between two rows | places are left out there |
| A model is taken out: its name is crossed out, its stars fall and leave outlines, the number turns to minus | the datasets where no other model matches it. The other rows stay as they are: a new ranking without the model is not computed |

With less motion, the last picture and all four captions are there from the start.

## What is made up or picked

- **No number is made up.**
- **Which mark becomes a star is made up.** The stars are spread evenly over the 51
  marks, since Figure 4 gives counts and no names of datasets. So no mark carries a
  name.
- **Ten of 27 models are listed:** all nine that are alone at the top somewhere, and
  RealMLP as the example of a high place without a star. The note on screen says so.
- **CatBoost and RealMLP are picked for the last caption** because they show the
  contrast. The paper names both as its examples (pages 3 and 4).
- **"Level" is our plain word** for "not significantly worse than the best". The paper
  itself calls this a "sufficiently close approximation to indistinguishability"
  (page 2).
