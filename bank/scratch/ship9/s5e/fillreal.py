# the column of real water in S5E_RESULTS.md: by the first cell of each row; usage fillreal.py FILE
import sys,re
R={'the liquid at 280 K, g/cm³':'1.000','at 300 K':'0.997','at 350 K':'0.9737','at 300 K and 600 atm':'1.022','it boils, K':'373.1','its heat of boiling there, kJ/mol':'40.65','its heat at 300 K, J/kg/K':'4,181','its expansion at 300 K, 1e-4 a K':'2.7','its stiffness at 300 K, GPa':'2.22','sound in it at 300 K, m/s':'1,502','the critical point, K':'647.1','its pressure, MPa':'22.1','its density, g/cm³':'0.322','ice melts, K':'273.2','the heat of melting, kJ/mol':'6.01','ice where it melts, g/cm³':'0.917',"ice's heat, J/kg/K":'1,476',"ice's expansion, 1e-4 a K":'0.99'}
N={"ice's heat, J/kg/K":"ice's heat, 157 to 216 K, J/kg/K","ice's expansion, 1e-4 a K":"ice's expansion, 99 to 265 K, 1e-4 a K"}
L=open(sys.argv[1]).read().split('\n'); n=0
for i,l in enumerate(L):
    c=l.split('|')
    if len(c)==7 and c[1].strip() in R and c[2].strip()=='': k=c[1].strip(); c[2]=' '+R[k]+' '; c[1]=' '+N.get(k,k)+' '; L[i]='|'.join(c); n+=1
open(sys.argv[1],'w').write('\n'.join(L)); print(n,'of',len(R),'rows filled')
