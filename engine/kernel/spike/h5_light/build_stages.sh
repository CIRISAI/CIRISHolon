cd "$(dirname "$0")"
for src in base v_all; do for s in s1 s2 s3 s4 s5 s6 s7 s8; do bash build_variant.sh e0_${src}_$s.wat st_${src}_$s.wasm >/dev/null || echo FAIL $src $s; done; done
for f in 0 2; do
  node benchmulti.mjs --field $f --B 80 st_base_s1.wasm st_base_s2.wasm st_base_s3.wasm st_base_s4.wasm st_base_s5.wasm st_base_s6.wasm st_base_s7.wasm st_base_s8.wasm base.wasm
  node benchmulti.mjs --field $f --B 80 st_v_all_s1.wasm st_v_all_s2.wasm st_v_all_s3.wasm st_v_all_s4.wasm st_v_all_s5.wasm st_v_all_s6.wasm st_v_all_s7.wasm st_v_all_s8.wasm v_all.wasm
done
