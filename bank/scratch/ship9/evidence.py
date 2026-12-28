# the final law's 68 walks as one evidence file: each walk's means past its start, each group's, and what is read from them
import re,sys,glob,os,json,hashlib,subprocess,numpy as np
S='/tmp/claude-0/s/584917408965/scratchpad/'; D=S+'tmp/walks/ten/'; R=0.00831446
FROM=dict(t300=40,t280=45,t260=60,t270=50,t320=40,t340=35,t360=35,j240=20,i240=10,i200=10,i260=10,s300=20,s280=20,s360=10)
ON=dict(A=32,B=34,C=38,D=41,E=33,F=35,G=36,H=50,I=51,J=46,K=47,L=48,M=52)
P=dict(t=r'^\s*([\d.]+) ps',rho=r'ps\s+([\d.]+) g/cm3',e=r'g/cm3\s+(-?[\d.]+) kJ',gap=r'gap ([\d.]+) kJ',other=r'other (-?[\d.]+) kJ',face=r'pull (-?[\d.]+) mN',push=r'push (-?[\d.]+) MPa'); K=list(P)
def lines(f): return np.array([[float(m[1]) if (m:=re.search(P[k],l)) else np.nan for k in K] for l in open(f) if re.match(r'\s*[\d.]+ ps ',l)])
g=lambda *a:subprocess.run(['git','-c','gc.auto=0','-c','maintenance.auto=false','-C','/home/user/cirisai/cirisholon',*a],capture_output=True,text=True).stdout.strip()
lists={n:[l.split() for l in open(S+f'tmp/machines/eleven/ten_{n}.txt') if l.strip() and l[0]!='#'] for n in ON}; walks=[]; commits={}
for n,m in ON.items():
    c=g('log','-1','--format=%H',f'origin/water-runs-{m}','--','engine/kernel/water_runs/crowd/props/ten'); commits[f'claude/water-runs-{m}']=c
    for w in lists[n]:
        name=w[1]; f=D+name+'.txt'; a=lines(f); kind=name.split('_')[0][:4]; past=FROM[kind]; b=a[a[:,0]>past]; o=dict(zip(K,b.mean(0))); head=open(f).readline()
        text=open(f,'rb').read(); same=subprocess.run(['git','-C','/home/user/cirisai/cirisholon','show',f'{c}:engine/kernel/water_runs/crowd/props/ten/{name}.txt'],capture_output=True).stdout==text
        walks.append(dict(name=name,run=m,kelvin=int(float(w[2])),molecules=int(re.match(r'(\d+) waters',head)[1]),ice=name[0] in 'ij',side=float(re.search(r'side ([\d.]+)',head)[1]),seed=int(re.search(r'seed (\d+)',head)[1]),ps=float(a[-1,0]),past_ps=past,ended='ended' in text.decode(),same_as_commit=same,sha256=hashlib.sha256(text).hexdigest(),
            g_cm3=round(o['rho'],5),kj_mol=round(o['e'],4),gap_kj_mol=round(o['gap'],4),**({'push_mpa':round(o['push'],2)} if name[0] in 'ij' else {'face_mn_m':round(o['face'],2)}),far_tenth_kj_mol=round(o['other'],5)))
me=lambda v:(round(float(np.mean(v)),5),round(float(np.std(v,ddof=1)/len(v)**.5),5) if len(v)>1 else None); groups=[]
for key in dict.fromkeys(re.sub(r'_\d+$','',w['name']) for w in walks):
    v=[w for w in walks if re.sub(r'_\d+$','',w['name'])==key]; o=dict(group=key,kelvin=v[0]['kelvin'],molecules=v[0]['molecules'],ice=v[0]['ice'],side=v[0]['side'],walks=len(v),past_ps=v[0]['past_ps'])
    for k in ('g_cm3','kj_mol','gap_kj_mol','push_mpa','face_mn_m','far_tenth_kj_mol'):
        if k in v[0]: o[k],o[k+'_error']=me([w[k] for w in v])
    groups.append(o)
print(len(walks),'walks, ended',sum(w['ended'] for w in walks),'; same bytes as at the commit',sum(w['same_as_commit'] for w in walks)); print(json.dumps(commits,indent=0))
law=dict(module='engine/kernel/kernel_s5a.wasm',sha256='28a8d1de7a14a06c55d6e8c64c923d6794dabe8cdb009079b182daa735f9e192',record_digest='aa5b41eeeec36cc5',far_tenth='law10far.wasm, the same law with C9 a tenth larger, sha256 cb94d02966e3c37220979a8554fdbc5f217cc9e749bd23cd3f228f041c018f7d')
json.dump(dict(commits=commits,law=law,how="the means of each log's lines past past_ps; an error is that of the mean over the walks of a group",walks=walks,groups=groups),open(S+'tmp/ship9/final_walks_read.json','w'),indent=1)
for o in groups: print(o['group'],o['walks'],o['g_cm3'],o['g_cm3_error'],o['kj_mol'],o.get('push_mpa'),o.get('face_mn_m'),o.get('face_mn_m_error'))
