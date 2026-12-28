# second virials of the pure gases, of their pairs and of dry air by the reference mixture equations as CoolProp ships them
import CoolProp.CoolProp as CP, CoolProp
def B(names,x,T):
    s=CP.AbstractState('HEOS','&'.join(names))
    if len(names)>1: s.set_mole_fractions(x)
    s.specify_phase(CoolProp.iphase_gas); s.update(CP.DmolarT_INPUTS,1e-3,T); return s.Bvirial()*1e6
for T in (273.15,300.0,373.15):
    N,O,A=(B([n],[1.0],T) for n in ('Nitrogen','Oxygen','Argon')); o=[]
    for a,b,p,q in (('Nitrogen','Oxygen',N,O),('Nitrogen','Argon',N,A),('Oxygen','Argon',O,A)):
        try: m=B([a,b],[0.5,0.5],T); o.append('%s-%s %.2f'%(a[:2],b[:2],2*(m-(p+q)/4)))
        except Exception as e: o.append(str(e)[:60])
    try: d=B(['Nitrogen','Oxygen','Argon'],[0.78112,0.20954,0.00934],T)
    except Exception as e: d=float('nan'); print(e)
    print('%.2f K: N2 %.2f, O2 %.2f, Ar %.2f; pairs %s; dry air as the mixture %.2f, as one fluid %.2f'%(T,N,O,A,', '.join(o),d,B(['Air'],[1.0],T)))
