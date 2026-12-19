import itertools, collections
sg=lambda b: 1 if b else -1
def q(w):
    ss=sg(w[0])+sg(w[1])+sg(w[2])
    return (3*sg(w[3])+ss, sg(w[3])-sg(w[4]), 3*sg(w[3])+3*sg(w[4])+2*ss)  # charge6, isospin4, hyper12
states=[(i&1,(i>>1)&1,(i>>2)&1,(i>>3)&1) for i in range(16)]
smGen=sorted([(2,2)]*3+[(-2,2)]*3+[(0,-8)]*3+[(0,4)]*3+[(2,-6),(-2,-6),(0,12),(0,0)])
def ms(ws): return sorted((q(w)[1],q(w)[2]) for w in ws)
def anom(ws):
    Y=[q(w)[2] for w in ws]
    s1=sum(Y); s3=sum(y**3 for y in Y)
    d=sum(q(w)[2] for w in ws if q(w)[1]!=0)
    c=sum(q(w)[2] for w in ws if (w[0]+w[1]+w[2]) not in (0,3))
    return s1==0 and s3==0 and d==0 and c==0
def chiral(ws):
    m=ms(ws); return m!=sorted((-a,-b) for a,b in m)
def doublets_ok(ws):
    # T3=+1/2 and -1/2 occur equally at each (Y, colour-class)
    c=collections.Counter()
    for w in ws:
        t=q(w)[1]
        if t: c[(q(w)[2], 1 if t>0 else -1)]+=1
    return all(c[(y,1)]==c[(y,-1)] for (y,_) in list(c))
def words(f): return [(s[0],s[1],s[2],s[3],(f>>i)&1) for i,s in enumerate(states)]
forced=sum(((0 if (s[3]^(s[0]^s[1]^s[2])) else 1)<<i) for i,s in enumerate(states))
print('forced mask',hex(forced), ms(words(forced))==smGen)
# K0: all 65536
res=collections.Counter(); an=[]
for f in range(1<<16):
    ws=words(f)
    g=ms(ws)==smGen; a=anom(ws); c=chiral(ws)
    res[(g,a,c)]+=1
    if a: an.append(f)
print('K0 (gen, anom-free, chiral):',dict(res))
print('anom-free masks', [hex(x) for x in an][:40], len(an))
for f in an:
    ws=words(f); print(hex(f), 'chiral',chiral(ws),'gen',ms(ws)==smGen,'doublets ok',doublets_ok(ws), 'ms',collections.Counter(ms(ws)))
# also weaker: only Y-sum and Y^3
cnt=collections.Counter()
for f in range(1<<16):
    ws=words(f); Y=[q(w)[2] for w in ws]
    cnt[(sum(Y)==0, sum(y**3 for y in Y)==0)]+=1
print('K0 (sumY=0, sumY3=0):',dict(cnt))
# class (b,e): 16 rules ; class (b,|n|): 256
def cls(keyf):
    keys=sorted(set(keyf(s) for s in states)); n=len(keys); out=collections.Counter(); hits=[]
    for r in range(1<<n):
        f=sum((((r>>keys.index(keyf(s)))&1)<<i) for i,s in enumerate(states))
        ws=words(f); t=(ms(ws)==smGen, anom(ws), chiral(ws)); out[t]+=1
        if t[1]: hits.append((r,hex(f),t))
    return n,dict(out),hits
print('class (b,e):',cls(lambda s:(s[3],s[0]^s[1]^s[2])))
print('class (b,|n|):',cls(lambda s:(s[3],s[0]+s[1]+s[2])))
print('class (e):',cls(lambda s:(s[0]^s[1]^s[2],)))
# distinct tables among 65536
tabs=set(tuple(ms(words(f))) for f in range(1<<16)); print('distinct (T3,Y) multisets over K0:',len(tabs))
tabs_be=set(); 
