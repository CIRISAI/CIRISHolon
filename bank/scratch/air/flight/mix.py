# dry air's viscosity from the flights' squares: usage mix.py PREFIX KELVIN
import sys,re,itertools,numpy as np
pre,T=sys.argv[1],float(sys.argv[2]); K=['N2','O2','Ar']; M=dict(N2=28.01348,O2=31.9988,Ar=39.948); X=dict(N2=0.78084,O2=0.20946,Ar=0.00934); n=sum(X.values()); X={k:v/n for k,v in X.items()}; e={}; s={}; A={}
for a,b in itertools.combinations_with_replacement(K,2):
    t=open('%s_%s_%s_%g.txt'%(pre,a,b,T)).read(); v=re.search(r'viscosity ([0-9.]+) \+- ([0-9.]+) uPa',t); q=re.search(r'viscosity square ([0-9.]+).*diffusion square ([0-9.]+)',t); e[(a,b)]=e[(b,a)]=float(v[1]); s[(a,b)]=float(v[2]); A[(a,b)]=A[(b,a)]=float(q[1])/float(q[2])
def mix(e):
    H=np.zeros((4,4)); m=[M[k] for k in K]; x=[X[k] for k in K]
    for i in range(3):
        H[i,3]=H[3,i]=x[i]; H[i,i]=x[i]**2/e[(K[i],K[i])]
        for k in range(3):
            if k!=i: AS=A[(K[i],K[k])]; f=2*x[i]*x[k]/e[(K[i],K[k])]*m[i]*m[k]/(m[i]+m[k])**2; H[i,i]+=f*(5/(3*AS)+m[k]/m[i]); H[i,k]=-f*(5/(3*AS)-1)
    return -np.linalg.det(H)/np.linalg.det(H[:3,:3])
b=mix(e); err=0
for q,v in s.items():
    d=dict(e); d[q]=d[q]+v; d[(q[1],q[0])]=d[q]; err+=(mix(d)-b)**2
print(pre,T,'K:',' '.join('%s-%s %.2f +- %.2f;'%(*q,e[q],s[q]) for q in s),'dry air %.2f +- %.2f uPa s'%(b,err**.5))
