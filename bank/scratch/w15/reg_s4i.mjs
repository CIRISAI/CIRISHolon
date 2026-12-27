// A draft of the register's spec for S4i, after the model S/tmp/index/reg/s4h.mjs. The ship agent takes it or writes its own.
const G = 'the kernel, S4i: the committed kernel_s4i.wasm meets the referee\'s pins (pins4i.sha256; S4i 8 gates, the solves of two waters and the cost a quiet-machine run)';
export default {
  id: 'kernel.inner_light', results: 'engine/kernel/S4I_RESULTS.md', brief: 'engine/kernel/briefs/INNER.md', engine: 'engine/kernel/kernel_s4i.wasm', gate: G,
  name: "a pair of waters with all twenty electrons and light's first order, in the kernel",
  plain: "@@PLAIN@@",
  carrier: { state: "two sets of nuclei with their electrons, in up to 154 functions by squares, turned to 10 filled and up to 149 empty orbitals, with the energies of the pair and of each water in the pair's functions at three shares of the light's matrix, each with the sum over every filled orbital and the sum with the inner orbitals left out", unit_log10_m: -10 },
  below: ['kernel.next_space', 'kernel.limit_solve', 'kernel.electron_solve', 'tiers.chemistry'],
  source: [
    "The kernel solves a pair of waters with all twenty electrons, and with light's first order in the same solve.",
    "One solve gives two sums, one over every filled orbital and one with each oxygen's inner orbital left out, and their difference is the inner electrons' part.",
    "@@SOURCE_LIQUID@@",
    "@@SOURCE_RULE@@",
  ],
  views: [
    ['state', "the counts, the squares, the levels of each solve, the light's two means and the eight parts that stand after a call"],
    ['known', "a lone water's field, its two sums and the light's two means, beside a published program's"],
    ['apart', "two waters 200 bohr apart, and a pair turned"],
    ['slope', "the light's slope of the field in a share of a quarter each way, beside its mean on the field's own density"],
  ],
  reads: [
    { view: 'state', reader: 'referee', stated: "the module equals `pins4i.json` at every record", quantity: "a call's return and refusal, the energies of every solve, the columns, the light's means and the parts of the word, against the referee's for the same call", agrees: "the pins the Rust referee writes (engine/kernel/pins4i.json, by holon-kernel-ref's examples/pin4i.rs)", over: "169 records of five scripts", value: 0, found: "the module is its pins, 91 fields a record, 169 records of 5 scripts" },
    { view: 'known', reader: 'published_program', stated: "its whole sum at −0.320017, its mass at −0.251463 and its contact at +0.199890 hartree, a published program's, within 1e-5", quantity: "a lone water's field, outer sum, whole sum and the light's two means less a published program's, in hartree: the most of the five", bound: 1e-5, unit: 'absolute', value: 8.5e-7, found: "the field within 8.5e-7 hartree, the outer sum 6.3e-7, the whole sum 6.6e-7, the mass 2.2e-8, the contact 7.9e-9" },
    { view: 'apart', reader: 'far_apart', kind: 'law', stated: "two waters 200 bohr apart hold none within 1e-4", quantity: "the word of two waters 200 bohr apart, in kJ/mol", bound: 1e-4, unit: 'absolute', value: 3.5e-7, found: "@@FOUND_FAR@@" },
    { view: 'slope', reader: 'slope_is_mean', kind: 'law', stated: "the light's slope of the field is its mean on the field's density within 2e-6 hartree", quantity: "the light's slope of a lone water's field by a share of a quarter each way less its mean on the field's density, in hartree", bound: 2e-6, unit: 'absolute', value: 7.4e-7, found: "@@FOUND_SLOPE@@" },
  ],
  regime: "S4i on its own module: nuclei at rest; aug-cc-pwCVTZ on oxygen and aug-cc-pVDZ on hydrogen, declared; the mean field and second order with every electron's pairs; light's first order by a share of a quarter each way of the mass's and the contact's matrix; two closed shells of 10 filled orbitals together at the most; binary64, one operation at a time; the runs of 2026-12-27 on x86-64 Linux.",
  plants: { what: "the faults planted by plants4i.mjs, one edit each; a fault is caught when a test that is green with no fault is red", n: 15, quote: "**Every planted fault is caught**: 15 of 15, the text without a fault green." },
  numbers: [
    ['bond_inner_electrons', -0.145, 'kJ/mol', "| −14.984 | −4.482 | **−0.145** | **+0.046** | **−0.100** |"],
    ['bond_word', -0.100, 'kJ/mol', "| −14.984 | −4.482 | **−0.145** | **+0.046** | **−0.100** |"],
    // ['word_over_the_liquid', @@, 'kJ/mol', "A molecule of that liquid holds @@ kJ/mol of the word"],
    // ['word_left_by_two_numbers', @@, 'kJ/mol', "They leave @@ kJ/mol rms"],
    ['arm_moved_of_a_lone_water', -0.0008, 'angstrom', "A lone water's rest moves by −0.0008 Å and +0.05° with both"],
  ],
  not_claimed: [
    "The inner part past this space and past second order.",
    "The light past its first order, and what the speeds of two electrons do to each other.",
    "A triple's word, and the electrons' lag behind the nuclei.",
    "A law with the word in it, and a walk of one.",
    'Any constant of liquid water or of ice.',
  ],
  owed: [
    "The word of these pairs and the two numbers in the map of the next law.",
    "The lone water's rest with both moves in the arms' record, formed again there.",
  ],
};
