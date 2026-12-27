
### `Mean.lean`

| name | in plain words |
|---|---|
| `weight` (definition) | The weight of a place at `l` along the road. `b` is one over `kT`. |
| `total` (definition) | The sum of the weights, each times `f`. |
| `mean` (definition) | The mean of `f` at `l`. |
| `free` (definition) | The free energy at `l`. |
| `scatter` (definition) | The scatter of `D` at `l`: its mean square about its mean. |
| `weight_pos` | A place's weight is over 0. |
| `total_pos` | Over a set that is not empty the weights sum to more than 0. |
| `weight_slope` | A weight's slope along the road: `−β` times the weight times `D` at its place. |
| `total_slope` | The slope of a weighted sum of `f`: `−β` times the weighted sum of `f` times `D`. |
| `free_slope` | **The free energy's slope along the road is the mean of `D` there.** |
| `any_slope` | A mean's own slope: `−β` times how `f` and `D` go together. |
| `mean_add` | The mean of a sum is the sum of the means. |
| `mean_mul` | A factor that is alike at every place comes out of the mean. |
| `mean_const` | The mean of what is alike at every place is that one value. |
| `mean_mono` | A mean keeps order: what is smaller at every place has the smaller mean. |
| `scatter_eq` | The scatter by the mean square. |
| `scatter_nonneg` | The scatter is never under 0. |
| `mean_slope` | **The mean of `D` falls along the road by `β` times its scatter.** |
| `mean_falls` | The mean of `D` never rises along the road. |
| `slope_is_mean` | Between two places of the road the free energy's slope is `D`'s mean at one place between them. |
| `free_concave` | **The free energy bends down along the whole road.** |
| `between` | What the motion adds over the whole road is `D`'s mean at one place strictly inside it. |
| `le_start` | **The start of the road reads too much**, or enough. |
| `end_le` | **The end of the road reads too little**, or enough. |
| `mean_miss_ends` | The mean of the two ends misses by no more than half of what lies between them. This needs no word on `D`. |
| `columns_miss` | **The mean of the two columns falls short.** One column holds nothing of the motion, the other the start's whole reading. Their mean misses the truth by at least what the end reads past half of the start's reading. |
| `grows` | What starts at 0 and never falls stays over 0. |
| `lean` (definition) | The third moment of `D` about its mean. |
| `lean_eq` | The third moment by the means of `D`, of its square and of its cube. |
| `scatter_slope` | The scatter's own slope is `−β` times the third moment. |
| `mean_mem` | Where `D` lies between `lo` and `hi` at every place, so does its mean. |
| `scatter_le` | The scatter of what lies between `lo` and `hi` is at most a quarter of the square of their distance. |
| `lean_le` | The third moment of what lies between `lo` and `hi` is within a quarter of the cube of their distance, on either side of 0. |
| `start_miss` | **One end alone**: the start's reading is over the truth by no more than `β·w²/8`. |
| `mean_miss` | **The mean of the two ends misses by no more than `β²·w³/48`.** |
| `middle_miss` | **One look at the middle of the road misses by no more than `β²·w³/96`.** |
| `fourth_mean` | `c` and `q` are the squared widths of the classical and of the counted spring, `r` the fourth power's strength. To first order in `r` the motion adds `3r(q² − c²)` past the spring's own count. The count at the classical width reads `6rc(q − c)`, at the counted width `6rq(q − c)`. **Their mean is the truth**, whatever the frequency and the temperature. |
| `wider` (definition) | What the count adds to a spring's width, over the classical width, at `h = hν/2kT`. `Count.lean` has it as `energy h - 1`. |
| `wider_slope` | The slope of `wider`: how the kinetic energy answers a change of the spring. |
| `gathered` | **Why the mean, and why a half.** Along the road a spring's width grows as `wider`, and a change of the spring weighs as the slope of `wider`. The product, summed along the road, is half the square of `wider`: half of what the end of the road reads, at every `h`. |
| `gathered_all` | **The mean for motions that answer one another.** `W i` is how much the count has widened motion `i` along the road, and `x i j` how a width of `i` moves the springs of `j`. A change of one answers a change of the other alike, so `x` is symmetric. Then the whole gathered along the road is half of what its end reads, for any number of motions. |
| `step_rings` | **A step's own ring.** Places that swing as `cos (n q)`, `q` the angle a step, are what a walk of steps makes of a spring whose own angle a step is `2 sin (q/2)`, and not `q`. The ear that takes `q` for the spring reads it too stiff. |
| `heard_high` | The ear is never under: the spring's own angle a step is at most the heard one. |

