#!/usr/bin/env python3
import json, os, subprocess, hashlib, shutil
TREE='/Users/macmini/CIRISHolon-wt/gantt-evidence'
OUT='/Users/macmini/CIRISHolon-wt/study-fwd/study/forward/harvest.unify.three_families1'
REC=os.path.join(OUT,'records')
if os.path.isdir(REC): shutil.rmtree(REC)
os.makedirs(REC)
P='harvest.unify.three_families1.'
AUTHOR='CIRISHolon manual harvest, Claude Fable 5.2 subagent'
REPO='CIRISAI/CIRISHolon'
C_STAKE='bcc14a134db802f191982e6608e25afd69b802ba'; T_STAKE='2026-12-06T17:03:48-06:00'
C_AMEND='e4a5f28084e1afccf9c88757bf0142d7b42b01b5'; T_AMEND='2026-12-06T17:04:49-06:00'
C_RUL='2accd471cae8a6a068dba54c6285afcebde90a0f'; T_RUL='2026-12-06T17:42:28-06:00'
C_INST='e71df899936ad67fd043ea9c81654f9b92e25f78'
C_INST2='b282f0d192329a45eea7e2059af3dc8a5d976860'; T_INST2='2026-12-07T01:45:27-06:00'
C_RES1='a3d102f67ba527e838ce83725fc7ea21e91a3981'; T_RES1='2026-12-07T01:37:02-06:00'
C_RES2='a00e0fe21d135e7351bf150fb42af96d8d70af24'; T_RES2='2026-12-07T03:45:00-06:00'
C_ERR='2e719a987c6045b329574aa5807dc3c891a3acb0'; T_ERR='2026-12-06T21:20:06-06:00'
D='conformance/unify/'
F={'R':(D+'three_families1/READ.txt',C_RES2),'G':(D+'three_families1/GATES.txt',C_RES2),'B':(D+'three_families1/B_VALUES.txt',C_RES2),
   'S':(D+'THREE_FAMILIES1_STAKE.md',C_STAKE),'A':(D+'THREE_FAMILIES1_AMEND1.md',C_AMEND),'P':(D+'three_families_prefreeze/STAKE_PASS3.md',C_AMEND),
   'U':(D+'THREE_FAMILIES1_RULINGS.md',C_RUL),'E':('conformance/ERRATA_2026-12-07.md',C_ERR),
   'I':('engine/crates/holon-unify/examples/three_families1.rs',C_INST2),'M':(D+'three_families1/GATES.marker',C_RES2),
   'R1':(D+'three_families1/READ.txt',C_RES1),'G1':(D+'three_families1/GATES.txt',C_RES1),'M1':(D+'three_families1/GATES.marker',C_RES1)}
TXT={}; SHA={}
for k,(p,c) in F.items():
    b=subprocess.run(['git','-C',TREE,'show',c+':'+p],capture_output=True,check=True).stdout
    TXT[k]=b.decode().split('\n'); SHA[k]=hashlib.sha256(b).hexdigest()
def line(k,n): return TXT[k][n-1]
quotes=[]; recs={}
def put(r):
    assert r['id'] not in recs, r['id']; recs[r['id']]=r
WHEN=("THREE-FAMILIES-1 (campaign 36), run record first committed 2026-12-07T01:37:02-06:00, read under the stake frozen 2026-12-06 "
      "with amendment 1 in force (three_families_prefreeze/STAKE_PASS3.md governs where it differs) and the rulings on the instrument's twelve points, "
      "all three committed before the instrument and before any result. Exact arithmetic for arms L, A and C; f64 for arm B and the node census. "
      "Gates and read were run again whole at 2026-12-07T03:45:00-06:00 after a print-only change to GA3's message; the version cited is that second one, "
      "and the two differ only in the source digest lines and GA3's message. ")
def st(sid, kind, says, what, name, cites, when='', strength=None, numbers=None, found=T_RES1, native=None, base=WHEN, runfiles=('R',)):
    """cites: list of (filekey, lineno, quote or None for the whole line)"""
    g=[]
    for k,n,q in cites:
        full=line(k,n)
        q=(full.strip() if q is None else q)
        assert q in full, (sid,k,n,q)
        assert '\t' not in q
        quotes.append((P+sid,q,F[k][0],n,F[k][1]))
        g.append({'role':'source','ref':{'place':{'repo':REPO,'commit':F[k][1],'path':F[k][0],'at':'line %d'%n}},'how':'the report says: '+q})
    for k in runfiles:
        g.append({'role':'run','ref':{'file':{'alg':'sha-256','value':SHA[k]},'at':'%s %s %s'%(REPO,F[k][1],F[k][0])},'how':'the kept run text, by its digest'})
    r={'spec':'ciris/study/0','type':'statement','id':P+sid,'author':AUTHOR,'held':'reported','kind':kind,'field':'nature','found':found,'harvested':'2026-12-18',
       'says':says,'about':{'what':what,'name':name},'when':(base+when).strip()}
    if strength: r['strength']=strength
    r['grounds']=g
    if numbers: r['numbers']=[dict(name=a,value=str(b),unit=c,**(d[0] if d else {})) for a,b,c,*d in numbers]
    r['native']={'id':native or 'THREE-FAMILIES-1 read','label':'run text'}
    put(r)
def fact(sid,says,what,name,cites,**kw): st(sid,'fact',says,what,name,cites,strength='measured',**kw)

# ---------------- the read
fact('ls1',"At start 0 the screw L has 6 orbits of size 1 and 10 of size 3 on the beat's 36 nodes. F5 (no fixed copy, equal multiplicity) holds on 10 of 10 triples and on 0 of 6 fixed nodes; the read marks the staked counts as holding.",
 'model',"the screw L's orbits on the beat's 36 nodes",[('R',6,None)],
 when="Arm L, stake LS1. Each triple's fibre prints multiplicities 2.000, 2.000, 2.000; each fixed node's fibre has dimension 2.",
 numbers=[('L-orbits of size 1',6,'orbits'),('L-orbits of size 3',10,'orbits'),('triples on which F5 holds',10,'triples',{'out_of':'10'}),('fixed nodes on which F5 holds',0,'nodes',{'out_of':'6'})])
fact('ls2',"Of the 108 held patterns, read together after one frame, the 36 L-orbits each hold exactly 1/3. Of the 108 K-orbits none holds 1/3, and each holds its pattern's single-copy fraction; the read marks the staked counts as holding.",
 'model',"the turn fraction after one frame on L-orbits and K-orbits of the held patterns",[('R',23,None)],
 when="Arm L, stake LS2, read as ruling 9 fixed it: L-orbits at start 0, a K-orbit through k as (k, 0), (rho k, 2), (rho^2 k, 1), 'summed' meaning read together in HELD-CHARGE-1's sense. All 108 patterns are on the 2 pi/8 grid; exact in Q(sqrt 2).",
 numbers=[('held patterns',108,'patterns'),('L-orbits of size 3',36,'orbits'),('L-orbits with fraction 1/3',36,'orbits',{'out_of':'36'}),('K-orbits',108,'orbits'),('K-orbits with fraction 1/3',0,'orbits',{'out_of':'108'}),("K-orbits equal to the pattern's single-copy fraction",108,'orbits',{'out_of':'108'})])
fact('ls3',"The local-class finder returns 36 exact elements on the three-start carrier, 31 of them outside <K> and <L>, of which 4 commute with L up to sign. Of the 3 even sign flips found, 0 commute with L and 3 commute with T; the read marks the staked counts as holding.",
 'model',"which exact symmetries of the beat commute with the screw L (F0')",[('R',30,None)],
 when="Arm L, stake LS3, at 40 exact test points. The local class is ruling 2's (a constant from the spin table times at most one frame of P_s at the source momentum); 'outside <K> and <L>' is ruling 10's literal reading, so T counts as outside.",
 numbers=[('exact elements of the local class',36,'elements'),('elements outside <K> and <L>',31,'elements'),('of those, commuting with L up to sign',4,'elements',{'out_of':'31'}),('even sign flips found',3,'flips'),('even sign flips commuting with L',0,'flips',{'out_of':'3'}),('even sign flips commuting with T',3,'flips',{'out_of':'3'})])
st('l_branch','conclusion',"Arm L's branch is L-IS-COLOUR. Beside it the read prints LS3: 0 of 3 even sign flips commute with L up to sign and 3 with T, as staked.",
 'model',"whether the screw L is a family map or colour",[('R',98,None),('R',99,None)],strength='measured',
 when="Arm L's table read first row that applies, under STAKE_PASS3, where L-IS-COLOUR needs GL1, GL2, LS1 and LS2 to hold. The branch name is the stake's; the read gives no words of its own on what it means. Erratum row 10 of 2026-12-07 corrects the stake's wording that colour is the start phase and says the threefold reasoned about is unchanged.")
