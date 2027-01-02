# ACT-SHIFT: the tau's turning stands in the two orders of the frame, with its fading

Campaign 121. A note with a proof and an exact check. No stake, and no number of the three-flavour walk.

## The question

Step 5 makes the matter excess from the two orders of the frame: matter travels and is then read, antimatter is read and then travels.
The record's read fades what joins the tau's direction to the others. In a hot bath the tau's coupling does one more thing to a lepton
whose count it keeps: it turns the tau's direction against the others (the real half of the same self-energy, the tau's thermal mass).
The record left that half out on purpose and owed the run with it (`conformance/baryo/t5/PREREG.md` lines 14 and 15, `RESULTS.md` lines
125 to 128). Where does it stand? In the travel it turns away what the read works on. In the act it is shifted by a frame as the fading
is, and adds to the excess. The size of the excess turns on the answer.

## The answer

**In the act.** The tau's coupling acts once a frame, in the read. So everything it makes of a lepton it makes there, and antimatter's run
is matter's run with every one of those acts at the strength of the next frame (`lean/CIRISHolon/ActShift.lean`, `acts_one_frame_on`: the
thing and its bath together, the bath with any memory). Between acts the lepton's own state moves by its own travel, which knows nothing
of the tau (`own_travel`, `own_rest`).

- **One act is one number.** It keeps the count and every share and multiplies what joins the tau to the others by one complex number, the
  mean of what it does to the bath (`act_keeps`, `act_cross`).
- **The fading is there at the first meeting with a piece of the bath. The turning takes two**, before the piece has forgotten the first:
  `cos a cos b + i sin a sin b` (`one_act_fades`, `two_acts_turn`). It goes as the product of the two acts' strengths, as the fading does.
- **The change of the read is the change of that number**, its size and its angle alike (`turnRead_change`), and that change is what makes
  the excess (`ExcessSum.gap_step_shared`).

On this the record's `read` (`Read.lean`) is the act's number when it is real. A read with a turning is the same act on a bath that
remembers. It is no second operation, and `one_strength_no_matter` holds for it: no change, no matter.

## The check

`act_shift/check.mjs` makes a walk with its bath beside it, exactly: two directions, one heavy state, and a line of two-state pieces, each
met in two frames running. It is compared with three walks of the lepton alone, one number a frame.

| tau's weight, the piece's way | the walk with its bath | the turning in the act | in the travel | no turning |
|---|---|---|---|---|
| `1/2`, a quarter | `8.4408e-3` | `8.4413e-3` | `4.9981e-3` | `6.5962e-3` |
| `1/3`, a quarter | `7.5218e-3` | `7.5222e-3` | `4.4564e-3` | `5.8759e-3` |
| `1/3`, one radian | `7.1665e-3` | `7.1668e-3` | `5.6773e-3` | `6.5945e-3` |
| `1/2`, none | `7.5521e-3` | `7.5523e-3` | the same | the same |

Each is the limit from `n_M = 64` and `128`; the limits' own error is `1.4e-6` at most, and the act's column is within `4.6e-7` of the walk
in every row. The last row is the control: a piece that stands still gives no turning, and the three agree. The couplings are made up
(`K = 1.2`, `kappa = 0.3`) and are no point of the record.

## What it does not settle

- **The reaction.** The same coupling passes a lepton into its right-handed partner. That moves a count, and step 5 asks of what stands in the
  two orders that it keep the count. TF3-WALK-2 takes it as a reaction of the travel, as the record takes the decays, and prints the
  other reading beside.
- **That the act's strength belongs to the frame.** Step 5 reads matter at a frame's end with that frame's strength and antimatter at the
  next frame's start with the next one's. With one strength at one instant the two are equal and there is no excess
  (`one_strength_no_matter`). The note takes step 5 as it stands.
- **Sizes.** How much is turned and how much faded is the bath's to say: JOIN-RATE-2's for the fading, the thermal mass for the turning.

## Credit

Fading and energy shift as the two halves of one second-order sum over a bath's memory: F. Bloch (1957), A. G. Redfield (1957), E. B. Davies
(1974). The tau's turning in a hot bath and its place in the density matrix: R. Barbieri, P. Creminelli, A. Strumia and N. Tetradis (2000);
A. Abada, S. Davidson, F.-X. Josse-Michaux, M. Losada and A. Riotto (2006). Repeated meetings with a line of fresh pieces: J. Rau (1963), and
with pieces met twice, F. Ciccarello, S. Lorenzo, V. Giovannetti and G. M. Palma (2022, a review). The two orders are the record's own. The names are from
memory; no search was made for this note.
