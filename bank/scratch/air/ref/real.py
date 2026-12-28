import CoolProp, CoolProp.CoolProp as C
print('CoolProp',CoolProp.__version__)
P=101325.0
for T in (273.15,300.0,373.15):
    r=lambda o,f='Air':C.PropsSI(o,'T',T,'P',P,f)
    print('dry air %.2f K, 1 atm: density %.4f kg/m3, Z %.5f, cp %.1f J/(kg K), sound %.2f m/s, viscosity %.2f uPa s, conduction %.2f mW/(m K)'%(T,r('D'),r('Z'),r('C'),r('A'),r('V')*1e6,r('L')*1e3))
    print('   second virial cm3/mol:',{f:round(C.PropsSI('Bvirial','T',T,'Dmolar',1e-6,f)*1e6,2) for f in ('Air','Nitrogen','Oxygen','Argon')},' viscosity:',{f:round(C.PropsSI('V','T',T,'P',P,f)*1e6,2) for f in ('Nitrogen','Oxygen','Argon')})
for p in (10,40,100): print('air 300 K, %d atm: Z %.4f density %.2f'%(p,C.PropsSI('Z','T',300,'P',p*P,'Air'),C.PropsSI('D','T',300,'P',p*P,'Air')))
for f in ('Air','Nitrogen','Oxygen','Argon'): print(f,C.get_BibTeXKey(f,'EOS'),C.get_BibTeXKey(f,'VISCOSITY'),'molar mass',C.PropsSI('M',f)*1e3)