fact('a_group',"In the constant class on three starts, the record beat's exact group has order 12 and the centralizer of K has order 3. That centralizer's orbits on the 36 nodes are six of size 1 and ten of size 3.",
 'model',"the exact group of the record beat in the constant class, and the centralizer of colour",[('R',102,None)],
 when="Arm A, the stake's 'Reported' line. The group and centralizer are exact; the node orbits are an f64 census.",
 numbers=[('order of the exact group',12,'elements'),('order of the centralizer of K',3,'elements'),('node orbits of size 1',6,'orbits'),('node orbits of size 3',10,'orbits')])
fact('as1',"The centralizer of K in the constant class has 0 elements of order 3 (up to sign) outside <K>; staked 0, marked as holding.",
 'model',"a second threefold commuting with colour, with a constant spin rotation",[('R',115,None)],
 when="Arm A, stake AS1, the record beat on the three-start carrier; W searched over the 24 classes of the binary octahedral group (ruling 3).",
 numbers=[('order-3 elements of the centralizer of K outside <K>',0,'elements')])
fact('as2',"On the beat of beats, whose group has order 12, the count of order-3 elements of the centralizer of K outside <K> is also 0; staked 0, marked as holding.",
 'model',"a second threefold commuting with colour on the nine-frame beat of beats",[('R',116,None)],
 when="Arm A, stake AS2, read as ruling 1 fixed it: B_s = P_{s+2} P_{s+1} P_s, at 40 points whose full angles have hypotenuse 5 (not GL1's half-angle points).",
 numbers=[('order-3 elements of the centralizer of K outside <K>, beat of beats',0,'elements'),('order of the group of the beat of beats',12,'elements')])
st('a_branch','conclusion',"Arm A's branch is A-NONE.",'model',"whether a second colour-commuting threefold with a constant W exists",[('R',117,None)],strength='measured',
 when="Arm A's table: A-NONE needs AS1 and AS2 to hold, with GA1 to GA4 and GA-L green per the marker.")
fact('cs1',"Of the two holohedries O_h and D_6h, of which every lattice point group is a subgroup, 0 hold Z_3 x Z_3; staked 0, marked as holding.",
 'model',"whether a point group of a three-dimensional lattice holds two commuting threefolds",[('R',120,None)],
 when="Arm C, stake CS1. The count is over the two holohedries; that every lattice point group is a subgroup of one is the read's own parenthesis.",
 numbers=[('holohedries holding Z_3 x Z_3',0,'groups',{'out_of':'2'})])
fact('cs2',"The record beat has 0 exact translations by (2 pi/3) n with n not zero; staked 0, marked as holding.",
 'model',"exact translations of the record beat by thirds of the zone",[('R',121,None)],when="Arm C, stake CS2.",
 numbers=[('exact translations of the record beat by (2 pi/3) n, n != 0',0,'translations')])
fact('cs3',"The designed beat U(3k), with a group of order 324, has 27 exact translations by (2 pi/3) n and 27 x 36 = 972 fine-zone nodes. The translations that commute with K are the diagonal Z_3, and under colour the 27 fall into 3 fixed and 8 triples; marked as holding.",
 'model',"the translations of the designed beat U(3k), whose sub-steps move three half-cells",[('R',122,None)],
 when="Arm C, stake CS3. U(3k) is a designed beat, not the record's beat: the record's beat has none of these translations (CS2).",
 numbers=[('order of the group of U(3k)',324,'elements'),('exact translations by (2 pi/3) n',27,'translations'),('fine-zone nodes',972,'nodes'),('colour-blind translations',3,'translations'),('translations fixed by colour',3,'translations'),('colour triples of translations',8,'triples')])
st('c_branch','conclusion',"Arm C's branch is C-TRIVIAL-TASTE. C-FAMILY cannot fire, because no object coupling the cosets is named in an amendment.",
 'model',"whether the 27 translation cosets of the designed beat are families",[('R',123,None)],strength='measured',
 when="Arm C's table: C-TRIVIAL-TASTE needs CS1 to CS3 to hold and no coupling object named in an amendment committed before the run. The stake's row calls it 'a relabelling of a coarser lattice, not yet families'.")
fact('bs1',"At G = 256 the three classes of cut entropy are E_0 = 0.731001, E_1 = 1.088167 and E_2 = 0.751481. The least difference between two classes is 2.048e-2, against ten times the grid error, 7.209e-4; staked distinct, marked as holding.",
 'model',"the Floquet vacuum's cut entropy in the three classes d = a - s",[('R',126,None)],
 when="Arm B, stake BS1, f64, as ruling 12 fixed it: E_d taken at s = 0, a = d, G = 256, and the grid error the largest |E(256) - E(128)| over the nine pairs. CELL1's correlation-matrix instrument on the beat's filled band, Lfac 16, Lcap 96. Nats per boundary cell. None of the values is read as a mass ratio.",
 numbers=[('E_0',"0.731001",'nat per boundary cell'),('E_1',"1.088167",'nat per boundary cell'),('E_2',"0.751481",'nat per boundary cell'),('least difference between classes',"0.02048",'nat per boundary cell'),('ten times the grid error',"0.0007209",'nat per boundary cell')],runfiles=('R','B'))
fact('b_classes',"The nine cut entropies E(s, a) take three values, one for each d = a - s mod 3. The three members of a class print the same six decimals at each of G = 64, 128 and 256.",
 'model',"the nine cut entropies of the beat by start s and cut axis a",[('R',127,None),('R',132,None),('R',134,None),('B',2,None),('B',7,None),('B',9,None)],
 when="Arm B, f64, the class d = 0 quoted: (s, a) = (0, 0), (1, 2), (2, 1). B_VALUES.txt keeps the values to 18 digits, where the members of a class differ from the 14th decimal on.",
 numbers=[('E(0,0) at G = 64',"0.731104",'nat per boundary cell'),('E(0,0) at G = 128',"0.730929",'nat per boundary cell'),('E(0,0) at G = 256',"0.731001",'nat per boundary cell')],runfiles=('R','B'))
st('b_branch','conclusion',"Arm B's branch is B-THREE-UNMAPPED, and none of the values is read as a mass ratio.",'model',"whether the three axis cuts give three distinct readings",[('R',136,None)],strength='measured',
 when="Arm B's table: B-THREE-UNMAPPED needs GB1, GB2 and BS1 to hold. The stake reads the split as micromotion of the Floquet vacuum within the beat, three frame-time readings and not families.")
st('m_owed','question',"Arm M, the node-level relation, is owed: it is defined in STAKE_PASS3 and was not run in this campaign. It is to be staked in its own amendment if arm L fires L-FAMILY.",
 'record',"arm M of THREE-FAMILIES-1, the coupling relation at the node triples",[('R',138,None),('P',441,None)],strength='open',
 when="Arm L fired L-IS-COLOUR, not L-FAMILY, so the condition the read names for staking arm M did not come. Searched on 2026-12-18: no arm M stake or result on any branch under conformance/unify/ by the names three_families or THREE_FAMILIES.",runfiles=('R',))
st('e_owed','question',"Arm E, the 27 of E6, is owed: no walk object carrying an octonion or a sixth bit is staked.",
 'record',"arm E of THREE-FAMILIES-1, the 27 of E6",[('R',139,None),('P',455,None)],strength='open',
 when="The stake defines arm E 'only after new theory' and does not run it.")
st('overall','conclusion',"The overall outcome is T, 27 identical cosets. The arms read L-IS-COLOUR, A-NONE, C-TRIVIAL-TASTE and B-THREE-UNMAPPED, with M and E owed.",
 'model',"whether the walk's symmetries hold a family threefold",[('R',141,None),('R',142,None)],strength='measured',
 when="The overall table of STAKE_PASS3 read in order (NOT READ, F, S, Q, P, T, U, N), first that applies. Its row T reads: three exact copies exist only on a coarser lattice; the diagonal Z_3 is colour-blind. The read prints the label and the arms and no further words. B-THREE-UNMAPPED would give U, which comes after T in the table.")
# ---------------- the gates
GW="Gates run of the instrument examples/three_families1.rs (source fnv64 7aecdb1dc092d2f0). "
def gate(sid,says,name,n,when='',numbers=None,what='instrument'):
    fact(sid,says,what,name,[('G',n,None)],when=GW+when,numbers=numbers,native='THREE-FAMILIES-1 gates',runfiles=('G',))
