# the second virials of the six pairs and of dry air by the laws of a folder: ends.py FOLDER...
import sys,itertools; F=sys.argv[1:]; sys.argv=sys.argv[:1]
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import gas
K=['N2','O2','Ar']; X=dict(N2=0.78084,O2=0.20946,Ar=0.00934); n=sum(X.values()); X={k:v/n for k,v in X.items()}
def lawof(a,b):
    for k in (a+' '+b,b+' '+a):
        try: return gas.Law(k)
        except FileNotFoundError: pass
for f in F:
    gas.A=A+'ends/'+f+'/'; out=[]
    for T in (273.15,300.0,373.15):
        B={(a,b):gas.virial(lawof(a,b),T) for a,b in itertools.combinations_with_replacement(K,2)}; out.append((B,sum(X[a]*X[b]*(1 if a==b else 2)*v for (a,b),v in B.items())))
    print(f,'at 273.15, 300, 373.15 K: dry air',' '.join('%.2f'%o[1] for o in out),'|',' ; '.join('%s-%s %s'%(*q,' '.join('%.2f'%o[0][q] for o in out)) for q in out[0][0]),flush=True)
