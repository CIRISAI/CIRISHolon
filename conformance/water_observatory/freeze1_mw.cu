// freeze1_mw.cu — 1,000-holon mW tetrahedral water MD on RTX 4090 (float64)
// Model: Molinero & Moore, J. Phys. Chem. B 113, 4008 (2009) (Stillinger-Weber 2+3-body).
// Outputs CSV time series for R_liq (300 K) and R_freeze (205 K) per FREEZE1_PREREG.md (69ae29f).
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 freeze1_mw.cu -o /tmp/freeze1_mw

#include <cuda_runtime.h>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <chrono>
#include <random>
#include <vector>
#include <algorithm>

#define CUDA_CHECK(call) do { \
    cudaError_t err = (call); \
    if (err != cudaSuccess) { \
        fprintf(stderr, "CUDA error %s:%d: %s\n", __FILE__, __LINE__, cudaGetErrorString(err)); \
        exit(1); \
    } \
} while (0)

// mW water parameters (Molinero & Moore 2009)
constexpr int N_ATOMS = 1000;
constexpr double L_BOX = 31.05;         // Angstroms (~1.00 g/cm^3 for 1000 H2O)
constexpr double EPS = 6.189;           // kcal/mol
constexpr double SIG = 2.3925;          // A
constexpr double A_CUT = 1.80;
constexpr double RC = A_CUT * SIG;      // 4.3065 A
constexpr double RC2 = RC * RC;
constexpr double SW_A = 7.049556277;
constexpr double SW_B = 0.6022245584;
constexpr double SW_GAMMA = 1.20;
constexpr double SW_LAMBDA = 23.15;
constexpr double COS0 = -1.0 / 3.0;
constexpr double MASS_DA = 18.015;
constexpr double KB_KCAL = 0.0019872041; // kcal / (mol K)
// 1 kcal/mol / (Da * A) -> A / fs^2: 4.184e-4 / MASS_DA
constexpr double F_TO_ACC = 4.184e-4 / MASS_DA;
constexpr double ACC_TO_KCAL = MASS_DA / 4.184e-4;
constexpr int MAX_NB = 48;

__device__ __forceinline__ double min_img(double dx) {
    if (dx > 0.5 * L_BOX) dx -= L_BOX;
    else if (dx < -0.5 * L_BOX) dx += L_BOX;
    return dx;
}

__global__ void build_neighbors(
    const double* __restrict__ rx,
    const double* __restrict__ ry,
    const double* __restrict__ rz,
    int* __restrict__ nb_count,
    int* __restrict__ nb_list
) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= N_ATOMS) return;
    double xi = rx[i], yi = ry[i], zi = rz[i];
    int cnt = 0;
    for (int j = 0; j < N_ATOMS; ++j) {
        if (j == i) continue;
        double dx = min_img(rx[j] - xi);
        double dy = min_img(ry[j] - yi);
        double dz = min_img(rz[j] - zi);
        double r2 = dx * dx + dy * dy + dz * dz;
        if (r2 < RC2 && cnt < MAX_NB) {
            nb_list[i * MAX_NB + cnt] = j;
            cnt++;
        }
    }
    nb_count[i] = cnt;
}

