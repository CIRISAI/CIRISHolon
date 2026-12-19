# Science time-reflection paper, read against DRIFT2_STAKE.md sections 17 and 18

Read 2026-12-06. Read only; no account, no sign-in.

## 1. Citation and what was read

Segal, O.; Konforty, N.; Schiller, O.; Tolchin, M. J.; Yasniger, T.; Birk, M.; Palatnik, A.; Saha, S.; Sidorenko, P.; Maria, J.-P.; Plotnik, Y.; Segev, M. "About time: Observation of time reflection at optical frequencies." *Science* (2026), article eaek6411, published online 2026-12-03, DOI 10.1126/science.aek6411. Crossref gives no volume, issue or page numbers yet (First Release).

Open preprint: arXiv:2605.15632v1 (2026-05-15), "About Time: Observation of Time-Reflection at Optical Frequencies", same twelve authors, 18 pages.

What I read:
- **Read in full:** the arXiv v1 main text, including Figs 1 to 5 and their captions. Fig 3a and Fig 4 are raster images, which I digitised from the embedded images (pixel calibration against the axis ticks).
- **Abstract only:** the *Science* version (Crossref record). Its abstract is a shortened version of the arXiv abstract. I did not read the *Science* full text: www.science.org returned HTTP 403. **Page and figure numbers below are arXiv v1's**, and the published version may differ.
- **Supplement: not read.** In arXiv v1, ref. [45] is a placeholder ("See Supplemental Material at [URL]"), and v1 has no ancillary files. Supplement sections S1 (index profile), S2 (polarisation calculation), S4 (exponential law) and S5 are cited and unread.

## 2. Stake figures against the paper

| Stake figure (news report) | Paper (arXiv v1) | Verdict |
|---|---|---|
| Film of In-doped CdO, 3 um thick | "3 um thick layer of indium-doped CdO, with ENZ point around 4.3 um wavelength, deposited on sapphire" (p.5). Repeated "(3 um)" (p.11). No error given. | MATCH |
| Infrared probe, optical period 13 fs | "A single oscillation of the EM field of the probe is of 13fs duration" (p.5). Probe at 4 um mean wavelength, 120 fs FWHM, 0.5 uJ (p.5; Fig 1 caption p.6). | MATCH. The probe pulse is 120 fs long, about 9 periods. |
| Pump flash 8 fs | Modulator "8fs FWHM carrying 0.5mJ", at 0.8 um, compressed in a hollow-core fibre (p.5) | MATCH (8 fs is the FWHM) |
| Index change > 0.6 | "the index variation is negative and of magnitude exceeding 0.6" (p.6). "Delta n ≈ −0.65" (Fig 1 caption, p.6). Fig 3a plateau at abs(Delta n) = 0.65, "calculated heuristically from the FROG reconstruction" (p.10). No error given. | MATCH in magnitude. **The sign is negative: the index falls.** The stake does not carry the sign; see section 5. |
| In about 7 fs | The paper never writes "7 fs". It gives: "within ~60% of the probe cycle (see section S1)" (p.5), which is about 7.8 fs; "within nearly half a cycle of the probe" (Fig 1 caption, p.6), about 6.5 fs; "within a time-window shorter than 8fs" and "within less than 8fs" (p.8). My digitisation of Fig 3a: 10–90 % rise 6.6 fs (0 to 0.65 levels) or 7.0 fs (curve min to max); 20–80 % rise 4.2 fs; 50 % point at t = −2.45 fs. | DIFFERS in form: "7 fs" is a reading, not a figure the paper gives. The paper's own numbers are 6.5 to 8 fs, with no stated convention. The Fig 3a 10–90 % rise is about 7 fs (my digitisation). |
| Everywhere in the film at once | Not stated. The paper says: "To maximize the spatial homogeneity ... we expand the modulator beam on the sample to ~2mm spot size", against about 0.1 mm for the probe (p.6). That is transverse uniformity only. It says nothing about uniformity through the thickness, the modulator's own transit time, or the pump's geometry relative to the probe. | NOT IN PAPER (main text). Transverse homogeneity is engineered; depth is not discussed. |
| Reflected power about 1e-7 | "the intensity of the time-reflection in our experiment is ~10^-7 times weaker than our incident probe intensity" (p.11). Fig 3c: peak I_TR/I_0 ≈ 1.7e-7 at zero delay, with noise of about ±0.3e-7 seen in the without-modulator points. The paper attributes the small value to the thin sample and to "only a fraction of the probe pulse is within the sample during the index variation" (p.11). | MATCH. This is a ratio to the incident probe intensity, not to the wave inside the film at the switch. |
| Retraces its path | "it retraces the probe trajectory" (p.7). The probe is launched at a slight angle. Fresnel reflections go to the mirror angle and miss the InSb detector (p.7; Fig 1). | MATCH |
| Signal vanishes when the flash is stretched by a few fs | Fig 4 (p.11), my digitisation, arbitrary units, no error bars: FWHM 8.0 fs → 3.88; 10.0 → 1.62; 11.5 → 1.07; 13.8 → 0.26; 20.6 → −0.23; 37.0 → 0.08. Normalised: 1, 0.42, 0.28, 0.07, ~0, ~0. Text: "we stretch the modulator pulse from 8fs to 40fs and observe the exponential relation" (p.11). | MATCH in substance. Stretching by about 6 fs (to 13.8 fs, about one probe period) leaves 7 % of the signal. The paper's word is "exponential", not "vanishes". |
| Five fingerprints: path, field rotation direction, timing, weakening as the change is slowed, colour | "Combining the 5 different features": propagation direction, polarisation, "the time-window of its appearance", "the exponential scaling with the duration of the index variation", "the frequency shift" (p.12). | MATCH. "Rotation direction" needs care; see sections 3 and 5. |

