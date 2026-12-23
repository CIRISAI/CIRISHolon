    const PHASE_NAMES = ["UNRESOLVED", "VAPOR / GAS", "LIQUID", "SUPERCOOLED", "ICE CRYSTAL"];
    const ICE_NAMES = { 2: "ICE Ih", 3: "ICE V", 4: "ICE VI", 5: "ICE VII", 6: "ICE II", 7: "ICE III" };
    const viewport = [0, 0, 0, 0];
    const drawOpts = {
      viewport,
      shadow: { center: [0, 0, 5.0], radius: 9.5, size: 1024, strength: 0.42 },
    };
    // What the raymarcher needs beside the two fields: the ice's density against 1,000 kg/m3 (its colour: dense ices
    // are drawn amber), and whether the cube is above water's critical point (the shimmer). Bubbles come from the field.
    function drawParams(c) {
      return { rhoIce: c.rhoIce > 0 ? c.rhoIce / 1000 : 0.917, boilT: c.tBoil === c.tBoil ? c.tBoil : 1e9, supercrit: c.supercrit, subId: state.subId };
    }
    const atmText = (a) => a < 0.1 ? a.toFixed(4) : a < 10 ? a.toFixed(2) : a >= 1000 ? `${(a / 1000).toFixed(1)}k` : a.toFixed(0);

    let frameIdx = 0;
    function frame(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - state.lastMs) / 1000));
      // the engine is asked for the clock's own time, also when frames come slowly (a second at most, after a hidden tab)
      const dtClock = Math.min(1.0, Math.max(0.001, (now - state.lastMs) / 1000));
      state.lastMs = now;
      state.fpsSmooth = 0.9 * state.fpsSmooth + 0.1 * (1 / dt);
      frameIdx++;

      const c = cubeNow();                 // the cube's own numbers, from the engine's last picture
      const tBoil = c.tBoil;               // on the pressure the cube stands under now; not a number above the critical pressure
      const livePNow = c.p / ATM;

      if (!state.paused) {
        // Ask the engine for this frame's share of the cube's time. It gives what it can and says how much (c.rate).
        if (!state.inMolecules) {
          fluid3d.step(dtClock * state.speed, {
            targetT: state.tempK,
            pressAtm: state.pressAtm,
            gravG: state.gravG,
            tiltXDeg: state.tiltX,
            tiltYDeg: state.tiltY,
          });
        }
/*MOLSTEP*/
      }

      const W = Math.max(1, (canvas.clientWidth * DPR) | 0);
      const H = Math.max(1, (canvas.clientHeight * DPR) | 0);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      viewport[2] = W; viewport[3] = H;

      if (!state.inMolecules) {
        // ---- THE CUBE: the engine's cells, drawn by the volume raymarcher ----
        const dist = 26 * Math.pow(0.32, state.zoom / 0.65);
        buildVP(state.yaw, state.pitch, dist, 0, 0, 5.0, W / H,
                state.tiltX * Math.PI / 180, state.tiltY * Math.PI / 180);
        invertMat4(vp, invVP);
        const rParams = drawParams(c);
        // The Triple Pt button's ice: heat is taken out of the patch once the pool is within a kelvin of freezing, so the
        // floe is not put into warm water.
        if (state.seedWhenCold && c.tMean < meltNow() + 1 && Math.abs(Math.log10(livePNow / state.pressAtm)) < 0.01) { fluid3d.seedIce(0.5, 0.5, false); state.seedWhenCold = false; }
        // Periodic Rule 18 realised frame cost check every 90 frames (single baseline 64×64 offscreen probe)
        if (frameIdx % 90 === 15) measureDropCosts(rParams);
        fluid3d.render(W, H, invVP, camPos, rParams);

        const icePct = c.ice * 100, steamPct = c.vapour * 100, steamVolPct = c.steamVol * 100, liquidPct = c.liquid * 100;
        const sinks = c.rhoIce > 1010;
        const iceName = ICE_NAMES[c.iceKind] || "ICE";
        const isZeroG = state.gravG < 0.05;
        // what the cube holds enough of to see: ice (a fifth of a percent of the mass is a floe), steam above the water, bubbles in it
        const hasIce = icePct > 0.2, hasSteam = steamVolPct > 0.5, hasLiquid = liquidPct > 1, boiling = c.bubbles > 0.002 || c.lidRate > 1e-5;   // steam rising in the water, or the lid condensing it steadily
        const phaseTxt = (c.failed || engineError) ? "ENGINE STOPPED (PRESS RESET)"
          : c.supercrit ? "SUPERCRITICAL FLUID"
          : c.left < 0.005 ? "THE WATER HAS LEFT AS STEAM"
          : icePct > 99.5 ? `${iceName}, SOLID`
          : (hasIce && hasLiquid && hasSteam) ? (livePNow <= 0.02 ? "ICE, WATER AND STEAM (TRIPLE POINT)" : "ICE, WATER AND STEAM")
          : (hasIce && hasSteam) ? `${iceName} AND STEAM`
          : hasIce ? (sinks ? `${iceName} AND WATER (ICE SINKS)` : `${iceName} AND WATER (ICE FLOATS)`)
          : hasSteam ? (hasLiquid ? (boiling ? "BOILING: WATER AND STEAM" : "WATER UNDER STEAM") : "STEAM")
          : isZeroG ? "LIQUID, 0 G"
          : "LIQUID";
        const badge = $("phase-badge");
        badge.textContent = phaseTxt;
        badge.title = engineError || "";
        const [bgC, fgC, bdC] = (c.failed || engineError) ? ["rgba(255,90,90,0.24)", "#ffb0b0", "rgba(255,110,110,0.6)"]
          : c.supercrit ? ["rgba(155,95,255,0.24)", "#d5b4ff", "rgba(180,130,255,0.55)"]
          : (sinks && hasIce) ? ["rgba(245,175,65,0.22)", "#ffd580", "rgba(245,175,65,0.55)"]
          : (hasSteam && boiling) ? ["rgba(255,105,65,0.24)", "#ffb296", "rgba(255,120,75,0.55)"]
          : hasIce ? ["rgba(185,235,255,0.22)", "#e2f7ff", "rgba(185,235,255,0.55)"]
          : isZeroG ? ["rgba(105,125,255,0.24)", "#b8c6ff", "rgba(125,145,255,0.55)"]
          : ["rgba(78,195,247,0.20)", "#8ee0ff", "rgba(78,195,247,0.45)"];
        badge.style.background = bgC; badge.style.color = fgC; badge.style.borderColor = bdC;
        $("s-scale").textContent = c.mass > 0
          ? `${Math.round(c.mass / 1e9).toLocaleString()} Mt of water · ${c.n}³ cells`
          : "starting the engine…";
        $("s-scale").title = c.mass > 0 ? `The box is ${(c.n * c.dx / 1000).toFixed(2)} × ${(c.n * c.dx / 1000).toFixed(2)} × ${(c.n * c.dz / 1000).toFixed(2)} km. Each cell is ${c.dx.toFixed(0)} × ${c.dx.toFixed(0)} × ${c.dz.toFixed(0)} m.` : "";
        $("s-temp").textContent = `${c.tMean.toFixed(1)} K (${(c.tMean - 273.15).toFixed(0)} °C)`;
        $("s-metric").innerHTML = `Ice <b>${icePct.toFixed(icePct < 10 ? 1 : 0)}%</b> · Steam <b>${steamPct.toFixed(steamPct < 1 ? 2 : 1)}%</b>`
          + (hasIce ? ` · ice <b>${Math.round(c.rhoIce).toLocaleString()}</b> kg/m³` : "");
        const uniqPx = Math.max(state.dropIceRms, state.dropCloudRms);
        const gapRel = c.most > 0 ? Math.abs(c.gap) / c.most : 0;
        $("s-cert").innerHTML = `Books: gap <b>${gapRel.toExponential(0)}</b> · kept <b>${(c.left * 100).toFixed(1)}%</b> · off sheet <b>${c.off}</b>`
          + ` · <b>${c.rate.toFixed(c.rate < 10 ? 1 : 0)}×</b> real time · Δpx <b>${uniqPx.toFixed(3)}</b>` + (walk.onPage ? " · no worker here" : "");
      } else {
/*MOLTIER*/
      $("s-press").textContent = `${atmText(livePNow)} atm` + (Math.abs(Math.log10(livePNow / state.pressAtm)) > 0.01 ? ` → ${atmText(state.pressAtm)}` : "");
      $("s-tboil").textContent = tBoil === tBoil ? `(boil ${Math.round(tBoil)} K)` : "(no boiling line here)";
      $("s-grav").textContent = `${state.gravG.toFixed(2)} G`;
      $("s-fps").textContent = `${Math.round(state.fpsSmooth)}`;

      requestAnimationFrame(frame);
    }

    fluid3d.addSlosh(8.0, 5.0, 0.0);   // the cube starts with a small push, so the first view has a moving surface
    requestAnimationFrame(frame);