__global__ void compute_forces(
    const double* __restrict__ rx,
    const double* __restrict__ ry,
    const double* __restrict__ rz,
    const int* __restrict__ nb_count,
    const int* __restrict__ nb_list,
    double* __restrict__ fx,
    double* __restrict__ fy,
    double* __restrict__ fz,
    double* __restrict__ e2_out,
    double* __restrict__ e3_out,
    double* __restrict__ vir_out
) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= N_ATOMS) return;
    double xi = rx[i], yi = ry[i], zi = rz[i];
    int cnt = nb_count[i];

    double fxi = 0.0, fyi = 0.0, fzi = 0.0;
    double e2_loc = 0.0, e3_loc = 0.0, vir_loc = 0.0;

    // Cache neighbor displacements & distances for atom i
    double dx_n[MAX_NB], dy_n[MAX_NB], dz_n[MAX_NB], r_n[MAX_NB], e3_n[MAX_NB], de3_n[MAX_NB];
    for (int a = 0; a < cnt; ++a) {
        int j = nb_list[i * MAX_NB + a];
        double dx = min_img(rx[j] - xi); // vector i -> j
        double dy = min_img(ry[j] - yi);
        double dz = min_img(rz[j] - zi);
        double r = sqrt(dx * dx + dy * dy + dz * dz);
        dx_n[a] = dx; dy_n[a] = dy; dz_n[a] = dz; r_n[a] = r;

        double u = r / SIG;
        double ua = u - A_CUT;
        double inv_ua = 1.0 / ua;
        double e_2 = exp(inv_ua);
        double u4 = 1.0 / (u * u * u * u);
        double phi2 = EPS * SW_A * (SW_B * u4 - 1.0) * e_2;
        e2_loc += 0.5 * phi2;

        // dphi2/dr
        double dphi2_dr = (EPS * SW_A / SIG) * e_2 * (-4.0 * SW_B * u4 / u - (SW_B * u4 - 1.0) * inv_ua * inv_ua);
        // F on i from j = +(dphi2/dr) * (r_j - r_i)/r
        double fmag = dphi2_dr / r;
        fxi += fmag * dx;
        fyi += fmag * dy;
        fzi += fmag * dz;
        vir_loc += -0.5 * dphi2_dr * r;

        // Precompute 3-body exponential & derivative d(e3)/dr
        double g_exp = exp(SW_GAMMA * inv_ua);
        e3_n[a] = g_exp;
        de3_n[a] = -(SW_GAMMA / SIG) * inv_ua * inv_ua * g_exp;
    }

    // 3-body centered at i: sum over pairs (a < b) of neighbors (j, k)
    for (int a = 0; a < cnt; ++a) {
        int j = nb_list[i * MAX_NB + a];
        double dxj = dx_n[a], dyj = dy_n[a], dzj = dz_n[a], rj = r_n[a];
        double ej = e3_n[a], dej = de3_n[a];
        for (int b = a + 1; b < cnt; ++b) {
            int k = nb_list[i * MAX_NB + b];
            double dxk = dx_n[b], dyk = dy_n[b], dzk = dz_n[b], rk = r_n[b];
            double ek = e3_n[b], dek = de3_n[b];

            double dot = dxj * dxk + dyj * dyk + dzj * dzk;
            double inv_rj = 1.0 / rj, inv_rk = 1.0 / rk;
            double cos_t = dot * inv_rj * inv_rk;
            double dc = cos_t - COS0;
            double pref = EPS * SW_LAMBDA;
            double h = pref * ej * ek * dc * dc;
            e3_loc += h;

            double dh_drj = pref * dej * ek * dc * dc;
            double dh_drk = pref * ej * dek * dc * dc;
            double dh_dcos = 2.0 * pref * ej * ek * dc;

            // d(cos_t)/d(r_j) = (r_k / (rj*rk)) - cos_t * r_j / rj^2
            double c_j = dh_drj * inv_rj - dh_dcos * cos_t * inv_rj * inv_rj;
            double c_k = dh_drk * inv_rk - dh_dcos * cos_t * inv_rk * inv_rk;
            double c_jk = dh_dcos * inv_rj * inv_rk;

            // Force on j = -dh/dr_j
            double fjx = -(c_j * dxj + c_jk * dxk);
            double fjy = -(c_j * dyj + c_jk * dyk);
            double fjz = -(c_j * dzj + c_jk * dzk);
            // Force on k = -dh/dr_k
            double fkx = -(c_k * dxk + c_jk * dxj);
            double fky = -(c_k * dyk + c_jk * dyj);
            double fkz = -(c_k * dzk + c_jk * dzj);

            atomicAdd(&fx[j], fjx); atomicAdd(&fy[j], fjy); atomicAdd(&fz[j], fjz);
            atomicAdd(&fx[k], fkx); atomicAdd(&fy[k], fky); atomicAdd(&fz[k], fkz);
            fxi -= (fjx + fkx);
            fyi -= (fjy + fky);
            fzi -= (fjz + fkz);

            vir_loc += (dxj * fjx + dyj * fjy + dzj * fjz) + (dxk * fkx + dyk * fky + dzk * fkz);
        }
    }

    atomicAdd(&fx[i], fxi);
    atomicAdd(&fy[i], fyi);
    atomicAdd(&fz[i], fzi);
    e2_out[i] = e2_loc;
    e3_out[i] = e3_loc;
    vir_out[i] = vir_loc;
}

struct Snapshot {
    double e_pot, e_kin, p_vir, e3_frac;
    double q_tet, f_ice, n_hb, var_q, msd_step;
};

