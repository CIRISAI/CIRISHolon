import CoolProp.CoolProp as C
P=101325.0; f='Water'
print('T K | density g/cm3 | cp J/(kg K) | surface tension mN/m | heat of boiling kJ/mol at T | steam kPa')
for T in (260,270,280,290,300,310,320,330,340,350,360,370):
    try: d=C.PropsSI('D','T|liquid',T,'P',P,f)/1000; cp=C.PropsSI('C','T|liquid',T,'P',P,f)
    except Exception as e: d=cp=float('nan')
    try: s=C.PropsSI('surface_tension','T',T,'Q',0,f)*1e3; h=(C.PropsSI('Hmolar','T',T,'Q',1,f)-C.PropsSI('Hmolar','T',T,'Q',0,f))/1e3; p=C.PropsSI('P','T',T,'Q',0,f)/1e3
    except Exception as e: s=h=p=float('nan')
    print(T,'%.5f %.1f %.2f %.3f %.4f'%(d,cp,s,h,p))
print('boils',C.PropsSI('T','P',P,'Q',0,f),'critical',C.PropsSI('Tcrit',f),C.PropsSI('pcrit',f)/1e6,C.PropsSI('rhocrit',f))