## 3. What section 17's dictionary and bench list need, and what the paper gives

- **Background index n: NOT IN PAPER** (main text). The paper gives only the ENZ point (4.3 um), the probe wavelength (4 um) and Delta n ≈ −0.65. Because the probe sits just on the short-wavelength side of the ENZ point, n should be small, but no value is printed. Fig 3d shows the Fresnel reflection rising to about 21 times R_0. Fig 3e shows the transmission falling to about 0 within about 100 fs and staying there. So after the switch the film is strongly reflecting and/or absorbing at the probe wavelength (p.10).
- **Dispersion and loss: NOT IN PAPER** as numbers. The paper says the index change "is especially pronounced near the ENZ wavelength" (p.8), so it is strongly dispersive by construction. Loss is shown only indirectly, by the transmission falling to near zero (Fig 3e). Relaxation takes picoseconds, by recombination across the bandgap (p.8).
- **Rise-time convention:**
  - The modulator duration is the FWHM, from FROG.
  - The index profile in Fig 3a is "calculated heuristically from the FROG reconstruction" (S1, unread), not measured.
  - The mechanism is two-photon absorption, and the index change follows "the modulator pulse instantaneously" (p.5). So the shape is the running integral of I(t)^2, an ERF-like step. That shape is my inference from the paper's statements.
  - On that model, my arithmetic for a Gaussian 8 fs FWHM pulse gives a 10–90 % rise of 6.2 fs, close to the 6.6–7.0 fs I digitised from Fig 3a.
  - The stake's "7/13 = 0.54" is therefore closest to a 10–90 % reading of an ERF-like shape. The LIN and SIN2 conversions do not apply.
