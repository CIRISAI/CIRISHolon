import collections
sg=lambda b: 1 if b else -1
def ty(w):
    ss=sg(w[0])+sg(w[1])+sg(w[2]); return (sg(w[3])-sg(w[4]), 3*sg(w[3])+3*sg(w[4])+2*ss)
states=[(i&1,(i>>1)&1,(i>>2)&1,(i>>3)&1) for i in range(16)]
def table(f): return tuple(sorted(ty((s[0],s[1],s[2],s[3],(f>>i)&1)) for i,s in enumerate(states)))
alltabs=collections.Counter(table(f) for f in range(1<<16))
print('distinct tables',len(alltabs),'multiplicity of each: min',min(alltabs.values()),'max',max(alltabs.values()))
sm=table(0x9669); print('readings of smGen',alltabs[sm],'of conj',alltabs[table(0x6996)])
print('tables with exactly one reading:',sum(1 for v in alltabs.values() if v==1))
def cls(keyf):
    keys=sorted(set(keyf(s) for s in states)); n=len(keys); t=set()
    for r in range(1<<n):
        f=sum((((r>>keys.index(keyf(s)))&1)<<i) for i,s in enumerate(states)); t.add(table(f))
    return 1<<n,len(t)
print('(b,e) rules, distinct tables',cls(lambda s:(s[3],s[0]^s[1]^s[2])))
print('(b,|n|) rules, distinct tables',cls(lambda s:(s[3],s[0]+s[1]+s[2])))
# hex masks under Forced.stateAt order: state i = (testBit0,1,2 corner; testBit3 beat) same as here
