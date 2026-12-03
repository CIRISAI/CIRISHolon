------------------------------- MODULE Frame -------------------------------
(* The frame's schedule, as a state machine. Positions are in HALF-cells.    *)
(* A cell is two half-cells. A frame is five sub-steps of travel and a read. *)
(* A beat is three frames, the long step passing from axis 3 to 1 to 2.      *)
(* This models WHERE a thing can be (its support), not its amplitude, and    *)
(* says nothing about the speed of an interacting particle.                  *)
EXTENDS Integers, FiniteSets
CONSTANTS MaxFrames,
          Cycle      \* TRUE: the long step passes from axis to axis. FALSE is the planted break.
VARIABLES supp,    \* the sites a thing started at the origin can occupy
          sub,     \* next sub-step of the frame, 1..5; 6 means "read now"
          frame,   \* frames completed
          moved,   \* half-cells of travel allowed so far, per axis
          longs,   \* long steps taken so far, per axis
          reads    \* reads completed

Axes == 1..3
Order(f) == IF ~Cycle THEN <<1, 2, 3>>
            ELSE CASE f % 3 = 0 -> <<1, 2, 3>>
                   [] f % 3 = 1 -> <<2, 3, 1>>
                   [] f % 3 = 2 -> <<3, 1, 2>>
AxisOf(f, j) == LET o == Order(f) IN <<o[1], o[2], o[3], o[2], o[1]>>[j]
SizeOf(j)    == <<1, 1, 2, 1, 1>>[j]          \* short, short, long, short, short
Shift(S, a, n) == {[p EXCEPT ![a] = @ + n] : p \in S} \cup {[p EXCEPT ![a] = @ - n] : p \in S}
Abs(x) == IF x < 0 THEN -x ELSE x

Init == /\ supp = {<<0, 0, 0>>}
        /\ sub = 1 /\ frame = 0 /\ reads = 0
        /\ moved = [a \in Axes |-> 0] /\ longs = [a \in Axes |-> 0]

Travel == /\ sub <= 5 /\ frame < MaxFrames
          /\ LET a == AxisOf(frame, sub) n == SizeOf(sub) IN
               /\ supp'  = Shift(supp, a, n)
               /\ moved' = [moved EXCEPT ![a] = @ + n]
               /\ longs' = [longs EXCEPT ![a] = @ + (IF n = 2 THEN 1 ELSE 0)]
          /\ sub' = sub + 1
          /\ UNCHANGED <<frame, reads>>

Read == /\ sub = 6
        /\ sub' = 1 /\ frame' = frame + 1 /\ reads' = reads + 1
        /\ UNCHANGED <<supp, moved, longs>>

Next == Travel \/ Read
Spec == Init /\ [][Next]_<<supp, sub, frame, moved, longs, reads>>

(* ---- what the schedule guarantees ---------------------------------------- *)
FrameEdge == sub = 1
BeatEdge  == sub = 1 /\ frame % 3 = 0

\* Nothing outruns light: never more than one cell per frame along any axis.
LightCone == \A p \in supp : \A a \in Axes : Abs(p[a]) <= moved[a]
OneCellPerFrame == FrameEdge => \A a \in Axes : moved[a] = 2 * frame
\* Light's speed is reached, along every axis and along the diagonal.
SpeedReached == FrameEdge => <<2 * frame, 2 * frame, 2 * frame>> \in supp
\* One read closes every frame.
OneReadPerFrame == FrameEdge => reads = frame
\* After a whole beat every axis has had the long step equally often.
BeatBalanced == BeatEdge => \A a \in Axes : longs[a] = frame \div 3
\* Inside a beat the axes are NOT alike: that difference is the phase.
PhaseShows == (FrameEdge /\ frame % 3 = 1) => longs[3] = longs[1] + 1

(* ---- the word: when in the beat a thing is read --------------------------- *)
Words == [before : SUBSET Axes, beat : {0, 1}]      \* 3 step bits + the beat bit
K(w)  == Cardinality(w.before)
Q3(w) == 3 * w.beat - K(w)                          \* charge in thirds: Q = b - k/3
Count(k) == Cardinality({w \in Words : w.beat = 0 /\ K(w) = k})
ASSUME Count(0) = 1 /\ Count(1) = 3 /\ Count(2) = 3 /\ Count(3) = 1
ASSUME {Q3(w) : w \in Words} = {-3, -2, -1, 0, 1, 2, 3}
\* One of each colour: the three words read after one frame carry a whole charge.
OneEach(k, b) == {w \in Words : w.beat = b /\ K(w) = k}
ASSUME \A w \in OneEach(1, 0) : 3 * Q3(w) = -3      \* three quarks of -1/3 make -1
=============================================================================
