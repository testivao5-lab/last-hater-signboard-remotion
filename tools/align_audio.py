#!/usr/bin/env python3
"""Align script units (old SEGMENTS text) to per-utterance ASR words from the real narration.
Outputs ~/work/align.json : list of {idx, line, sp, text, t0, t1, score, ...} and coverage report.
Run locally (needs edlib):  python3 tools/align_audio.py
"""
import json, re, os, sys
import edlib

W = os.path.expanduser('~/work')
U = json.load(open(f'{W}/utt_all.json'))
S = json.load(open(f'{W}/segs_old.json'))

EQ = {'ড়': 'ড', 'ঢ়': 'ঢ', 'য়': 'য', 'ৎ': 'ত', 'ঁ': '', 'ং': 'ঙ', 'ঃ': '', '্': '', 'ঽ': '',
      'ঈ': 'ই', 'ী': 'ি', 'ঊ': 'উ', 'ূ': 'ু', 'ণ': 'ন', 'শ': 'স', 'ষ': 'স', 'য': 'জ', 'ঋ': 'র', 'ৃ': 'ৃ'}


def norm(s):
    out = []
    for ch in s:
        if '\u0980' <= ch <= '\u09ff':
            ch = EQ.get(ch, ch)
            out.extend(ch)
    return ''.join(out)


# ---- audio char stream
achars, atime, autt, awend, awst = [], [], [], [], []
words = []
for u in U:
    if u['b'] - u['a'] < 0.1:
        continue
    ws = []
    for (st, en, w, p) in u['words']:
        if st > u['b'] + 0.05:  # hallucinated tail
            continue
        st = max(st, u['a'])
        en = min(max(en, st + 0.05), u['b'])
        if ws and ws[-1][2] == w and abs(ws[-1][0] - st) < 0.01:
            continue
        ws.append((st, en, w))
    for (st, en, w) in ws:
        n = norm(w)
        if not n:
            continue
        wi = len(words)
        words.append({'st': st, 'en': en, 'w': w, 'u': u['i']})
        for k, ch in enumerate(n):
            achars.append(ch)
            atime.append(st + (en - st) * k / len(n))
            autt.append(u['i'])
            awst.append(wi)

A = ''.join(achars)

# ---- script char stream
schars, sunit = [], []
for i, s in enumerate(S):
    n = norm(s['text'])
    for ch in n:
        schars.append(ch)
        sunit.append(i)
B = ''.join(schars)
print('script chars', len(B), 'audio chars', len(A), file=sys.stderr)

# edlib needs <=256 symbols: fine for bengali subset
r = edlib.align(B, A, mode='NW', task='path')
cig = re.findall(r'(\d+)([=XID])', r['cigar'])
# map script index -> audio index (or None)
s2a = [None] * len(B)
a2s = [None] * len(A)
si = ai = 0
for n, op in cig:
    n = int(n)
    for _ in range(n):
        if op in '=X':
            if op == '=':
                s2a[si] = ai
                a2s[ai] = si
            else:
                s2a[si] = ai  # mismatch still aligned position
            si += 1
            ai += 1
        elif op == 'I':  # in query (script) not in target
            si += 1
        elif op == 'D':
            ai += 1

uttById = {u['i']: u for u in U}
res = []
for i, s in enumerate(S):
    idxs = [k for k in range(len(B)) if sunit[k] == i]
    al = [s2a[k] for k in idxs if s2a[k] is not None]
    eq = sum(1 for k in idxs if s2a[k] is not None and A[s2a[k]] == B[k])
    score = eq / max(1, len(idxs))
    if al:
        w0 = words[awst[min(al)]]
        w1 = words[awst[max(al)]]
        t0, t1 = w0['st'], w1['en']
        u0, u1 = w0['u'], w1['u']
    else:
        t0 = t1 = None
        u0 = u1 = None
    res.append({'i': i, 'line': s['line'], 'sp': s['sp'], 'text': s['text'], 't0': t0, 't1': t1,
                'u0': u0, 'u1': u1, 'score': round(score, 2), 'old0': s['t0']})

# audio coverage: words not matched by any script char
cov = [False] * len(words)
for ai_, sidx in enumerate(a2s):
    if sidx is not None:
        cov[awst[ai_]] = True
json.dump({'units': res, 'words': words, 'cov': cov}, open(f'{W}/align.json', 'w'), ensure_ascii=False)
for x in res:
    print(f"{x['i']:3d} L{x['line']:3d} {x['sp']} {x['score']:.2f} {x['t0'] if x['t0'] is None else round(x['t0'],2)}-{x['t1'] if x['t1'] is None else round(x['t1'],2)} (old {x['old0']}) u{x['u0']}-{x['u1']} {x['text'][:50]}")
# uncovered runs
run = []
for k, w in enumerate(words):
    if not cov[k]:
        run.append(w)
    elif run:
        if len(run) >= 2:
            print('UNCOVERED', round(run[0]['st'], 2), round(run[-1]['en'], 2), ' '.join(r['w'] for r in run))
        run = []