gate('g0',"Gate G0 is green: the spin table has 24 classes, V^3 = -1 with V unitary, the closed-form frame equals the product of sub-steps exactly at 40 points in 3 orders, and f64 against walk3 and held_reads deviates by at most 6.66e-16 against a bar of 1e-12.",
 "the instrument's own checks against the record's code",3,when="G0 is the instrument's gate; the stake names no G0. Ruling 8 makes it a condition of the marker.",
 numbers=[('spin table classes',24,'classes',{'out_of':'24'}),('largest f64 deviation',"0.000000000000000666",'absolute'),('bar',"0.000000000001",'absolute')])
gate('gl1',"Gate GL1 is green at 40 points x 3 colour images x 3 starts: K, L and T each commute with the dynamics and with one another, K^3 = -1, L^3 = -D^-1, T^3 = +D^-1 and K = +L T^-1.",
 "exactness of the maps K, L and T on the three-start carrier",4,when="Exact arithmetic at rational half-angle points; each relation held with one sign over all points (ruling 5).",what='model',
 numbers=[('test points',40,'points')])
gate('gl2',"Gate GL2 is green: all 36 nodes are exact (14 with beat +1, 22 with -1) and closed under colour, 6 fixed and 10 triples, with equal multiplicity on 10 of 10 triple fibres.",
 "the eigenvalues of L on the node fibres",5,what='model',
 numbers=[('nodes',36,'nodes'),('nodes with beat +1',14,'nodes'),('nodes with beat -1',22,'nodes'),('fixed nodes',6,'nodes'),('triples',10,'triples'),('triple fibres with equal multiplicity',10,'fibres',{'out_of':'10'})])
gate('ga1',"Gate GA1 is green: the finder gives 64 elements on the single frame and 384 on the Cayley step, the same sets as the record's finder.",
 "the extended finder against GENERATIONS1's finder",6,numbers=[('single frame elements',64,'elements'),('Cayley step elements',384,'elements')])
gate('ga2',"Gate GA2 is green: on the record beat with three starts the exact group has order 12, and K (P = rho, j = -1, W = V) is found.",
 "the finder finding colour",7,numbers=[('order of the exact group',12,'elements')])
gate('ga3',"Gate GA3 is green: on P (x) X the finder returns 6 colour-commuting elements of order 3 outside <K>, 1 (x) X among them; on U(3k), group of order 324, it returns 6, the diagonal translation among them, matched as the element with start shift j = 0.",
 "the finder seeing a register threefold and the diagonal translation",8,when="The words 'matched as the element with start shift j = 0' are in the second run's message only; the first run's line (a3d102f6) lacks them and is otherwise the same.",
 numbers=[('order-3 colour-commuting elements outside <K> on P (x) X',6,'elements'),('order of the group of U(3k)',324,'elements'),('order-3 colour-commuting elements outside <K> on U(3k)',6,'elements')])
gate('gal',"Gate GA-L is green: the local class has 36 exact elements, L and T are both returned, L^3 = -D^-1 and K = +L T^-1.",
 "the local-class finder seeing the screw",9,numbers=[('exact elements of the local class',36,'elements')])
gate('ga4',"Gate GA4 is green: 48 reported elements, constant and local, of the record beat were verified again at 40 points x 3 starts and 0 fail.",
 "exactness of every reported element",10,numbers=[('elements verified again',48,'elements'),('elements failing',0,'elements',{'out_of':'48'})])
gate('gc1',"Gate GC1 is green: |O_h| = 48 with 8 elements of order 3, and |D_6h| = 24 with 2.",
 "the two holohedries' orders and order-3 counts",11,numbers=[('|O_h|',48,'elements'),('order-3 elements of O_h',8,'elements'),('|D_6h|',24,'elements'),('order-3 elements of D_6h',2,'elements')])
gate('gc2',"Gate GC2 is green: the designed frames equal the record frames at 3k on 40 points, and 27 of 27 translations by (2 pi/3) n are exact.",
 "the designed beat U(3k) against the record's beat at 3k",12,when="As ruling 7 fixed it: equality checked frame by frame at 40 hypotenuse-5 points, the translations as pure translations (W = 1) at 9 sparse points on every start.",
 numbers=[('exact translations',27,'translations',{'out_of':'27'})])
gate('gb1',"Gate GB1 is green: the frame's cut entropies read 0.193870, 0.388739 and 0.720300, with relative deviations 2.4e-6, 1.6e-6 and 4.3e-7 against a bar of 1e-4.",
 "the cut-entropy instrument against CELL1's three values",13,when="At s = 0 with the frame in place of the beat, G = 256 (B_VALUES.txt line 11).",
 numbers=[('frame cut entropy, axis 1',"0.193870",'nat per boundary cell'),('frame cut entropy, axis 2',"0.388739",'nat per boundary cell'),('frame cut entropy, axis 3',"0.720300",'nat per boundary cell'),('largest relative deviation',"0.0000024",'relative'),('bar',"0.0001",'relative')])
gate('gb2',"Gate GB2 is green: the largest |E(s,a) - E(s-1,a+1)| over 9 pairs x 3 grids is 2.254e-14, against a bar of 1e-10.",
 "the colour symmetry of the nine cut entropies",14,numbers=[('largest |E(s,a) - E(s-1,a+1)|',"0.00000000000002254",'nat per boundary cell'),('bar',"0.0000000001",'nat per boundary cell')])
def plant(sid,says,name,n,numbers=None):
    fact(sid,says,'instrument',name,[('G',n,None)],when=GW+"A planted fault; CONVICTED means the gate turned red under it.",numbers=numbers,native='THREE-FAMILIES-1 gates',runfiles=('G',))
plant('plant_gl1_l_noinv',"Plant gl1-l-noinv is convicted: with L built from V F_first in place of V F_first^-1, [L,D] = 0 fails, and so do [L,T] = 0, L^3 and K = L T^-1.","GL1's plant on L",15)
plant('plant_gl1_t_right',"Plant gl1-t-right is convicted: with T built from the rightmost frame in place of the leftmost, [T,D] = 0 fails, and so do [L,T] = 0, T^3 and K = L T^-1.","GL1's plant on T",16)
plant('plant_gl2_pad',"Plant gl2-pad is convicted: the origin's fibre padded to dimension 6 gives multiplicities 0, 3, 3, and equal multiplicity holds on 9 of 10 triple fibres.","GL2's plant",17,
 numbers=[('triple fibres with equal multiplicity under the plant',9,'fibres',{'out_of':'10'})])
plant('plant_ls3_flip',"Plant ls3-flip-now is convicted: the z flip with its spin rotation omitted (W = 1) is not exact.","LS3's plant",18)
plant('plant_ga1_tau',"Plant ga1-tau is convicted: with tau fixed at +1 the single frame gives 32 elements, against 64 clean.","GA1's plant",19,numbers=[('elements with tau fixed',32,'elements'),('elements clean',64,'elements')])
plant('plant_ga2_vinv',"Plant ga2-vinv is convicted: K built with V^-1 fails at 40 of 40 points.","GA2's plant",20,numbers=[('points at which K with V^-1 fails',40,'points',{'out_of':'40'})])
plant('plant_ga3_t2',"Plant ga3-t2 is convicted: on P (x) T2, a group of order 24, the finder returns 0 colour-commuting elements of order 3 outside <K>.","GA3's negative plant",21,
 numbers=[('order-3 colour-commuting elements outside <K> on P (x) T2',0,'elements'),('order of the group of P (x) T2',24,'elements')])
plant('plant_gal_depth0',"Plant gal-depth0 is convicted: at depth zero the class has 12 elements and returns neither L nor T.","GA-L's plant",22,numbers=[('elements at depth zero',12,'elements')])
plant('plant_ga4_eta',"Plant ga4-eta is convicted: one element with eta flipped is not exact.","GA4's plant",23)
plant('plant_gc1_rho2',"Plant gc1-rho2 is convicted: <rho> x <rho> on R^6, of order 9 with 8 elements of order 3, is found to hold Z_3 x Z_3.","GC1's plant",24,
 numbers=[('order of <rho> x <rho>',9,'elements'),('its elements of order 3',8,'elements')])
plant('plant_gc2_substep',"Plant gc2-substep is convicted: with one sub-step left at its original size the designed frames no longer equal the record's at 3k, and 9 of 27 translations stay exact.","GC2's plant",25,
 numbers=[('translations still exact under the plant',9,'translations',{'out_of':'27'})])
