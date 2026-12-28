# gather the solves past second order: one line a place in the list's order, and see that places solved twice agree: whole.py [OUTDIR]
import json,glob,sys,os,hashlib
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; ids=[r['id'] for r in json.load(open(P+'list.json'))]; X={r['id']:r['x'] for r in json.load(open(P+'list.json'))}
got={}; twice=0; differ=[]; refused=set()
for f in sorted(glob.glob(P+'got/past_*.jsonl')):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        if r.get('tier')!='c': continue
        if r.get('why')!=0: refused.add(r['id']); continue
        if r['id'] in got:
            twice+=1
            if got[r['id']]['said']!=r['said']: differ.append((r['id'],max(abs(a-b) for a,b in zip(got[r['id']]['said'],r['said']))))
        else: got[r['id']]=r
left=[i for i in ids if i not in got]; print(len(got),'of',len(ids),'solved;',twice,'twice, of them',len(differ),'not the same bits',differ[:4],'; refused',len(refused-set(got)),'; left',len(left),left[:8])
if len(sys.argv)>1:
    os.makedirs(sys.argv[1],exist_ok=True); lines=[json.dumps({'id':i,'tier':'c','why':0,'said':got[i]['said']},separators=(',',':')) for i in ids if i in got]
    open(sys.argv[1]+'/solves.jsonl','w').write('\n'.join(lines)+'\n'); json.dump([{'id':i,'x':X[i]} for i in ids],open(sys.argv[1]+'/list.json','w'),separators=(',',':'))
    for n in ('solves.jsonl','list.json'): b=open(sys.argv[1]+'/'+n,'rb').read(); print(n,len(b),hashlib.sha256(b).hexdigest())
