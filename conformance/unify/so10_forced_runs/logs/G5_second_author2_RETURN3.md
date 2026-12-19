# RETURN3 (addendum 3)
sha256 (second.mjs, forward, reversed, plant):
58854ee2a2f50f12267f6d5f1dd9cb9a3a4fb2e3eb31e1265e474eadcf1f158c  second.mjs
b11e830ad4cb1056d10c42f99cb7c4a79e2c1b12402baecc0303b5ba742638e1  second_forward.tsv
b11e830ad4cb1056d10c42f99cb7c4a79e2c1b12402baecc0303b5ba742638e1  second_reversed.tsv
3e53eb462aa078a4493193adb66b93c9d99e6c8a3037b82f8510a9772a7f37ed  second_plant.tsv
Forward == reversed byte-identical: yes. Node v26.3.0. Runs and wall times: see /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/so10_forced_runs/second_run.log (4s, 5s, 1s).
opened.log: SECOND_SPEC_AMEND3.md appended.

## Renamed (old -> new)
afc_reading_i lines -> afc_readings (one sorted comma list); anomaly_free_count -> af_count;
compare_readings_census_equals_generation_table -> compare_generation_count;
chiral_zero_subset_{a,b} -> chiral_zero_subset[a+b] (empty: [none]); plant_code_a=(..)_afc_count -> plant_afc[a=..];
plant_code_a=(2,2,2,3,3)_equals_hyper12_on_all_32_words -> plant_a22233_equals_hyper12_on_all_32;
reachable_F1_census_readings_afc -> reachable_F1_census_afc; classX_{generation_census,anomaly_free,afc} -> X_{generation_census,anomaly_free,afc}_rules;
prefix96_map_* -> map96[p=,c=,f=]; prefix_random_map_i -> maprand[i] (value format now comma-separated, no prefix field);
prefix_random_total_* / every_afc... -> maprand_{maps_with_generation,total_generation_readings,total_afc_readings,maps_all_or_none_property_true};
charge96_match_readQ6_* -> charge96_match_every_state / _class_sums / _total_sum; affine_* renamed to the addendum names;
affine_match_every_state_i lines -> one affine_match_every_state_list line (sorted, ';'-joined, new entry format).
## Added
compare_generation_readings, compare_negation_readings, map96_* aggregates (4), map96_count, maprand aggregates (4).
Dropped: charge96_maps, classX_rules (X=BE,BN), compare ...negated count line (replaced by the list).
Kept under own names: classBE/BN_distinct_censuses, prefix_random_seed, checks, group part, wide_* "not run".
## Newly computed
Only the lists of generation and negation readings (collected in the existing scan) and the per-map aggregates (sums of printed values). Nothing else.
## Ambiguities
- c in map96 name: three digits c0 c1 c2 in that order (c0 leftmost).
- maprand K = draw order 0..999. Lines from old compare negated count removed; no addendum name for it.
- Reading strings by state number, same in both orders.
