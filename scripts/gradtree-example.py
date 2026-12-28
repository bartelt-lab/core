"""Example data for the GradTree visual on /core-tab.

Made-up points with two features, a greedy CART-style tree and a tree trained
with gradient descent as in GradTree (Marton et al., AAAI 2024), both of depth
2. Writes the compact recording the component replays.

    python3 scripts/gradtree-example.py src/components/coretab/GradTreeExample.js
"""
import json
import sys
from statistics import NormalDist

import numpy as np

normal = NormalDist()
probit = np.vectorize(normal.inv_cdf)
cdf = np.vectorize(normal.cdf)
DEPTH, NODES, LEAVES, CLASSES, FEATURES = 2, 3, 4, 2, 2


# ---------------------------------------------------------------- the points
def points(seed=7, n=90, across=0.42, up=0.46, noise=0.02):
    """Two classes in an uneven 2 x 2 checkerboard: which side of the first
    feature a class lies on depends on the second one."""
    rng = np.random.default_rng(seed)
    out = []
    while len(out) < n:
        p = rng.uniform(0.04, 0.96, 2)
        if all(np.hypot(*(p - q)) > 0.066 for q in out):   # no overlapping dots
            out.append(p)
    x = np.round(np.array(out), 3)
    y = ((x[:, 0] + rng.normal(0, noise, n) >= across) != (x[:, 1] >= up)).astype(int)
    return x, y


# ------------------------------------------------------------------- greedy
def gini(y):
    if len(y) == 0:
        return 0.0
    p = y.mean()
    return 2 * p * (1 - p)


def best_cut(x, y):
    """Every feature, every midpoint: the cut with the lowest weighted Gini."""
    best = (np.inf, None, None)
    for f in range(FEATURES):
        v = np.unique(x[:, f])
        for t in (v[1:] + v[:-1]) / 2:
            right = x[:, f] >= t
            cost = (right.sum() * gini(y[right]) + (~right).sum() * gini(y[~right])) / len(y)
            if cost < best[0] - 1e-12:
                best = (cost, f, t)
    return best


def greedy(x, y, depth):
    """Nested dict; stops at pure nodes."""
    if depth == 0 or gini(y) == 0:
        return int(y.mean() >= 0.5)
    _, f, t = best_cut(x, y)
    right = x[:, f] >= t
    return {'f': f, 't': float(t), 'lo': greedy(x[~right], y[~right], depth - 1), 'hi': greedy(x[right], y[right], depth - 1)}


def predict(tree, p):
    while isinstance(tree, dict):
        tree = tree['hi'] if p[tree['f']] >= tree['t'] else tree['lo']
    return tree


def errors(tree, x, y):
    return int(sum(predict(tree, p) != c for p, c in zip(x, y)))


def best_depth2(x, y):
    """Exhaustive optimum for depth 2, only to know how good it could get."""
    def stump(xs, ys):
        best = min(ys.sum(), len(ys) - ys.sum())
        for f in range(FEATURES):
            order = np.argsort(xs[:, f])
            c = np.concatenate([[0], np.cumsum(ys[order])])
            k = np.arange(len(ys) + 1)
            left = np.minimum(c, k - c)
            right = np.minimum(c[-1] - c, (len(ys) - k) - (c[-1] - c))
            best = min(best, (left + right).min())
        return best
    out = len(y)
    for f in range(FEATURES):
        v = np.unique(x[:, f])
        for t in (v[1:] + v[:-1]) / 2:
            r = x[:, f] >= t
            out = min(out, stump(x[r], y[r]) + stump(x[~r], y[~r]))
    return int(out)


# ------------------------------------------------------- gradient descent tree
def entmax15(z):
    """1.5-entmax by rows (Peters et al. 2019) and its support weights."""
    z = z / 2
    s = -np.sort(-z, axis=1)
    k = np.arange(1, z.shape[1] + 1)
    mean = np.cumsum(s, 1) / k
    ss = k * (np.cumsum(s ** 2, 1) / k - mean ** 2)
    tau = mean - np.sqrt(np.maximum((1 - ss) / k, 0))
    size = (tau <= s).sum(1)
    p = np.maximum(z - tau[np.arange(len(z)), size - 1][:, None], 0) ** 2
    return p


