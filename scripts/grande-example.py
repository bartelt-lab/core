"""Example data for the GRANDE visual on /core-tab.

Made-up parcels (does it arrive late?) and two small forests of decision trees
trained on them by gradient descent as in GRANDE (Marton et al., ICLR 2024):
hard cuts with straight-through gradients, the softsign split function, all
trees at once. One forest has a weight per leaf, the other one weight per tree,
the alternative the paper compares with. Writes the compact recording the
component replays; prints the numbers its texts quote.

    python3 scripts/grande-example.py src/components/coretab/GrandeExample.js

With --seeds it also trains 20 pairs of forests, to compare the two kinds and to
tell how usual a tree is that decides almost alone.
"""
import json
import sys
from statistics import NormalDist

import numpy as np

normal = NormalDist()
probit = np.vectorize(normal.inv_cdf)
TREES, NODES, LEAVES, FEATURES = 24, 3, 4, 5
KM, KG, CUSTOMS, SNOW, EXPRESS = range(FEATURES)
SEED, STEPS = 1, 2000                      # the first of the four looked at; see --seeds
MOMENTS = [0, 10, 20, 35, 50, 70, 95, 125, 165, 220, 300, 420, 700, 2000]   # denser while more changes
# Places in the list of new parcels, picked to show different situations: one
# strong tree; an express parcel again, but with customs; a strong tree that is
# wrong, third so that a failure is seen early; snow on a long way.
CASES = [4, 21, 26, 3]


# --------------------------------------------------------------- the parcels
def parcels(n, seed):
    rng = np.random.default_rng(seed)
    km = np.round(rng.uniform(10, 1200, n))
    kg = np.round(rng.uniform(0.5, 30, n), 1)
    customs, snow, express = (rng.random(n) < 0.18), (rng.random(n) < 0.25), (rng.random(n) < 0.25)
    late = np.select(
        [customs, express, snow & (km >= 350), snow, (km >= 700) & (kg >= 15)],
        [0.95, 0.05, 0.9, 0.15, 0.85], 0.08)
    x = np.stack([km, kg, customs, snow, express], 1).astype(float)
    return x, (rng.random(n) < late).astype(int), late


def scale(x):
    """Numbers to a bell curve by their quantile, as in the paper; yes/no to 1/-1."""
    share = lambda v, low, high: probit(np.clip((v - low) / (high - low), 1e-3, 1 - 1e-3))
    return np.concatenate([share(x[:, :1], 9.5, 1200.5), share(x[:, 1:2], 0.45, 30.05), 2 * x[:, 2:] - 1], 1)


def unscale(feature, threshold):
    low, high = ((9.5, 1200.5), (0.45, 30.05))[feature]
    return low + (high - low) * normal.cdf(threshold)


