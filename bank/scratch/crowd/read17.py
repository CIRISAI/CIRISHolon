# the pull of the sixteen on water 0's arms and angle, solved whole, beside the kernel's sum of pairs (second order) and triples
import json,subprocess,sys,os
KJ=2625.499639479163; H=0.2265398977419864; HT=0.2664712974193606; G=['git','-C','/home/user/cirisai/cirisholon','-c','gc.auto=0','-c','maintenance.auto=false']
W='engine/kernel/water_runs/ice/springv/'; Q='/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/'+W; R={}
def lines(n,f):
    p=subprocess.run(G+['show',f'origin/water-runs-{n}:{W}{f}.jsonl'],capture_output=True,text=True); return [json.loads(l) for l in p.stdout.splitlines() if l.strip()] if p.returncode==0 else []
for n,f in ((37,'solved17_0'),(37,'solved17_1'),(33,'solved17_33')):
    for r in lines(n,f): R[r['id']]=r
X={r['id'][:-2]:r for r in lines(39,'longer17_0')}; GH={r['id']:r for r in lines(34,'ghosts17_0')}
law={(o['water'],o['strain'],o['n'],o['part']):o for o in json.load(open(Q+'arms17_parts.json'))['rows']}
def pull(E,w,s,k,h): 
    i=lambda m:f'w{w}.{s}.{m}'; a,b,c=[E(i(m)) for m in (k+'.-',k+'.+','rest')]; return None if None in (a,b,c) else ((b-a)/(2*h)*KJ,(a+b-2*c)/h**2*KJ)
def both(r,k): return sum(r[k])
own=lambda D,k:(lambda i: both(D[i],k)-both(D[i],'one') if i in D else None)
hf=lambda D,k:(lambda i: D[i][k][0]-D[i]['one'][0] if i in D else None)
cp=lambda i: both(R[i],'all')-both(GH[i],'one')-both(GH[i],'others') if i in R and i in GH else None
print('water strain which | whole 17: slope curve (mean field slope) | the kernel, second order: slope curve | five: solved slope curve, kernel | in all functions: slope curve | neighbours\' arms longer: slope curve less the first')
for w in (0,1):
    for s in ('0','-0.03','0.03'):
        for a,(k,h) in enumerate((('arm1',H),('arm2',H),('angle',HT))):
            p=pull(own(R,'all'),w,s,k,h)
            if not p: continue
            m=pull(hf(R,'all'),w,s,k,h); f=pull(own(R,'five'),w,s,k,h); g=pull(cp,w,s,k,h); x=pull(own(X,'all'),w,s,k,h); L=law[w,float(s),17,'second order']; F=law[w,float(s),5,'second order']
            print(w,s.rjust(5),k.ljust(5),'| %7.1f %7.1f (%6.1f) | %7.1f %7.1f | %6.1f %6.1f, %6.1f %6.1f |'%(*p,m[0],L['P'][a]+L['O'][a],L['P'][a+3]+L['O'][a+3],*f,F['P'][a]+F['O'][a],F['P'][a+3]+F['O'][a+3]),'%6.1f %6.1f'%g if g else '-','|','%6.1f %6.1f'%(x[0]-p[0],x[1]-p[1]) if x else '-')
