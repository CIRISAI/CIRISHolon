import json,numpy as np,sys
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/heard/'; new=sys.argv[1] if len(sys.argv)>1 else 'crowd1'
for p in ('ice240','liq300'):
    a=[json.loads(l) for l in open(D+'law7_%s.jsonl'%p)]; b=[json.loads(l) for l in open(D+'%s_%s.jsonl'%(new,p))]; key=lambda r:r['frame']; a.sort(key=key); b.sort(key=key)
    e=np.array([y['e']-x['e'] for x,y in zip(a,b)]); s=np.array([y['slope']-x['slope'] for x,y in zip(a,b)]); k=len(e); T=240 if p=='ice240' else 300; w=np.exp(-(e-e.mean())*600/(0.0083144626*T)); 
    print(p,k,'frames: law 7 %.3f, slope %.2f; %s past it: %.4f +- %.4f kJ/mol, slope %.3f +- %.3f, that is %.1f MPa at 1 g/cm3; the energy past it spreads by %.4f a molecule'%(np.mean([x['e'] for x in a]),np.mean([x['slope'] for x in a]),new,e.mean(),e.std(ddof=1)/k**.5,s.mean(),s.std(ddof=1)/k**.5,-s.mean()/18.0153*1000,e.std(ddof=1)))
