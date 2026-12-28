import json
for n in (5,9):
    L=json.load(open(f'list{n}.json')); by={k:[r for r in L if r['name']==k] for k in ('liq300','liq260','ice240')}; print(n,{k:len(v) for k,v in by.items()})
