# the spins' half difference j with what the exact solves add to second order: a law of the distance alone from the 16 deep places, a exp(-b (r - 3.5)) past 3.3 A, held at its value to 3.2 and gone under 3.0 A
import sys,json,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); arg=sys.argv[1:]; sys.argv=['x']; import airspin as Z, gas as G
from scipy.optimize import curve_fit
H=Z.rows('deep_*.jsonl'); P=Z.P; r=np.array([P[i]['r']*Z.B0 for i in H]); d=np.array([-(H[i]['d'][0]+H[i]['d'][2]+H[i]['d'][3])/2+sum(H[i]['T'])/2 for i in H]); k=r>3.2
(a,b),V=curve_fit(lambda x,a,b:a*np.exp(-b*(x-3.5)),r[k],d[k],(0.04,2.5)); m=a*np.exp(-b*(r[k]-3.5)); 
if __name__=='__main__': print('exact less second order, half difference: %.4f +- %.4f kJ/mol at 3.5 A, falling by %.2f +- %.2f an angstrom; left %.4f rms over %d places from 3.25 A; at 3.11 A %+.4f'%(a,V[0,0]**.5,b,V[1,1]**.5,np.sqrt(((m-d[k])**2).mean()),k.sum(),d[~k][0]))
def more(x): g=np.clip((x-3.0)/0.25,0,1); return g*a*np.exp(-b*(np.maximum(x,3.3)-3.5))
class Full(Z.Spun):
    def j(s,PA,PB,r): return super().j(PA,PB,r)+more(np.asarray(r))[None]
if __name__=='__main__':
    for T,ref in ((273.15,-21.74),(300.0,-15.47),(373.15,-3.65)): print('O2 O2 at %.2f K: spins alike %.2f, by second order %.2f, with the exact part %.2f; reference equation %.2f cm3/mol'%(T,G.virial(G.Law('O2 O2'),T),G.virial(Z.Spun(T),T),G.virial(Full(T),T),ref))
