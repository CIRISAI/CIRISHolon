//! WORKLOADS-1 S3 (items 1-2), P4, S6a, S6b:
//! - S3.1: holon-gpu `fold` (`GpuBatch::fold_timed`) at n=16, k=8, B in {256, 1024, 8192, 65536, 262144},
//!         shape bit-equality (block 64 vs 256), plus P4 (500 us host delay per call at B=8192).
//! - S3.2: holon-gpu `vec` (`DeviceSpace::dot_timed`, `axpy_timed` synced and async) at
//!         N in {1024, 16384, 262144, 1048576}, with G1 bit/ULP controls.
//! - S6a:  holon-gpu `mps_blocks::GpuTwoSite::apply_timed` at chi=16 and chi=64, G1 bit control.
//! - S6b:  holon-gpu `lanes::GpuLaneSigma` host-driven `try_apply` vs device-resident `apply_on`,
//!         at two Qcd2 sizes (N=4 and N=6), G1 bit control.
//!
//! Host pinned to E-core 16 via `taskset -c 16`; run inside `gpu_run.fixed.sh`.

use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant};

use cudarc::driver::CudaContext;
use holon_chem::lanes::LaneTables;
use holon_chem::vecspace::VectorSpace;
use holon_chem::qcd2::Qcd2;
use holon_gpu::lanes::GpuLaneSigma;
use holon_gpu::mps_blocks::GpuTwoSite;
use holon_gpu::vecspace::DeviceSpace;
use holon_gpu::{GpuBatch, GpuFolder, Shape};
use q8_mps::blocks::{BlockPlan, CompactPlan};
use q8_mps::mps::{self, Env};
use q8_mps::qcd2::Qcd2 as MpsQcd2;
use q8_mps::symmetric::{charge_add, dmrg_sweep_sym, random_start, SymConfig};

fn med_iqr(mut v: Vec<f64>) -> (f64, f64) {
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    (v[n / 2], v[(3 * n) / 4] - v[n / 4])
}

fn run_s3_fold(folder: &GpuFolder, reps: usize, calls: usize) {
    let n = 16usize;
    let k = 8usize;
    let y = 0x5Au64;
    for &b_cnt in &[256usize, 1024, 8192, 65536, 262144] {
        let descs = holon_gpu::synth::batch(n, k, b_cnt, 0x574C_0001 ^ b_cnt as u64);
        let batch = GpuBatch::upload(folder, &descs).expect("upload fold batch");
        let shape256 = Shape::for_batch(b_cnt);
        let shape64 = Shape { block: 64, grid: ((b_cnt + 63) / 64).min(65535) as u32 };
        // G1 control: bit-identical Cyc across shapes
        let c256 = batch.fold(folder, y, shape256).unwrap();
        let c64 = batch.fold(folder, y, shape64).unwrap();
        assert_eq!(c256, c64, "G1 RED: fold shape mismatch at B={b_cnt}");

        // 2 warmups
        for _ in 0..2 {
            let _ = batch.fold_timed(folder, y, shape256).unwrap();
        }
        let mut vk = Vec::with_capacity(reps);
        let mut vw = Vec::with_capacity(reps);
        for _ in 0..reps {
            let mut sum_k = 0.0f64;
            let tw0 = Instant::now();
            for _ in 0..calls {
                let (_, ms) = batch.fold_timed(folder, y, shape256).unwrap();
                sum_k += ms as f64;
            }
            let w_ms = tw0.elapsed().as_secs_f64() * 1e3 / calls as f64;
            vk.push(sum_k / calls as f64);
            vw.push(w_ms);
        }
        let (mk, ik) = med_iqr(vk);
        let (mw, iw) = med_iqr(vw);
        let s_rt = (mw - mk) / mw;
        println!(
            "S3_FOLD B={b_cnt} n={n} k={k} calls={calls} kern_ms={mk:.5} (iqr={ik:.5} rel={:.4}) wall_ms={mw:.5} (iqr={iw:.5} rel={:.4}) s_rt={s_rt:.5} g1=OK",
            ik / mk,
            iw / mw
        );

        // P4 plant at B = 8192: 500 us host sleep per call inside wrapper
        if b_cnt == 8192 {
            let mut vkp = Vec::with_capacity(reps);
            let mut vwp = Vec::with_capacity(reps);
            for _ in 0..reps {
                let mut sum_k = 0.0f64;
                let tw0 = Instant::now();
                for _ in 0..calls {
                    thread::sleep(Duration::from_micros(500));
                    let (_, ms) = batch.fold_timed(folder, y, shape256).unwrap();
                    sum_k += ms as f64;
                }
                let w_ms = tw0.elapsed().as_secs_f64() * 1e3 / calls as f64;
                vkp.push(sum_k / calls as f64);
                vwp.push(w_ms);
            }
            let (mkp, _) = med_iqr(vkp);
            let (mwp, _) = med_iqr(vwp);
            let rt_clean_us = (mw - mk) * 1e3;
            let rt_plant_us = (mwp - mkp) * 1e3;
            let delta_us = rt_plant_us - rt_clean_us;
            let kern_shift = (mkp - mk).abs() / mk;
            println!(
                "P4_LAUNCH_PLANT B=8192 delay_us=500 rt_clean_us={rt_clean_us:.2} rt_plant_us={rt_plant_us:.2} delta_us={delta_us:.2} kern_shift={kern_shift:.5} convicted={}",
                delta_us >= 250.0 && kern_shift <= 0.10
            );
        }
    }
}

