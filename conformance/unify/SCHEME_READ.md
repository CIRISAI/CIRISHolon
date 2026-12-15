# SCHEME-READ: which object the cell's `8 pi` is, and what each reading returns at `M*`

witness: `CIRISHolon.SchemeRead.record_lines_are_ms` (`lean/CIRISHolon/SchemeRead.lean`, 3 theorems, zero errors; plant
refused, exit status `1`). Spine: `Whole.whole_of_sixteen`, `ForceWholeJoin.chain_first_order`,
`GaugeCarryPaid.carry_paid`. Campaigns 136, 88. Run: `matching_carrier_runs/SCHEMES.txt` (instrument `430049a6`,
`--schemes`, committed before its run; read twice, bytes equal; the default path replays `SCALE.txt` byte for byte).

## 1. The object

The three theorems that give the `8 pi`, with the hypothesis that fixes it:

- `Whole.whole_of_sixteen`, `hg : g2 * sumOver (fun _ t => t * t) = 1`: the squared couplings the sixteen hold **of one
  act** sum to one whole. `g2` is a share of one act.
- `ForceWholeJoin.chain_first_order`, `hfill`: eight words of charge `1/2`, each taken with `ForceWhole.coupling`, the
  first-order chance of **one hop's turn**, fill the step's `log 16`. The share is a vertex on one hop.
- `GaugeCarryPaid.carry_paid`, `hol : ∀ mu, WritesWhole (act Mstar g s mu)`: the act **at every scale** writes the step
  whole, so the share is `1/2` at every scale of `[M*, cell]`.

**The `8 pi` is the act's share, `4 pi / g2`, at every scale from the cell to `M*`: a coupling defined by the act's
chance.** No hypothesis names DR-bar or MS-bar. HALF-1's DR-bar reading is its stake's identification (`HALF1_STAKE.md`,
B4: "H2 is the engine's DR-bar coupling at `M_h` with no threshold there").

## 2. Each reading, its start at `M*`, and what the engine returns