### `Spread.lean`

| name | in plain words |
|---|---|
| `spring` (definition) | A spring's energy at the place `x`: `k x²/2`. |
| `sides` (definition) | The mean of the two sides of the place `x`, laid off by `s`: `f` at `x + s` and at `x − s`, half each. |
| `spring_sides` | **The mean of a spring's two sides is the spring, raised by `k s²/2` at every place.** |
| `spring_push` | **The mean of the two pushes on a spring's walker is the push at its own place.** The spread walk moves a spring's walker as the classical walk does. |
| `springs_sides` | Any number of springs that answer one another, as one form `B`: the mean of the two sides is the form at the place and the form at the lay-off, with no term that joins the two. |
| `springs_push` | The mean of the two pushes of such springs is the push at the place, whatever the lay-off. |
| `laid_width` | **Laid off, the walker is wider by `s²`**: the mean square of its two places is its own square and `s²`. |
| `counted_width` | **The lay-off that makes a spring exact.** `c` is the squared width of a spring's classical walker, `kT` over the spring. Laid off by the count's own width, `s² = c · wider h`, it has the counted spring's squared width, `c · h coth h`, at every `h = hν/2kT`. |
| `gauss` (definition) | The Gaussian of mean 0 and variance `s²`, Mathlib's `gaussianReal`. At `s = 0` it is the whole weight at 0. |
| `bell_integrable` | A power times the bell `exp (−b y²)` has a finite sum over the whole line. |
| `bell_step` | The bell's own rule, by parts: `n + 1` times its sum with `yⁿ` is `2b` times its sum with `yⁿ⁺²`. |
| `bell_first` | The bell's sum with the first power is 0. |
| `var_ne` | A width that is not 0 has a variance that is not 0. |
| `density` | Mathlib's density of the Gaussian of mean 0 and variance `s²` is the bell `exp (−y²/2s²)` over `√(2π s²)`. Here it stands as a factor of `z`. |
| `gauss_density` | Mathlib's Gaussian of a width that is not 0 is the whole line weighed by its density. |
| `gauss_bell` | Under the Gaussian of a width that is not 0 a mean is the bell's sum, over `√(2π s²)`. |
| `gauss_zero` | The Gaussian of width 0 is the whole weight at 0. |
| `gauss_integrable` | Every power has a finite mean under the Gaussian. |
| `gauss_step` | **The Gaussian's own rule.** Its mean of `yⁿ⁺²` is `(n + 1) s²` times its mean of `yⁿ`, at every width. |
| `gauss_zeroth` | The Gaussian's whole weight is 1. |
| `gauss_first` | The Gaussian's mean of `y` is 0. |
| `gauss_second` | The Gaussian's mean of `y²` is `s²`. |
| `gauss_third` | The Gaussian's mean of `y³` is 0. |
| `gauss_fourth` | **The Gaussian's mean of `y⁴` is `3 s⁴`.** |
| `gauss_fifth` | The Gaussian's mean of `y⁵` is 0. |
| `gauss_sixth` | The Gaussian's mean of `y⁶` is `15 s⁶`. |
| `three` (definition) | The mean of `f` over three lay-offs from the place `x`: `−√3 s`, `0` and `√3 s`, with the weights `1/6`, `2/3` and `1/6`. |
| `root_three` | The square of `√3` is 3. |
| `coin_gauss` | **A coin's two lay-offs hold the Gaussian's means through the third power.** |
| `coin_fourth` | **The coin's mean of the fourth power is `s⁴`.** |
| `coin_short` | The coin is `2 s⁴` short of the Gaussian's mean of the fourth power. |
| `two_fourth` | A draw of two values `a` and `b` with the weights `p` and `q`. Where the weights sum to 1, the means of `y` and of `y³` are 0 and the mean of `y²` is `s²`, the mean of `y⁴` is `s⁴`. |
| `two_values` | **At least three values.** No draw of two values holds the Gaussian's means through the fourth power, whatever the two values and their weights are. |
| `three_gauss` | **Three lay-offs hold the Gaussian's means through the fifth power.** |
| `three_sixth` | The three lay-offs' mean of the sixth power is `9 s⁶`. The Gaussian's is `15 s⁶` (`gauss_sixth`). |
| `coin_law` | A law about the walker's place as a sum of powers of the lay-off, `c n` the strength of the `n`-th. **Through the third power a coin reads the Gaussian's mean of the law.** |
| `three_law` | **Through the fifth power three values read the Gaussian's mean of the law.** |
| `spring_three` | Three values raise a spring as its two sides do: by `k s²/2` at every place. |
| `spring_three_push` | The mean of the three pushes on a spring's walker is the push at its own place. Three values keep the spring exact. |
| `root_add_le` | The root of a sum is at most the sum of the roots. |
| `root_add_lt` | **The root of a sum is less than the sum of the roots**, where both are over 0. |
| `root_sum_le` | The same for any number of terms, none under 0. |
| `word` (definition) | The zero-point word of a spring `k` on a mass `m`, in units of `ħ`: half of the spring's frequency, `√(k/m)/2`. |
| `word_add_lt` | **The word of two summed springs is less than the sum of their words.** |
| `word_equal` | **`n` equal springs: the word of their sum is `√n` words**, and not `n`. |
| `word_four` | Four equal neighbours give twice one neighbour's word, and not four times. |
| `word_sum_lt` | **A molecule with two neighbours or more, each giving a spring over 0: the word of its summed springs is less than the sum of its pairs' words.** |
| `no_table` | **At least three waters: no table of pairs holds the word.** Where two neighbours each give a spring over 0, no table of one number a neighbour sums to the word of every set of neighbours. The word is read on three waters or more. |
| `climbs` | What starts at 0 and climbs after it lies over 0 after it. `Mean.grows` has it with "never falls". |
| `sinh_lt_mul_cosh` | `sinh h` lies under `h cosh h`. `Count.sinh_le_mul_cosh` has it with "never passes". |
| `bend_second` | A step of `bend_first`: its slope lies over 0. |
| `bend_first` | `2 sinh² h` lies under `h sinh h cosh h + h²`. |
| `mul_cosh_le` | `h cosh h` never passes `(1 + h²/3) sinh h`. |
| `wider_le` | What the count adds to a spring's width never passes its first order, `h²/3`. |
| `bend_grows` | Twice the count's free energy, less what the count adds to the width, grows with `h`. |
| `wider_lt_free` | **What the count adds to a spring's width lies under twice the count's free energy**, at every `h`. The free energy's slope is that width over `h` (`Count.free_slope`), so the free energy grows more slowly than `h²`. |
| `ratio_falls` | **The count's free energy over the spring falls as the spring grows.** `h` is `hν/2kT`. `ν²` goes as the spring, so `h²` does. |
| `count_add_lt` | **At every frequency and temperature the count's free energy of two summed springs is less than the sum of the two free energies.** Summed springs sum their `h²`. |
| `count_add_le` | The count's free energy of two summed springs never passes the sum of the two, a spring of 0 let in. |
| `count_sum_le` | The same for any number of neighbours. |
| `count_sum_lt` | **At every frequency and temperature, a molecule with two neighbours or more, each giving a spring over 0: the count's free energy of its summed springs is less than the sum of its pairs' free energies.** |
| `count_no_table` | **At least three waters, at every temperature.** `h n` is the `hν/2kT` of neighbour `n`'s spring alone. Where two neighbours each give a spring over 0, no table of one number a neighbour sums to the count's free energy of every set of neighbours. |
| `free_stiff` | **For a stiff turning the count's free energy goes as the root of the spring.** It is `h`, the zero-point word in `kT`, less `ln 2h`, with `ln (1 − exp (−2h))` added. That last part dies as `h` grows. |
| `free_lt_stiff` | The count's free energy lies under `h − ln 2h`: the zero-point word in `kT` less the classical walk's own free energy. |
| `ring_three` | **A ring is a ring from three copies on.** In a ring of `n` copies the copy after a copy and the copy before it are two copies exactly when `n` is at least 3. With fewer the ring is one copy or one pair. |
