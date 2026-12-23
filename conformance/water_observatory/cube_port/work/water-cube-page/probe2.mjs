import { readFileSync } from "node:fs";
const path = process.argv[2];
const bytes = readFileSync(path);
const mod = await WebAssembly.compile(bytes);
const imps = WebAssembly.Module.imports(mod);
const exps = WebAssembly.Module.exports(mod);
console.log("bytes", bytes.length, "imports", imps.length, "exports", exps.length);
const names = exps.map(e => e.name);
const need = ["memory","holon_km_enable","holon_km_slosh","holon_km_set_temp","holon_km_set_pressure","holon_km_set_speed","holon_km_set_gravity","holon_km_set_tilt","holon_mw_active","holon_mw_set_temp","holon_km_t_boil","holon_mw_set_box_scale","holon_km_zoom_to_mw","holon_mw_disable","holon_km_set_substance","holon_km_t_melt","holon_km_grid_n","holon_km_seed_ice","holon_km_rho_rel","holon_km_live_pressure_atm","holon_km_dense_fluid","holon_km_solid_order","holon_km_step","holon_km_liquid_level","holon_km_steam_density","holon_mw_count","holon_mw_step","holon_draw_pack_km","holon_draw_batch_len","holon_draw_batch_kind","holon_draw_batch_ptr","holon_km_mean_temp","holon_km_mean_ice","holon_km_mean_ice_thick_m","holon_km_mean_damage","holon_km_mean_cloud_m","holon_km_mean_vapor","holon_km_water_mass_mt","holon_km_mean_holon_b","holon_km_active_holons","holon_km_ice_holons","holon_km_phase","holon_km_liquid_fraction","holon_km_rho_std","holon_km_gauss_flux_err_mt","holon_km_max_closure_defect_m","holon_km_certified_coarse_shards","holon_km_eos_disagreement","holon_km_eos_refused","holon_draw_pack_mw","holon_phase_call","holon_mw_temp","holon_q_tet","holon_f_ice","holon_hbond_mean","holon_nuc_binding_mev","holon_km_substance_nuc_z","holon_km_substance_nuc_n"];
const missing = need.filter(n => !names.includes(n));
console.log("page-called exports:", need.length, "missing:", JSON.stringify(missing));
console.log("holon_km_* exports:", names.filter(n=>n.startsWith("holon_km_")).length, " holon_mw_*:", names.filter(n=>n.startsWith("holon_mw_")).length);
const t0 = performance.now();
const { exports: w } = await WebAssembly.instantiate(mod, {});
const g = w.holon_km_enable(300.0);
console.log("enable ->", g, "ms", (performance.now()-t0).toFixed(0));
w.holon_km_slosh(2.2, 1.3);
const f=(n,...a)=> (typeof w[n]==='function'? w[n](...a) : NaN);
const snap = (tag) => console.log(tag, JSON.stringify({
  t_melt: +w.holon_km_t_melt().toFixed(3), t_boil: +w.holon_km_t_boil().toFixed(3),
  rho_rel: +w.holon_km_rho_rel().toFixed(4), rho_std: +w.holon_km_rho_std().toFixed(4),
  solid_order: +w.holon_km_solid_order().toFixed(4), mass_mt: +w.holon_km_water_mass_mt().toFixed(6),
  mean_T: +w.holon_km_mean_temp().toFixed(3), ice: +w.holon_km_mean_ice().toFixed(5),
  vapor: +w.holon_km_mean_vapor().toFixed(4), cloud: +w.holon_km_mean_cloud_m().toFixed(4),
  P: w.holon_km_live_pressure_atm(), phase: f('holon_km_phase'), liqFrac: f('holon_km_liquid_fraction'),
  liqLevel: f('holon_km_liquid_level'), steam: f('holon_km_steam_density'),
  holons: w.holon_km_active_holons(), meanB: +w.holon_km_mean_holon_b().toFixed(2),
  gauss: w.holon_km_gauss_flux_err_mt(), defect_m: +w.holon_km_max_closure_defect_m().toFixed(4),
  cert: w.holon_km_certified_coarse_shards(), eosDis: +w.holon_km_eos_disagreement().toFixed(4), eosRef: w.holon_km_eos_refused(),
  waveMJ: +w.holon_km_wave_energy_mj().toFixed(2), dense: f('holon_km_dense_fluid'),
}));
snap("t=0 (after enable+slosh 2.2,1.3)");
// page loop: every 2nd frame step(dt*2), dt ~ 1/60
for (let i = 0; i < 30; i++) w.holon_km_step(2/60);
snap("after 30 steps (~1 s wall)");
for (let i = 0; i < 270; i++) w.holon_km_step(2/60);
snap("after 300 steps (~10 s wall)");
console.log("nuc B(8,8) MeV", w.holon_nuc_binding_mev(8,8));
// pressure dependence of proxies
for (const p of [0.006, 0.1, 1, 10, 69.4, 218, 260, 12000, 50000]) {
  w.holon_km_set_pressure(p); w.holon_km_step(2/60);
  console.log("p_atm", p, "t_boil", w.holon_km_t_boil().toFixed(2), "t_melt", w.holon_km_t_melt().toFixed(2), "rho_rel", w.holon_km_rho_rel().toFixed(4), "eosRef", w.holon_km_eos_refused());
}
