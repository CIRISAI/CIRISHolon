;; =====================================================================================================
;; 00_memory.wat -- tier S8a, the memory of the splash and its one map.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Kernel S8a is water at the size of a pool: parcels carry it, things float and sink in it, ice breaks, and heat is
;;   counted in whole numbers. This fragment holds the memory that all of it stands in, and the one list of where each
;;   number and each array begins. It also lays down two small tables that never change: how fast a skin hands heat to
;;   water, from a cold skin to a glowing one, and where the parcels of a fresh cell sit.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): every call works on the same arrays and the host reads them, so each
;;   has one place. map8a.mjs holds the same lists for the gate. The gate P1 holds the 922 pages, which never grow.
;;   P2 holds the two lists to each other and to what w_at and w_num give, and sees that no two arrays
;;   share a byte. P3 holds state and picture, P4 what a call changed; no pin holds r, z, s, q, pairs or px2 to pl2.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B2 to B4 (memory, law, records), B5 (lattice), B6 (boil), B7 (books); part 3, item 18.
;; REFEREE. engine/crates/holon-splash-ref/src/state.rs: `Splash` holds the same arrays but px2 to pl2 and look
;;          (`LOOK` of src/wasm.rs), and `Mover`, `Part`, `Shape`, `Tool`, `Hit`, `Pair`, `Blow` and `Books` are the
;;          records below, byte for byte. The tables are `BOIL` of src/heat.rs and the places in `Splash::fill`. The
;;          kernel is written by hand, and it agrees with the referee bit for bit after every call.
;;
;; MEMORY IT OWNS (the addresses are those of the lists below).
;;   All of it: 922 pages of 65,536 bytes. The state's numbers stand from 0x400 on, the arrays where the lists say.
;;   Two tables are written here and by no call. The boil's line is twelve pairs of f32 from 0x700 on: a skin's kelvin
;;   over the boil, and the heat it gives there in multiples of its heat to still water. The places of parcels in a
;;   cell, sixteen bytes each: eight from 0x780 on for a cell of eight, four from 0x800 on for one of four.
;;   The books are ten i64, the first at 0x580: the heat put in with parcels, taken out with them, lost to the air,
;;   given by the tools and brought by things; then the parcels put in, lost at open sides, gone to the sky and let
;;   out, and the blows that broke ice.
;;   Working room, from 0x1d000 up to 0x24000: each fragment says in its own head what it puts there. Nothing there
;;   outlives a call. A cell's index is c = i + nx j + sz k. A face belongs to the cell above it. The margin is two
;;   cells wide on every side: cells 0 and 1 of an axis and its last two.
;;   WebAssembly text can give a number a name, with a global. This kernel does without for its addresses, by choice
;;   (part 3, item 18): each stands in the code as a number, in the offset of a load or store or as a constant.
;;
;; CALLS.     none.
;; CALLED BY. none. The other fragments use its addresses.
;; EXPORTS.   no function. The memory itself goes out under the name memory.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (none of its planted faults is in this fragment).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate's P2 reads the lists below, so each of their lines keeps its form. An address changes here, in map8a.mjs
;;   and wherever it stands in the code, w_at and w_num (90_reads.wat) among them, all at once. nx, ny, nz and sz are
;;   read four at once from 0x450, the pull from 0x490, and w_num counts along all the numbers, so their order stands.
;;   Arrays of one kind lie at even distances, and the code steps by them: 0x4000 bytes from rl to hr, 0x30140 for one
;;   byte a cell, 0xc0140 for four, 0x180140 for eight and from px to pv.
;;   Behind each big array, px and all that follow, 0x140 bytes are free, so a load or store can run past the last
;;   entry: w_drain looks at four parcels from any number on, up to 48 bytes behind px; calls 0, 12 and 16 put a 0 at
;;   the sixteen places of pk behind the last parcel; call 16 goes by sixteen cells along the rows of lc and ln.
;;
;; CONSTANTS. 922 pages: the last array ends at 0x3999780, the pages at 0x39a0000. 0x140 bytes are five cache lines:
;;   each big array starts that much later in its page of 4,096 bytes than the one before, so that they do not push
;;   one another out of the cache. A billion kelvin: the outer points of the boil's line, so that it is level past its
;;   last point on each side.
;; =====================================================================================================

