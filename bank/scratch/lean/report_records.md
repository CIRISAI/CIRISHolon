
In `study/forward/kernel.tiers_up/make_records.mjs` the first of the four reads as follows, after the model at
`motion.bounds`; the other three are alike, with the words above. The tier's name stands where `TIER` does.

```js
  const meanLean = path.join(ROOT, "lean/CIRISHolon/Mean.lean");
  if (fs.existsSync(meanLean)) statement("TIER.mean", { found: since(meanLean, TODAY), kind: "proof",
    about: "lean/CIRISHolon/Mean.lean free_slope, free_concave, le_start, end_le, mean_miss, middle_miss, fourth_mean, gathered",
    says: "Along the road from the classical walk to the counted one the free energy's slope is the mean of what the count adds, " +
      "and the free energy bends down. The start of the road reads too much and the end too little. The mean of the two ends " +
      "misses by no more than β²·w³/48, and one look at the middle by no more than β²·w³/96.",
    when: "The places are a finite set weighed by exp(−β(V + l·D)). The three bounds with w hold where D lies within a width w " +
      "at every place. The theorem says nothing of the D a liquid's walk reads.",
    grounds: [file("proof", meanLean, "free_slope, free_concave, le_start, end_le, mean_miss_ends, columns_miss, start_miss, " +
      "mean_miss, middle_miss, fourth_mean, gathered and gathered_all, with no sorry; the axioms are propext, Classical.choice " +
      "and Quot.sound")],
    wrong_if: "The Lean compiler refuses the file, or #print axioms names one past the standard three.",
    native: { id: "mean_miss", label: "CIRISHolon.Mean" } });
```