fn run_s3_vec(ctx: &Arc<CudaContext>, reps: usize, calls: usize) {
    let sp = DeviceSpace::new(ctx).expect("DeviceSpace");
    for &n in &[1024usize, 16384, 262144, 1048576] {
        let mut x = vec![0.0f64; n];
        let mut y = vec![0.0f64; n];
        let mut st = 0x1234_5678_9ABC_DEF0u64 ^ n as u64;
        for i in 0..n {
            st = st.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            x[i] = ((st >> 11) as f64) / ((1u64 << 53) as f64) - 0.5;
            st = st.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            y[i] = ((st >> 11) as f64) / ((1u64 << 53) as f64) - 0.5;
        }
        let dx = sp.upload(&x);
        let mut dy = sp.upload(&y);

        // G1 dot control: within-device exact repeat + CPU ULP bound
        let (d1, _) = sp.dot_timed(&dx, &dy).unwrap();
        let (d2, _) = sp.dot_timed(&dx, &dy).unwrap();
        assert_eq!(d1.to_bits(), d2.to_bits(), "G1 RED: vec dot non-deterministic at N={n}");
        let cpu_dot: f64 = x.iter().zip(&y).map(|(a, b)| a * b).sum();
        let nx: f64 = x.iter().map(|a| a * a).sum::<f64>().sqrt();
        let ny: f64 = y.iter().map(|a| a * a).sum::<f64>().sqrt();
        let ulp_bound = (n as f64) * (2.0f64.powi(-52)) * nx * ny;
        assert!((d1 - cpu_dot).abs() <= ulp_bound, "G1 RED: vec dot error {} > {}", (d1 - cpu_dot).abs(), ulp_bound);

        // 2 warmups
        for _ in 0..2 { let _ = sp.dot_timed(&dx, &dy).unwrap(); }
        let mut vk = Vec::with_capacity(reps);
        let mut vw = Vec::with_capacity(reps);
        for _ in 0..reps {
            let mut sk = 0.0;
            let tw0 = Instant::now();
            for _ in 0..calls {
                let (_, ms) = sp.dot_timed(&dx, &dy).unwrap();
                sk += ms as f64;
            }
            let mw = tw0.elapsed().as_secs_f64() * 1e3 / calls as f64;
            vk.push(sk / calls as f64);
            vw.push(mw);
        }
        let (mk, ik) = med_iqr(vk);
        let (mw, iw) = med_iqr(vw);
        println!(
            "S3_VEC_DOT N={n} calls={calls} kern_ms={mk:.5} (iqr={ik:.5} rel={:.4}) wall_ms={mw:.5} (iqr={iw:.5} rel={:.4}) s_rt={:.5} err={:.3e} bound={:.3e} g1=OK",
            ik / mk, iw / mw, (mw - mk) / mw, (d1 - cpu_dot).abs(), ulp_bound
        );

        // G1 axpy control: 1 step vs CPU (-C target-feature=-fma)
        let alpha = 0.375f64;
        let mut y_cpu = y.clone();
        for i in 0..n { y_cpu[i] = y_cpu[i] + alpha * x[i]; }
        let mut dy_chk = sp.upload(&y);
        let _ = sp.axpy_timed(alpha, &dx, &mut dy_chk, 1, true).unwrap();
        let y_gpu = sp.download(&dy_chk);
        let max_axpy_err = y_cpu.iter().zip(&y_gpu).map(|(a, b)| (a - b).abs()).fold(0.0f64, f64::max);
        let axpy_diffs = y_cpu.iter().zip(&y_gpu).filter(|(a, b)| a.to_bits() != b.to_bits()).count();

        for &sync_each in &[true, false] {
            for _ in 0..2 { let _ = sp.axpy_timed(alpha, &dx, &mut dy, calls, sync_each).unwrap(); }
            let mut vka = Vec::with_capacity(reps);
            let mut vwa = Vec::with_capacity(reps);
            for _ in 0..reps {
                let (km, wm) = sp.axpy_timed(alpha, &dx, &mut dy, calls, sync_each).unwrap();
                vka.push(km / calls as f64);
                vwa.push(wm / calls as f64);
            }
            let (mk, ik) = med_iqr(vka);
            let (mw, iw) = med_iqr(vwa);
            println!(
                "S3_VEC_AXPY mode={} N={n} calls={calls} kern_ms={mk:.5} (iqr={ik:.5} rel={:.4}) wall_ms={mw:.5} (iqr={iw:.5} rel={:.4}) s_rt={:.5} diffs={axpy_diffs} max_err={max_axpy_err:.3e}",
                if sync_each { "synced" } else { "async" }, ik / mk, iw / mw, (mw - mk) / mw
            );
        }
    }
}

