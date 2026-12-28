# past.py's files in one table: energies a molecule and their slope with ln V
import json,sys,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'
for tag in sys.argv[2:]:
    vols=[float(x) for x in sys.argv[1].split(',')]; L=[json.loads(l) for f in glob.glob(D+f'past_{tag}_*of*.jsonl') for l in open(f)]; 
    if not L: continue
    A=np.array([l[3] for l in L]); n=len(A); nm=['better pairs','better triples','better past triples',"law's pairs","law's triples","law's past triples"]; print(tag,n,'waters, neighbours %.0f'%np.mean([l[2] for l in L])); sem=lambda x:x.std(ddof=1)/n**.5
    ln=np.log(vols); lo,hi=np.argmin(vols),np.argmax(vols); o=vols.index(1.0); sl=lambda M:(M[:,hi]-M[:,lo])/(ln[hi]-ln[lo])
    for k,m in enumerate(nm): print('  %-20s %8.3f ± %.3f kJ/mol, slope %7.2f ± %.2f'%(m,A[:,o,k].mean(),sem(A[:,o,k]),sl(A[:,:,k]).mean(),sem(sl(A[:,:,k]))))
    d=A[:,:,2]-A[:,:,5]; print('  MISSING past triples: %.3f ± %.3f kJ/mol a molecule; slope %.2f ± %.2f kJ/mol a unit of ln V'%(d[:,o].mean(),sem(d[:,o]),sl(d).mean(),sem(sl(d))))