# ---------------------------------------------------------------- the forest
def softmax(a):
    e = np.exp(a - a.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def forward(params, x, per_leaf, hard=True):
    """`hard` is the real forest; without it the cuts are soft, for the check."""
    index, cuts, votes, weights = params
    soft = softmax(index)
    pick = np.eye(FEATURES)[index.argmax(2)] if hard else soft
    away = x[:, None, None, :] - cuts[None]
    z = (away * pick[None]).sum(3)
    s = (z >= 0).astype(float) if hard else 0.5 * (z / (1 + np.abs(z)) + 1)
    a, b, c = s[:, :, 0], s[:, :, 1], s[:, :, 2]
    leaf = np.stack([a * b, a * (1 - b), (1 - a) * c, (1 - a) * (1 - c)], 2)
    vote = (leaf * votes[None]).sum(2)
    raw = (leaf * weights[None]).sum(2) if per_leaf else np.broadcast_to(weights[:, 0], vote.shape)
    share = softmax(raw)
    out = (share * vote).sum(1)
    return dict(soft=soft, pick=pick, away=away, z=z, s=s, leaf=leaf, vote=vote, share=share, out=out, p=1 / (1 + np.exp(-out)))


def gradients(params, x, y, per_leaf, hard=True):
    index, cuts, votes, weights = params
    f = forward(params, x, per_leaf, hard)
    d_out = ((f['p'] - y) / len(y))[:, None]
    d_vote = f['share'] * d_out
    d_raw = f['share'] * (f['vote'] - f['out'][:, None]) * d_out
    d_leaf = d_vote[:, :, None] * votes[None]
    d_weights = np.zeros_like(weights)
    if per_leaf:
        d_weights = (d_raw[:, :, None] * f['leaf']).sum(0)
        d_leaf = d_leaf + d_raw[:, :, None] * weights[None]
    else:
        d_weights[:, 0] = d_raw.sum(0)
    a, b, c = (f['s'][:, :, node] for node in range(NODES))
    d_s = np.stack([
        d_leaf[:, :, 0] * b + d_leaf[:, :, 1] * (1 - b) - d_leaf[:, :, 2] * c - d_leaf[:, :, 3] * (1 - c),
        a * (d_leaf[:, :, 0] - d_leaf[:, :, 1]),
        (1 - a) * (d_leaf[:, :, 2] - d_leaf[:, :, 3])], 2)
    # Straight through: the hard cut passes on the slope of the softsign.
    d_z = d_s * 0.5 / (1 + np.abs(f['z'])) ** 2
    d_pick = (d_z[:, :, :, None] * f['away']).sum(0)
    d_index = f['soft'] * (d_pick - (f['soft'] * d_pick).sum(2, keepdims=True))
    return [d_index, -d_z.sum(0)[:, :, None] * f['pick'], (d_vote[:, :, None] * f['leaf']).sum(0), d_weights]


def check_gradients():
    """Against finite differences of the soft forest; returns the worst error."""
    rng = np.random.default_rng(0)
    x, y, worst = rng.normal(size=(20, FEATURES)), rng.integers(0, 2, 20), 0
    for per_leaf in (True, False):
        params = [rng.normal(size=(4, NODES, FEATURES)), rng.normal(size=(4, NODES, FEATURES)), rng.normal(size=(4, LEAVES)), rng.normal(size=(4, LEAVES))]
        loss = lambda: -np.log(np.where(y, *(lambda p: (p, 1 - p))(forward(params, x, per_leaf, False)['p']))).mean()
        for param, grad in zip(params, gradients(params, x, y, per_leaf, False)):
            for i in np.ndindex(param.shape):
                old = param[i]
                param[i] = old + 1e-5
                up = loss()
                param[i] = old - 1e-5
                down = loss()
                param[i] = old
                worst = max(worst, abs((up - down) / 2e-5 - grad[i]))
    return worst


def train(seed, per_leaf, rates=(0.02, 0.02, 0.05, 0.02)):
    """Adam on small batches with a falling step size. Returns the forest at
    every moment of MOMENTS."""
    rng = np.random.default_rng(seed)
    x, y, _ = parcels(2000, 100)
    x = scale(x)
    params = [rng.normal(0, 0.05, (TREES, NODES, FEATURES)), rng.normal(0, 0.8, (TREES, NODES, FEATURES)),
              rng.normal(0, 0.05, (TREES, LEAVES)), rng.normal(0, 0.05, (TREES, LEAVES))]
    mean, square, kept = [np.zeros_like(p) for p in params], [np.zeros_like(p) for p in params], []
    for step in range(STEPS + 1):
        if step in MOMENTS:
            kept.append([p.copy() for p in params])
        batch = rng.integers(0, len(y), 64)
        slow = 0.5 * (1 + np.cos(np.pi * step / (STEPS + 1)))
        for k, grad in enumerate(gradients(params, x[batch], y[batch], per_leaf)):
            mean[k] = 0.9 * mean[k] + 0.1 * grad
            square[k] = 0.999 * square[k] + 0.001 * grad ** 2
            params[k] -= rates[k] * slow * (mean[k] / (1 - 0.9 ** (step + 1))) / (np.sqrt(square[k] / (1 - 0.999 ** (step + 1))) + 1e-8)
    return kept


# ------------------------------------------------------------- the recording
def rule(params, tree, leaf):
    """The cuts on the way to a leaf as [feature, 1 at or above / 0 below, value],
    without cuts that all parcels pass on the same side."""
    index, cuts, _, _ = params
    way = [(0, leaf < 2), (1 if leaf < 2 else 2, leaf % 2 == 0)]
    out = []
    for node, above in way:
        feature = int(index[tree, node].argmax())
        cut = cuts[tree, node, feature]
        if feature <= KG:
            if abs(cut) < 3:
                out.append([feature, int(above), round(unscale(feature, cut))])
        elif abs(cut) < 1:
            out.append([feature, int(above), 0])
    return out


def main():
    print('gradient check, worst error', check_gradients())
    new, truth, chance = parcels(1000, 999)
    scaled = scale(new)
    print('late among the new parcels', truth.sum(), '| best possible, expected mistakes', round(1000 * np.minimum(chance, 1 - chance).mean()))
    print('the rule itself is wrong about', int(((chance >= 0.5) != truth).sum()), 'of the new parcels')
    kept = {per_leaf: train(SEED, per_leaf) for per_leaf in (True, False)}
    wrong = lambda params, per_leaf: int(((forward(params, scaled, per_leaf)['p'] >= 0.5) != truth).sum())
    # One digit more than the thousandths, so that rounding to percent stays right.
    mille = lambda shares: [int(v) if v == int(v) else v for v in (round(1000 * float(s), 1) for s in shares)]

    def look(params, per_leaf, case):
        f = forward(params, scaled[case:case + 1], per_leaf)
        leaves = f['leaf'][0].argmax(1)
        return leaves, f['share'][0], (f['vote'][0] >= 0).astype(int), float(f['p'][0])

    frames = []
    for own, fixed in zip(kept[True], kept[False]):
        leaves, share, late, _ = look(own, True, CASES[0])
        _, fixed_share, fixed_late, _ = look(fixed, False, CASES[0])
        cut = np.take_along_axis(own[1], own[0].argmax(2)[:, :, None], 2)[:, :, 0]
        lean = np.round(10 * np.clip(cut, -3, 3)).astype(int)
        frames.append([wrong(own, True), [int(v) for v in lean.ravel()], ''.join(map(str, leaves + 4 * late)), mille(share), ''.join(map(str, fixed_late)), mille(fixed_share)])
    own, fixed = kept[True][-1], kept[False][-1]
    cases = []
    for case in CASES:
        leaves, share, late, p = look(own, True, case)
        _, _, fixed_late, _ = look(fixed, False, case)
        top = int(share.argmax())
        cases.append([[float(v) if k == KG else int(v) for k, v in enumerate(new[case])], int(truth[case]), round(100 * p), ''.join(map(str, leaves + 4 * late)), mille(share), rule(own, top, int(leaves[top])), ''.join(map(str, fixed_late))])
        print('parcel', case, new[case], 'late' if truth[case] else 'on time', f'forest: {p:.2f} late, strongest tree {top}: {share[top]:.2f}', cases[-1][5])

    shares = forward(own, scaled, True)['share']
    top = shares.max(1)
    print('strongest tree, share over 1,000 new parcels: 10% / median / 90% / max', np.percentile(top, [10, 50, 90, 100]).round(3))
    print('different strongest trees', len(set(shares.argmax(1))), '| above 80%:', int((top > 0.8).sum()), 'parcels')
    print('wrong of 1,000 new parcels: weight per leaf', wrong(own, True), '| weight per tree', wrong(fixed, False))
    if '--seeds' in sys.argv:
        pairs, heavy = [], []
        for seed in range(1, 21):
            both = [train(seed, k)[-1] for k in (True, False)]
            pairs.append([wrong(both[0], True), wrong(both[1], False)])
            heavy.append(forward(both[0], scaled, True)['share'].max(1))
        pairs, heavy = np.array(pairs), np.array(heavy)
        many = (heavy > 0.8).sum(1)
        print('20 random starts, strongest tree above 80%: parcels per start', many.tolist(), 'mean', many.mean(), '| starts without any', int((many == 0).sum()))
        print('20 random starts, median share of the strongest tree', np.median(heavy, 1).round(2).tolist())
        print('20 random starts, mean wrong per leaf / per tree', pairs.mean(0), 'fewer with leaf weights in', int((pairs[:, 0] < pairs[:, 1]).sum()), 'ties', int((pairs[:, 0] == pairs[:, 1]).sum()))

    dump = lambda v: json.dumps(v, separators=(',', ':'))
    rows = lambda items: '\n'.join(f'  {dump(i)},' for i in items)
    return f"""// Example behind GrandeVisual: two forests of {TREES} trees, trained by gradient descent on
// 2,000 made-up parcels. Written by scripts/grande-example.py; nothing is placed by
// hand. Shares are in thousandths and add up to 1,000 (rounded) over a forest.

// One entry per recorded training step ({', '.join(map(str, MOMENTS))}): [parcels decided wrongly out of 1,000 new ones,
// thresholds of the three cuts of every tree (tenths, -30 to 30),
// then for the first parcel below, one digit per tree: the leaf it lands in, plus 4 if
// that leaf says late; the tree's share; and for the forest with one weight
// per tree: 1 if the tree says late; the tree's share].
export const TRAINING = [
{rows(frames)}
]

// New parcels, not seen in training, picked to show different situations:
// [[km, kg, customs, snow, express], arrived late, the forest's chance of late in percent,
// leaf and vote per tree as above, share per tree, the cuts on the strongest
// tree's way as [column, 1 at or above / 0 below, value], votes of the forest
// with one weight per tree, whose shares stay those of the last step].
export const PARCELS = [
{rows(cases)}
]
"""


if __name__ == '__main__':
    text = main()
    paths = [a for a in sys.argv[1:] if not a.startswith('--')]
    if paths:
        open(paths[0], 'w').write(text)
