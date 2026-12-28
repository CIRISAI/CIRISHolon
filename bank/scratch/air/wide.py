# the step past second order in the wider space beside the first: plain and with functions between, place by place
import json,glob,os,numpy as np
D=os.path.dirname(os.path.abspath(__file__)); rows={}
def put(key,i,v): rows.setdefault(i,{})[key]=v
kind={}
for f in sorted(glob.glob(D+'/got/*_solved_*.jsonl')):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        d=r['d']; put('mid dz',r['i'],(d[2]+d[3]-d[1] if len(d)==4 else None, d)); kind[r['i']]=r['kind']
for f in sorted(glob.glob(D+'/got/*_plain_*.jsonl'))+sorted(glob.glob(D+'/got/*_wide_*.jsonl'))+[D+'/tz_try.jsonl']:
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        mode=r.get('mode','plain'); space=r.get('space','dz'); put(mode+' '+space,r['i'],(r['step'],r['d'])); kind[r['i']]=r['kind']
print('  i kind    gap     mid dz   plain dz   mid tz   plain tz   | tz over dz: mid, plain')
for i in sorted(rows):
    q=rows[i]
    if not any(k.endswith('tz') for k in q): continue
    v={k:q[k][0] for k in q}; g=lambda k:('%9.4f'%v[k]) if v.get(k) is not None else '        .'
    ra=lambda a,b:('%.3f'%(v[a]/v[b])) if v.get(a) is not None and v.get(b) else '.'
    print('%4d %-6s %s %s %s %s | %s %s'%(i,kind[i],g('mid dz'),g('plain dz'),g('mid tz'),g('plain tz'),ra('mid tz','mid dz'),ra('plain tz','plain dz')))