plant('plant_gb1_p4',"Plant gb1-p4 is convicted: CELL1's P4 gives 0.6931472, within 2.6e-13 of ln 2 against a bar of 1e-5, and GB1 is red under it.","GB1's plant",26,
 numbers=[('P4 cut entropy',"0.6931472",'nat per boundary cell'),('|difference from ln 2|',"0.00000000000026",'nat per boundary cell'),('bar',"0.00001",'nat per boundary cell')])
plant('plant_gb2_swap',"Plant gb2-swap is convicted: with a swap of two axes in place of the cycle the largest difference is 3.572e-1, against the bar of 1e-10.","GB2's plant",27,
 numbers=[('largest |E(s,a) - E(s-1,swap(a))|',"0.3572",'nat per boundary cell'),('bar',"0.0000000001",'nat per boundary cell')])
fact('gates_summary',"The gates of G0, arm L and arm A are green, arm C's and arm B's are green, none is red and all 13 plants are convicted; the marker was written.",
 'instrument',"the gates and plants of THREE-FAMILIES-1 as a whole",[('G',28,None),('G',29,None),('R',2,"gates of G0/L/A GREEN, C GREEN, B GREEN, plants 13/13")],
 when=GW+"The marker condition is ruling 8's: G0, every gate of arms L and A, and all 13 plants.",numbers=[('plants convicted',13,'plants',{'out_of':'13'})],native='THREE-FAMILIES-1 gates',runfiles=('G','R'))
# ---------------- choices and the erratum
CW="THREE-FAMILIES-1 (campaign 36). "
st('amend_pass_governs','choice',"Amendment 1 rules that where the drafter's completed pass, STAKE_PASS3.md, differs from the frozen stake, the pass governs. The amendment names no person; it was committed alone on 2026-12-06, before any instrument was built or run.",
 'record',"which text governs THREE-FAMILIES-1",[('A',7,None),('A',8,None),('A',3,None)],base=CW,found=T_AMEND,runfiles=(),native='THREE-FAMILIES-1 amendment 1',
 when="Committed 2026-12-06T17:04:49-06:00, one minute after the stake and before the instrument's first commit (17:42:52) and the first result (2026-12-07T01:37:02). The amendment says no bar, gate, plant or expected outcome changes.")
recs[P+'amend_pass_governs']['native']['label']='amendment'
st('f0_ruling','choice',"By the research lead's ruling of 2026-12-06, the review's criterion F0 (internal: point part the identity) is not imposed anywhere in the stake, and F0' stands in its place. The reviewer's objection is recorded beside it; the ruling decides.",
 'method',"the test a family map must pass: F0' in place of F0",[('P',65,None),('P',66,None),('P',73,None)],base=CW,found=T_AMEND,runfiles=(),native='THREE-FAMILIES-1 stake, pass 3',
 when="In the governing text, STAKE_PASS3.md, committed 2026-12-06T17:04:49-06:00 before any run. The reason given: the programme reads colour as a geometric symmetry, so requiring families to be internal would hold them to a standard colour does not meet.")
recs[P+'f0_ruling']['native']['label']='stake'
st('ruling_points','choice',"The session lead ruled on 2026-12-06 that on each of the instrument's twelve ambiguous points the recommended reading stands, as written. The rulings say none changes any arm's expected branch.",
 'method',"how the instrument reads twelve ambiguous points of the stake",[('U',266,None),('U',268,None),('U',269,None)],base=CW,found=T_RUL,runfiles=(),native='THREE-FAMILIES-1 rulings',
 when="The heading names 'the session lead'; the file's head says 'the research lead's side rules on each point'. Committed alone 2026-12-06T17:42:28-06:00, 24 seconds before the instrument's first commit and before the first result.")
recs[P+'ruling_points']['native']['label']='ruling'
st('ruling_marker','choice',"The session lead ruled on 2026-12-06 that, as the stake says, a gate failure in arm C or arm B blocks only that arm's outcome.",
 'method',"when the gates marker is written",[('U',270,None)],base=CW,found=T_RUL,runfiles=(),native='THREE-FAMILIES-1 rulings',
 when="Point 8 of the rulings, committed 2026-12-06T17:42:28-06:00 before any build or run. In the run all of arms C and B's gates were green, so the ruling was not put to use.")
recs[P+'ruling_marker']['native']['label']='ruling'
st('ruling_expected_t','choice',"The session lead ruled on 2026-12-06, before any run, that the expected overall outcome is T and not N. Amendment 1's note said N; the frozen table read in order gives T first, because arm C's expected branch is C-TRIVIAL-TASTE, and the table governs.",
 'record',"the expected overall outcome of THREE-FAMILIES-1",[('U',271,None),('U',272,None),('U',273,None),('U',274,None),('U',275,None)],base=CW,found=T_RUL,runfiles=(),native='THREE-FAMILIES-1 rulings',
 when="The 13th point, raised by the instrument's author. Committed alone 2026-12-06T17:42:28-06:00; that commit is an ancestor of the first result's (2026-12-07T01:37:02-06:00). The ruling calls T 'the same negative in substance as N, under the table's label'.")
recs[P+'ruling_expected_t']['native']['label']='ruling'
st('erratum_colour','fact',"An erratum of 2026-12-07 says the stake's lines 117, 262 and 300, which read colour as the start phase, are not right: colour is the one frame after the read and anticolour the one frame before it. It says the threefold the stake reasons about is unchanged.",
 'record',"the stake's wording of how paper 5 reads colour",[('E',20,"colour is the one frame after the read, anticolour the one frame before it"),('E',20,"The threefold the stake reasons about is unchanged")],strength='measured',base=CW,found=T_ERR,runfiles=(),native='ERRATA 2026-12-07 row 10',
 when="Row 10 of conformance/ERRATA_2026-12-07.md, whose one version on any branch was first committed 2026-12-06T21:20:06-06:00, after the stake and before the first result. Its source is the blind report on paper 5. The frozen stake is not edited. Rows 8 and 9 correct two prior-art citations of the same stake.")
recs[P+'erratum_colour']['native']['label']='erratum'

# ---------------- comparisons
def place(k,at,commit=None): return {'place':{'repo':REPO,'commit':commit or F[k][1],'path':F[k][0],'at':at}}
SEAL_RES=place('R',"the result's first commit on any branch (git log --all), 2026-12-07T01:37:02-06:00; one line of history, so the same on every branch that holds it",C_RES1)
import re
NOPASS=[]
def governing(stake):
    """the same clause in STAKE_PASS3, which governs under amendment 1: found by code, line for line"""
    pl=stake['place']
    if pl['path']!=F['S'][0]: return []
    m=re.match(r'lines? (\d+)(?: to (\d+))?$',pl['at']); a=int(m.group(1)); b=int(m.group(2) or a)
    want=TXT['S'][a-1:b]
    for i in range(len(TXT['P'])-len(want)+1):
        if TXT['P'][i:i+len(want)]==want:
            at=('line %d'%(i+1)) if a==b else 'lines %d to %d'%(i+1,i+b-a+1)
            return [place('P',at+" of STAKE_PASS3.md, the governing text under amendment 1 (on record %s, an ancestor of the result's first commit); the same words, line for line, as the frozen stake's %s"%(T_AMEND,pl['at']))]
    NOPASS.append((pl['at']))
    return [place('A',"lines 7 to 8: where STAKE_PASS3.md differs from the frozen stake the pass governs. These lines of the frozen stake (%s) are not in STAKE_PASS3.md word for word"%pl['at'])]
RUL_AT={1:14,2:34,3:57,5:101,6:118,7:138,8:161,9:176,10:204,12:244}
RUL_OF={'ls2':[9],'as2':[1],'bs1':[12],'gc2':[7],'ga3':[6],'ls3':[2,10],'ls3_failing_frozen':[2,10],'gl1':[5],'as1':[3]}
def rulings_for(cid):
    return [place('U',"line %d, point %d, and line 268, the ruling that the recommended reading stands: the reading this count rests on, on record %s; that commit is an ancestor of the result's first commit"%(RUL_AT[n],n,T_RUL)) for n in RUL_OF.get(cid,[])]
def cmp(cid,sid,clause,expected,stake,match=None,effect=None,verdict=None,why=None,seal_extra=None,sealnote=None,runs=None,state='scored'):
    r={'spec':'ciris/study/0','type':'comparison','id':P+sid+'.vs.'+cid,'author':AUTHOR,'statement':{'record':P+sid},'stake':stake,'clause':clause,'expected':expected,
       'chance':{'missing':'the stake gives none'},'sealed':'before',
       'sealed_by':[{'place':dict(stake['place'],at=sealnote or ("the rule on record at %s; this commit is an ancestor of the result's first commit"%{C_STAKE:T_STAKE,C_AMEND:T_AMEND,C_RUL:T_RUL}[stake['place']['commit']]))}]+governing(stake)+rulings_for(cid)+(seal_extra or [])+[SEAL_RES],
       'runs':runs or {'planned':1,'finished':2},'state':state}
    if match: r['match']=match
    if effect: r['effect']=effect
    if verdict: r['verdict']=verdict
    if why: r['why']=why
    put(r)