fn run_s6a_mps(reps: usize, calls: usize) {
    let gpu = GpuTwoSite::new(0, 512).expect("GpuTwoSite");
    for &chi in &[16usize, 64] {
        let q = MpsQcd2::new(8, 4.0);
        let n_q = q.quarks(2);
        let sector = q.sector(n_q).unwrap();
        let mpo = { let mut u = MpsQcd2::new(8, 4.0); u.lam = 0.0; u.mpo(n_q) };
        let (t0, l0) = random_start(&sector, chi.max(32), 7);
        let (r, labels) = dmrg_sweep_sym(&mpo, t0, l0, &sector, &SymConfig::amendment(chi, 2)).unwrap();
        let t = r.tensors;
        let l = t.len();
        let j = l / 2 - 1;
        let mut lefts: Vec<Env> = vec![mps::trivial_left_env_mpo(mpo.sites[0].d_l)];
        for k in 0..j { lefts.push(mps::grow_left_mpo(&lefts[k], &mpo.sites[k], &t[k])); }
        let mut rights: Vec<Env> = vec![mps::trivial_right_env_mpo(mpo.sites[l - 1].d_r); l + 1];
        for k in (0..l).rev() { rights[k] = mps::grow_right_mpo(&rights[k + 1], &mpo.sites[k], &t[k]); }
        let (q_l, q_r) = (&labels[j], &labels[j + 2]);
        let (e1, e2) = (sector.site_charge[j], sector.site_charge[j + 1]);
        let (chi_l, chi_r) = (q_l.len(), q_r.len());
        let mut st = 99u64;
        let mut rnd = || { st = st.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407); ((st >> 11) as f64) / ((1u64 << 53) as f64) - 0.5 };
        let mut psi = vec![0.0; chi_l * 4 * chi_r];
        for (li, &ql) in q_l.iter().enumerate() {
            for aa in 0..2 {
                let qa = if aa == 1 { charge_add(ql, e1) } else { ql };
                for bb in 0..2 {
                    let qab = if bb == 1 { charge_add(qa, e2) } else { qa };
                    for (ri, &qr) in q_r.iter().enumerate() {
                        if qr == qab { psi[((li * 2 + aa) * 2 + bb) * chi_r + ri] = rnd(); }
                    }
                }
            }
        }
        let (w1, w2) = (&mpo.sites[j], &mpo.sites[j + 1]);
        let plan = BlockPlan::build(q_l, q_r, e1, e2, &lefts[j], &rights[j + 2]).unwrap();
        let compact = CompactPlan::build(&plan, w1, w2).unwrap();
        let host = plan.apply(&lefts[j], w1, w2, &rights[j + 2], &psi);
        let mut dp = gpu.upload(&compact).unwrap();
        let (dev, _) = gpu.apply_timed(&mut dp, &psi).unwrap();
        let diffs = host.iter().zip(&dev).filter(|(a, b)| a.to_bits() != b.to_bits()).count();
        assert_eq!(diffs, 0, "G1 RED: GpuTwoSite mismatch at chi={chi}");

        for _ in 0..2 { let _ = gpu.apply_timed(&mut dp, &psi).unwrap(); }
        let mut vk = Vec::with_capacity(reps);
        let mut vw = Vec::with_capacity(reps);
        for _ in 0..reps {
            let mut sk = 0.0;
            let tw0 = Instant::now();
            for _ in 0..calls {
                let (_, ms) = gpu.apply_timed(&mut dp, &psi).unwrap();
                sk += ms as f64;
            }
            let mw = tw0.elapsed().as_secs_f64() * 1e3 / calls as f64;
            vk.push(sk / calls as f64);
            vw.push(mw);
        }
        let (mk, ik) = med_iqr(vk);
        let (mw, iw) = med_iqr(vw);
        println!(
            "S6a_MPS chi={chi} chi_l={chi_l} chi_r={chi_r} live={} kern_ms={mk:.5} (iqr={ik:.5} rel={:.4}) wall_ms={mw:.5} (iqr={iw:.5} rel={:.4}) s_xfer_launch={:.5} diffs={diffs}",
            plan.live_entries(), ik / mk, iw / mw, (mw - mk) / mw
        );
    }
}

