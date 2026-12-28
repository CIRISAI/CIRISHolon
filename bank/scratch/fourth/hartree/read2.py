import sys; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from read import *
def rows2(name,job):
    f=H+f'rows2_{name}_{job}.jsonl'; R={}
    if os.path.exists(f):
        for l in open(f):
            if l.strip().endswith('}'):
                r=json.loads(l)
                for k,v in r['k'].items(): R.setdefault(float(k),{})[r['i']]=v
    return R
if __name__=='__main__':
    name=sys.argv[1] if len(sys.argv)>1 else 'own'; z=forms.crowds(); q=forms.fours()
    for n in (5,9,17):
        R=rows2(name,str(n)); ix={int(i):k for k,i in enumerate(z[f'i{n}'])}
        for ph in ('liq300','liq260','ice240'):
            for k in sorted(R):
                I=[i for i in R[k] if z[f'name{n}'][ix[i]]==ph]
                if len(I)>2: line(f'{n} {ph} push {k}',np.array([z[f'past{n}'][ix[i]] for i in I]),np.array([R[k][i]['past'] for i in I]))
    for kd in ('drawn','star','path'):
        R=rows2(name,kd)
        for ph in ('liq300','ice240'):
            for k in sorted(R):
                I=[i for i in R[k] if q['name'][i]==ph]
                if len(I)>2: line(f'{kd} {ph} push {k}',q['four'][I],np.array([R[k][i]['four'] for i in I]))