static Snapshot measure_snapshot(
    const std::vector<double>& rx, const std::vector<double>& ry, const std::vector<double>& rz,
    const std::vector<double>& vx, const std::vector<double>& vy, const std::vector<double>& vz,
    const std::vector<double>& prev_ux, const std::vector<double>& prev_uy, const std::vector<double>& prev_uz,
    const std::vector<double>& ux, const std::vector<double>& uy, const std::vector<double>& uz,
    double e2_sum, double e3_sum, double vir_sum
) {
    double ke = 0.0;
    double msd = 0.0;
    for (int i = 0; i < N_ATOMS; ++i) {
        ke += 0.5 * ACC_TO_KCAL * (vx[i]*vx[i] + vy[i]*vy[i] + vz[i]*vz[i]);
        double dx = ux[i] - prev_ux[i], dy = uy[i] - prev_uy[i], dz = uz[i] - prev_uz[i];
        msd += dx*dx + dy*dy + dz*dz;
    }
    msd /= N_ATOMS;
    double e_pot = (e2_sum + e3_sum) / N_ATOMS;
    double e_kin = ke / N_ATOMS;
    double vol = L_BOX * L_BOX * L_BOX;
    double p_vir = (2.0 * ke + vir_sum) / (3.0 * vol); // kcal/(mol A^3)
    double e3_frac = e3_sum / std::max(std::fabs(e2_sum + e3_sum), 1e-12);

    // Compute q_tet (4 nearest neighbors) and n_hb (within 3.5 A)
    std::vector<double> qs(N_ATOMS, 0.0);
    double hb_sum = 0.0;
    int ice_cnt = 0;
    for (int i = 0; i < N_ATOMS; ++i) {
        double d2[4] = {1e9, 1e9, 1e9, 1e9};
        double nx[4], ny[4], nz[4];
        int hb = 0;
        for (int j = 0; j < N_ATOMS; ++j) {
            if (j == i) continue;
            double dx = rx[j] - rx[i]; if (dx > 0.5*L_BOX) dx -= L_BOX; else if (dx < -0.5*L_BOX) dx += L_BOX;
            double dy = ry[j] - ry[i]; if (dy > 0.5*L_BOX) dy -= L_BOX; else if (dy < -0.5*L_BOX) dy += L_BOX;
            double dz = rz[j] - rz[i]; if (dz > 0.5*L_BOX) dz -= L_BOX; else if (dz < -0.5*L_BOX) dz += L_BOX;
            double r2 = dx*dx + dy*dy + dz*dz;
            if (r2 < 3.5 * 3.5) hb++;
            if (r2 < d2[3]) {
                int pos = 3;
                while (pos > 0 && r2 < d2[pos - 1]) {
                    d2[pos] = d2[pos - 1];
                    nx[pos] = nx[pos - 1]; ny[pos] = ny[pos - 1]; nz[pos] = nz[pos - 1];
                    pos--;
                }
                double inv_r = 1.0 / sqrt(r2);
                d2[pos] = r2; nx[pos] = dx * inv_r; ny[pos] = dy * inv_r; nz[pos] = dz * inv_r;
            }
        }
        hb_sum += hb;
        double sum_c = 0.0;
        for (int a = 0; a < 4; ++a)
            for (int b = a + 1; b < 4; ++b) {
                double c = nx[a]*nx[b] + ny[a]*ny[b] + nz[a]*nz[b];
                double d = c + 1.0 / 3.0;
                sum_c += d * d;
            }
        double qi = 1.0 - 0.375 * sum_c;
        qs[i] = qi;
        if (qi > 0.75) ice_cnt++;
    }
    double q_mean = 0.0;
    for (double q : qs) q_mean += q;
    q_mean /= N_ATOMS;
    double q_var = 0.0;
    for (double q : qs) q_var += (q - q_mean) * (q - q_mean);
    q_var /= N_ATOMS;
    return {e_pot, e_kin, p_vir, e3_frac, q_mean, (double)ice_cnt / N_ATOMS, hb_sum / N_ATOMS, q_var, msd};
}

