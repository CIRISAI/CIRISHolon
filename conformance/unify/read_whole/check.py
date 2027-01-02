#!/usr/bin/env python3
"""READ-WHOLE: exact checks. Rationals only (fractions, sympy). No float decides anything.
Run: python3 check.py > RUN.txt"""
from fractions import Fraction as F
from itertools import product, combinations
import sympy as sp
import random

ok = True
def line(tag, cond, text):
    global ok
    ok &= bool(cond)
    print(f"{'PASS' if cond else 'FAIL'}  {tag}: {text}")
def plant(tag, caught, text):
    global ok
    ok &= bool(caught)
    print(f"{'SEEN' if caught else 'MISSED'}  plant {tag}: {text}")

# ---- the sixteen: five signs of one parity; the charge as Locks.sixteen has it
words = [e for e in product((1, -1), repeat=5) if e.count(-1) % 2 == 0]
assert len(words) == 16
def charge(e):  # colour signs e0..e2, weak signs e3, e4
    return F(-1, 6) * (e[0] + e[1] + e[2]) + F(1, 2) * e[3]
q = [charge(e) for e in words]
locks = sorted([F(2,3)]*3 + [F(-1,3)]*3 + [F(-2,3)]*3 + [F(1,3)]*3 + [F(0), F(-1), F(1), F(0)])
line("S0", sorted(q) == locks, "the sixteen's charges are those of Locks.sixteen")
line("S1", sum(q) == 0 and all(sum(e[a] for e in words) == 0 for a in range(5)),
     "the sixteen are balanced in the charge and in each of the five signs")
charged = frozenset(i for i in range(16) if q[i] != 0)

def kernel(rows):
    """a basis of the signed counts n (one whole number a word) with every charge of the set zero"""
    return [list(v) for v in sp.Matrix(rows).nullspace()]
K1 = kernel([q])                                            # balanced in the electric charge
K5 = kernel([[e[a] for e in words] for a in range(5)])      # balanced in all five signs
line("S2", len(K1) == 15 and len(K5) == 11, "balanced sets: 15 free counts for one charge, 11 for five signs")

def silent(classes, theta, K):
    """every reader's turn is zero on every balanced set: for each class C, sum over C of theta_w n_w = 0"""
    return all(sum(theta[i] * n[i] for i in C) == 0 for C in classes for n in K)

lam = F(1)            # the read's unit; pi/60 multiplies it and decides nothing here
one = [frozenset(range(16))]
per_word = [frozenset([i]) for i in range(16)]
th_q = [lam * x for x in q]

# ---- R1: one reader, angle as the charge, is silent; the other tables are not
line("R1", silent(one, th_q, K1), "one reader for all, each word's angle its charge: no balanced set is read")
plant("P1 one angle for every word", not silent(one, [lam]*16, K1), "a balanced set is read")
plant("P2 angle as the charge squared", not silent(one, [lam*x*x for x in q], K1), "a balanced set is read")
plant("P3 a reader for each word", not silent(per_word, th_q, K1), "a balanced set is read")
quarks = frozenset(i for i in range(16) if abs(sum(words[i][:3])) == 1)
plant("P4 one reader for quarks, one for leptons", not silent([quarks, frozenset(range(16)) - quarks], th_q, K1),
      "a balanced set is read")

# ---- R2: the record's own sentence, the complete sixteen alone, already refuses a reader for each word
full = [1] * 16
def silent_full(classes, theta):
    return all(sum(theta[i] * full[i] for i in C) == 0 for C in classes)
line("R2a", silent_full(one, th_q), "the complete sixteen turn the one reader by nothing")
n_read = sum(1 for C in per_word if sum(th_q[i] for i in C) != 0)
line("R2b", n_read == 14, f"with a reader for each word the complete sixteen turn {n_read} readers, the 14 charged words'")

# ---- R3: every reader class, one charge. A class C carries a read that is silent exactly when
#          theta restricted to C is a multiple of the charge that vanishes off C.
good = 0
for mask in range(1 << 16):
    C = frozenset(i for i in range(16) if mask >> i & 1)
    # a nonzero silent table supported in C exists iff the charge vanishes off C
    if all(q[i] == 0 for i in range(16) if i not in C) :
        good += 1
