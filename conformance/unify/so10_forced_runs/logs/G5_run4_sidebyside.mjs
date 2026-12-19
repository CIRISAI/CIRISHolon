// Reported only, gates nothing: for each g5check.mjs check, the line of the new instrument that the sheet's same
// output definition names (the gate runner's reading of the names), and its value, beside g5check's expected value.
import fs from 'node:fs';
const f = process.argv[2];
const M = new Map(fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>{const i=l.indexOf('\t');return [l.slice(0,i),l.slice(i+1)];}));
const g = (k)=> M.has(k)? M.get(k) : '(no such line)';
const pm = [...M].filter(([k])=>k.startsWith('prefix96_map_'));
const rm = [...M].filter(([k])=>k.startsWith('prefix_random_map_'));
const parse = (v)=>Object.fromEntries(v.split(';').map(s=>s.split('=')));
const cnt = (arr, fn)=>arr.filter(([,v])=>fn(parse(v))).length;
const sum = (arr, key)=>arr.reduce((a,[,v])=>a+Number(parse(v)[key]),0);
const aff = [...M].filter(([k])=>/^affine_match_every_state_\d+$/.test(k)).map(([,v])=>v);
const rows = [
 ['afc_readings','0110100110010110,1001011001101001','afc_reading_0 + afc_reading_1 (sorted)',[g('afc_reading_0'),g('afc_reading_1')].sort().join(',')],
 ['compare_generation_count','1','compare_readings_census_equals_generation_table',g('compare_readings_census_equals_generation_table')],
 ['compare_generation_readings','1001011001101001','(none: the instrument prints the count of compare readings, not the reading)','(no such line)'],
 ['compare_negation_readings','0110100110010110','(none: count only) compare_readings_census_equals_negated_generation_table = '+g('compare_readings_census_equals_negated_generation_table'),'(no such line)'],
 ['af_count','1602','anomaly_free_count',g('anomaly_free_count')],
 ['chiral_zero_subset[y1+y3]','2','chiral_zero_subset_{y1,y3}',g('chiral_zero_subset_{y1,y3}')],
 ['chiral_zero_subset[y1+y3+yd+yc]','2','chiral_zero_subset_{y1,y3,yd,yc}',g('chiral_zero_subset_{y1,y3,yd,yc}')],
 ['plant_afc[a=1,2,3,4,5]','12','plant_code_a=(1,2,3,4,5)_afc_count',g('plant_code_a=(1,2,3,4,5)_afc_count')],
 ['plant_afc[a=0,0,0,3,3]','0','plant_code_a=(0,0,0,3,3)_afc_count',g('plant_code_a=(0,0,0,3,3)_afc_count')],
 ['plant_a22233_equals_hyper12_on_all_32','true','plant_code_a=(2,2,2,3,3)_equals_hyper12_on_all_32_words',g('plant_code_a=(2,2,2,3,3)_equals_hyper12_on_all_32_words')],
 ['reachable_F1_census_afc','0','reachable_F1_census_readings_afc',g('reachable_F1_census_readings_afc')],
 ['BE_generation_census_rules','1','classBE_generation_census',g('classBE_generation_census')],
 ['BE_anomaly_free_rules','6','classBE_anomaly_free',g('classBE_anomaly_free')],
 ['BE_afc_rules','2','classBE_afc',g('classBE_afc')],
 ['BN_generation_census_rules','1','classBN_generation_census',g('classBN_generation_census')],
 ['BN_anomaly_free_rules','18','classBN_anomaly_free',g('classBN_anomaly_free')],
 ['BN_afc_rules','2','classBN_afc',g('classBN_afc')],
 ['map96_count','96','number of prefix96_map_* lines',String(pm.length)],
 ['map96_maps_with_generation','96','prefix96_map_* lines with generation>=1',String(cnt(pm,o=>Number(o.generation)>=1))],
 ['map96_total_generation_readings','96','sum of generation= over prefix96_map_*',String(sum(pm,'generation'))],
 ['map96_total_afc_readings','192','sum of afc= over prefix96_map_*',String(sum(pm,'afc'))],
 ['map96_maps_all_or_none_property_true','96','prefix96_map_* lines with afc_all_or_none_allowed=true',String(cnt(pm,o=>o.afc_all_or_none_allowed==='true'))],
 ['maprand_maps_with_generation','1000','prefix_random_map_* lines with generation>=1',String(cnt(rm,o=>Number(o.generation)>=1))],
 ['maprand_total_generation_readings','1000','prefix_random_total_generation_readings',g('prefix_random_total_generation_readings')],
 ['maprand_total_afc_readings','2000','prefix_random_total_afc_readings',g('prefix_random_total_afc_readings')],
 ['maprand_maps_all_or_none_property_true','1000','prefix_random_map_* lines with afc_all_or_none_allowed=true',String(cnt(rm,o=>o.afc_all_or_none_allowed==='true'))],
 ['charge96_match_every_state','6','charge96_match_readQ6_every_state',g('charge96_match_readQ6_every_state')],
 ['charge96_match_class_sums','6','charge96_match_readQ6_sum_every_class',g('charge96_match_readQ6_sum_every_class')],
 ['charge96_match_total_sum','96','charge96_match_readQ6_sum_all_16_states',g('charge96_match_readQ6_sum_all_16_states')],
 ['affine_match_every_state','6','affine_match_readQ6_every_state',g('affine_match_readQ6_every_state')],
 ['affine_match_every_state_in_parity_class','6','affine_match_readQ6_every_state_in_parity_class',g('affine_match_readQ6_every_state_in_parity_class')],
 ['affine_match_class_sums','6','affine_match_readQ6_sum_every_class',g('affine_match_readQ6_sum_every_class')],
 ['affine_match_class_sums_in_parity_class','6','affine_match_readQ6_sum_every_class_in_parity_class',g('affine_match_readQ6_sum_every_class_in_parity_class')],
 ['affine_parity_class','21504','affine_maps_parity_class',g('affine_maps_parity_class')],
 ['map96[*]_each','96 maps, each generation=1,afc=2,all_or_none=true','prefix96_map_* (fields separated by ";")',`maps=${pm.length}, not(1,2,true)=${cnt(pm,o=>!(o.generation==='1'&&o.afc==='2'&&o.afc_all_or_none_allowed==='true'))}`],
 ['maprand[*]_each','1000 maps, each generation=1,afc=2,all_or_none=true','prefix_random_map_* (fields separated by ";")',`maps=${rm.length}, not(1,2,true)=${cnt(rm,o=>!(o.generation==='1'&&o.afc==='2'&&o.afc_all_or_none_allowed==='true'))}`],
 ['affine_match_every_state_are_axis_orders','6 entries, the six permutations of the corner bits with beat fixed, c=0000, parity_class=true','affine_match_every_state_0..5 ("A_rows(col0..col3)=...;c=...;parity_class=...")',aff.join(' | ')],
];
for (const [chk,exp,line,val] of rows) console.log(`${chk}\texpected=${exp}\tinstrument_line=${line}\tinstrument_value=${val}`);
