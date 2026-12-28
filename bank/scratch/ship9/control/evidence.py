# the evidence of the walk's own error: the published water's liquid at 300 K by the spread walk (thick and thin slabs) and by a ring of eight copies
# usage: evidence.py COMMIT_OF_36 OUT.json
import re,glob,hashlib,json,sys
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/ship9/control/'; RING='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/ring/'
def rd(f): return [(float(a),float(b),float(c)) for a,b,c in re.findall(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(?:U )?(-[\d.]+)',open(f).read(),re.M)]
def group(files,lo,name,**more):
    rows=[]
    for f in files:
        t=open(f).read(); v=[x for x in rd(f) if x[0]>lo]; s=re.search(r'seed (\d+)',t); rows.append(dict(walk=f.split('/')[-1][:-4].replace('__','/'),seed=int(s[1]),ps=rd(f)[-1][0],density=round(sum(x[1] for x in v)/len(v),5),energy=round(sum(x[2] for x in v)/len(v),4),sha256=hashlib.sha256(t.encode()).hexdigest()))
    n=len(rows); out=dict(name=name,read_past_ps=lo,walks=n,**more)
    for k in ('density','energy'): m=sum(r[k] for r in rows)/n; out[k]=[round(m,5),round((sum((r[k]-m)**2 for r in rows)/(n-1)/n)**.5,5)]
    out['rows']=rows; return out
thin=sorted(glob.glob(D+'thin/*.txt')); ring=sorted(glob.glob(RING+'q8liq_*.txt'))
G=[group([D+'sl300_%d.txt'%k for k in (1,2,3,4)],40,'the spread walk, 1,200 waters',copies=1,waters=1200,kind='coins',branch='claude/water-runs-32',commit='8a1f2379e36a57856b902dd9fa02c839308060a0',folder='engine/kernel/water_runs/crowd/props/pub'),
   group(thin,20,'the spread walk, 600 waters',copies=1,waters=600,kind='coins in 11 walks and three values in 5',branch='claude/water-runs-12',commit='b2f9643a38fbbc4410f43a97542aeeac3ccd81be',folder='engine/kernel/water_runs/spread/a'),
   group(ring,40,'a ring of eight copies, 600 waters',copies=8,waters=600,kind='ring5i.mjs, bath 1 a ps',branch='claude/water-runs-36',commit=sys.argv[1],folder='engine/kernel/water_runs/ringliq')]
r=dict(what='The liquid of the published rigid water TIP4PQ/2005 (map5g.json, sha256 3c613bb409d61db52c2cdc0daf26f33c29be9677df2c781320648a2f0167316c) at 300 K and one atmosphere of nothing: slabs with two free faces, side 29.5 angstrom, by the spread walk and by a ring of eight copies',units=dict(density='g/cm3, the middle half of the slab',energy='kJ/mol a molecule: the spread potential of the spread walk, the mean potential of the ring\'s copies',error='of the mean over the walks'),rule='No published density of this water at 300 K is held here. The two ways are set beside each other.',groups=G)
a,b=G[2]['density'],G[1]['density']; r['ring_less_spread_600']=[round(a[0]-b[0],5),round((a[1]**2+b[1]**2)**.5,5)]
json.dump(r,open(sys.argv[2],'w'),indent=1,ensure_ascii=False); print([(g['name'],g['walks'],g['density'],g['energy']) for g in G],r['ring_less_spread_600'])