line("R3", good == 4, f"of 65,536 sets of words, {good} can be a reader's own and read something: "
     "those holding all 14 charged words (the two neutral words in or out)")
# R3 from the balanced sets themselves: the tables on a set C that no balanced set turns
random.seed(1)
agree = True
tested = [frozenset(range(16)), charged] + [frozenset(i for i in range(16) if random.random() < 0.85) for _ in range(300)]
for C in tested:
    rows = [list(n) for n in K1] + [[1 if j == i else 0 for j in range(16)] for i in range(16) if i not in C]
    dim = len(sp.Matrix(rows).nullspace())
    agree &= dim == (1 if charged <= C else 0)
line("R3c", agree, f"{len(tested)} sets solved from the balanced sets: the silent tables on a set are the multiples of "
     "the charge when it holds every charged word, and none otherwise")

# ---- R4: five signs. Which sets can be a reader's own, and how many readers at most
forms = set()
for k in range(0, 5):
    for Z in combinations(range(16), k):
        M = sp.Matrix([list(words[i]) for i in Z]) if Z else sp.zeros(1, 5)
        for v in M.nullspace():
            pass
        ns = M.nullspace()
        if len(ns) == 1:            # a line of forms: its support is fixed
            a = ns[0]
            supp = frozenset(i for i in range(16) if sum(a[j] * words[i][j] for j in range(5)) != 0)
            forms.add(supp)
forms.add(frozenset(range(16)))      # a form in general place reads every word
supports = sorted(forms, key=lambda s: (len(s), sorted(s)))
sizes = sorted({len(s) for s in supports})
best = 1
for a, b in combinations(supports, 2):
    if not (a & b):
        best = max(best, 2)
        for c in supports:
            if not (a & c) and not (b & c):
                best = 3
line("R4a", all(len(s) >= 6 for s in supports), f"five signs: a reader's own set has one of the sizes {sizes}; none is one word")
line("R4b", best == 2, f"five signs: at most {best} readers can each read something and no word twice")

# ---- M: the meeting is the read with the other's charged sign in the reader's place
def pairs_angle(c, r):      # sum over pairs of c_a c_b r_a r_b
    return sum(c[a]*c[b]*r[a]*r[b] for a, b in combinations(range(len(c)), 2))
allM = True
cs = [F(2,3), F(-1,3), F(-1), F(1), F(1,3)]
for n in range(1, 5):
    for c in combinations(cs, n):
        for s in product((1, -1), repeat=n):
            for m in (1, -1):
                whole = sum(ci*si for ci, si in zip(c, s)) + m           # the reader stands as one unit
                lhs = pairs_angle(list(c) + [F(1)], list(s) + [m])
                rhs = (whole*whole - sum(ci*ci for ci in c) - 1) / 2
                read = m * sum(ci*si for ci, si in zip(c, s))             # the reader's turn, mark m
                meet = pairs_angle(list(c), list(s))                      # the pairs' meeting
                allM &= (lhs == rhs == read + meet)
line("M1", allM, "walkers and the reader on a site: the reads and the pairs' meetings are half the square of the "
     "site's whole, less each one's own square")
sil = all(pairs_angle([F(1)] + [q[i] for i in range(16)], [s] + [1]*16) - pairs_angle(q, [1]*16) == 0 for s in (1, -1))
line("M2", sil, "a walker beside the complete sixteen is turned by nothing")
plant("P5 strength as the sum of the two charges", sum(F(1) + q[i] for i in range(16)) != 0,
      "the complete sixteen turn a unit walker beside them, by 16")
table = {"electron, electron": F(-1)*F(-1), "up, up": F(2,3)*F(2,3), "down, down": F(-1,3)*F(-1,3),
         "up, down": F(2,3)*F(-1,3), "electron, up": F(-1)*F(2,3), "electron, positron": F(-1)*F(1)}
line("M3", table["electron, electron"] == 1, "strengths in units of the read's own turn: " +
     "; ".join(f"{k} {v}" for k, v in table.items()))

print("ALL PASS" if ok else "NOT ALL PASS")
