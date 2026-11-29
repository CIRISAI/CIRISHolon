// stabfid45_driver.cuh -- command-line driver shared by stabfid4_n9_witness_cuda.cu and
// stabfid5_n10_witness_cuda.cu (STABFID-45). Every output line is one JSON object ("event": ...).
// The n = 10 build defines STABFID45_K10, which adds the k = 10 sector (qubit 9 split off, S_5 x S_4
// graph representatives on {0..4} x {5..8}, 2^20 inter-block bits) exactly as stabfid5_n10_cuda.cu does it.
#pragma once
#include "stabfid45_witness_common.cuh"

// ======================================================================================================
#ifdef STABFID45_K10
struct CanonGraphs { std::vector<uint16_t> rep; std::vector<uint32_t> orbit; std::vector<int> rep_of; };
static CanonGraphs canon_graphs(int nv) {
    std::vector<std::pair<int,int>> pairs;
    int idx[5][5] = {};
    for (int a = 0; a < nv; ++a) for (int b = a + 1; b < nv; ++b) { idx[a][b] = idx[b][a] = (int)pairs.size(); pairs.push_back({a, b}); }
    int np = (int)pairs.size();
    std::vector<int> p(nv); for (int i = 0; i < nv; ++i) p[i] = i;
    std::vector<std::vector<int>> perms;
    do { perms.push_back(p); } while (std::next_permutation(p.begin(), p.end()));
    CanonGraphs cg;
    cg.rep_of.assign(1 << np, -1);
    for (int g = 0; g < (1 << np); ++g) {
        if (cg.rep_of[g] >= 0) continue;
        int ri = (int)cg.rep.size();
        cg.rep.push_back((uint16_t)g);
        uint32_t cnt = 0;
        for (const auto& pr : perms) {
            int ng = 0;
            for (int bi = 0; bi < np; ++bi) if ((g >> bi) & 1) ng |= 1 << idx[pr[pairs[bi].first]][pr[pairs[bi].second]];
            if (cg.rep_of[ng] < 0) { cg.rep_of[ng] = ri; cnt++; }
        }
        cg.orbit.push_back(cnt);
    }
    return cg;
}

struct CanonPair { uint16_t g0, g1; };