;; the numbers of the state
;;   0x400 i32 n
;;   0x404 i32 nrows
;;   0x408 i32 nblocks
;;   0x40c i32 njv
;;   0x410 i32 nhits
;;   0x414 i32 npairs
;;   0x418 i32 nblows
;;   0x41c i32 nworld
;;   0x420 i32 nice
;;   0x424 i32 nsteam
;;   0x428 i32 hot
;;   0x42c i32 cells
;;   0x430 i32 it
;;   0x434 i32 itv
;;   0x438 f32 res
;;   0x43c f32 vmax
;;   0x440 f64 t
;;   0x448 i32 frame
;;   0x44c u32 rng
;;   0x450 i32 nx
;;   0x454 i32 ny
;;   0x458 i32 nz
;;   0x45c i32 sz
;;   0x460 i32 nc
;;   0x464 i32 closed
;;   0x468 i32 ppc
;;   0x46c f32 v0
;;   0x470 f32 rp
;;   0x474 f32 ici
;;   0x478 f32 icw
;;   0x47c f32 ics
;;   0x480 i32 lm
;;   0x484 i32 lv
;;   0x488 i32 hb
;;   0x48c f32 gs
;;   0x490 f32 pull0
;;   0x494 f32 pull1
;;   0x498 f32 pull2
;;   0x49c f32 pull3
;;   0x4a0 i32 stuffs   S8b: 1 once a parcel of another stuff than water was laid
;;   0x4a4 i32 laws     S8b: 1 where the law asks for the glow, the bounds, or another unit of heat than 256
;; the arrays: address, bytes of an entry, name
;;   0x00004c0   4 law
;;   0x0000580  80 books
;;   0x0000600  32 tools
;;   0x0000900  32 world [nworld]
;;   0x0000c00  32 blows [nblows]
;;   0x0008000 384 mv
;;   0x000e000 272 shapes
;;   0x0010000  80 hits [nhits]
;;   0x001a000  96 pairs [npairs]
;;   0x0024000   1 rl [nr]
;;   0x0028000   1 rr [nr]
;;   0x002c000   1 al [nr]
;;   0x0030000   1 ar [nr]
;;   0x0034000   1 ul [nr]
;;   0x0038000   1 ur [nr]
;;   0x003c000   1 hl [nr]
;;   0x0040000   1 hr [nr]
;;   0x0044000   8 rows [nrows]
;;   0x0064000   4 blocks [nblocks]
;;   0x0094000  16 ji [njv]
;;   0x0114000  32 jv [njv]
;;   0x0214000  16 px [n]
;;   0x0394140  16 pv [n]
;;   0x0514280   4 ph [n]
;;   0x05743c0   4 pt [n]
;;   0x05d4500   1 pk [n]
;;   0x05ec640   1 pl [n]
;;   0x0604780   8 look [looked]
;;   0x06c48c0  16 px2
;;   0x0844a00  16 pv2
;;   0x09c4b40   4 ph2
;;   0x0a24c80   4 pt2
;;   0x0a84dc0   1 pk2
;;   0x0a9cf00   1 pl2
;;   0x0ab5040   1 wn [nc]
;;   0x0ae5180   1 ty [nc]
;;   0x0b152c0   1 lc [nc]
;;   0x0b45400   1 ln [nc]
;;   0x0b75540   2 nm [nc]
;;   0x0bd5680  16 cc [nc]
;;   0x0ed57c0   8 fu [nc]
;;   0x1055900   8 fv [nc]
;;   0x11d5a40   8 fw [nc]
;;   0x1355b80   8 hq [nc]
;;   0x14d5cc0   8 ex [nc]
;;   0x1655e00   4 su [nc]
;;   0x1715f40   4 sv [nc]
;;   0x17d6080   4 sw [nc]
;;   0x18961c0   4 kx [nc]
;;   0x1956300   4 ky [nc]
;;   0x1a16440   4 kz [nc]
;;   0x1ad6580   4 ax [nc]
;;   0x1b966c0   4 ay [nc]
;;   0x1c56800   4 az [nc]
;;   0x1d16940   4 dg [nc]
;;   0x1dd6a80   4 di [nc]
;;   0x1e96bc0   4 p [nc]
;;   0x1f56d00   4 e [nc]
;;   0x2016e40   4 r [nc]
;;   0x20d6f80   4 z [nc]
;;   0x21970c0   4 s [nc]
;;   0x2257200   4 q [nc]
;;   0x2317340   4 ma0 [nc]
;;   0x23d7480   4 ma1 [nc]
;;   0x24975c0   4 ma2 [nc]
;;   0x2557700   4 mb0 [nc]
;;   0x2617840   4 mb1 [nc]
;;   0x26d7980   4 mb2 [nc]
;;   0x2797ac0   4 mc0 [nc]
;;   0x2857c00   4 mc1 [nc]
;;   0x2917d40   4 mc2 [nc]
;;   0x29d7e80   4 du0 [nc]
;;   0x2a97fc0   4 du1 [nc]
;;   0x2b58100   4 du2 [nc]
;;   0x2c18240   4 vu0 [nc]
;;   0x2cd8380   4 vu1 [nc]
;;   0x2d984c0   4 vu2 [nc]
;;   0x2e58600   4 wu [nc]
;;   0x2f18740   4 wv [nc]
;;   0x2fd8880   4 ww [nc]
;;   0x30989c0   4 wc [nc]
;;   0x3158b00   4 gu [nc]
;;   0x3218c40   4 gv [nc]
;;   0x32d8d80   4 gw [nc]
;;   0x3398ec0   4 iu [nc]
;;   0x3459000   4 iv [nc]
;;   0x3519140   4 iw [nc]
;;   0x35d9280   4 ts [nc]
;;   0x36993c0   4 hs [nc]
;;   0x3759500   4 cn [nc]
;;   0x3819640   4 up [nc]
;;   0x38d9780   4 un [nc]
;;   0x39a0000   4 hz [nc]   S8b: the heat for a kelvin of a cell's parcels
;;   0x3a60140   4 ho [nc]   S8b: how many sides of a cell are open to the air
;; a mover (384 bytes): 0 place and hold, 16 speed and one over its mass, 32 spin and mass, 48 turn, 64 the turn as rows,
;;   112 one over its inertia, 160 inertia of its own axes and scale, 176 skin (0), soft skin (8), one over scale (12), 192 bounce,
;;   196 friction, 200 heat for a kelvin, 204 to still air, 208 heat (i64), 216 heat for steam (i64), 224 on, 228 held, 232 shape,
;;   236 root, 240 parcels, 244 anchor, 248 wet, 252 fizz, 256 push, 272 turning, 288 skin's votes (4 i32), 304 this step's turn as
;;   rows and the new place, 368 this step's turn
;; a part or a still solid (32): 0 a, 12 kind, 16 b, 28 r. a shape (272): 0 how many parts, 16 the parts
;; a tool (32): 0 place, 12 reach, 16 heat, 20 lo, 24 hi, 28 name. a blow (32): 0 place, 12 energy, 16 piece, 20 by, 24 reach, 28 seeds
;; a meeting (80): 0 spot and gap, 16 way, 32 friction's push, 48 push, 52 speed it came with, 56 bounce, 60 friction, 64 a, 68 b, 72 nothing
;; a pair (96): 0 way and gap, 16 four corners and how far out each is, 80 a, 84 b, 88 nothing
;; the law's numbers from 0x4c0, four bytes each, in the order of the referee's `state::law`
;; 0x1d000 to 0x24000 is working room: nothing there outlives a call

