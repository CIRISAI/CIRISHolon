//! WORKLOADS-1 S6c & P6: holon-mesh multi-step halo batching timing + h-1 plant.
//! Runs 32x32 and 128x128 2D grids with 4 shards on 4 threads (pinned to E-cores 16-19),
//! n in {1, 2, 4} colours per exchange, checks bit-identity against Reference (G1),
//! and verifies Mutation::HaloOneShallowerThanHorizon (P6, G7).

use holon_mesh::{compare_to_reference, Grid, Mesh, MeshSpec, Mutation};
use std::time::Instant;

fn med_iqr(mut v: Vec<f64>) -> (f64, f64) {
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    (v[n / 2], v[(3 * n) / 4] - v[n / 4])
}

fn main() {
    let reps: usize = 9;
    let steps: usize = 24;
    let threads: usize = 4;

    // P6 plant check: 32x32, 4 shards, n = 2, h = n*r - 1 = 1
    let g_p6 = Grid::new(32, 32);
    let spec_p6 = MeshSpec::new(g_p6, 2, 2)
        .with_colours_per_exchange(2)
        .with_mutation(Mutation::HaloOneShallowerThanHorizon);
    let p6_res = compare_to_reference(spec_p6, steps, Some(threads));
    let convicted = match &p6_res {
        Err(_) | Ok(Err(_)) => true,
        Ok(Ok(())) => false,
    };
    println!(
        "P6_MESH_PLANT grid=32x32 n=2 mutation=HaloOneShallowerThanHorizon convicted={convicted} detail={p6_res:?}"
    );

    for &(w, h) in &[(32usize, 32usize), (128, 128)] {
        let grid = Grid::new(w, h);
        let mut t_n1_par = 0.0;
        let mut t_n1_seq = 0.0;
        for &n in &[1usize, 2, 4] {
            // G1 bit-identity gate against unsharded Reference
            let spec = MeshSpec::new(grid, 2, 2).with_colours_per_exchange(n);
            let gate = compare_to_reference(spec.clone(), steps, Some(threads)).unwrap();
            assert!(gate.is_ok(), "G1 RED on {w}x{h} n={n}: {:?}", gate);

            let mut v_par = Vec::with_capacity(reps);
            let mut v_seq = Vec::with_capacity(reps);
            let mut work_cells = 0usize;
            for r in -2..(reps as isize) {
                let mut m_par = Mesh::new(spec.clone()).unwrap();
                let t0 = Instant::now();
                m_par.run_threaded(steps, threads).unwrap();
                let dt_par = t0.elapsed().as_secs_f64() * 1e3;

                let mut m_seq = Mesh::new(spec.clone()).unwrap();
                let t1 = Instant::now();
                m_seq.run_sequential(steps).unwrap();
                let dt_seq = t1.elapsed().as_secs_f64() * 1e3;

                if r >= 0 {
                    v_par.push(dt_par);
                    v_seq.push(dt_seq);
                    work_cells = m_par.shards().iter().map(|s| s.owned_cells().len()).sum();
                }
            }
            let (mp, ip) = med_iqr(v_par);
            let (ms, is) = med_iqr(v_seq);
            if n == 1 {
                t_n1_par = mp;
                t_n1_seq = ms;
            }
            let s_par = (t_n1_par - mp) / t_n1_par;
            let s_seq = (t_n1_seq - ms) / t_n1_seq;
            println!(
                "S6c_MESH grid={w}x{h} cells={work_cells} steps={steps} n={n} par4_ms={mp:.4} (iqr={ip:.4} rel={:.4}) seq_ms={ms:.4} (iqr={is:.4}) s_halo_par={s_par:.5} s_halo_seq={s_seq:.5} g1=OK",
                ip / mp
            );
        }
    }
}