fn run_s6b_lanes(ctx: &Arc<CudaContext>, reps: usize, calls: usize) {
    // Two Qcd2 sizes: N=4 (small dim) and N=6 (larger dim)
    for &n_sites in &[4usize, 6] {
        let q = Qcd2::new(n_sites, 4.0);
        let ham = q.lane_hamiltonian();
        // Pick the Cartan-neutral sector (baryon 0)
        let space = q.lane_space(0);
        let tables = LaneTables::build(&space, &ham);
        let dim = space.n_det;
        let mut op = GpuLaneSigma::new(ctx, &tables, 512).expect("GpuLaneSigma");
        let mut c = vec![0.0f64; dim];
        for i in 0..dim { c[i] = ((i as f64) * 0.137).sin(); }
        let mut s_host = vec![0.0f64; dim];
        op.try_apply(&c, &mut s_host).unwrap();

        let stream = op.stream().clone();
        let d_c = stream.clone_htod(&c).unwrap();
        let mut d_s = stream.alloc_zeros::<f64>(dim).unwrap();
        op.apply_on(&d_c, &mut d_s).unwrap();
        let s_dev = stream.clone_dtoh(&d_s).unwrap();
        let diffs = s_host.iter().zip(&s_dev).filter(|(a, b)| a.to_bits() != b.to_bits()).count();
        assert_eq!(diffs, 0, "G1 RED: GpuLaneSigma host vs resident mismatch at N={n_sites}");

        // 2 warmups
        for _ in 0..2 {
            op.try_apply(&c, &mut s_host).unwrap();
            op.apply_on(&d_c, &mut d_s).unwrap();
            stream.synchronize().unwrap();
        }
        let mut vh = Vec::with_capacity(reps);
        let mut vd = Vec::with_capacity(reps);
        for _ in 0..reps {
            let t0 = Instant::now();
            for _ in 0..calls { op.try_apply(&c, &mut s_host).unwrap(); }
            vh.push(t0.elapsed().as_secs_f64() * 1e3 / calls as f64);

            stream.synchronize().unwrap();
            let t1 = Instant::now();
            for _ in 0..calls { op.apply_on(&d_c, &mut d_s).unwrap(); }
            stream.synchronize().unwrap();
            vd.push(t1.elapsed().as_secs_f64() * 1e3 / calls as f64);
        }
        let (mh, ih) = med_iqr(vh);
        let (md, id) = med_iqr(vd);
        println!(
            "S6b_LANES N={n_sites} dim={dim} calls={calls} host_apply_ms={mh:.5} (iqr={ih:.5} rel={:.4}) dev_apply_ms={md:.5} (iqr={id:.5} rel={:.4}) s_xfer_launch={:.5} diffs={diffs}",
            ih / mh, id / md, (mh - md) / mh
        );
    }
}

fn main() {
    let reps = 9usize;
    let calls = 20usize;
    let folder = GpuFolder::new(0).expect("GpuFolder");
    let ctx = CudaContext::new(0).expect("CudaContext");
    run_s3_fold(&folder, reps, calls);
    run_s3_vec(&ctx, reps, calls);
    run_s6a_mps(reps, calls);
    run_s6b_lanes(&ctx, reps, calls);
}