static void run_regime(const char* out_csv, double temp_k, int eq_steps, int n_snaps, int stride, uint64_t seed) {
    auto t0 = std::chrono::steady_clock::now();
    std::mt19937_64 rng(seed);
    std::normal_distribution<double> norm01(0.0, 1.0);

    // Initialize 10x10x10 perturbed simple cubic grid
    std::vector<double> rx(N_ATOMS), ry(N_ATOMS), rz(N_ATOMS);
    std::vector<double> ux(N_ATOMS), uy(N_ATOMS), uz(N_ATOMS);
    std::vector<double> vx(N_ATOMS), vy(N_ATOMS), vz(N_ATOMS);
    double a0 = L_BOX / 10.0;
    double v_sd = sqrt(KB_KCAL * temp_k * F_TO_ACC);
    int idx = 0;
    for (int ix = 0; ix < 10; ++ix)
        for (int iy = 0; iy < 10; ++iy)
            for (int iz = 0; iz < 10; ++iz) {
                rx[idx] = (ix + 0.5) * a0 + 0.25 * norm01(rng);
                ry[idx] = (iy + 0.5) * a0 + 0.25 * norm01(rng);
                rz[idx] = (iz + 0.5) * a0 + 0.25 * norm01(rng);
                if (rx[idx] < 0) rx[idx] += L_BOX; if (rx[idx] >= L_BOX) rx[idx] -= L_BOX;
                if (ry[idx] < 0) ry[idx] += L_BOX; if (ry[idx] >= L_BOX) ry[idx] -= L_BOX;
                if (rz[idx] < 0) rz[idx] += L_BOX; if (rz[idx] >= L_BOX) rz[idx] -= L_BOX;
                ux[idx] = rx[idx]; uy[idx] = ry[idx]; uz[idx] = rz[idx];
                vx[idx] = v_sd * norm01(rng); vy[idx] = v_sd * norm01(rng); vz[idx] = v_sd * norm01(rng);
                idx++;
            }

    double *d_rx, *d_ry, *d_rz, *d_fx, *d_fy, *d_fz, *d_e2, *d_e3, *d_vir;
    int *d_nbc, *d_nbl;
    CUDA_CHECK(cudaMalloc(&d_rx, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_ry, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_rz, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_fx, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_fy, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_fz, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_e2, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_e3, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_vir, N_ATOMS * sizeof(double)));
    CUDA_CHECK(cudaMalloc(&d_nbc, N_ATOMS * sizeof(int)));
    CUDA_CHECK(cudaMalloc(&d_nbl, N_ATOMS * MAX_NB * sizeof(int)));

    std::vector<double> fx(N_ATOMS), fy(N_ATOMS), fz(N_ATOMS), e2(N_ATOMS), e3(N_ATOMS), vir(N_ATOMS);
    int threads = 128, blocks = (N_ATOMS + threads - 1) / threads;

    auto eval_forces = [&](double& e2_s, double& e3_s, double& vir_s) {
        CUDA_CHECK(cudaMemcpy(d_rx, rx.data(), N_ATOMS * sizeof(double), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_ry, ry.data(), N_ATOMS * sizeof(double), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_rz, rz.data(), N_ATOMS * sizeof(double), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemset(d_fx, 0, N_ATOMS * sizeof(double)));
        CUDA_CHECK(cudaMemset(d_fy, 0, N_ATOMS * sizeof(double)));
        CUDA_CHECK(cudaMemset(d_fz, 0, N_ATOMS * sizeof(double)));
        build_neighbors<<<blocks, threads>>>(d_rx, d_ry, d_rz, d_nbc, d_nbl);
        compute_forces<<<blocks, threads>>>(d_rx, d_ry, d_rz, d_nbc, d_nbl, d_fx, d_fy, d_fz, d_e2, d_e3, d_vir);
        CUDA_CHECK(cudaMemcpy(fx.data(), d_fx, N_ATOMS * sizeof(double), cudaMemcpyDeviceToHost));
        CUDA_CHECK(cudaMemcpy(fy.data(), d_fy, N_ATOMS * sizeof(double), cudaMemcpyDeviceToHost));
        CUDA_CHECK(cudaMemcpy(fz.data(), d_fz, N_ATOMS * sizeof(double), cudaMemcpyDeviceToHost));
        CUDA_CHECK(cudaMemcpy(e2.data(), d_e2, N_ATOMS * sizeof(double), cudaMemcpyDeviceToHost));
        CUDA_CHECK(cudaMemcpy(e3.data(), d_e3, N_ATOMS * sizeof(double), cudaMemcpyDeviceToHost));
        CUDA_CHECK(cudaMemcpy(vir.data(), d_vir, N_ATOMS * sizeof(double), cudaMemcpyDeviceToHost));
        e2_s = 0; e3_s = 0; vir_s = 0;
        for (int i = 0; i < N_ATOMS; ++i) { e2_s += e2[i]; e3_s += e3[i]; vir_s += vir[i]; }
    };

    const double dt = 5.0; // fs
    const double gamma_L = 0.002; // fs^-1
    double e2_s = 0, e3_s = 0, vir_s = 0;
    eval_forces(e2_s, e3_s, vir_s);

    auto step_md = [&](double target_T) {
        double c1 = exp(-gamma_L * dt);
        double c2 = sqrt(1.0 - c1 * c1) * sqrt(KB_KCAL * target_T * F_TO_ACC);
        // Half-kick + drift
        for (int i = 0; i < N_ATOMS; ++i) {
            vx[i] += 0.5 * dt * F_TO_ACC * fx[i];
            vy[i] += 0.5 * dt * F_TO_ACC * fy[i];
            vz[i] += 0.5 * dt * F_TO_ACC * fz[i];
            double dx = dt * vx[i], dy = dt * vy[i], dz = dt * vz[i];
            rx[i] += dx; ry[i] += dy; rz[i] += dz;
            ux[i] += dx; uy[i] += dy; uz[i] += dz;
            if (rx[i] < 0) rx[i] += L_BOX; else if (rx[i] >= L_BOX) rx[i] -= L_BOX;
            if (ry[i] < 0) ry[i] += L_BOX; else if (ry[i] >= L_BOX) ry[i] -= L_BOX;
            if (rz[i] < 0) rz[i] += L_BOX; else if (rz[i] >= L_BOX) rz[i] -= L_BOX;
        }
        eval_forces(e2_s, e3_s, vir_s);
        // Second half-kick + BAOAB Langevin thermostat
        for (int i = 0; i < N_ATOMS; ++i) {
            vx[i] += 0.5 * dt * F_TO_ACC * fx[i];
            vy[i] += 0.5 * dt * F_TO_ACC * fy[i];
            vz[i] += 0.5 * dt * F_TO_ACC * fz[i];
            vx[i] = c1 * vx[i] + c2 * norm01(rng);
            vy[i] = c1 * vy[i] + c2 * norm01(rng);
            vz[i] = c1 * vz[i] + c2 * norm01(rng);
        }
    };

    // Melt & equilibrate at 300 K first (2000 steps fast melt + eq_steps)
    for (int s = 0; s < eq_steps; ++s) step_md(300.0);

    FILE* fp = fopen(out_csv, "w");
    fprintf(fp, "e_pot,e_kin,p_vir,e3_frac,q_tet,f_ice,n_hb,var_q,msd_step\n");
    std::vector<double> prev_ux = ux, prev_uy = uy, prev_uz = uz;

    double f_min = 1.0, f_max = 0.0, f_sum = 0.0;
    for (int sn = 0; sn < n_snaps; ++sn) {
        for (int s = 0; s < stride; ++s) step_md(temp_k);
        Snapshot sp = measure_snapshot(rx, ry, rz, vx, vy, vz, prev_ux, prev_uy, prev_uz, ux, uy, uz, e2_s, e3_s, vir_s);
        prev_ux = ux; prev_uy = uy; prev_uz = uz;
        fprintf(fp, "%.8f,%.8f,%.8f,%.8f,%.8f,%.8f,%.8f,%.8f,%.8f\n",
                sp.e_pot, sp.e_kin, sp.p_vir, sp.e3_frac, sp.q_tet, sp.f_ice, sp.n_hb, sp.var_q, sp.msd_step);
        if (sp.f_ice < f_min) f_min = sp.f_ice;
        if (sp.f_ice > f_max) f_max = sp.f_ice;
        f_sum += sp.f_ice;
    }
    fclose(fp);
    double dt_s = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    printf("[T=%.0fK] %d snaps (%d atoms, %d total steps) in %.2fs | f_ice: min=%.3f mean=%.3f max=%.3f\n",
           temp_k, n_snaps, N_ATOMS, eq_steps + n_snaps * stride, dt_s, f_min, f_sum / n_snaps, f_max);
    fflush(stdout);

    cudaFree(d_rx); cudaFree(d_ry); cudaFree(d_rz);
    cudaFree(d_fx); cudaFree(d_fy); cudaFree(d_fz);
    cudaFree(d_e2); cudaFree(d_e3); cudaFree(d_vir);
    cudaFree(d_nbc); cudaFree(d_nbl);
}

int main() {
    const uint64_t SEED = 0x4652455A0001ULL;
    // R_liq (300 K): 20,000 eq steps + 1200 snaps * 50 steps = 80,000 steps
    run_regime("/tmp/freeze1_300k.csv", 300.0, 20000, 1200, 50, SEED);
    // R_freeze (205 K): 4,000 liquid eq steps at 300 K, then 1200 snaps * 50 steps at 205 K (quench & freeze)
    run_regime("/tmp/freeze1_205k.csv", 205.0, 4000, 1200, 50, SEED ^ 0x1337ULL);
    return 0;
}
