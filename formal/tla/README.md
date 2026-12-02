# The frame as a state machine (TLA+)

`Frame.tla` states the frame's schedule: positions in half-cells, five sub-steps of travel and a read
to a frame, three frames to a beat with the long step passing from axis 3 to 1 to 2. TLC checks, over
six frames:

- `LightCone`, `OneCellPerFrame`: nothing is ever more than one cell per frame from its start, along
  any axis.
- `SpeedReached`: the far corner is occupied at every frame edge, so the limit is met.
- `OneReadPerFrame`: one read closes every frame.
- `BeatBalanced`: after a whole beat every axis has had the long step equally often.
- `PhaseShows`: inside a beat the axes differ.
- the word (three `ASSUME`s): one way to choose none or all of the three frames before the read and
  three ways to choose one or two; charges in thirds from `-1` to `+1`; three of `-1/3` make `-1`.

`Frame_plant.cfg` switches the cycling off; TLC must report `BeatBalanced` violated.

The spec tracks where a thing can be, not its amplitude. It establishes the speed limit of the
schedule. The speed of an interacting electron against that limit is a loop integral and is the
subject of `conformance/unify/LORENTZ*_STAKE.md`.

Run: `tools/tla_check.sh` (Java 11 or later; TLC is the pinned tla2tools v1.7.4, checked by SHA-256).
