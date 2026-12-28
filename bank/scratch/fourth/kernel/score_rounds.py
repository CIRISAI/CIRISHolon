# The pack's own scorer on more rounds of the law's form (nothing fitted): three rounds, the end, and fewer rounds with
# the last weighed. E with weight c on round K is E_K + (c - 1)(E_K - E_(K-1)).
import sys; sys.path.insert(0, '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack')
import forms as f
def w(K, c): return lambda P, s: (lambda a: a + (c - 1.0) * (a - f.rounds(P, s, K=K - 1)))(f.rounds(P, s, K=K))
for name, g in [('three rounds', lambda P, s: f.rounds(P, s, K=3)), ('to the end', lambda P, s: f.rounds(P, s, K=None)), ('three rounds, the last weighed 1.42', w(3, 1.42))]:
    print(name); f.table(lambda P: g(P, f.FOUR), lambda P: g(P, f.CROWD))