S=lambda at: place('S',at)
RER=" Two runs finished: the first, and the whole rerun after a print-only change; the counts are the same in both."
# gates and plants (rules about the instrument: no effect)
cmp('gl1','gl1',"GL1, the maps are exact","At 40 rational half-angle points and their colour images, exactly: [X, D] = 0 for X = K, L, T; [K, L] = [K, T] = [L, T] = 0; K^3 = -1, L^3 = +-D^-1 and T^3 = +-D^-1; K = +-L T^-1. The signs found are reported.",S('lines 265 to 273'),match='met',why="Every relation is printed as holding, with the signs L^3 = -D^-1, T^3 = +D^-1, K = +L T^-1."+RER)
cmp('gl1_plant_l','plant_gl1_l_noinv',"GL1's plant: L without the inverse","L built with V F_first in place of V F_first^-1 must fail [L, D] = 0.",S('line 274'),match='met')
cmp('gl1_plant_t','plant_gl1_t_right',"GL1's plant: T from the rightmost frame","T built with the rightmost frame in place of the leftmost must fail [T, D] = 0.",S('lines 274 to 275'),match='met')
cmp('gl2','gl2',"GL2, the node fibres","On each of the 10 triples, at start 0, the eigenvalues of L on the fibre are the three cube roots of one sign, each twice, exactly (in Q(sqrt 3, i) for the 28 torsion nodes, and in the closed forms of NODES.md for the 8 golden-angle ones).",S('lines 276 to 278'),match='met',
 why="Met on the gate's flag and on the instrument's source, not on what the run text shows. The run text prints GREEN with 'equal multiplicity on 10 of 10 triple fibres', and for each triple one sign and multiplicities '2.000,2.000,2.000' as decimals; it names no number field, and its 'all exact: true' is said of the 36 nodes, not of the eigenvalues. The exactness the rule staked is found one step back, in the instrument (statement gl2_test): the flag is true only if L^3 = eps with one eps, the dimension divides by 3 and tr L = tr L^2 = 0, tested as exact zeros in Q(x), x^2 = 3, and in Q(x), x^4 + x^2 - 1 = 0, for the golden nodes; the decimals are a display worked from those traces. The run text alone does not show that bar.")
cmp('gl2_plant','plant_gl2_pad',"GL2's plant: a padded fixed node","The fibre of a fixed node padded to dimension 6 with two copies of itself must fail the equal-multiplicity test.",S('lines 278 to 279'),match='met')
cmp('ga1','ga1',"GA1, the record reproduced","The single frame gives 64 elements. The symmetric Cayley step gives 384.",S('line 333'),match='met')
cmp('ga1_plant','plant_ga1_tau',"GA1's plant: tau fixed","tau fixed at +1 must give 32.",S('line 334'),match='met')
cmp('ga2','ga2',"GA2, colour found","K is found, with W = V and j = -1.",S('line 335'),match='met')
cmp('ga2_plant','plant_ga2_vinv',"GA2's plant: V inverse","V^-1 in place of V must fail at every point.",S('lines 335 to 336'),match='met')
cmp('ga3','ga3',"GA3, a register threefold is seen (the positive case and the in-class positive plant)","On P (x) X the finder returns 1 (x) X. On the designed beat U(3k) on the three-start carrier it returns the diagonal translation (2 pi/3)(1,1,1) as a commuting order-3 element.",S('lines 337 to 341'),match='met',
 why="Ruling 6 puts the in-class positive plant in the clean gate with the positive case; both came out true. The negative plant is compared apart.")
cmp('ga3_plant','plant_ga3_t2',"GA3's negative plant: a transposition","On P (x) T2, with T2 a transposition, the finder returns 0 order-3 elements outside <K>.",S('line 339'),match='met')
cmp('gal','gal',"GA-L, the local class sees the screw","With W(k) allowed frame depth one, the finder returns L and T, with L^3 = +-D^-1 and K = +-L T^-1 exactly.",S('lines 342 to 343'),match='met')
cmp('gal_plant','plant_gal_depth0',"GA-L's plant: depth zero","Depth zero must return neither L nor T.",S('lines 343 to 344'),match='met')
cmp('ga4','ga4',"GA4, exactness","Every reported element holds at 40 points exactly.",S('line 345'),match='met',
 why="0 of 48 fail. The check is limited to the record beat: the 48 are its 12 constant-class and 36 local-class elements, the ones the read prints one by one. The run also reports groups on other objects, by order and count only: the beat of beats (order 12, AS2), U(3k) (order 324, CS3 and GA3) and P (x) X (GA3). GA4 did not verify those again; the gate's line says 'constant and local, record beat'. Met for the elements the read lists, and no wider.")
cmp('ga4_plant','plant_ga4_eta',"GA4's plant: eta flipped","One element with eta flipped must be rejected.",S('lines 345 to 346'),match='met')
cmp('gc1','gc1',"GC1, the holohedries","|O_h| = 48 and |D_6h| = 24, with 8 and 2 order-3 elements.",S('line 375'),match='met')
cmp('gc1_plant','plant_gc1_rho2',"GC1's plant: <rho> x <rho> on R^6","<rho> x <rho> on R^6 must be found to hold Z_3 x Z_3.",S('lines 375 to 376'),match='met')
cmp('gc2','gc2',"GC2, the designed beat","U(3k) equals the record's beat at 3k, exactly.",S('line 377'),match='met',
 why="Checked as ruling 7 fixed it before the run: frame by frame, not on the whole beat, on the ground that equal frames give equal products. The run text reports the frames equal on 40 points and 27 of 27 translations exact.")
cmp('gc2_plant','plant_gc2_substep',"GC2's plant: one sub-step at its original size","One sub-step left at its original size must break the 27 translations.",S('lines 377 to 378'),match='met')
cmp('gb1','gb1',"GB1, CELL1 reproduced","At s = 0, with the frame in place of the beat, the instrument reproduces CELL1's 0.19387, 0.38874, 0.72030 within 1e-4 relative.",S('lines 407 to 408'),match='met')
cmp('gb1_plant','plant_gb1_p4',"GB1's plant: CELL1's P4","CELL1's P4 must give ln 2 to 1e-5.",S('line 408'),match='met')
cmp('gb2','gb2',"GB2, the colour symmetry of the cuts","|E(s, a) - E(s - 1, a + 1)| <= 1e-10 absolute.",S('line 409'),match='met')
cmp('gb2_plant','plant_gb2_swap',"GB2's plant: a swap of two axes","A swap of two axes in place of the cycle must exceed the bar at least once.",S('line 410'),match='met')
cmp('ls3_plant','plant_ls3_flip',"LS3's plant: the flip without its spin rotation","The flip with its spin rotation omitted (W = 1) must fail to be exact.",S('line 293'),match='met')
# stakes (rules about the thing studied)
SEEN=" The stake's own disclosure lists this among what was already seen in seconds of arithmetic before the freeze, and says such an item 'counts as zero'."
cmp('ls1','ls1',"LS1, the count","At a fixed start, the L-orbits on the 36 nodes are 6 of size 1 and 10 of size 3. F5 holds on all 10 triples and on none of the 6 fixed nodes. Exact counts: 10 and 0.",S('lines 281 to 282'),match='met',effect='found',
 why="6 and 10; 10 of 10 and 0 of 6."+SEEN+" It had been seen on four triples and four fixed nodes; the stake calls the count decided by a trace argument.")
cmp('ls2','ls2',"LS2, the colour","The turn fraction after one frame (place 5), summed over orbits of the 108 held patterns of HELD-READS-1: over L-orbits it equals 1/3 exactly on 36 of 36 orbits; over K-orbits it equals 1/3 on 0 of 108, and equals that pattern's single-copy fraction on 108 of 108. Bar: exact counts, in Q(sqrt 2).",S('lines 283 to 288'),match='met',effect='found',
 why="36 of 36, 0 of 108, 108 of 108, read as ruling 9 fixed 'summed' and the start before the run. The stake says the answer was decided on paper and that the run 'counts as a check, not a hit'.")
