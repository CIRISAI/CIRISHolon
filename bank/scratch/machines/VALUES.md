# Lines of other values (machines 16 to 21): what holds of the kernel's water

27 December 2026, from the leading session. Read `COMMON.md` beside this file first. Then read `briefs/SPREAD.md`
(tier S5g), then `SPREADK2.md` and `BATHS.md` beside this file, then your line's part below.

## Why
The research lead's words on 27 December: "if it is within noise we may be ready to call it good enough and test
some other values to see what holds right?" Law 7's liquid in a bath of 300 K reads 0.9982 ± 0.0007 g/cm3 under
the spread walk and 1.0091 ± 0.0009 g/cm3 under the classical walk (machine 13, `water_runs/spread/REPORT_B.md` on
`claude/water-runs-13`). These lines read other values of the same water by the same two walks. The leading
session sets real water beside them when a line's table is final. No line does, and no line looks a real value up.

## What every line knows about the baths
- The second edition's spread walk reads the published ice 0.5% light at a step of 5 fs: 0.9252 g/cm3 at a side of
  22.0 Å against 0.9302 ± 0.0006 g/cm3 by the trial host at the same step. At 2.5 fs it reads 0.9281 g/cm3.
  `BATHS.md` holds the finding. Machine 15 builds the edition whose baths draw their own noise in the middle of
  the move, as the trial host's do.
- The classical mode is not touched. A classical walk on the second edition stands.
- A line does not wait. It walks its classical walks first, then its spread walks on the second edition, and marks
  each such row "second edition, factor baths". Its tree holds that edition:
  sha256 `78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496`.
- The leading session names the new edition by message: its sha256 and its commit on `claude/water-runs-15`. The
  line takes the files as `SPREADK2.md` says to take files, walks its spread walks again for the same length, and
  tells both rows side by side. The difference of the two rows is a reading too: say it with its error.

## What every walk has
As machine 13's B2 and B3: 600 molecules of law 7, a step of 5 fs, coins (`--kind 1`), each molecule's own widths
(`--widths own`), four baths held over 1 ps. Four slabs a bath, with hot starts of 10, 11, 12 and 13 ps and seeds
1001 to 1004, four walks at once, each under `nice -n 19`.

    node walk5g.mjs NAME KELVIN PS HOT --mode classical|spread --kind 1 --widths own --seed N --out DIR

- A walk's second half is read. `node walk5g.mjs read --from PS --out DIR` pools a group.
- At rest is: the two halves of the part read agree in density within two joint errors, and the potential's slope
  over the part read is within two of its errors of zero. A row says whether its walks are at rest. Where they are
  not, the four walks are walked again twice as long and both rows are told.
- The bar, written here before any walk: the density's error over the four slabs is at most 0.0010 g/cm3.
- A row tells: the bath, the mode, the module's sha256, the ps left out and read, the density, the potential,
  `V_s − V`, the potential's slope, the four heats, the places' temperature and the mean own widths, each with its
  error over the four slabs.
- The first thing a line does is machine 13's B1: `node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5`
  runs to its end in a few seconds. Then it times one walk of 600 molecules for 2 ps and says the cost.

## The lines
### cold 260, cold 270, cold 280, cold 290 (machines 16, 17, 18, 19)
The liquid in a bath of the line's temperature: 260, 270, 280 or 290 K. The classical walk, then the spread walk.
A walk is 300 ps at 260 and 270 K and 200 ps at 280 and 290 K. The question the four rows answer with machine 13's
300 K: where the liquid's density is largest, under each walk. So the density's error matters more than speed.
A slab that starts 500 K hot and stands 1 ps at a cold bath holds the hot liquid's structure for a long while. The
row tells the density of each quarter of the walk, so a slow fall or rise is seen.

### warm (machine 20)
1. The liquid in baths of 320, 340 and 360 K, classical then spread, 100 ps a walk.
2. The liquid's face at 300 K, classical then spread, 200 ps a walk. A slab has two faces, and the pull of a face is
   read from the push on the slab's sides. The host's `pushOf` forms that push for an ice, from twins strained by
   0.002 either way. The line forms it for the liquid in a host of its own beside its report (a copy of
   `walk5g.mjs` that imports the tier's modules; no file of the tier is changed), at every line of 2.5 ps.
   The pull of a face is `−P t / 2`, with `P` the push on the sides and `t` the slab's own thickness: its molecules
   times a molecule's volume at the slab's inner density, over its area. 1 MPa Å is 0.1 mN/m.
   The bar, written here: the pull's error over the four slabs is at most 3 mN/m.

### shape (machine 21)
1. Where the molecules sit. A host of the line's own reads the oxygens and hydrogens of the liquid at 300 K and
   forms the three counts of neighbours at a distance, between molecules only: oxygen to oxygen, oxygen to
   hydrogen, hydrogen to hydrogen. Bins of 0.02 Å to 6 Å. Under the spread walk the places are the two sides',
   as the walk lays them (`g_side(1, 1)` and `g_side(-1, 1)`, read as `pushOf` reads them): a molecule's quantum
   place is its side, not its middle. Tell the middles' counts beside them. Under the classical walk the places are
   the molecules' own. A slab has faces: a count is divided by the slab's own density at each neighbour's height,
   and the molecules counted from lie in the slab's middle third. Frames every 0.25 ps over the part read.
   Coins and three values (`--kind 2`) both, since a coin's place has two values and a pair's distance feels it.
   The row tells, for each count and each walk: the first peak's place and height, the first low's place and
   depth, the neighbours inside the first low, the second peak's place and height.
   The bars, written here: a first peak's height has an error of at most 0.03 and its place of at most 0.01 Å.
2. The same three counts for law 7's ice at 240 K, at the side where nothing pushes on it (machine 13's B4).
3. Law 7's ice across temperature: 200, 220 and 260 K, classical and spread, two sides each and 50 ps read, as B4
   walks 240 K. The row tells the side and the density where nothing pushes, and the potential there.
4. A difference to place. Law 7's classical ice at 240 K rests at 0.9349 ± 0.0003 g/cm3 by this host's classical
   mode (B4). The brief names 0.927 ± 0.001 g/cm3 by S5s's bath. Walk the same ice by S5s's own bath
   (`grow5s.mjs`), read it by the same cells, and say which of the two differs: the bath, the side at rest or
   the reading.

## Reports and messages
- `engine/kernel/water_runs/values/<line>/REPORT.md`, with the rows, the commands as run, and what is not done.
  The walks' lines beside it. Push after every row.
- A message to the leading session (`session_01QhnFA8vgfGMmhr6W3U6Na1`) when the classical rows stand, when the
  spread rows stand, and when the rows on the new edition stand. Each message carries the rows' numbers.

## Not these lines'
The register, `CAMPAIGNS.md`, the CI block, the Study statements, any file of a tier, any word on real water.
