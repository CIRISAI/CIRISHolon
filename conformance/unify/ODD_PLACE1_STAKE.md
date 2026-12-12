# ODD-PLACE-1 stake: the keystone's read taken at an odd place

Draft, 2026-12-11, committed alone before any code. Campaigns 129 and 131. It follows BREAK-RANK-ONE-3
(`BREAK_RANK_ONE3_RESULTS.md`), whose gate G-ZERO found half of the heavy copy's class vector on a sector no read
touches, `0.500000` at 1,296 of 1,296 modes. Seen before this draft: every number of BREAK-RANK-ONE-3; the count of
`lean/CIRISHolon/SixCopies.lean`. Nothing has been run with the read's plane off sector 0 at the beat's start, or
with the read at any place but 0.

witness: `SixCopies.half_step_keeps_class_flips_parity` (on the keystone's walk a half-step moves three half-cells: it keeps the class and flips the parity).
witness: `SixCopies.odd_places` (of a beat's fifteen places the sum is odd after steps 1, 4, 6, 9, 11 and 14).
witness: `SixCopies.word_places_even` (the frame starts 0, 5 and 10, where words are read, are even).
witness: `SixCopies.plane_in_one_sector` (a plane sits in one sector).
witness: `SixCopies.class_half` (a vector spread over a class has half its weight on each of its two sectors).
witness: `SixCopies.unread_half_untouched` (a read on one sector leaves alone every state that vanishes there).
witness: `ForcedThree.three_copies` (every word has three copies along colour's axis).
The hypothesis of these that the run constructs is `hψ : ψ s0 = 0` of `unread_half_untouched`: the run looks at the
sector the read sits on and at the five it does not. These files count sums of half-cells. The stake reads the walk
on the kernel: which sector a read at an odd place wears, and what it leaves of the keystone's class vector. It
tests none of these files.

## 0. The spine and the record, read first

- The keystone's walk is V-C, `U(3k)`: beat P with every sub-step three times as long. A half-step moves three
  half-cells and a whole step six (`KEYSTONE1_STAKE.md`). Along the diagonal a place has a sum `s = n1 + n2 + n3` in
  half-cells, and a beat keeps `s mod 6`: six sectors, three classes by two parities (`SixCopies.six_is_three_and_two`).
- The keystone's read sits once a beat at the beat's start, on the plane `2 sigma_b = 54 b mod 24`: sector 0, even.
  It gives the class rates `(1.194707e-1, 0, 0)` on 1,296 of 1,296 modes, and its sector's start decays at
  `Gamma_b = 2.468601e-1, 1.400305e-1, 6.257473e-2` at strengths `3/4, 1/2, 1/4` while the other five sector starts
  keep their weight to `2.567e-13` (BREAK-RANK-ONE-3, G-ZERO).
- A read rides the front: at place `j` of the beat its plane is the front after `j` sub-steps (MOVING-READ-1,
  `Plane::sigma`). After the first half-step the front is three half-cells on, so a read at place 1 sits on the
  plane `2 sigma_b = 54 b + 3`: sector 3, the same class at the other parity.
- Words are read at the frame starts, which are even. The odd places are the places between a frame's half-steps,
  step 9's places.

## 1. The question

Taken at an odd place, does the keystone's read wear the half of the class vector that the read at the beat's start
leaves alone, and that half only?

## 2. Definitions, fixed before any run

- **Carrier.** V-C on the box `L = 12`, 1,296 modes, six copies, the sector vectors `B_0 .. B_5` and AS1's class
  starts `psi_0, psi_1, psi_2`, as BREAK-RANK-ONE-3 section 2 and its referee stage build them, at the arm's place.
- **The read.** Channel (a), C1, spin axis `(1,1,1)/sqrt 3`, `c = 0`, the read first and then the walk, one read a
  beat, 512 beats. Strengths `3/4, 1/2, 1/4` for the sector starts; `h = 2/512` and `1/512` for the class starts.
- **Arm S, the plane shifted.** Place 0, the plane three half-cells over: `2 sigma_b = (54 b + 3) mod 24`.
- **Arm O, the odd place.** Place 1, after the beat's first half-step, on the plane that rides the front:
  `2 sigma_b = (54 b + 3) mod 24`.
- **The read sectors** of an arm at a mode and strength: the sectors `s` whose start `B_s` has
  `|ln F(512)| > z_W`, with `z_W = 5.457e-12`, BREAK-RANK-ONE-3's bar for a kept weight.
- **`Gamma_3`**: `-ln F(1)` of the start `B_3`, the median over the modes at each strength.
- **`w_0`, `w_3`**: the weight of `psi_0` on sectors 0 and 3 after 512 beats at `h = 2/512`.

## 3. Instrument and gates (a red gate means no staked read is taken)

**Kernel tier.** Lane R's kernel as BREAK-RANK-ONE-3 bound it (`kernel.wasm` `6e83934a..`), through its runner; the
referee stage `br3ref.rs` gains a place and a shift of the plane for its `zero` and `pin` requests, and the host a
reader for this stake. No new kernel code.

- **G-TOKEN.** Every request of an arm carries that arm's place and the tokens `(54 b + 3) mod 24` for its 512
  beats; 0 may differ.
- **G-SHIFT (arm S).** A shift of everything by three half-cells is the walk's own symmetry and carries sector 0 to
  sector 3. So on arm S the read sectors are `{3}` on 3,888 of 3,888 mode-strengths, and `Gamma_3` equals G-ZERO's
  `Gamma_b` at each of the 3 strengths within `z_R = 1.3642e-11`, BREAK-RANK-ONE-3's bar for a rate.
- **G-BITS (arm O).** The referee in kernel mode answers 96 of arm O's requests (the 6 sector starts at strength
  `1/2` on BREAK-RANK-ONE-1's first 16 drawn modes); 96 of 96 series equal lane R's bit for bit.

## 4. Plants

- **PT (G-TOKEN):** arm O's requests written with the plane left at `54 b`. G-TOKEN must fail on every request; 0
  may pass.
- **PS (G-SHIFT):** the plane one half-cell over, `54 b + 1`, in place of three. G-SHIFT must fail: the read
  sectors must not be `{3}` on any of the 1,296 modes at strength `1/2`.
- **PB (G-BITS):** the referee's 96 requests written at place 0. 96 of 96 series must differ from lane R's.
- **PO (line O):** arm O with the plane left at `54 b`, so that it does not ride the front, at strength `1/2`.
  Line O must leave O-ODD on that read.
- **PK (line K):** the read diluted (BREAK-RANK-ONE-1's G-OCT plant, channel 2) on arm O's class starts. Line K
  must leave K-HALF.

Each plant is built for this instrument, names the gate or line it must turn, and is nonzero in the sector the plant
acts on: PT and PS in the tokens the plane is set by, PB in the place the block is built at, PO in the plane line O
reads, PK in the read whose reach line K reads. A plant fails when its gate or line stays green with the fault
planted; 0 of the 5 may be left green.

## 5. Forecast

O-ODD and K-HALF: at an odd place the read sits on sector 3 and wears that sector alone, and the keystone's class
vector keeps its half on sector 0. `Gamma_3` on arm O is not forecast; it is reported beside G-ZERO's `Gamma_b`.

## 6. The lines (exactly one branch fires on each)

**Line O, which half the odd read wears (arm O, 3,888 mode-strengths).**

| branch | fires when | what it states |
|---|---|---|
| **O-ODD** | the read sectors are `{3}` at every mode-strength | a read at an odd place wears the class's other parity, and nothing else |
| **O-EVEN** | the read sectors are `{0}` at every mode-strength | the odd read still sits on the even half |
| **O-OTHER** | anything else; the sets are counted | an amendment names it |

**Line K, what the odd read leaves of the keystone's class vector (arm O, 1,296 modes, `h = 2/512`).**

| branch | fires when | what it states |
|---|---|---|
| **K-HALF** | `abs(ln(2 w_0)) <= z_W` and `w_3 < 1/2 - 1e-3` at every mode | the odd read leaves the even half alone, `0.5` to rounding, and wears the odd half |
| **K-OTHER** | anything else; the modes in each cell are counted | an amendment names it |

**Printed beside, deciding no line:** `Gamma_3` on arm O at the 3 strengths and its ratio to `Gamma_b`; the class
rates `a(h) = (4 G(h/2) - G(h)) / h` of `psi_0, psi_1, psi_2` on arm O; the range of `w_3`.

## 7. What each outcome states

- **O-ODD with K-HALF:** the half of the keystone's class vector that the read at the beat's start does not touch
  is the half read at the odd places. The class is one class at two parities: the even places, where words are
  read, and the places between a frame's half-steps. The six copies are the keystone's three, each at two parities.
- **O-EVEN** ends the reading that a read at place 1 sits on the other parity: the plane would not ride the front
  as MOVING-READ-1 has it on this carrier.
- **O-OTHER and K-OTHER** (0 of them forecast) are recorded with their counts and go to an amendment.
- No outcome moves a row of the fair table by itself. The read goes to the research lead with its numbers.

misfits: M-SPINE-UNREAD (section 0: the spine counts sums of half-cells; the stake reads the walk on the kernel),
M-PARITY-PROTECT (contacted: the beat and every read with a place keep the parity of the sum, so a kept weight is
protected; the plants act across it, PS and PO by moving the plane to another sector and PK by a read with no
place), M-PLANT-OBS and M-PLANT-SECTOR (each plant names its gate or line and its sector, section 4), M-DEVICE-CLASS
(contacted: the lines are read on the kernel's WebAssembly, bit for bit with the referee in kernel mode under G-BITS).

The regime of every number read here: the box of 12, V-C, 1,296 modes, one read a beat for 512 beats on the plane
`(54 b + 3) mod 24`, at place 0 (arm S) or place 1 (arm O), strengths `3/4, 1/2, 1/4` and `h = 2/512, 1/512`.