cmp('ls3','ls3',"LS3, F0'","The local-class finder returns the exact group on the three-start carrier; of its elements outside <K> and <L>, those that commute with L up to sign are reported. Staked: of the three even sign flips, 0 commute with L up to sign, and 3 commute with T. Bar: exact counts, at 40 exact test points.",S('lines 289 to 292'),match='met',effect='none',
 why="0 of 3 with L, 3 of 3 with T; 36 elements reported, 31 outside, 4 commuting with L. Effect is none because the rule staked that the flips would not commute with L, and none did."+SEEN+" (klein.py: residual 0.90 for each flip).")
cmp('as1','as1',"AS1, no second threefold in the constant class","The centralizer of K in the constant class has 0 order-3 elements outside <K>, up to sign.",S('line 348'),match='met',effect='none',
 why="0 found. The stake says this was 'already decided by the reduction to 8 candidates' and that the run 'counts as a check, not a hit'.")
cmp('as2','as2',"AS2, the same on the beat of beats","The same count on the beat of beats is 0.",S('line 349'),match='met',effect='none',
 why="0 found, on the dynamics ruling 1 fixed before the run (B_s = P_{s+2} P_{s+1} P_s). The stake says A2 had not been computed before the freeze.")
cmp('cs1','cs1',"CS1, no lattice point group holds Z_3 x Z_3","No point group of a three-dimensional lattice holds Z_3 x Z_3. Exact: 0.",S('line 380'),match='met',effect='none',
 why="0 of the two holohedries. The stake gives a proof of this in its text (Klein's classification) and had the two counts from pointgroups.py before the freeze, so the run checks a count already seen.")
cmp('cs2','cs2',"CS2, no translation of the record's beat","The record's beat has 0 exact translations by (2 pi/3) n, n != 0.",S('line 381'),match='met',effect='none',why="0 found."+SEEN)
cmp('cs3','cs3',"CS3, the designed beat's 27 translations","U(3k) has 27 exact translations and 27 x 36 = 972 fine-zone nodes. Its colour-blind subgroup is the diagonal Z_3, and the 27 fall into 3 fixed plus 8 colour triples.",S('lines 382 to 383'),match='met',effect='found',
 why="27, 972, the diagonal Z_3, 3 + 8."+SEEN+" (the review's counts).")
cmp('bs1','bs1',"BS1, the three classes are distinct","The three classes are distinct: min |E_d - E_d'| > 10 x the grid error. None of the values is read as a mass ratio.",S('lines 412 to 413'),match='met',effect='found',
 why="2.048e-2 against 7.209e-4, with E_d and the grid error taken as ruling 12 fixed them before the run. The stake's disclosure lists no cut entropy of the beat, only CELL1's three for the single frame, and states no expected branch for this arm.")
# branches
cmp('l_expected','l_branch',"Arm L's expected branch","Expected: L-IS-COLOUR, decided on paper: L fails F3. LS3 is expected to show 0 of 3 flips commuting with L; that is reported, and would decide between L-FAMILY and L-SPATIAL only if LS2 failed.",place('P','lines 309 to 310'),match='met',effect='none',
 why="L-IS-COLOUR fired, with 0 of 3 flips beside it. The governing text is amendment 1's STAKE_PASS3; the frozen stake's own line 303 also expects L-IS-COLOUR. Effect is none because the branch says the screw is colour and not a family map. The stake decided this on paper and calls the run a check, not a hit. Erratum row 10 (conformance/ERRATA_2026-12-07.md line 20, on record 2026-12-06T21:20:06-06:00, before the run) corrects the wording 'colour as the start phase' at the frozen stake's lines 117, 262 and 300, which hold the L-IS-COLOUR row and an Expected line; it does not name the governing STAKE_PASS3's lines that carry the same wording (117, 262 to 269, 306), among them the paper argument for this branch. The erratum says 'The threefold the stake reasons about is unchanged'. The frozen stake's own Expected (lines 303 to 305) is compared apart, in l_branch.vs.l_expected_frozen.")
cmp('a_expected','a_branch',"Arm A's expected branch","Expected: A-NONE, already decided by the reduction to 8 candidates. The run confirms it in exact arithmetic and counts as a check, not a hit.",S('lines 359 to 360'),match='met',effect='none',why="A-NONE fired: no second threefold was found.")
cmp('c_expected','c_branch',"Arm C's expected branch","Expected: C-TRIVIAL-TASTE.",S('line 392'),match='met',effect='none',
 why="C-TRIVIAL-TASTE fired. Effect is none for families: the stake's row calls the 27 cosets 'a relabelling of a coarser lattice, not yet families', and C-FAMILY could not fire because no coupling object was named in an amendment before the run.")
cmp('b_expected','b_branch',"Arm B's branches, with no expectation","Branches NOT READ, B-THREE-UNMAPPED, B-EQUAL. 'Expected. None stated. BS1 is staked as distinct.'",S('lines 416 to 421'),effect='found',verdict="B-THREE-UNMAPPED",
 why="The stake names arm B's branches and says 'Expected. None stated', so no branch was favoured and there is no match. BS1, which it did stake as distinct, is compared apart.")
cmp('overall_as_staked','overall',"The expected overall outcome as the stake and amendment 1 wrote it","The expected outcome, written before any run, is L-IS-COLOUR with LS3 failing, and overall N: the beat's one exact threefold is colour, and three families need a second structure the walk does not yet have. Amendment 1: 'The expected outcome remains L-IS-COLOUR and, overall, N.'",S('lines 659 to 661'),match='missed',effect='none',
 seal_extra=[place('A',"lines 20 to 21: 'The expected outcome remains L-IS-COLOUR and, overall, N', on record 2026-12-06T17:04:49-06:00; an ancestor of the result's first commit")],
 why="The outcome that fired is T, not N. The stake's own table yields T before N once arm C reads C-TRIVIAL-TASTE, which the stake also expected; the two expectations could not both come. The session lead's rulings of 2026-12-06, before any run, say 'the note was wrong' and call T 'the same negative in substance as N, under the table's label'. By the label staked it is a miss. Whether T and N agree in substance is the ruling's judgement (THREE_FAMILIES1_RULINGS.md line 275), not a finding of the read, which prints the label T and no words on it. This comparison scores the overall label only. The same sentence joins two more expectations, scored apart: L-IS-COLOUR, in l_branch.vs.l_expected_frozen, and 'LS3 failing', in ls3.vs.ls3_failing_frozen. The read prints LS3 as '-> HOLDS' because the count staked was 0 of 3 flips commuting with L; that count is what the frozen stake calls LS3 failing.")
cmp('overall_as_ruled','overall',"The expected overall outcome as the rulings corrected it before the run","The frozen overall table is read in order (NOT READ, F, S, Q, P, T, U, N), and arm C's expected branch is C-TRIVIAL-TASTE, which yields T before N is reached. The table governs; the note was wrong. The expected overall outcome is T.",place('U','lines 271 to 275'),match='met',effect='none',
 why="T fired. The session lead corrected the expectation from N to T on 2026-12-06, on the ground that the frozen table read in order gives T; the ruling's commit is an ancestor of the first result's, so this is sealed before, and the comparison to the note as first written is kept beside it. Effect is none for a family threefold: row T says three exact copies exist only on a coarser lattice.")

# ---------------- uses
TASK={'A10':"CIRISHolon GANTT.md A10: Construct the word, copy, charge and statistics sectors of A9b's operator with mixed word charges and three copies",
      'A12':"CIRISHolon GANTT.md A12: Construct the map from physical observables (normalized charge, word, copy, interaction) to RCA observables",
      'C3':"CIRISHolon GANTT.md C3: Determine the family turn and both light scales",
      'C4':"CIRISHolon GANTT.md C4: Derive the change that breaks common copy-turn symmetry"}
def use(task,sid,role,why):
    put({'spec':'ciris/study/0','type':'use','id':P+'use.'+task.lower()+'.'+sid,'author':AUTHOR,'statement':{'record':P+sid},'task':TASK[task],'method':{'missing':'no signed method yet'},'role':role,'why':why})