One relation between the schemes, `1/alpha_MS = 1/alpha_DR + C_A / (12 pi)` (Martin and Vaughn, hep-ph/9308222,
Eq. (2.4); `HALF1_STAKE.md` line 199). Regime: HALF-1's common-scale root (two loops, tan beta from the tau, `M_h =
1.353e16` GeV, `1/alpha_em(M_Z) = 127.951`, `[300, 5000]` GeV) and SPLIT-SPECTRUM-1's root (`s = 1/3`, `mu > 0`).
The frame's window: `832.79` to `2764.39` GeV.

| reading of the `8 pi` | DR-bar start `1/alpha_U(M*)` | common scale (GeV) | split root (GeV) | in the window |
|---|---|---|---|---|
| the act's share, converted at one loop by the static response (`CarrierResponse`, `-8/pi`) | `22.5863` | no root | no root | no root |
| DR-bar, no threshold (HALF-1) | `25.1327` | `796.62` | `690.50` | below, `4.34 %` and `17.1 %` |
| MS-bar, SU(5) (`- 5/(12 pi)`, `ms_reading_start`) | `25.0001` | `617.57` | `530.62` | below |
| MS-bar, SO(10) (`- 8/(12 pi)`) | `24.9205` | `530.16` | no root | below |
| the record's `25.2654` taken as a DR-bar start (SU(5)) | `25.2654` | `1027.88` | `899.82` | inside |
| the record's `25.3449` taken as a DR-bar start (SO(10)) | `25.3449` | `1197.88` | `1055.19` | inside |

At the split roots: `25.2654` gives `sin^2 theta_W = 0.231587`, `alpha_s = 0.122415`; `25.3449` gives `0.231374`,
`0.122799`; `25.1327` gives `0.231943`, `0.121783`. The first two rows' numbers are on the record (`SPLIT2_SPECTRUM_RESULTS.md`
line E-D; HALF-1); the MS-bar rows and the last two were missing and are run here.

**The record's `25.2654` and `25.3449` are the DR-bar `8 pi` written in MS-bar** (`HALF1_RESULTS.md`, "The scheme":
"read in MS-bar it is `25.2654`"). Used as DR-bar starts they are the reading in which the walk's `1/alpha` lies
`C_A / (12 pi)` under DR-bar's, the inverse of MS-bar (`record_lines_are_ms`). `SURVEY_LAST_COUPLING.md` compares them
with `25.2511`, a DR-bar target. The partners move into the window under that reading only. `8 pi` read as MS-bar
moves them down, to `617.57` and `530.16` GeV.

## 2b. Where the record makes the comparison, and what each number is a start of

- `conformance/kernel_spike/SURVEY_LAST_COUPLING.md` on main, line 37, the row "the same, read in MS-bar (SU(5),
  SO(10))": `25.2654`, `25.3449`, set against `25.2511` (`+0.014`, `+0.094`). `25.2654` and `25.3449` are the DR-bar
  `8 pi` written in MS-bar; they are not starts of the engine. `25.2511` is a DR-bar start (`table_rows2/one_coupling.txt`
  line 4, partners at 1 TeV). The row sets an MS-bar number against a DR-bar start.
- The same file, lines 50 to 53: "`101/4` and `76/3` put the partners inside the window ... the scheme shift (`0.133`
  SU(5), `0.212` SO(10)) is as large as the spacing."
- `conformance/unify/HALF1_RESULTS.md` on main, lines 20 to 31, the look-elsewhere table: `25` (`617.4` GeV), `8 pi`
  (`796.6`), `101/4` (`997.9`, in), `76/3` (`1171.4`, in), and line 30, "its two neighbours above put the partner
  scale inside the window". Each of these four is a DR-bar start of the engine at `M*`.
- `HALF1_RESULTS.md` lines 38 to 41, "The scheme": "Read in MS-bar it is `25.2654` for SU(5) and `25.3449` for SO(10)
  ... beside the look-elsewhere lines at `25.25` and `25.3333`". The MS-bar numbers stand beside DR-bar starts.
- What `8 pi` read as MS-bar starts the engine at: `8 pi - C_A / (12 pi)`, `25.0001` (SU(5)) and `24.9205` (SO(10))
  (`ms_reading_start`); the partners at `617.57` and `530.16` GeV, below the window.

### Proposed line for campaign 136 (`CAMPAIGNS.md`)

The reading of the cell's `8 pi` (2026-12-15, `conformance/unify/SCHEME_READ.md`, `lean/CIRISHolon/SchemeRead.lean`,
branch `unify/carrier-response`): the derivation's `8 pi` is the act's share at every scale of `[M*, cell]`
(`whole_of_sixteen`'s `hg`, `chain_first_order`'s `hfill`, `carry_paid`'s `hol`), no subtraction scheme. Run at `M*`
(common scale / split root, GeV): the act at `-8/pi`, `22.5863`, no root; DR-bar `25.1327`, `796.62` / `690.50`;
`8 pi` as MS-bar, `25.0001` and `24.9205`, `617.57` / `530.62` and `530.16` / none. The survey's MS-bar line
(`SURVEY_LAST_COUPLING.md` line 37) sets the DR-bar `8 pi` written in MS-bar against a DR-bar start; taken as DR-bar
starts, `25.2654` and `25.3449` put the partners at `1027.88` and `1197.88` GeV. Owed: the act's chance at one loop
as a response of the light species at `M*` (`SLOW_NODES.md`).

## 3. Which reading the derivation establishes

The derivation establishes the act's reading: `8 pi` is the act's share at every scale of `[M*, cell]`, the vertex at
the cell and the same coupling at `M*`. It is a coupling defined by an observable, the act's chance, and its conversion
to the engine's DR-bar is the one-loop finite part of that observable. `CarrierResponse.lean` gives that conversion as
`-8/pi`, with DR-bar's constants taken from the static potential (`MATCHING_CARRIER_RESULTS.md`). The engine returns no
partner scale from `alpha_em` there.

The statement that fixes the conversion, in the walk's terms: **the act's chance on a word at scale `mu`, computed at
one loop, is the static electric response of the origin cone.** That is the response whose walk constants (`ln 2`,
`1 + ln 2`) the record reads and whose DR-bar constants (`5/6`, `4/3`, `14/33`) the lane took from the static
potential. The record's act is a static, uniform turn (a site phase, `LinkRead.dress`), and the record does not state
the identity of its one-loop chance with the static response. With it, the reading is the first row; the derivation
fixes no subtraction scheme.

## Prior art and convergent findings

`PRIOR_ART.md` read for this page: C70 (Terazawa, Chikashige and Akama) and the scheme method in
`MATCHING_CARRIER_RESULTS.md`. Searched in generic terms: the DR-bar to MS-bar conversion of a gauge coupling; the
static-potential coupling scheme against MS-bar. Opened: Martin and Vaughn, "Regularization dependence of running
couplings in softly broken supersymmetry", arXiv:hep-ph/9308222, full text: Eq. (2.4), `g_MS = g_DR (1 - g^2 C(G) / (96 pi^2))`, the relation used, so `alpha_DR > alpha_MS`;
Schroder, arXiv:hep-ph/9909520 (the static potential and its coupling, `CARRIER_RESPONSE.md`). Relation: the scheme
relation is the standard one (**convergent**, credited); a unification coupling read in several schemes with the scheme
shift as large as the spacing of simple values is HALF-1's own finding, no further match searched beyond these.
