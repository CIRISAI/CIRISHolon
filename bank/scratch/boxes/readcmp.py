import json,glob,sys,numpy as np
R=[json.loads(l) for f in sorted(glob.glob(sys.argv[1])) for l in open(f)]; H=2*3*0.005; T={4:250,5:300,10:200,11:150,0:250,1:150,2:200,3:300,6:250,7:200,8:150,9:300}
sl=lambda u:(u[-1]-u[0])/H; m=lambda v:'%8.3f +- %.3f'%(np.mean(v),np.std(v,ddof=1)/np.sqrt(len(v))) if len(v)>1 else '%8.3f'%np.mean(v)
for s in sorted({r['at'][0] for r in R}):
    Q=[r for r in R if r['at'][0]==s]; st=[sl([z[0] for z in r['E']]) for r in Q]; li=[sl(r['lin']) for r in Q]; cu=[sl(r['cur']) for r in Q]; wh=[sl(r['whole']) for r in Q]; A=[sl(r['A']) for r in Q]
    print(s,'n',len(Q),'rho %.4f'%np.mean([r['rho'] for r in Q]),'pub slope',m([r['pub'][1] for r in Q]),'| stiff',m(st),'| arms lin',m(li),'cur',m(cu),'| law less pub',m([a+b+c-r['pub'][1] for a,b,c,r in zip(st,li,cu,Q)]),'\n   quantum level: mean',m([np.mean(r['whole']) for r in Q]),'slope',m(wh),'| pairs alone slope',m(A),'| mean pull',np.round(np.mean([r['pull'] for r in Q],0),2),'mean x',np.round(np.mean([r['mean_x'] for r in Q],0),4))