def entmax15_vjp(p, g):
    r = np.sqrt(p)
    return r * (g - (r * g).sum(1, keepdims=True) / r.sum(1, keepdims=True))


# Leaf l: which node at each level, and which side (Equations 4 and 5).
# Side 0 is "x >= threshold", as in Equation 3.
NODE = np.array([[2 ** j - 1 + (l >> (DEPTH - j)) for j in range(DEPTH)] for l in range(LEAVES)])
SIDE = np.array([[(l >> (DEPTH - 1 - j)) & 1 for j in range(DEPTH)] for l in range(LEAVES)])


def step(I, T, L, x, y, hard=True):
    """Loss and gradients of one pass of Algorithm 1 over the whole batch."""
    n = len(y)
    P = entmax15(I)
    H = np.eye(FEATURES)[P.argmax(1)] if hard else P                       # straight-through hardmax
    a = x @ H.T - (H * T).sum(1)                                          # n x nodes, Equation 6
    soft = 1 / (1 + np.exp(-a))
    s = (soft >= 0.5).astype(float) if hard else soft                     # straight-through rounding
    branch = np.where(SIDE[None] == 0, s[:, NODE], 1 - s[:, NODE])        # n x leaves x depth
    reach = branch.prod(2)
    logits = reach @ L
    q = np.exp(logits - logits.max(1, keepdims=True))
    q /= q.sum(1, keepdims=True)
    loss = -np.log(q[np.arange(n), y] + 1e-12).mean()

    d_logits = (q - np.eye(CLASSES)[y]) / n
    dL = reach.T @ d_logits
    d_reach = d_logits @ L.T
    ds = np.zeros_like(s)
    for l in range(LEAVES):
        for j in range(DEPTH):
            others = np.prod(np.delete(branch[:, l], j, 1), 1)
            ds[:, NODE[l, j]] += d_reach[:, l] * others * (1 if SIDE[l, j] == 0 else -1)
    da = ds * soft * (1 - soft)
    dH = da.T @ x - da.sum(0)[:, None] * T
    dT = -da.sum(0)[:, None] * H
    return loss, (entmax15_vjp(P, dH), dT, dL), s, logits


def check_gradients():
    """Backpropagation against finite differences, with the rounding off."""
    rng = np.random.default_rng(0)
    x, y = rng.normal(size=(20, 2)), rng.integers(0, 2, 20)
    params = [rng.normal(size=(NODES, FEATURES)) * 0.4, rng.normal(size=(NODES, FEATURES)), rng.normal(size=(LEAVES, CLASSES))]
    _, grads, _, _ = step(*params, x, y, hard=False)
    worst = 0
    for p, g in zip(params, grads):
        for i in np.ndindex(p.shape):
            keep = p[i]
            p[i] = keep + 1e-5
            up = step(*params, x, y, hard=False)[0]
            p[i] = keep - 1e-5
            down = step(*params, x, y, hard=False)[0]
            p[i] = keep
            worst = max(worst, abs((up - down) / 2e-5 - g[i]))
    assert worst < 1e-6, worst
    return worst


def train(x, y, seed, steps=400, rates=(0.05, 0.05, 0.05)):
    """Adam on the full batch from the start ranges of Algorithm 2. Returns the
    tree after every step and the step with the lowest training loss."""
    rng = np.random.default_rng(seed)
    z = probit(x)                                                          # features to normal scores
    node_range = np.sqrt(6 / (2 ** (2 * DEPTH - 1) + FEATURES))
    leaf_range = np.sqrt(6 / (2 ** (2 * DEPTH) + CLASSES))
    params = [rng.uniform(-node_range, node_range, (NODES, FEATURES)),
              rng.uniform(-node_range, node_range, (NODES, FEATURES)),
              rng.uniform(-leaf_range, leaf_range, (LEAVES, CLASSES))]
    m, v = [np.zeros_like(p) for p in params], [np.zeros_like(p) for p in params]
    frames, losses = [], []
    for i in range(1, steps + 1):
        loss, grads, _, _ = step(*params, z, y)
        losses.append(loss)
        f = entmax15(params[0]).argmax(1)
        frames.append((f.copy(), cdf(params[1][np.arange(NODES), f]), params[2].argmax(1).copy()))
        for k, g in enumerate(grads):
            m[k] = 0.9 * m[k] + 0.1 * g
            v[k] = 0.999 * v[k] + 0.001 * g * g
            params[k] -= rates[k] * (m[k] / (1 - 0.9 ** i)) / (np.sqrt(v[k] / (1 - 0.999 ** i)) + 1e-8)
    return frames, losses, int(np.argmin(losses))