use('A10','overall','limit',"A10 builds sectors 'with three copies'. This read searched two classes of map on the record's beat, constant spin rotations and at most one frame of depth, and found three exact copies only as translation cosets of a designed, coarser beat (outcome T). So within those two classes the three copies A10 uses are put in, not given by a symmetry found. The read does not reach further: the stake says a negative 'would not say that the walk cannot have three families' and leaves open a map in time or of the read, and a new register or bit, none of which was searched.")
use('A10','as1','limit',"A10 needs a copy index apart from colour. In the constant class no order-3 symmetry commuting with colour exists outside colour itself, so the copy index cannot be a constant-class symmetry of the record's beat.")
use('A10','l_branch','limit',"The screw L, an exact threefold found in the local class, reads as colour (L-IS-COLOUR) and not as a copy label; A10's copy sector cannot be taken from it. The read does not count the order-3 elements of the local class, so it does not say the screw is the only further threefold there.")
use('A10','cs3','background',"The 27 translations of U(3k), with the diagonal Z_3 colour-blind, are the one place this record has exact copies; A10's row speaks of 'all three copies equal', which is what identical cosets are.")
use('A12','ls2','background',"A12's row cites HELD-CHARGE-1's 108 patterns in 36 groups of three. This read counts the same 108 patterns after one frame: exact thirds on 36 of 36 L-orbits, on 0 of 108 K-orbits. It bears on how a share is counted when a group is read together.")
use('C3','overall','limit',"C3 asks for the family turn. The stake says only an exact relation among three copies fixes a relation among the generations' couplings; outcome T gives no such map on the record's beat, so no family turn follows from this read.")
use('C3','m_owed','background',"The node-level coupling relation that an exact family map would fix (arm M) was defined and not run; it is where a family turn would have been read.")
use('C4','overall','background',"C4 is to break a symmetry common to the copies. This read says what copies the record has: 27 identical cosets on a coarser lattice, images of one another under exact translations, with nothing yet that tells them apart.")

# ---------------- links
def link(sid,rel,to,because):
    h=hashlib.sha256(to.encode()).hexdigest()[:10]
    put({'spec':'ciris/study/0','type':'link','id':P+sid+'.'+rel+'.'+h,'author':AUTHOR,'from':{'record':P+sid},'relation':rel,'to':{'record':to},'because':because})
link('ga1','repeats','conformance.unify.generations1.s4_2',"This run's gate says 'single frame: 64 elements (record finder 64; same set true); Cayley step: 384 (record finder 384; same set true)'; GENERATIONS1_RESULTS.md says the Cayley step 'has all 48 x 8 = 384 signed-permutation-and-shift elements exact'. The same count, found again by an extended finder.")
link('as1','supports','conformance.unify.generations1.s4',"This read says 'order-3 elements (up to sign) of the centralizer of K outside <K>: 0', on the beat with three starts; GENERATIONS1_RESULTS.md says of the single frame 'The nodes of a triple differ in chirality, and no exact map relates them.' Both find no exact threefold that could group copies in threes; they are on different objects (the beat's three-start carrier, the single frame).")
link('as1','supports','conformance.omega.nu_derive1.s1_5',"This read says 'order-3 elements (up to sign) of the centralizer of K outside <K>: 0'; NU_DERIVE1_RESULTS.md says 'The beat's three are colour; the three generations are not yet the walk's.' The later count agrees with the earlier sentence in the constant class.")
link('gb1','repeats','conformance.unify.cell1.s1_2',"This run's gate says 'frame cut entropies 0.193870 0.388739 0.720300; relative deviations 2.4e-6 1.6e-6 4.3e-7'; CELL1_RESULTS.md says \"The walk's entropy depends on the axis cut: 0.1939, 0.3887, 0.7203\". The same three values, read again by the same instrument inside another example.")
link('ls2','supports','conformance.omega.held_charge1.s2_2',"This read says 'L-orbits of size 3: 36 (fixed 0, open 0), fraction 1/3 on 36 of them; K-orbits: 108, fraction 1/3 on 0'; HELD_CHARGE1_RESULTS.md says 'No single pattern has charge exactly `1/3` at a word (0 of 108). Every one of the 36 groups, read together at a word, leaves exact thirds.' The same 108 patterns in 36 groups of three, here read after one frame and there at a word. Erratum row 13 (conformance/ERRATA_2026-12-07.md line 23) limits the quoted line of HELD_CHARGE1_RESULTS.md: 'true of the lattice's 108 held patterns and of nothing wider'. Both counts are of those 108 lattice patterns, and the support reaches no further.")
link('gl2','repeats','conformance.omega.beat_cycle1.s1',"This run's gate says '36 nodes, all exact: true (+1: 14, -1: 22)'; BEAT_CYCLE1_RESULTS.md says 'It has 36 simple nodes, not 8'. The same 36 nodes of the beat, here verified in exact arithmetic.")
link('cs2','same_evidence','harvest.unify.keystone1.cs2',"Both quote one line of this run text, READ.txt line 121: 'CS2: exact translations of the record beat by (2pi/3)n, n != 0: 0. Staked 0. -> HOLDS'. KEYSTONE1_READ.md's row reads '| CS2 | 0 exact translations of the record beat by `(2 pi/3) n`, `n != 0` | yes |'. One run, counted once.")
link('cs3','same_evidence','harvest.unify.keystone1.cs3',"Both quote one line of this run text, READ.txt line 122, which ends 'Staked 27, 972, the diagonal Z_3, 3 + 8. -> HOLDS'. KEYSTONE1_READ.md's row reads '| CS3 | `U(3k)`: group of order 324, 27 translations, 972 fine-zone nodes, colour-blind subgroup the diagonal `Z_3`, 3 fixed plus 8 triples | yes |'. One run, counted once.")
link('gc2','same_evidence','harvest.unify.keystone1.gc2',"Both quote one line of this run's GATES.txt, line 12: 'designed frames = record frames at 3k on 40 points: true; exact translations by (2pi/3)n: 27 of 27'. KEYSTONE1_READ.md's row reads '| GC2 green, plant convicted | designed frames equal the record's at `3k` on 40 points; 27 of 27 translations; plant gc2-substep convicted (9 of 27) | yes |'. One run, counted once.")
link('ga3','same_evidence','harvest.unify.keystone1.ga3',"Both quote one line of this run's GATES.txt, line 8: 'U(3k): group of order 324, 6 order-3 colour-commuting elements outside <K>, the diagonal translation among them (matched as the element with start shift j = 0): true'. KEYSTONE1_READ.md's row reads '| GA3 green | 6 order-3 colour-commuting elements outside `<K>`; the diagonal translation among them | yes |'. One run, counted once.")
link('overall','same_evidence','harvest.unify.keystone1.sources_unrelabelled',"Both quote READ.txt line 141, 'OVERALL OUTCOME: T, 27 identical cosets'. KEYSTONE1_READ.md says '**T, 27 identical cosets**; MOVING-READ-1 reads as its own records state.' KEYSTONE-1 reads this run's outcome without relabelling it.")
link('ga3','supports','harvest.unify.keystone1.f4_first_run_no_j',"This run's GATES.txt says 'the diagonal translation among them (matched as the element with start shift j = 0): true'; KEYSTONE1_AMEND1.md says \"On the first run GA3's message did not print the control's start shift.\" The two kept versions of GATES.txt bear that out: the first (a3d102f6) lacks the words, the second (a00e0fe2) has them.")

# ---------------- mended after the second reader's objections (2026-12-18)
IW="The instrument examples/three_families1.rs as committed at b282f0d1 (2026-12-07T01:45:27-06:00), an ancestor of the rerun's commit with no later change to the file; read by the harvester on 2026-12-18, not run. "
st('gl2_test','fact',"The instrument's test for GL2 on a node fibre is, in its own words, L^3 = eps on every sector with one eps, the dimension divisible by 3 and tr L = tr L^2 = 0; the flag 'equal multiplicity' is true only if both traces are exact zeros. Its real number fields are Q(x) with x^2 = 3 and, for the golden nodes, Q(x) with x^4 + x^2 - 1 = 0.",
 'instrument',"how GL2's equal-multiplicity test is made, and in which number fields",[('I',1208,None),('I',1258,"let eq_mult = cube_ok && eps.is_some() && dim % 3 == 0 && tr1.is_zero() && tr2.is_zero();"),('I',141,None)],strength='measured',base=IW,found=T_INST2,runfiles=(),native='three_families1.rs',
 when="The run text names no number field for GL2 and prints the multiplicities as decimals (2.000); the source gives them as (dim + tr L conj(l) + tr L^2 conj(l)^2)/3, worked in f64 from the exact traces for display. The stake's rule names Q(sqrt 3, i) and NODES.md's closed forms; the source's comment names the real fields only.")
recs[P+'gl2_test']['native']['label']='instrument source'
st('plant_gl2_pad_placed','fact',"GL2's plant is placed on the first triple: that triple's fibre is replaced by the origin's fibre padded to dimension 6 with two copies of itself.",
 'instrument',"where GL2's plant is placed",[('I',1292,None),('I',1293,None)],strength='measured',base=IW,found=T_INST2,runfiles=(),native='three_families1.rs',
 when="The gates text under the plant reads 'equal multiplicity on 9 of 10 triple fibres' and does not itself say where the padded fibre was put; the source does.")
