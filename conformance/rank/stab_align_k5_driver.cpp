// stab_align_k5_driver.cpp -- STABFID-45 G6: run stab_align_exact.cpp's check_state on |K_5^(3)> itself,
// built from its definition (all ten triples of five qubits), not on an orbit representative.
// Compile: g++ -O3 -march=native -fopenmp -std=c++17 stab_align_k5_driver.cpp -o /tmp/stab_align_k5
#define main stab_align_exact_original_main
#include "stab_align_exact.cpp"
#undef main

int main() {
    std::vector<uint32_t> monos;
    for (int a = 0; a < 5; ++a) for (int b = a + 1; b < 5; ++b) for (int c = b + 1; c < 5; ++c)
        monos.push_back((1u << a) | (1u << b) | (1u << c));
    printf("=== STABFID-45 G6: stabilizer alignment of |K_5^(3)> (%zu triples) ===\n", monos.size());
    // controls from stab_align_exact.cpp's own list, same program, so a reader can compare the lines
    bool ctrl = check_state("control C5-2 (x0x1x4+x0x2x3)", 5, make_tt(5, {19, 13}));
    bool k5 = check_state("TARGET K_5^(3) (10 triples)", 5, make_tt(5, monos));
    bool neg_fires = !check_state("SA-NEG on K_5^(3) (no 2^(k/2))", 5, make_tt(5, monos), true);
    printf("G6 RESULT: K_5^(3) %s | control C5-2 %s | SA-NEG mutation fires: %s\n",
           k5 ? "ALIGNED" : "MISALIGNED", ctrl ? "ALIGNED" : "MISALIGNED", neg_fires ? "yes" : "NO");
    return (k5 && ctrl && neg_fires) ? 0 : 1;
}