def as_tree(frame):
    f, t, leaf = frame
    child = lambda n, hi, lo: {'f': int(f[n]), 't': float(t[n]), 'hi': int(leaf[hi]), 'lo': int(leaf[lo])}
    return {'f': int(f[0]), 't': float(t[0]), 'hi': child(1, 0, 1), 'lo': child(2, 2, 3)}


STARTS, FRAMES = 12, 40
# The first twelve seeds, none left out. Seed 4 is moved up to third place, so
# that a start that fails is seen early on the page.
SEEDS = [0, 1, 4, 2, 3, *range(5, STARTS)]


def up(v):
    """Thresholds in thousandths, rounded up: the points are whole thousandths, so
    'at or above' keeps its exact meaning."""
    return int(np.ceil(v * 1000 - 1e-6))


def record():
    x, y = points()
    print('gradient check, worst difference', check_gradients())
    print('points', len(y), 'per class', (y == 0).sum(), (y == 1).sum())
    tree = greedy(x, y, 2)
    for d in range(5):
        print(f'greedy depth {d}:', errors(greedy(x, y, d), x, y), 'wrong')
    print('greedy tree', tree, 'optimum for depth 2:', best_depth2(x, y))
    runs, ends = [], []
    for number, seed in enumerate(SEEDS, 1):
        frames, losses, best = train(x, y, seed, steps=600)
        # More frames early on, where the lines move most.
        at = sorted({round(best * (k / (FRAMES - 1)) ** 1.7) for k in range(FRAMES)})
        run = [[int(''.join(map(str, f)), 2), *(up(v) for v in t), int(''.join(map(str, leaf)), 2)]
               for f, t, leaf in (frames[i] for i in at)]
        runs.append(run)
        ends.append(errors(as_tree(frames[best]), x, y))
        print(f'start {number} (seed {seed}): step {best}, loss {losses[0]:.3f} -> {losses[best]:.3f}, wrong {errors(as_tree(frames[0]), x, y)} -> {ends[-1]}, frames {len(at)}')
    thousand = lambda v: int(round(v * 1000))
    cut = lambda n: [n['f'], up(n['t'])]
    greedy_cuts = [cut(tree), cut(tree['hi']), cut(tree['lo'])]
    dump = lambda v: json.dumps(v, separators=(',', ':'))
    rows = lambda items: '\n'.join(f'  {dump(i)},' for i in items)
    return f"""// Example behind GradTreeVisual: {len(y)} made-up points and the two trees computed
// for them, all with three cuts. Written by scripts/gradtree-example.py; nothing is placed
// by hand. Positions are in thousandths of the square, the origin is bottom left.
// Cuts are ordered root, child at or above the root's threshold, child below.

// [across, up, class]
export const POINTS = {dump([[thousand(a), thousand(b), int(c)] for (a, b), c in zip(x, y)])}

// Greedy tree (CART's rule: every feature and threshold tried, lowest Gini
// impurity wins, then the cut stays). Cuts are [feature, threshold]; each region
// takes the class most of its points have.
export const GREEDY = {dump(greedy_cuts)}

// Gradient descent on the whole tree at once, in the manner of GradTree (hard
// cuts, straight-through gradients), from the first {STARTS} random starts; the fifth
// is moved up to third place, so that a start that fails is seen early. Each
// row is one start up to its lowest loss, each entry one recorded moment:
// [features as 3 bits, threshold, threshold, threshold, leaf classes as 4 bits],
// leaves in the order of the cuts, at or above the threshold first.
export const RUNS = [
{rows(runs)}
]
"""


if __name__ == '__main__':
    text = record()
    if len(sys.argv) > 1:
        open(sys.argv[1], 'w').write(text)
