from CoolProp.CoolProp import PropsSI as P, PropsSI
f='Water'; atm=101325.0; M=P('M',f)
for T,p in ((280,atm),(300,atm),(350,atm),(300,600*atm)): print(T,round(p/1e6,3),'MPa density',round(P('D','T',T,'P',p,f)/1000,5))
Tb=P('T','P',atm,'Q',0,f); print('boils',round(Tb,3),'heat of boiling kJ/mol',round((P('H','P',atm,'Q',1,f)-P('H','P',atm,'Q',0,f))*M/1000,3))
print('300 K: cp',round(P('C','T',300,'P',atm,f),1),'expansion 1e-4',round(P('isobaric_expansion_coefficient','T',300,'P',atm,f)*1e4,4),'stiffness GPa',round(1/P('isothermal_compressibility','T',300,'P',atm,f)/1e9,4),'sound',round(P('A','T',300,'P',atm,f),1))
print('critical',P('Tcrit',f),P('Pcrit',f)/1e6,P('rhocrit',f)/1000,'viscosity 300 mPa s',P('V','T',300,'P',atm,f)*1e3,'conduction',P('L','T',300,'P',atm,f))
