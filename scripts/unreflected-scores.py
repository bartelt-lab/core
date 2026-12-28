"""Check the scores in src/components/coretab/UnreflectedCases.js against the paper.

    python3 scripts/unreflected-scores.py paper.pdf     (arXiv 2503.09159v1; needs numpy and pdftotext)

Tables 1, 8 and 9 are compared number by number. The case with five checks is an
average over Table 7, worked out here: all datasets that have both procedures.
"""
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

MODELS = ['LightGBM', 'XGBoost', 'MLP', 'TabM']
CASES = Path(__file__).parent.parent / 'src/components/coretab/UnreflectedCases.js'
text = subprocess.run(['pdftotext', '-layout', sys.argv[1], '-'], capture_output=True, text=True, check=True).stdout


def scores(line):
    """Every 'mean (spread)' of a line, or '-' where a run was not possible."""
    return [np.nan if value == '-' else float(value) for value in re.findall(r'(?<![\w(.])(-|\d+(?:\.\d+)?)(?: \([\d.]+\)|\s|$)', line)]


def stored(case):
    source = CASES.read_text()
    start = source.index(f'\n  {case}: {{')
    before, after = re.search(r'scores: \[\[(.*?)\], \[(.*?)\]\]', source[start:]).groups()
    return [[None if value.strip() == 'null' else float(value) for value in side.split(',')] for side in (before, after)]


def check(case, expected):
    same = stored(case) == expected
    print('ok  ' if same else 'DIFFERS', case, expected if same else (stored(case), expected))
    return same


results = []

# Table 8: before and after a telling column is taken out.
table8 = text[text.index('Table 8:'):text.index('Table 9:')].split('\n')
for case, name in {'taxi': 'nyc-taxi', 'soil': 'visualizing', 'houses': 'Brazilian', 'sulfur': 'sulfur', 'gpu': 'SGEMM'}.items():
    line = next(index for index, row in enumerate(table8) if row.strip().startswith(name))
    results.append(check(case, [scores(table8[line])[-4:], scores(table8[line + 1])[-4:]]))

# Table 9, third column: the taxi with the trip duration. Before it stands the
# state that Table 8 gives with one digit more.
table9 = text[text.index('Table 9:'):].split('\n')
rows = {}
for index, row in enumerate(table9):
    if row.split() and row.split()[0] in MODELS and '(' in row:
        rows[row.split()[0]] = (scores(row)[2], scores(table9[index + 1])[2])
assert all(abs(rows[name][0] - value) < 0.001 for name, value in zip(MODELS, stored('taxi')[1]))
results.append(check('duration', [stored('taxi')[1], [rows[name][1] for name in MODELS]]))

# Table 7: one check against five.
table7 = text[text.index('F ULL R ESULTS'):text.index('Table 7:')]
once, five = ([sum((scores(row) for row in re.findall(rf'{name} \({how}\)(.*)', table7)), []) for name in MODELS] for how in ('Holdout', '5CV'))
once, five = np.array(once), np.array(five)
both = ~np.isnan(five).any(axis=0)
once, five = once[:, both], five[:, both]
print(f'     {both.sum()} datasets, five checks better in {(five < once).sum()} of {five.size}')
# Average places tell another story than average errors, so no place is claimed.
for how, side in (('one check', once), ('five checks', five)):
    places = np.array([[(row < value).sum() + ((row == value).sum() + 1) / 2 for value in row] for row in side.T])
    print(f'     average place with {how}:', dict(zip(MODELS, places.mean(axis=0).round(2).tolist())))
results.append(check('cv', [np.round(side.mean(axis=1), 4).tolist() for side in (once, five)]))

# Table 1: average places.
table1 = text[text.index('Avg. Rank'):text.index('KNN  ')]
place = {name.strip(): float(value) for name, value in re.findall(r'^ +(\S.*?) {2,}([\d.]+) ', table1, re.M)}
results.append(check('tuned', [
    [place['LightGBM'], place['XGBoost'], place['MLP'], None],
    [place['LightGBM'], place['XGBoost (ours, 5CV)'], place['MLP (ours, 5CV)'], None],
]))
sys.exit(not all(results))