recs[P+'plant_gl2_pad_placed']['native']['label']='instrument source'
plant('plant_gl1_l_noinv_held',"Under plant gl1-l-noinv, [K,D] = 0, [T,D] = 0, [K,L] = 0 and [K,T] = 0 are still printed as holding, with K^3 = -1 and T^3 = +D^-1; what fails is [L,D] = 0, [L,T] = 0, L^3 and K = L T^-1.","what still held under GL1's plant on L",15)
quotes.append((P+'plant_gl1_l_noinv_held',"[K,D]=0 + [L,D]=0 FAILS [T,D]=0 + [K,L]=0 + [K,T]=0 + [L,T]=0 FAILS",F['G'][0],15,F['G'][1]))
plant('plant_gl1_t_right_held',"Under plant gl1-t-right, [K,D] = 0, [L,D] = 0, [K,L] = 0 and [K,T] = 0 are still printed as holding, with K^3 = -1 and L^3 = -D^-1; what fails is [T,D] = 0, [L,T] = 0, T^3 and K = L T^-1.","what still held under GL1's plant on T",16)
quotes.append((P+'plant_gl1_t_right_held',"[K,D]=0 + [L,D]=0 + [T,D]=0 FAILS [K,L]=0 + [K,T]=0 + [L,T]=0 FAILS",F['G'][0],16,F['G'][1]))
st('freeze_ruling','choice',"At the freeze on 2026-12-06 the research lead's side, asked whether to exempt the even sign flips from F0' as well as colour, did not exempt them: exempting a symmetry because a candidate fails it would loosen the test after seeing the candidate's result.",
 'method',"whether the even sign flips are exempt from F0'",[('S',656,None),('S',657,None),('S',658,None),('S',659,"test after seeing the candidate's result.")],base=CW,found=T_STAKE,runfiles=(),native='THREE-FAMILIES-1 stake, as frozen',
 when="The frozen stake's closing section 'At the freeze (2026-12-06)', committed 2026-12-06T17:03:48-06:00 before any run. The question was asked after the drafter found on paper that the screw L permutes the flips. The governing STAKE_PASS3.md has no such section (no line of it holds the word 'exempt'); its F0' wording is the same, and amendment 1 says the wording of F0' is unchanged.")
recs[P+'freeze_ruling']['native']['label']='stake'
st('erratum_held_charge','fact',"An erratum of 2026-12-07 limits HELD_CHARGE1_RESULTS.md's line 'No single pattern has charge exactly 1/3 at a word (0 of 108)': it is true of the lattice's 108 held patterns and of nothing wider. Off the lattice the held patterns form a curve along which the charge passes through 1/3, and every diagonal momentum holds 1/3.",
 'record',"the reach of HELD-CHARGE-1's 0 of 108",[('E',23,"true of the lattice's 108 held patterns and of nothing wider"),('E',23,"off the lattice the held patterns form a curve along which the charge passes through `1/3`, and every diagonal momentum holds `1/3`")],strength='measured',base=CW,found=T_ERR,runfiles=(),native='ERRATA 2026-12-07 row 13',
 when="Row 13 of conformance/ERRATA_2026-12-07.md, first committed 2026-12-06T21:20:06-06:00, after the stake and before the first result. Its source is the blind report on paper 3. It names HELD_CHARGE1_RESULTS.md line 29, read at a word; LS2's own paper premise (STAKE_PASS3 line 260) cites HELD-READS-1 after one frame, which the row does not name. LS2 counts the same 108 lattice patterns.")
recs[P+'erratum_held_charge']['native']['label']='erratum'
st('rerun_diff','fact',"The rerun's kept files differ from the first run's as follows: READ.txt in the source digest on line 2; GATES.txt in the source digest and GA3's message; GATES.marker in source_fnv and log_fnv; B_VALUES.txt not at all.",
 'record',"what differs between the two kept runs of THREE-FAMILIES-1",[('R1',2,"source fnv64 093811d9af6b4a3b"),('R',2,"source fnv64 7aecdb1dc092d2f0"),('G1',8,"the diagonal translation among them: true"),('G',8,"the diagonal translation among them (matched as the element with start shift j = 0): true"),('M1',3,None),('M',3,None)],strength='measured',base=CW,found=T_RES2,runfiles=(),native='THREE-FAMILIES-1 kept run files',
 when="The files at a3d102f6 (2026-12-07T01:37:02-06:00) against those at a00e0fe2 (2026-12-07T03:45:00-06:00), compared whole by diff on 2026-12-18. log_fnv is the marker's digest of the gates log, so it moves with GA3's message.")
recs[P+'rerun_diff']['native']['label']='kept files'

cmp('ls3_failing_frozen','ls3',"LS3 as the frozen stake expected it: failing","LS3 is expected to fail as well (0 of 3 flips). At the freeze: the expected outcome, written before any run, is L-IS-COLOUR with LS3 failing.",S('lines 303 to 305'),match='met',effect='none',
 seal_extra=[place('S',"lines 659 to 660: 'L-IS-COLOUR with LS3 failing', in the frozen stake's closing section, on record %s"%T_STAKE)],
 why="0 of 3 even sign flips commute with L up to sign. The frozen stake calls that LS3 failing, meaning L fails F0'; the read prints the same count as '-> HOLDS', because the count staked was 0. One count under two names. Effect is none because the rule expected no flip to commute with L, and none did. The frozen Expected is not in STAKE_PASS3 word for word; the pass's Expected (lines 309 to 310) keeps '0 of 3 flips commuting with L'."+SEEN)
cmp('l_expected_frozen','l_branch',"Arm L's expected branch as the frozen stake wrote it","Expected: L-IS-COLOUR, decided on paper above. LS3 is expected to fail as well (0 of 3 flips). So L is expected to fall short of a family on two independent counts: it carries the thirds, and it permutes the sign flips.",S('lines 303 to 305'),match='met',effect='none',
 why="L-IS-COLOUR fired, and the read prints beside it 0 of 3 flips commuting with L. The frozen text differs from the governing STAKE_PASS3 (lines 309 to 310) in what LS3 is expected to decide: here a second, independent count against a family; there a count that 'would decide between L-FAMILY and L-SPATIAL only if LS2 failed', with L failing F3 so that F0' is not reached. The read reports the count and gives no words on what it decides. Both texts expect the same branch and the same count, and both came. Erratum row 10 corrects 'colour as the start phase' at this stake's lines 117, 262 and 300 and says the threefold reasoned about is unchanged.")
cmp('m_branch','m_owed',"Arm M's branch","Branch. M-OWED in this campaign. It is to be staked in its own amendment, with its gates and plants, if arm L fires L-FAMILY.",place('P','lines 441 to 442'),verdict="M-OWED",state='not_run',runs={'missing':'the stake defines arm M and plans no run of it in this campaign'},
 why="Not a prediction of a run: the governing text fixes the arm's branch as M-OWED and runs nothing, and the read prints M-OWED. Arm M is in STAKE_PASS3 only; the frozen stake's line 630 says 'Arm M is withdrawn', and amendment 1 restores it, 'defined and not run'. Arm L fired L-IS-COLOUR, so the condition for staking arm M did not come.")
cmp('e_branch','e_owed',"Arm E's branch","Branch. E-OWED until a walk object carrying an octonion or a sixth bit is staked.",S('line 434'),verdict="E-OWED",state='not_run',runs={'missing':'the stake defines arm E only after new theory and plans no run of it'},
 why="Not a prediction of a run: the stake fixes the arm's branch as E-OWED until such an object is staked, and the read prints E-OWED with the reason that none is staked.")
link('erratum_held_charge','qualifies','conformance.omega.held_charge1.s2_2',"The erratum, conformance/ERRATA_2026-12-07.md row 13, says the line is 'true of the lattice's 108 held patterns and of nothing wider: off the lattice the held patterns form a curve along which the charge passes through `1/3`'; HELD_CHARGE1_RESULTS.md says 'No single pattern has charge exactly `1/3` at a word (0 of 108).' The erratum leaves the count standing and limits its reach to the lattice's patterns.")
print('frozen clauses not word for word in PASS3:',NOPASS)

for i,r in recs.items():
    json.dump(r,open(os.path.join(REC,i+'.json'),'w'),indent=1,ensure_ascii=False); open(os.path.join(REC,i+'.json'),'a').write('\n')
with open(os.path.join(OUT,'quotes.tsv'),'w') as f:
    f.write('record\tquote\tfile\tline\tcommit\n')
    for q in quotes: f.write('\t'.join(map(str,q))+'\n')
import collections
print(collections.Counter(r['type'] for r in recs.values()), len(quotes),'quotes')
