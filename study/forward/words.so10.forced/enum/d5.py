import itertools
sg=lambda b:1 if b else -1
words=[w for w in itertools.product([0,1],repeat=5) if sum(w)%2==1]  # Allowed? check below
def Q6(w): return 3*sg(w[3])+sg(w[0])+sg(w[1])+sg(w[2])
def TY(w): return (sg(w[3])-sg(w[4]), 3*sg(w[3])+3*sg(w[4])+2*(sg(w[0])+sg(w[1])+sg(w[2])))
def lab(w): return (w[3], w[0]+w[1]+w[2])
els=[]
for p in itertools.permutations(range(5)):
  for f in range(32):
    if bin(f).count('1')%2: continue
    els.append((p,f))
def act(g,w):
  p,f=g; return tuple(w[p[i]]^((f>>i)&1) for i in range(5))
print(len(els), all(act(g,w) in words for g in els for w in words))
for name,key in [('Q',Q6),('TY',TY),('lab',lab)]:
  c=[g for g in els if all(key(act(g,w))==key(w) for w in words)]
  print(name,len(c),c[:8])
# set-preserving: g maps the multiset? trivial. orbits of S5 (no flips)
