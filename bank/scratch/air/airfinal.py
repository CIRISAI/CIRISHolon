# dry air by the final laws of a folder, O2 beside O2 with every arrangement of the spins and the exact part: second virials, density, heat, sound; then the mixture's viscosity from the flights' files
# usage: airfinal.py FOLDER            (laws of ends/FOLDER)
import sys,itertools,time,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); F=sys.argv[1]; sys.argv=['x']; import gas, airspin, spin3
gas.A=A+'ends/'+F+'/'; airspin.A=A; airspin.G.A=gas.A
K=['N2','O2','Ar']; X=dict(N2=0.78084,O2=0.20946,Ar=0.00934); n=sum(X.values()); X={k:v/n for k,v in X.items()}; R=8.314462618; P0=101325.0; MOL=dict(N2=28.0134,O2=31.9988,Ar=39.948)
def lawof(a,b,T):
    if a==b=='O2': return spin3.Full(T)
    for k in (a+' '+b,b+' '+a):
        try: return gas.Law(k)
        except FileNotFoundError: pass
def heat(t): ein=lambda th:(th/t)**2*np.exp(th/t)/(np.exp(th/t)-1)**2*R; return sum(X[k]*(3.5 if k!='Ar' else 2.5) for k in K)*R+X['N2']*ein(3352)+X['O2']*ein(2239)
REF={'N2-N2':(-10.30,-4.55,6.28),'O2-O2':(-21.74,-15.47,-3.65),'Ar-Ar':(-21.20,-15.18,-3.82),'N2-O2':(-16.37,-10.35,0.99),'N2-Ar':(-15.89,-10.03,1.05),'O2-Ar':(-20.69,-14.64,-3.21)}
if __name__=='__main__':
    t0=time.time(); al=[gas.virial(gas.Law('O2 O2'),T) for T in (273.15,300.0,373.15)]; print('O2 O2, spins alike: %s'%' | '.join('%.2f'%x for x in al),flush=True); mix={}
    B={}
    for T in (273.15,295.0,300.0,305.0,373.15):
        for a,b in itertools.combinations_with_replacement(K,2): B[(a,b,T)]=gas.virial(lawof(a,b,T),T)
        mix[T]=sum(X[a]*X[b]*(1 if a==b else 2)*B[(a,b,T)] for a,b in itertools.combinations_with_replacement(K,2))
    for a,b in itertools.combinations_with_replacement(K,2): print('%s-%s'%(a,b),' | '.join('%.2f'%B[(a,b,T)] for T in (273.15,300.0,373.15)),'   reference',REF['%s-%s'%(a,b)],flush=True)
    print('dry air %.2f | %.2f | %.2f ; one fluid -13.56 | -7.76 | 3.18, the mixture -12.94 | -7.08 | 3.97 ; %.0f s'%(mix[273.15],mix[300.0],mix[373.15],time.time()-t0),flush=True)
    T=300.0; dT=5.0; B0=mix[T]*1e-6; B1=(mix[305.0]-mix[295.0])/(2*dT)*1e-6; B2=(mix[305.0]+mix[295.0]-2*mix[T])/dT**2*1e-6; M=sum(X[k]*MOL[k] for k in K)*1e-3; Z=1+B0*P0/(R*T); c=heat(T); cp=c-P0*T*B2; g0=c/(c-R); K_=2*B0+2*(g0-1)*T*B1+(g0-1)**2/g0*T*T*B2; cs=np.sqrt(g0*R*T/M*(1+K_*P0/(R*T)))
    print('at 300 K and 1 atm: Z %.5f, density %.4f kg/m3, heat %.1f J/(kg K), sound %.2f m/s (real 0.99969, 1.1770, 1006.4, 347.32)'%(Z,P0*M/(Z*R*T),cp/M,cs))