- **Reflection against rise time, with data:** only Fig 4. It has six points against modulator FWHM, not against rise time. Values are in section 2. There are no error bars, no fit, and no stated fit law beyond "exponential" (S4, unread). Converting with the ERF model above (10–90 ≈ 0.77 × FWHM; my assumption, which also assumes the stretched pulses stay Gaussian with no chirp, and the paper does not say) gives x = rise/T ≈ 0.47, 0.59, 0.68, 0.82, 1.22, 2.19. Only the first four points are above noise. **There is no curve against probe period** (one probe wavelength only) and **no curve against Delta n.**
- **Polarisation and helicity:**
  - A circularly polarised probe is made with a quarter-wave plate. The time reflection keeps "the handedness of the circular polarization state in the lab frame", while Fresnel reflection flips it (p.7; calculation in S2, unread).
  - The Fig 2a caption says the time reflection travels counter to the probe "while maintaining the same circular polarization (reversed propagation direction and reversed rotating arrow)".
  - Read with that caption, the preserved quantity is helicity (spin relative to the propagation direction), and the rotation about a fixed lab axis reverses. My own check from k-conservation agrees: the reflected wave goes as e^{i(kz+w't)} with the same polarisation vector, so at fixed z its rotation sense reverses.
  - Only one handedness is reported as a pass/fail isolation through a polariser. No polarisation ratio is given.
- **Frequency shift:** measured with a band-pass filter, not a spectrum. The filter is centred at 3.25 um with a 0.5 um window, and it cuts more than 97 % of the probe but only about a factor 2 of the time reflection (p.11; Fig 5). The time reflection is "strongly blue-shifted" because the index decreases (p.12). No centre frequency or shift value is given; the spectrometer is "not sensitive enough".
- **Uniformity:** transverse only (2 mm pump spot over a 0.1 mm probe, p.6). Not discussed in depth, so NOT IN PAPER.
- **Time window:** the time reflection is seen only for delays in [−100, 100] fs. The persisting index change after the switch gives none (p.8–10; Fig 3c).

## 4. Is the switch described as a local change of the wave's speed?

No. The paper never speaks of the wave's speed. It describes a change of the material's refractive index, made by carrier excitation in the pumped film: "changing the plasma frequency and leading to a negative change in the refractive index" (p.8). The theory it invokes is a time interface in a homogeneous medium that conserves wavevector (p.2). The change is physically confined to the film and to the pumped spot, and the authors work to make it homogeneous across the probe. The paper does not discuss it as a process local to a region, beyond that.

## 5. Statements in section 17 (and 18) that the paper contradicts

1. **The sign of the strength.** The paper's index change is negative, about −0.65 (p.6), so the wave speeds up.
   - With the stake's own formula eps = −dn/(n + dn), dn = −0.65 gives eps = +0.65/(n − 0.65). That is positive, and it requires n > 0.65.
   - The stake writes eps = −0.6/(n + 0.6), taking dn positive. It then lists negative bench strengths (−0.545, −0.375, −0.231, −0.167) and runs the bench at −0.1 to −0.6, with only +0.1 and +0.2 as mirrors.
   - Under the paper's sign, the illustrative n = 0.5 is impossible (n − 0.65 < 0). n = 1 gives eps = +1.86, n = 2 gives +0.48, n = 3 gives +0.28 (my arithmetic). |eps| ≤ 0.6 needs n ≥ 1.73.
2. **Bench item 6, "the incident frequency to first order".** The paper reports a strong blue shift of the time reflection as one of its five fingerprints (p.11–12, Fig 5). The shift is first order in dn, not zero at first order.
   - If the dictionary's nondispersive model held, a reflected spectrum inside 3.0–3.5 um from a 4 um probe would mean w'/w = 1 + eps in about [1.14, 1.33], so n in about [2.6, 5.3] for dn = −0.65 (my arithmetic, using band-edge values).
   - That is hard to square with a probe 0.3 um from the ENZ point. The nondispersive dictionary cannot carry both of the paper's numbers.
3. **Bench item 1, "a smooth ramp a power fall".** The paper calls its own profile "a smooth step-like function" (p.8). It states that the time reflection "should decay exponentially when the rise-time ... exceeds a single cycle", and contrasts this with power laws, which it says belong to ordinary nonlinear processes (p.10–11, S4). This is a tension rather than a measured contradiction: Fig 4 has three points above noise and no error bars. An ERF-like (analytic) step is the stake's ERF shape, and that shape is not a power-law case.
4. **"Everywhere in the film at once" (section 17) and "a change of a material's index everywhere at once" (section 18).** The paper does not say this. It claims transverse homogeneity over the probe spot and is silent on the depth of the film. This is not a contradiction, but the phrase has no source in the paper.
5. **"About 7 fs".** Not a contradiction, but not the paper's figure. The paper says ~60 % of a cycle (S1), nearly half a cycle, and under 8 fs.
6. **Dictionary row "field rotation direction ↔ helicity", and bench item 5.** These are consistent with the paper only if "rotation direction" means helicity. The paper's Fig 2a shows the rotating arrow reversed in the lab, with helicity kept. The news report's "rotation direction" should be read as helicity, not as a fixed-axis sense.

Everything else in section 17 that cites the report (3 um, 13 fs, 8 fs, |dn| > 0.6, about 1e-7, retracing, the five fingerprints, the signal gone within a few fs of stretching) agrees with the arXiv main text.