template <bool FAULT_SIGN>
__global__ void kernel_k10(const FlatSigns* __restrict__ flat0, const CanonPair* __restrict__ pairs,
                           uint64_t task_offset, uint64_t task_count, ull* __restrict__ d_key,
                           uint32_t* __restrict__ d_pmax, ull* __restrict__ d_pcnt,
                           uint32_t tie_target, ull* __restrict__ d_ties) {
    constexpr int HALF_M = 512;
    constexpr int E_HALF = 16;
    constexpr uint64_t N_INTER = 1ULL << 20;
    int lane = threadIdx.x & 31;
    uint64_t warp_id = ((uint64_t)blockIdx.x * blockDim.x + threadIdx.x) >> 5;
    uint64_t n_warps = ((uint64_t)gridDim.x * blockDim.x) >> 5;
    int base_y = lane * E_HALF;
    FlatSigns fs = *flat0;
    ull best_key = 0, ties = 0;
    uint64_t cur_p = ~0ULL; uint32_t cur_best = 0; ull cur_cnt = 0;

    for (uint64_t rel = warp_id; rel < task_count; rel += n_warps) {
        uint64_t idx = task_offset + rel;
        uint32_t p_id = (uint32_t)(idx >> 20);
        uint32_t inter = (uint32_t)(idx & (N_INTER - 1));
        if (p_id != cur_p) {
            if (lane == 0 && cur_p != ~0ULL) { atomicAdd(&d_pcnt[cur_p], cur_cnt); atomicMax(&d_pmax[cur_p], cur_best); }
            cur_p = p_id; cur_best = 0; cur_cnt = 0;
        }
        CanonPair cp = pairs[p_id];
        uint16_t q_row[9] = {0};
        {
            int pi = 0;
            #pragma unroll
            for (int a = 0; a < 5; ++a)
                #pragma unroll
                for (int b = a + 1; b < 5; ++b) { if ((cp.g0 >> pi) & 1U) q_row[b] |= (uint16_t)(1U << a); ++pi; }
        }
        {
            int pi = 0;
            #pragma unroll
            for (int a = 0; a < 4; ++a)
                #pragma unroll
                for (int b = a + 1; b < 4; ++b) { if ((cp.g1 >> pi) & 1U) q_row[5 + b] |= (uint16_t)(1U << (5 + a)); ++pi; }
        }
        q_row[5] |= (uint16_t)((inter >> 0) & 31U);
        q_row[6] |= (uint16_t)((inter >> 5) & 31U);
        q_row[7] |= (uint16_t)((inter >> 10) & 31U);
        q_row[8] |= (uint16_t)((inter >> 15) & 31U);

        uint32_t pk[E_HALF];
        #pragma unroll
        for (int r = 0; r < E_HALF; ++r) {
            int y0 = base_y + r;
            int y1 = y0 + HALF_M;
            int q_par = 0;
            #pragma unroll
            for (int b = 1; b < 9; ++b) if ((y0 >> b) & 1) q_par ^= __popc((unsigned int)(q_row[b] & y0));
            int s0 = (int)((fs.s[y0 >> 6] >> (y0 & 63)) & 1ULL) ^ (q_par & 1);
            int s1 = (int)((fs.s[y1 >> 6] >> (y1 & 63)) & 1ULL) ^ (q_par & 1);
            if constexpr (FAULT_SIGN) { if (y0 == 0) s0 ^= 1; }
            int16_t v0 = s0 ? (int16_t)-1 : (int16_t)1;
            int16_t v1 = s1 ? (int16_t)-1 : (int16_t)1;
            pk[r] = ((uint32_t)(uint16_t)v1 << 16) | (uint32_t)(uint16_t)v0;
        }
        #pragma unroll
        for (int st = 0; st < 4; ++st) {
            int len = 1 << st;
            #pragma unroll
            for (int i = 0; i < E_HALF; i += (len << 1))
                #pragma unroll
                for (int j = i; j < i + len; ++j) { uint32_t u = pk[j], v = pk[j + len]; pk[j] = __vadd2(u, v); pk[j + len] = __vsub2(u, v); }
        }
        #pragma unroll
        for (int d = 0; d < 5; ++d) {
            int delta = 1 << d;
            bool hi = (lane & delta) != 0;
            #pragma unroll
            for (int r = 0; r < E_HALF; ++r) {
                uint32_t peer = __shfl_xor_sync(0xFFFFFFFFu, pk[r], delta);
                pk[r] = hi ? __vsub2(peer, pk[r]) : __vadd2(pk[r], peer);
            }
        }
        uint32_t m0 = 0, m1 = 0;
        #pragma unroll
        for (int r = 0; r < E_HALF; ++r) {
            uint32_t a0 = (uint32_t)abs((int32_t)(int16_t)(pk[r] & 0xFFFFu));
            uint32_t a1 = (uint32_t)abs((int32_t)(int16_t)(pk[r] >> 16));
            if (a0 > m0) m0 = a0;
            if (a1 > m1) m1 = a1;
        }
        #pragma unroll
        for (int delta = 16; delta > 0; delta >>= 1) {
            uint32_t p0 = __shfl_xor_sync(0xFFFFFFFFu, m0, delta);
            uint32_t p1 = __shfl_xor_sync(0xFFFFFFFFu, m1, delta);
            if (p0 > m0) m0 = p0;
            if (p1 > m1) m1 = p1;
        }
        uint32_t tot = m0 + m1;
        cur_cnt++;
        if (tot > cur_best) cur_best = tot;
        ull key = ((ull)tot << 48) | (ull)idx;
        if (key > best_key) best_key = key;
        if (tie_target && tot == tie_target) ties++;
    }
    if (lane == 0 && cur_p != ~0ULL) { atomicAdd(&d_pcnt[cur_p], cur_cnt); atomicMax(&d_pmax[cur_p], cur_best); }
    if (lane == 0) { if (best_key) atomicMax(d_key, best_key); if (ties) atomicAdd(d_ties, ties); }
}