(memory (export "memory") 948)
;; the boil's table: over the boil, times still water
(data (i32.const 0x700) "\28\6b\6e\ce\00\00\c0\40\00\00\02\c3\00\00\c0\40\00\00\c8\c2\00\00\80\3f\00\00\00\00\00\00\80\3f\00\00\20\41\00\00\20\40\00\00\f0\41\00\00\00\41\00\00\a0\42\00\00\40\40\00\00\20\43\66\66\e6\3e\00\00\c8\43\cd\cc\cc\3e\00\00\61\44\00\00\00\3f\00\00\c8\44\cd\cc\4c\3f\28\6b\6e\4e\cd\cc\4c\3f")
;; the places of parcels in a cell: eight, then four
(data (i32.const 0x780) "\00\00\80\3e\00\00\80\3e\00\00\80\3e\00\00\00\00\00\00\40\3f\00\00\80\3e\00\00\80\3e\00\00\00\00\00\00\80\3e\00\00\40\3f\00\00\80\3e\00\00\00\00\00\00\40\3f\00\00\40\3f\00\00\80\3e\00\00\00\00\00\00\80\3e\00\00\80\3e\00\00\40\3f\00\00\00\00\00\00\40\3f\00\00\80\3e\00\00\40\3f\00\00\00\00\00\00\80\3e\00\00\40\3f\00\00\40\3f\00\00\00\00\00\00\40\3f\00\00\40\3f\00\00\40\3f\00\00\00\00\00\00\80\3e\00\00\80\3e\00\00\80\3e\00\00\00\00\00\00\40\3f\00\00\40\3f\00\00\80\3e\00\00\00\00\00\00\40\3f\00\00\80\3e\00\00\40\3f\00\00\00\00\00\00\80\3e\00\00\40\3f\00\00\40\3f\00\00\00\00")