// tasks of a pair: 2^20 inter-block bits
static SectorOut run_k10(const std::vector<CanonPair>& pairs, const FlatSigns& flat0, bool fault, uint32_t tie_target,
                         uint64_t first_task = 0, uint64_t n_tasks = 0 /* 0 = all */) {
    SectorOut out;
    out.flat_max.assign(pairs.size(), 0); out.flat_cnt.assign(pairs.size(), 0);
    auto t0 = std::chrono::steady_clock::now();
    FlatSigns* d_f; CanonPair* d_p; ull* d_key; ull* d_ties; uint32_t* d_pm; ull* d_pc;
    CUDA_CHECK(cudaMalloc(&d_f, sizeof(FlatSigns))); CUDA_CHECK(cudaMemcpy(d_f, &flat0, sizeof(FlatSigns), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMalloc(&d_p, pairs.size() * sizeof(CanonPair)));
    CUDA_CHECK(cudaMemcpy(d_p, pairs.data(), pairs.size() * sizeof(CanonPair), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMalloc(&d_key, 8)); CUDA_CHECK(cudaMemset(d_key, 0, 8));
    CUDA_CHECK(cudaMalloc(&d_ties, 8)); CUDA_CHECK(cudaMemset(d_ties, 0, 8));
    CUDA_CHECK(cudaMalloc(&d_pm, pairs.size() * 4)); CUDA_CHECK(cudaMemset(d_pm, 0, pairs.size() * 4));
    CUDA_CHECK(cudaMalloc(&d_pc, pairs.size() * 8)); CUDA_CHECK(cudaMemset(d_pc, 0, pairs.size() * 8));
    uint64_t total = n_tasks ? n_tasks : (uint64_t)pairs.size() << 20;
    uint64_t chunk = 1ULL << 24;
    for (uint64_t off = 0; off < total; off += chunk) {
        uint64_t cnt = std::min(chunk, total - off);
        int blocks = (int)std::min<uint64_t>((cnt + 7) / 8, 65535ULL);
        if (fault) kernel_k10<true><<<blocks, 256>>>(d_f, d_p, first_task + off, cnt, d_key, d_pm, d_pc, tie_target, d_ties);
        else       kernel_k10<false><<<blocks, 256>>>(d_f, d_p, first_task + off, cnt, d_key, d_pm, d_pc, tie_target, d_ties);
        CUDA_CHECK(cudaGetLastError());
        CUDA_CHECK(cudaDeviceSynchronize());
    }
    ull key = 0;
    CUDA_CHECK(cudaMemcpy(&key, d_key, 8, cudaMemcpyDeviceToHost));
    CUDA_CHECK(cudaMemcpy(&out.ties, d_ties, 8, cudaMemcpyDeviceToHost));
    CUDA_CHECK(cudaMemcpy(out.flat_max.data(), d_pm, pairs.size() * 4, cudaMemcpyDeviceToHost));
    CUDA_CHECK(cudaMemcpy(out.flat_cnt.data(), d_pc, pairs.size() * 8, cudaMemcpyDeviceToHost));
    cudaFree(d_f); cudaFree(d_p); cudaFree(d_key); cudaFree(d_ties); cudaFree(d_pm); cudaFree(d_pc);
    out.max_tot = (uint32_t)(key >> 48);
    out.argmax_idx = key & ((1ULL << 48) - 1);
    out.seconds = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    return out;
}

// Q_lo of a k = 10 task, as the pairs (a < b) among y_0..y_8
static void print_k10_qlo(const CanonPair& cp, uint32_t inter) {
    printf("\"qlo_pairs\":[");
    bool first = true;
    auto emit = [&](int a, int b) { printf("%s[%d,%d]", first ? "" : ",", a, b); first = false; };
    { int pi = 0; for (int a = 0; a < 5; ++a) for (int b = a + 1; b < 5; ++b) { if ((cp.g0 >> pi) & 1) emit(a, b); ++pi; } }
    { int pi = 0; for (int a = 0; a < 4; ++a) for (int b = a + 1; b < 4; ++b) { if ((cp.g1 >> pi) & 1) emit(5 + a, 5 + b); ++pi; } }
    for (int j = 0; j < 4; ++j) for (int a = 0; a < 5; ++a) if ((inter >> (5 * j + a)) & 1) emit(a, 5 + j);
    printf("]");
}
#endif  // STABFID45_K10

// ======================================================================================================
struct Opts {
    std::string target, group = "auto", witness_out, probe_out;
    int kmin = -1, kmax = -1;
    bool plain = false, fault = false, both = false, noinv = false;
    std::string flip, drop;
    uint32_t tie = 0;
    int symcheck = -1, sample = 0, probe = 0, pairs_check = 0, sample_sector = -1;
    uint64_t seed = 45;
};

static void print_sector_head(const char* ev, const std::string& target, int n, int k, const char* kind) {
    printf("{\"event\":\"%s\",\"target\":\"%s\",\"n\":%d,\"k\":%d,\"kind\":\"%s\"", ev, target.c_str(), n, k, kind);
}

static std::vector<int> parse_ints(const std::string& s) {
    std::vector<int> v; const char* p = s.c_str();
    while (*p) { v.push_back(atoi(p)); while (*p && *p != ',') ++p; if (*p == ',') ++p; }
    return v;
}

static FlatInfo full_flat(const std::vector<int8_t>& psi, int n) {
    int basis[10]; for (int i = 0; i < n; ++i) basis[i] = 1 << i;
    return make_flat(psi, n, basis, 0);
}

static int driver_main(int argc, char** argv, int program_n) {
    Opts o;
    for (int i = 1; i < argc; ++i) {
        std::string a = argv[i];
        auto nxt = [&]() -> std::string { if (i + 1 >= argc) { fprintf(stderr, "missing value for %s\n", a.c_str()); exit(2); } return argv[++i]; };
        if (a == "--target") o.target = nxt();
        else if (a == "--group") o.group = nxt();
        else if (a == "--kmin") o.kmin = atoi(nxt().c_str());
        else if (a == "--kmax") o.kmax = atoi(nxt().c_str());
        else if (a == "--plain") o.plain = true;
        else if (a == "--both") o.both = true;
        else if (a == "--fault") o.fault = true;
        else if (a == "--no-invariance-check") o.noinv = true;
        else if (a == "--flip") o.flip = nxt();
        else if (a == "--drop-rep") o.drop = nxt();
        else if (a == "--tie-target") o.tie = (uint32_t)atoi(nxt().c_str());
        else if (a == "--witness-out") o.witness_out = nxt();
        else if (a == "--symcheck") o.symcheck = atoi(nxt().c_str());
        else if (a == "--sample") o.sample = atoi(nxt().c_str());
        else if (a == "--seed") o.seed = strtoull(nxt().c_str(), nullptr, 10);
        else if (a == "--probe") o.probe = atoi(nxt().c_str());
        else if (a == "--probe-out") o.probe_out = nxt();
        else if (a == "--pairs-check") o.pairs_check = atoi(nxt().c_str());
        else if (a == "--sample-sector") o.sample_sector = atoi(nxt().c_str());
        else { fprintf(stderr, "unknown option %s\n", a.c_str()); return 2; }
    }
    TargetSpec T;
    if (!target_by_name(o.target, T) || T.n > program_n) { fprintf(stderr, "unknown or too-large target '%s' for this build (max n=%d)\n", o.target.c_str(), program_n); return 2; }
    int n = T.n;
    cudaDeviceProp prop{};
    CUDA_CHECK(cudaGetDeviceProperties(&prop, 0));
    printf("{\"event\":\"device\",\"name\":\"%s\",\"sm\":\"%d%d\",\"program\":\"%s\",\"target\":\"%s\",\"n\":%d,\"fault\":%s}\n",
           prop.name, prop.major, prop.minor, program_n == 10 ? "stabfid5_n10_witness" : "stabfid4_n9_witness", o.target.c_str(), n, o.fault ? "true" : "false");
    std::vector<int8_t> psi = hypergraph_state(n, T.edges);
    std::vector<int> flips = parse_ints(o.flip);
    for (int x : flips) psi[x] = (int8_t)-psi[x];
    std::string gspec = o.group == "auto" ? T.group : o.group;
    std::vector<Perm> group = group_by_spec(gspec, n);
    if (!o.noinv) {
        if (!verify_group_invariance(n, psi, group)) { fprintf(stderr, "FATAL: group %s does not fix the target\n", gspec.c_str()); return 1; }
        printf("{\"event\":\"group\",\"spec\":\"%s\",\"order\":%zu,\"invariant\":true,\"amplitudes_checked\":%d}\n", gspec.c_str(), group.size(), 1 << n);
    } else {
        printf("{\"event\":\"group\",\"spec\":\"%s\",\"order\":%zu,\"invariant\":\"not checked (flag)\"}\n", gspec.c_str(), group.size());
    }
    int kmin = o.kmin < 0 ? 0 : o.kmin, kmax = o.kmax < 0 ? n : o.kmax;
    auto t_all = std::chrono::steady_clock::now();

    // ------------------------------------------------------------------ probe mode (G3-half per task)
    if (o.probe > 0) {
        std::mt19937_64 rng(o.seed);
        FILE* fp = o.probe_out.empty() ? stdout : fopen(o.probe_out.c_str(), "w");
        std::vector<int> basis(n); for (int i = 0; i < n; ++i) basis[i] = 1 << i;
        fprintf(fp, "{\"target\":\"%s\",\"n\":%d,\"x0\":0,\"basis\":[", o.target.c_str(), n);
        for (int i = 0; i < n; ++i) fprintf(fp, "%s%d", i ? "," : "", basis[i]);
        fprintf(fp, "],\"tasks\":[");
        FlatInfo ff = full_flat(psi, n);
#ifdef STABFID45_K10
        if (n == 10) {
            for (int t = 0; t < o.probe; ++t) {
                CanonPair cp{(uint16_t)(rng() % 1024), (uint16_t)(rng() % 64)};
                uint32_t inter = (uint32_t)(rng() & ((1u << 20) - 1));
                SectorOut so = run_k10({cp}, ff.fs, false, 0, inter, 1);
                FILE* sv = stdout; stdout = fp;
                printf("%s{\"id\":%d,\"g0\":%u,\"g1\":%u,\"inter\":%u,", t ? "," : "", t, cp.g0, cp.g1, inter);
                print_k10_qlo(cp, inter);
                printf(",\"tot\":%u}", so.max_tot);
                stdout = sv;
            }
        } else
#endif
        {
            int K = n;
            uint64_t nb = 1ULL << ((K - 1) * (K - 2) / 2);
            for (int t = 0; t < o.probe; ++t) {
                uint64_t qb = rng() % nb;
                SectorOut so = run_sector(K, 0, false, {ff}, 0, qb, 1);
                FILE* sv = stdout; stdout = fp;
                printf("%s{\"id\":%d,", t ? "," : "", t);
                print_qlo_pairs(K, qb);
                printf(",\"tot\":%u}", so.max_tot);
                stdout = sv;
            }
        }
        (void)fp;
        fprintf(fp, "]}\n");
        if (fp != stdout) fclose(fp);
        return 0;
    }
    // ------------------------------------------------------------------ sample-only sector (G3-CS at n = 10, k = 7)
    if (o.sample_sector >= 0) {
        int k = o.sample_sector;
        std::vector<FlatInfo> lab = sample_flats(n, k, psi, (size_t)o.sample, o.seed, nullptr);
        int kind = (o.plain || k < 6) ? 1 : 0;
        SectorOut so = run_sector(k, kind, false, lab, 0);
        uint64_t msq = (uint64_t)so.max_tot * so.max_tot;
        Rat F = make_rat(msq, 1ULL << (n + k)), bound = make_rat(1, 1ULL << (n - k));
        printf("{\"event\":\"sample_sector\",\"target\":\"%s\",\"n\":%d,\"k\":%d,\"sampled_flats\":%zu,\"seed\":%llu,\"max_tot\":%u,\"F\":[%llu,%llu],"
               "\"bound\":[%llu,%llu],\"within_bound\":%s,\"seconds\":%.3f}\n", o.target.c_str(), n, k, lab.size(), (unsigned long long)o.seed, so.max_tot,
               (unsigned long long)F.num, (unsigned long long)F.den, (unsigned long long)bound.num, (unsigned long long)bound.den,
               !rat_gt(F, bound) ? "true" : "false", so.seconds);
        return 0;
    }
    // ------------------------------------------------------------------ main sector loop
    Rat best{0, 1}; u128 covered_total = 0; u128 pruned_closed = 0; bool all_counts_ok = true;
    int lowest_run = n + 1;
    for (int k = kmax; k >= kmin; --k) {
        lowest_run = k;
        bool is_k10 = false;
#ifdef STABFID45_K10
        is_k10 = (n == 10 && k == 10 && !o.plain);
#endif
        if (is_k10) {
#ifdef STABFID45_K10
            CanonGraphs c5 = canon_graphs(5), c4 = canon_graphs(4);
            std::vector<CanonPair> pairs; std::vector<uint64_t> w;
            for (size_t i = 0; i < c5.rep.size(); ++i) for (size_t j = 0; j < c4.rep.size(); ++j) {
                pairs.push_back({c5.rep[i], c4.rep[j]}); w.push_back((uint64_t)c5.orbit[i] * c4.orbit[j]);
            }
            uint64_t sumw = 0; for (auto x : w) sumw += x;
            printf("{\"event\":\"k10_graph_orbits\",\"reps5\":[");
            for (size_t i = 0; i < c5.rep.size(); ++i) printf("%s[%u,%u]", i ? "," : "", c5.rep[i], c5.orbit[i]);
            printf("],\"reps4\":[");
            for (size_t i = 0; i < c4.rep.size(); ++i) printf("%s[%u,%u]", i ? "," : "", c4.rep[i], c4.orbit[i]);
            printf("]}\n");
            FlatInfo ff = full_flat(psi, n);
            SectorOut so = run_k10(pairs, ff.fs, o.fault, o.tie);
            u128 cov = 0; bool tasks_ok = true;
            for (size_t i = 0; i < pairs.size(); ++i) { if (so.flat_cnt[i] != (1ULL << 20)) tasks_ok = false; cov += (u128)w[i] * so.flat_cnt[i] * ((u128)1 << 19); }
            u128 expct = real_states_closed(n, k);
            bool cnt_ok = (cov == expct) && tasks_ok && sumw == (1024ULL * 64ULL);
            all_counts_ok &= cnt_ok;
            uint64_t msq = (uint64_t)so.max_tot * so.max_tot;
            Rat F = make_rat(msq, 1ULL << (n + k));
            if (rat_gt(F, best)) best = F;
            covered_total += cov;
            print_sector_head("sector", o.target, n, k, "k10-canon374");
            uint32_t p_id = (uint32_t)(so.argmax_idx >> 20), inter = (uint32_t)(so.argmax_idx & ((1u << 20) - 1));
            printf(",\"reps\":%zu,\"sum_orbit_weights\":%llu,\"sum_orbit_expected\":65536,\"max_tot\":%u,\"max_sq\":%llu,\"F\":[%llu,%llu],"
                   "\"covered_real\":\"%s\",\"expected_real\":\"%s\",\"tasks_exact\":%s,\"counts_ok\":%s,\"ties\":%llu,\"fault\":%s,\"seconds\":%.3f,",
                   pairs.size(), (unsigned long long)sumw, so.max_tot, (unsigned long long)msq, (unsigned long long)F.num, (unsigned long long)F.den,
                   u128str(cov).c_str(), u128str(expct).c_str(), tasks_ok ? "true" : "false", cnt_ok ? "true" : "false",
                   (unsigned long long)so.ties, o.fault ? "true" : "false", so.seconds);
            printf("\"witness\":{\"name\":\"%s-k%d\",\"target\":\"%s\",\"n\":%d,\"k\":%d,\"x0\":0,\"basis\":[", o.target.c_str(), k, o.target.c_str(), n, k);
            for (int i = 0; i < n; ++i) printf("%s%d", i ? "," : "", 1 << i);
            printf("],");
            print_k10_qlo(pairs[p_id], inter);
            printf(",\"claimed\":[%llu,%llu],\"tot\":%u}}\n", (unsigned long long)F.num, (unsigned long long)F.den, so.max_tot);
            if (!o.witness_out.empty() && !o.fault) {
                FILE* sv = stdout; FILE* fw = fopen(o.witness_out.c_str(), "a"); stdout = fw;
                printf("{\"name\":\"%s-k%d\",\"target\":\"%s\",\"n\":%d,\"k\":%d,\"x0\":0,\"basis\":[", o.target.c_str(), k, o.target.c_str(), n, k);
                for (int i = 0; i < n; ++i) printf("%s%d", i ? "," : "", 1 << i);
                printf("],"); print_k10_qlo(pairs[p_id], inter);
                printf(",\"claimed\":[%llu,%llu],\"tot\":%u}\n", (unsigned long long)F.num, (unsigned long long)F.den, so.max_tot);
                stdout = sv; fclose(fw);
            }
            fflush(stdout);
#endif
            continue;
        }
        // ---- ordinary sector: orbit representative flats (k = n is the single full flat)
        size_t raw = 0;
        std::vector<FlatInfo> fl;
        if (k == n) { fl.push_back(full_flat(psi, n)); raw = 1; }
        else fl = build_orbit_flats(n, k, psi, group, &raw);
        u128 closed_flats = flats_closed(n, k);
        uint64_t sum_orbit = 0; for (auto& f : fl) sum_orbit += f.orbit;
        size_t dropped = 0;
        if (!o.drop.empty() && k == n - 1 && !fl.empty()) {
            size_t di = fl.size() - 1;
            if (o.drop == "largest") { for (size_t i = 0; i < fl.size(); ++i) if (fl[i].orbit > fl[di].orbit) di = i; }
            dropped = (size_t)fl[di].orbit;
            fl.erase(fl.begin() + di);
        }
        int kind = (o.plain || k < 6) ? 1 : 0;
        SectorOut so = run_sector(k, kind, o.fault, fl, o.tie);
        bool tasks_ok = true;
        u128 cov = covered_real(k, kind, fl, so, &tasks_ok);
        u128 expct = real_states_closed(n, k);
        bool cnt_ok = (cov == expct) && tasks_ok && (u128)raw == closed_flats && (u128)sum_orbit == closed_flats && dropped == 0;
        all_counts_ok &= cnt_ok;
        uint64_t msq = (uint64_t)so.max_tot * so.max_tot;
        Rat F = make_rat(msq, 1ULL << (n + k));
        if (k == 0) F = make_rat(1, 1ULL << n);
        if (rat_gt(F, best)) best = F;
        covered_total += cov;
        print_sector_head("sector", o.target, n, k, kind == 0 ? "half-split" : "plain");
        printf(",\"reps\":%zu,\"raw_flats\":%zu,\"closed_flats\":\"%s\",\"sum_orbit_weights\":%llu,\"dropped_orbit\":%zu,"
               "\"max_tot\":%u,\"max_sq\":%llu,\"F\":[%llu,%llu],\"covered_real\":\"%s\",\"expected_real\":\"%s\","
               "\"tasks_exact\":%s,\"counts_ok\":%s,\"ties\":%llu,\"fault\":%s,\"seconds\":%.3f",
               fl.size(), raw, u128str(closed_flats).c_str(), (unsigned long long)sum_orbit, dropped, so.max_tot, (unsigned long long)msq,
               (unsigned long long)F.num, (unsigned long long)F.den, u128str(cov).c_str(), u128str(expct).c_str(),
               tasks_ok ? "true" : "false", cnt_ok ? "true" : "false", (unsigned long long)so.ties, o.fault ? "true" : "false", so.seconds);
        if (kind == 0 && so.max_tot > 0) {
            uint64_t tpf = tasks_per_flat(k, 0);
            uint64_t fi = so.argmax_idx / tpf, qb = so.argmax_idx % tpf;
            const FlatInfo& f = fl[fi];
            std::string name = o.target + "-k" + std::to_string(k);
            printf(",\"witness\":{\"name\":\"%s\",\"target\":\"%s\",\"n\":%d,\"k\":%d,\"x0\":%d,", name.c_str(), o.target.c_str(), n, k, f.x0);
            print_array("basis", f.basis, k); printf(","); print_qlo_pairs(k, qb);
            printf(",\"claimed\":[%llu,%llu],\"tot\":%u}", (unsigned long long)F.num, (unsigned long long)F.den, so.max_tot);
            if (!o.witness_out.empty() && !o.fault && flips.empty()) {
                FILE* sv = stdout; FILE* fw = fopen(o.witness_out.c_str(), "a"); stdout = fw;
                printf("{\"name\":\"%s\",\"target\":\"%s\",\"n\":%d,\"k\":%d,\"x0\":%d,", name.c_str(), o.target.c_str(), n, k, f.x0);
                print_array("basis", f.basis, k); printf(","); print_qlo_pairs(k, qb);
                printf(",\"claimed\":[%llu,%llu],\"tot\":%u}\n", (unsigned long long)F.num, (unsigned long long)F.den, so.max_tot);
                stdout = sv; fclose(fw);
            }
        }
        printf("}\n");
        fflush(stdout);

        if (o.both && kind == 0) {                       // G3-half: the plain kernel on the same flats
            SectorOut sp = run_sector(k, 1, false, fl, 0);
            // compare per-flat maxima: plain maximises |H| over ALL Q, half-split over Q_lo then (q, b) -- same quantity
            size_t bad = 0;
            for (size_t i = 0; i < fl.size(); ++i) if (sp.flat_max[i] != so.flat_max[i]) bad++;
            printf("{\"event\":\"half_vs_plain\",\"target\":\"%s\",\"k\":%d,\"flats\":%zu,\"half_max\":%u,\"plain_max\":%u,\"flat_mismatches\":%zu,\"equal\":%s,\"plain_seconds\":%.3f}\n",
                   o.target.c_str(), k, fl.size(), so.max_tot, sp.max_tot, bad, (bad == 0 && so.max_tot == sp.max_tot) ? "true" : "false", sp.seconds);
        }
        // ---- symmetry check: each labelled flat's own maximum equals its representative's
        if (o.symcheck == k) {
            std::unordered_map<FlatKey, int, FlatKeyHash> k2r;
            std::vector<FlatInfo> reps2 = (k == n) ? fl : build_orbit_flats(n, k, psi, group, nullptr, &k2r);
            SectorOut sr = run_sector(k, kind, false, reps2, 0);
            std::vector<FlatKey> keys;
            std::vector<FlatInfo> lab;
            if (o.sample > 0) lab = sample_flats(n, k, psi, (size_t)o.sample, o.seed, &keys);
            else {
                std::vector<Perm> ident = group_identity(n);
                lab = build_orbit_flats(n, k, psi, ident, nullptr, nullptr);
                for (auto& f : lab) { int rows[10]; for (int r = 0; r < k; ++r) rows[r] = f.basis[r]; keys.push_back(canonicalize_flat(n, k, rows, f.x0)); }
            }
            SectorOut sl = run_sector(k, kind, false, lab, 0);
            size_t bad = 0, ctrl_diff = 0, missing = 0;
            std::unordered_set<uint32_t> distinct;
            for (auto m : sr.flat_max) distinct.insert(m);
            for (size_t i = 0; i < lab.size(); ++i) {
                auto it = k2r.find(keys[i]);
                if (it == k2r.end()) { if (k != n) missing++; continue; }
                if (sl.flat_max[i] != sr.flat_max[it->second]) bad++;
                int other = (it->second + 1) % (int)reps2.size();
                if (sr.flat_max[other] != sr.flat_max[it->second]) ctrl_diff++;
            }
            printf("{\"event\":\"symcheck\",\"target\":\"%s\",\"k\":%d,\"labelled_flats\":%zu,\"reps\":%zu,\"mismatches\":%zu,\"unmapped\":%zu,"
                   "\"distinct_rep_maxima\":%zu,\"control_wrong_rep_differs\":%zu,\"sampled\":%s}\n",
                   o.target.c_str(), k, lab.size(), reps2.size(), bad, missing, distinct.size(), ctrl_diff, o.sample > 0 ? "true" : "false");
        }
    }
#ifdef STABFID45_K10
    if (o.pairs_check > 0 && n == 10) {
        CanonGraphs c5 = canon_graphs(5), c4 = canon_graphs(4);
        std::vector<CanonPair> pr; std::vector<std::pair<int,int>> repidx;
        for (size_t i = 0; i < c5.rep.size(); ++i) for (size_t j = 0; j < c4.rep.size(); ++j) { pr.push_back({c5.rep[i], c4.rep[j]}); repidx.push_back({(int)i, (int)j}); }
        size_t nrep = pr.size();
        std::mt19937_64 rng(o.seed);
        std::vector<std::pair<int,int>> lab;
        for (int t = 0; t < o.pairs_check; ++t) {
            int g0 = (int)(rng() % 1024), g1 = (int)(rng() % 64);
            pr.push_back({(uint16_t)g0, (uint16_t)g1}); lab.push_back({g0, g1});
        }
        FlatInfo ff = full_flat(psi, n);
        SectorOut so = run_k10(pr, ff.fs, false, 0);
        size_t bad = 0, ctrl = 0;
        for (size_t t = 0; t < lab.size(); ++t) {
            int ri = c5.rep_of[lab[t].first], rj = c4.rep_of[lab[t].second];
            size_t rep_index = (size_t)ri * c4.rep.size() + rj;
            if (so.flat_max[nrep + t] != so.flat_max[rep_index]) bad++;
            if (so.flat_max[(rep_index + 1) % nrep] != so.flat_max[rep_index]) ctrl++;
        }
        std::unordered_set<uint32_t> dm; for (size_t i = 0; i < nrep; ++i) dm.insert(so.flat_max[i]);
        printf("{\"event\":\"pairs_check\",\"target\":\"%s\",\"labelled_pairs\":%zu,\"reps\":%zu,\"mismatches\":%zu,\"distinct_rep_maxima\":%zu,\"control_wrong_rep_differs\":%zu,\"seconds\":%.3f}\n",
               o.target.c_str(), lab.size(), nrep, bad, dm.size(), ctrl, so.seconds);
    }
#endif
    // ---- pruning guard and totals
    u128 Rn = 0; for (int k = 0; k <= n; ++k) Rn += real_states_closed(n, k);
    for (int k = 0; k < kmin; ++k) pruned_closed += real_states_closed(n, k);
    if (kmin > 0) {
        // every sector k < kmin has F <= 2^{(kmin-1)-n}; require best strictly greater
        Rat cs = make_rat(1, 1ULL << (n - (kmin - 1)));
        bool prune_ok = rat_gt(best, cs);
        printf("{\"event\":\"prune\",\"target\":\"%s\",\"pruned_sectors\":\"0..%d\",\"bound\":[%llu,%llu],\"best\":[%llu,%llu],\"best_exceeds_bound\":%s,"
               "\"enumerated_real\":\"%s\",\"pruned_real_closed\":\"%s\",\"R_n\":\"%s\",\"enumerated_plus_pruned_equals_R_n\":%s}\n",
               o.target.c_str(), kmin - 1, (unsigned long long)cs.num, (unsigned long long)cs.den, (unsigned long long)best.num, (unsigned long long)best.den,
               prune_ok ? "true" : "false", u128str(covered_total).c_str(), u128str(pruned_closed).c_str(), u128str(Rn).c_str(),
               (covered_total + pruned_closed == Rn) ? "true" : "false");
    }
    double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t_all).count();
    printf("{\"event\":\"summary\",\"target\":\"%s\",\"n\":%d,\"kmin\":%d,\"kmax\":%d,\"best_F\":[%llu,%llu],\"all_counts_ok\":%s,\"count_stab_formula\":\"%s\",\"wall_seconds\":%.3f}\n",
           o.target.c_str(), n, kmin, kmax, (unsigned long long)best.num, (unsigned long long)best.den, all_counts_ok ? "true" : "false",
           u128str(count_stab_formula(n)).c_str(), dt);
    return 0;
}
