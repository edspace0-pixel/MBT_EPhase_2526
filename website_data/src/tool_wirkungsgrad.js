/* =====================================================================
   WERKZEUG „Wirkungsgrad“ (Thema 5)
   Modi:  kette        P_zu gegeben, 1–3 Stufen (Name + η in %) → P nach jeder Stufe, Verluste, η_ges
          rueckwaerts  P_ab gegeben, Stufen → nötiges P_zu = P_ab / η_ges
          hub          Hubwerk: m, h, t, η → F_G, Hubarbeit W, P_ab, P_zu, P_V
          flaschenzug  F_G, n tragende Stränge, η, h → F ideal = F_G/n, F wirklich = F_G/(n·η)
   Grafik: Energieflussbild (Sankey). Blau = Leistung, die weiterfließt (Breite ∝ Leistung),
           rot = Verlust (Wärme). Die blauen Punkte an den Stufen lassen sich ziehen → η der Stufe.
   Farben in Formeln passend zum Bild: \cR{} Leistung im Fluss, \cF{} Verlust bzw. Gewichtskraft, \cU{} Zugkraft.
   ===================================================================== */
TOOL.wirkungsgrad = {
  key: "wirkungsgrad", thema: "wirkungsgrad",
  title: "Wirkungsgrad",
  teaser: "Energieflussbild zum Anfassen: Stufen hintereinander, Verluste als rote Pfeile, rückwärts rechnen, Kran und Flaschenzug — die Rechnung läuft mit.",
  intro: String.raw`Keine Maschine gibt alles weiter, was man hineinsteckt — ein Teil wird immer zu Wärme.
    Der <b>Wirkungsgrad</b> \(\eta = \frac{P_{\text{ab}}}{P_{\text{zu}}}\) sagt, welcher <b>Anteil</b> nutzbar herauskommt.
    Links siehst du das <b>Energieflussbild</b>: Der <span class="cR">blaue</span> Pfeil ist die Leistung, die weiterfließt
    (je breiter, desto mehr). An jeder Stufe biegt ein <span class="cF">roter</span> Pfeil nach unten ab: der Verlust.
    Rechts läuft die ganze Rechnung mit deinen Zahlen mit — mit jeder Umformung und allen Einheiten.`,
  howto: String.raw`<ul>
    <li><b>Art der Aufgabe:</b> „Antriebskette“: \(P_{\text{zu}}\) ist gegeben, gesucht ist, was hinten ankommt.
      „Rückwärts“: \(P_{\text{ab}}\) ist gegeben, gesucht ist, was man vorne hineinstecken muss.
      „Hubwerk“: Ein Kran hebt eine Last — erst Hubarbeit und Hubleistung, dann die Leistung, die der Motor aufnimmt.
      „Flaschenzug“: Zugkraft ohne und mit Reibung.</li>
    <li><b>Ziehen:</b> Fasse den blauen Punkt an einer Stufe und ziehe ihn nach oben oder unten. Dann ändert sich der
      Wirkungsgrad dieser Stufe, und der rote Verlustpfeil wird breiter oder schmaler.</li>
    <li><b>Stufen:</b> Bei „Antriebskette“ und „Rückwärts“ wählst du 1 bis 3 Stufen und kannst ihnen Namen geben
      (z. B. Motor, Getriebe, Seiltrommel, Kupplung, Riementrieb).</li>
    <li><b>Beobachte:</b> Der Gesamtwirkungsgrad ist immer kleiner als der kleinste Einzelwirkungsgrad.
      Und: \(P_{\text{zu}}\) gesucht → durch \(\eta\) teilen; \(P_{\text{ab}}\) gesucht → mit \(\eta\) malnehmen.</li></ul>`,
  presets: [
    { id: "motor", label: "Motor (1 Stufe)", v: { mode: "kette", Pzu: 5, n: 1, st: [{ name: "Elektromotor", eta: 85 }, { name: "Getriebe", eta: 95 }, { name: "Seiltrommel", eta: 92 }] } },
    { id: "kette", label: "Antriebskette (3 Stufen)", v: { mode: "kette", Pzu: 10, n: 3, st: [{ name: "Motor", eta: 90 }, { name: "Getriebe", eta: 95 }, { name: "Seiltrommel", eta: 92 }] } },
    { id: "rueck", label: "Rückwärts: P<sub>zu</sub> gesucht", v: { mode: "rueckwaerts", Pab: 3, n: 2, st: [{ name: "Motor", eta: 90 }, { name: "Getriebe", eta: 95 }, { name: "Seiltrommel", eta: 92 }] } },
    { id: "kran", label: "Kran (Hubwerk)", v: { mode: "hub", m: 500, h: 12, t: 20, eta: 70 } },
    { id: "flaschenzug", label: "Flaschenzug", v: { mode: "flaschenzug", FG: 1200, ns: 4, etaFZ: 80, hFZ: 2 } }
  ],
  compute(v) {
    const g = 9.81;
    if (v.mode === "hub") {
      const eta = v.eta / 100, FG = v.m * g, W = FG * v.h, Pab = W / v.t, Pzu = Pab / eta, PV = Pzu - Pab;
      return { eta, FG, W, Pab, Pzu, PV, Wzu: Pzu * v.t, WV: PV * v.t, vH: v.h / v.t, check: Pzu - PV };
    }
    if (v.mode === "flaschenzug") {
      const eta = v.etaFZ / 100, n = v.ns, FG = v.FG, h = v.hFZ;
      const Fideal = FG / n, F = FG / (n * eta), s = n * h, Wnutz = FG * h, Wzu = F * s;
      return { eta, Fideal, F, s, Wnutz, Wzu, WV: Wzu - Wnutz, etaCheck: Wnutz / Wzu, Fmehr: F - Fideal };
    }
    /* Kette vorwärts / rückwärts: P[0] = P_zu, P[i] = Leistung nach Stufe i, P[k] = P_ab */
    const st = v.st || [], k = Math.max(1, Math.min(3, Math.round(v.n || 1)));
    const e = [];
    for (let i = 0; i < k; i++) e.push((st[i] && st[i].eta != null ? st[i].eta : 100) / 100);
    const etaGes = e.reduce((a, b) => a * b, 1);
    const P = new Array(k + 1);
    if (v.mode === "rueckwaerts") { P[k] = v.Pab; for (let i = k; i >= 1; i--) P[i - 1] = P[i] / e[i - 1]; }
    else { P[0] = v.Pzu; for (let i = 1; i <= k; i++) P[i] = P[i - 1] * e[i - 1]; }
    const PVi = e.map((x, i) => P[i] - P[i + 1]);
    return { k, e, etaGes, Pzu: P[0], Pab: P[k], PV: P[0] - P[k], P, PVi, check: P[0] - (P[0] - P[k]) };
  },
  tests: [
    { preset: "motor", expect: { etaGes: 0.85, Pab: 4.25, PV: 0.75 }, tol: 1e-6 },
    { preset: "kette", expect: { etaGes: 0.7866, Pab: 7.866, PV: 2.134 }, tol: 1e-6 },
    { preset: "kette", v: { n: 2 }, expect: { etaGes: 0.855, Pab: 8.55, PV: 1.45 }, tol: 1e-6 },
    { preset: "rueck", expect: { etaGes: 0.855, Pzu: 3.5087719, PV: 0.5087719 }, tol: 1e-6 },
    { preset: "kran", expect: { FG: 4905, W: 58860, Pab: 2943, Pzu: 4204.2857143, PV: 1261.2857143, Wzu: 84085.7142857 }, tol: 1e-6 },
    { preset: "flaschenzug", expect: { Fideal: 300, F: 375, s: 8, Wnutz: 2400, Wzu: 3000, WV: 600 }, tol: 1e-6 }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    const W = 680, Hh = 430;
    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Energieflussbild: zugeführte Leistung, Verluste und abgegebene Leistung" }, ctx.viz);
    const hint = U.el("div", { class: "vhint" }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    const hl = U.s("g", {}, svg);                 /* Griffe: bleiben beim Neuzeichnen erhalten (sonst reißt das Ziehen ab) */
    let handles = [], geo = null;

    /* ---------- Startwerte, falls ein Modus ohne seine Werte gewählt wird ---------- */
    const DEF = { mode: "kette", Pzu: 10, Pab: 3, n: 3, st: [{ name: "Motor", eta: 90 }, { name: "Getriebe", eta: 95 }, { name: "Seiltrommel", eta: 92 }],
      m: 500, h: 12, t: 20, eta: 70, FG: 1200, ns: 4, etaFZ: 80, hFZ: 2 };
    function fill() {
      for (const [key, val] of Object.entries(DEF)) if (v[key] == null) v[key] = JSON.parse(JSON.stringify(val));
      while (v.st.length < 3) v.st.push(JSON.parse(JSON.stringify(DEF.st[v.st.length])));
      v.n = Math.max(1, Math.min(3, Math.round(v.n))); v.ns = Math.max(1, Math.min(6, Math.round(v.ns)));
    }
    fill();

    /* ---------- Zahlen ---------- */
    const grp = (s, sep) => s.replace(/^-?\d+/, m => (m.replace("-", "").length > 4 ? m.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : m));
    const tn = (x, d = 4) => grp(U.ts(x, d), "\\,");                    /* TeX-Zahl, ab 10 000 mit Tausender-Abstand */
    const sn = (x, d = 3) => grp(U.fs(x, d), " ");                 /* Text-Zahl für Bild und Kacheln */
    const ex = (x, d) => Math.abs(x - U.round(x, d)) < 1e-9 * Math.max(1, Math.abs(x));
    const eq = (x, d = 4) => (ex(x, d) ? "=" : "\\approx");              /* „=“ wenn exakt, sonst „≈“ */
    const ap = (x, d) => (ex(x, d) ? "" : "≈ ");
    const fv = (x, d, u) => (ex(x, d) ? " = " : " ≈ ") + sn(x, d) + " " + u;
    const SUB = ["", "₁", "₂", "₃"];
    const nm = i => (String(v.st[i].name || "").replace(/[^A-Za-zÄÖÜäöüß0-9 .\-\/()+]/g, "").trim().slice(0, 18) || "Stufe " + (i + 1));

    /* ---------- TeX-Bausteine ---------- */
    const PZ = String.raw`\cR{P_{\text{zu}}}`, PA = String.raw`\cR{P_{\text{ab}}}`, PVt = String.raw`\cF{P_{\text{V}}}`, EG = String.raw`\eta_{\text{ges}}`;
    const kW = String.raw`\,\text{kW}`, Wt = String.raw`\,\text{W}`;
    const Pm = (i, k) => (i === 0 ? PZ : i === k ? PA : String.raw`\cR{P_{${i}}}`);        /* Leistung nach Stufe i (0 = zugeführt) */
    const Lm = (i, k) => (k === 1 ? PVt : String.raw`\cF{P_{\text{V}${i}}}`);              /* Verlust in Stufe i */
    const em = (i, k) => (k === 1 ? String.raw`\eta` : String.raw`\eta_{${i}}`);           /* Wirkungsgrad der Stufe i */
    const eL = (i, k) => (k === 1 ? "η" : "η" + SUB[i]);

    /* ---------- Regler ---------- */
    U.seg(ctx.ctl, { label: "Art der Aufgabe", value: v.mode, options: [["kette", "Antriebskette"], ["rueckwaerts", "Rückwärts"], ["hub", "Hubwerk (Kran)"], ["flaschenzug", "Flaschenzug"]],
      on: m => { v.mode = m; build(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);
    let ctl = { eta: [] };

    function build() {
      fill();
      U.clear(box); ctl = { eta: [] };
      if (v.mode === "kette" || v.mode === "rueckwaerts") {
        if (v.mode === "kette") ctl.P = U.slider(box, { label: String.raw`zugeführt \(\cR{P_{\text{zu}}}\)`, min: 0.1, max: 100, step: 0.1, value: v.Pzu, unit: "kW", d: 2, on: x => { v.Pzu = x; upd(); } });
        else ctl.P = U.slider(box, { label: String.raw`abgegeben \(\cR{P_{\text{ab}}}\)`, min: 0.1, max: 100, step: 0.1, value: v.Pab, unit: "kW", d: 2, on: x => { v.Pab = x; upd(); } });
        U.seg(box, { label: "Anzahl Stufen", value: String(v.n), options: [["1", "1"], ["2", "2"], ["3", "3"]], on: x => { v.n = +x; build(); } });
        for (let i = 0; i < v.n; i++) {
          const row = U.el("div", { class: "segw" });
          const inp = U.el("input", { type: "text", value: v.st[i].name, maxlength: 18, "aria-label": "Name der Stufe " + (i + 1),
            style: { width: "100%", maxWidth: "260px", padding: "2px 6px", border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)", font: "inherit" } });
          inp.addEventListener("input", () => { v.st[i].name = inp.value; upd(); });
          row.append(U.el("label", { class: "sll", text: "Stufe " + (i + 1) + ": Name" }), inp);
          box.appendChild(row);
          ctl.eta[i] = U.slider(box, { label: String.raw`Wirkungsgrad \(${em(i + 1, v.n)}\)`, min: 1, max: 100, step: 0.1, value: v.st[i].eta, unit: "%", d: 1, on: x => { v.st[i].eta = x; upd(); } });
        }
        mkHandles(v.n);
      } else if (v.mode === "hub") {
        ctl.m = U.slider(box, { label: String.raw`Masse der Last \(m\)`, min: 1, max: 5000, step: 1, value: v.m, unit: "kg", d: 0, on: x => { v.m = x; upd(); } });
        ctl.h = U.slider(box, { label: String.raw`Hubhöhe \(h\)`, min: 0.5, max: 50, step: 0.5, value: v.h, unit: "m", d: 2, on: x => { v.h = x; upd(); } });
        ctl.t = U.slider(box, { label: String.raw`Hubzeit \(t\)`, min: 1, max: 120, step: 1, value: v.t, unit: "s", d: 1, on: x => { v.t = x; upd(); } });
        ctl.eta[0] = U.slider(box, { label: String.raw`Wirkungsgrad \(\eta\) des ganzen Antriebs`, min: 1, max: 100, step: 0.5, value: v.eta, unit: "%", d: 1, on: x => { v.eta = x; upd(); } });
        mkHandles(1);
      } else {
        ctl.FG = U.slider(box, { label: String.raw`Gewichtskraft \(\cF{F_G}\)`, min: 10, max: 10000, step: 10, value: v.FG, unit: "N", d: 1, on: x => { v.FG = x; upd(); } });
        U.seg(box, { label: "tragende Seilstränge n", value: String(v.ns), options: [1, 2, 3, 4, 5, 6].map(x => [String(x), String(x)]), on: x => { v.ns = +x; upd(); } });
        ctl.eta[0] = U.slider(box, { label: String.raw`Wirkungsgrad \(\eta\)`, min: 30, max: 100, step: 0.5, value: v.etaFZ, unit: "%", d: 1, on: x => { v.etaFZ = x; upd(); } });
        ctl.h = U.slider(box, { label: String.raw`Hubhöhe \(h\)`, min: 0.1, max: 10, step: 0.1, value: v.hFZ, unit: "m", d: 2, on: x => { v.hFZ = x; upd(); } });
        mkHandles(1);
      }
      upd();
    }

    /* ---------- Griffe (Wirkungsgrad einer Stufe ziehen) ---------- */
    function mkHandles(nh) {
      U.clear(hl); handles = [];
      for (let i = 0; i < nh; i++) {
        const hg = U.s("g", { class: "gR" }, hl);
        const hit = U.s("circle", { r: 18, cx: -100, cy: -100, class: "hit" }, hg);
        const dot = U.s("circle", { r: 7, cx: -100, cy: -100, class: "handle" }, hg);
        U.drag(svg, hg, (x, y) => {
          if (!geo || !(geo.w[i] > 0)) return;
          const e = Math.min(1, Math.max(0.01, (y - geo.yT) / geo.w[i]));      /* Breite danach : Breite davor = η */
          setEta(i, Math.round(e * 1000) / 10);
          upd();
        });
        handles.push([hit, dot]);
      }
    }
    function setEta(i, p) {
      const s = ctl.eta[i]; if (!s) return;
      s.set(p); p = s.get();                        /* auf den Reglerbereich begrenzen */
      if (v.mode === "hub") v.eta = p; else if (v.mode === "flaschenzug") v.etaFZ = p; else v.st[i].eta = p;
    }

    /* ---------- Zeichenhilfen ---------- */
    const r1 = x => Math.round(x * 10) / 10;
    function txt(x, y, s, cls, anchor) {
      return U.s("text", { x: r1(x), y: r1(y), class: cls, "text-anchor": anchor || "middle", "dominant-baseline": "middle", text: s }, g);
    }
    function band(d, c) {                           /* breiter Pfeil wie im Thema (Fläche + Rand) */
      const gg = U.s("g", { class: "ar g" + c }, g);
      U.s("path", { d, class: "arh", "fill-opacity": c === "F" ? 0.3 : 0.26 }, gg);
      U.s("path", { d, class: "arl", "stroke-width": 1.2 }, gg);
    }
    /* Energieflussbild. o = {x0, xEnd, yT, B, yArm, e[], names[], flow[k+1], loss[k], vals[k+1], lossV[k], unit, dec, sought}
       Breite vor Stufe 1 = B (entspricht P_zu); nach Stufe i: w_i = B·η1·…·ηi. Rückgabe: Geometrie für die Griffe. */
    function sankey(o) {
      const k = o.e.length, B = o.B, yT = o.yT, f = 5, bw = 44;
      const w = [B]; o.e.forEach((x, i) => w.push(w[i] * x));
      const gap = (o.xEnd - o.x0 - k * bw) / (k + 1);
      const X = []; for (let i = 1; i <= k; i++) X.push(o.x0 + i * gap + i * bw);       /* rechte Kante von Stufe i */
      /* Hauptpfeil (blau): oben gerade, unten nach jeder Stufe eine Treppe nach oben */
      const wk = w[k], hlen = Math.max(12, Math.min(46, (wk / 2 + f) * 0.8));
      let d = "M" + r1(o.x0) + "," + yT + " L" + r1(o.xEnd) + "," + yT + " L" + r1(o.xEnd) + "," + (yT - f) +
        " L" + r1(o.xEnd + hlen) + "," + r1(yT + wk / 2) + " L" + r1(o.xEnd) + "," + r1(yT + wk + f) + " L" + r1(o.xEnd) + "," + r1(yT + wk);
      for (let i = k; i >= 1; i--) d += " L" + r1(X[i - 1]) + "," + r1(yT + w[i]) + " L" + r1(X[i - 1]) + "," + r1(yT + w[i - 1]);
      d += " L" + r1(o.x0) + "," + r1(yT + B) + " Z";
      band(d, "R");
      /* Verlustarme (rot): biegen unten aus dem Band nach unten ab, Breite = Verlust */
      for (let i = 1; i <= k; i++) {
        const dd = w[i - 1] - w[i];
        if (dd < 0.4) continue;
        const Xi = X[i - 1], ri = 14, R = ri + dd, cy = yT + w[i - 1] + ri, xa = Xi + ri, xb = xa + dd, xm = (xa + xb) / 2;
        const h2 = Math.max(9, Math.min(28, (dd / 2 + f) * 0.85)), yS = o.yArm - h2;
        band("M" + r1(Xi) + "," + r1(yT + w[i]) + " A" + r1(R) + "," + r1(R) + " 0 0 1 " + r1(xb) + "," + r1(cy) + " L" + r1(xb) + "," + r1(yS) +
          " L" + r1(xb + f) + "," + r1(yS) + " L" + r1(xm) + "," + o.yArm + " L" + r1(xa - f) + "," + r1(yS) + " L" + r1(xa) + "," + r1(yS) +
          " L" + r1(xa) + "," + r1(cy) + " A" + ri + "," + ri + " 0 0 0 " + r1(Xi) + "," + r1(yT + w[i - 1]) + " Z", "F");
        U.label(g, r1(xm), o.yArm + 17, o.loss[i - 1] + fv(o.lossV[i - 1], o.dec, o.unit), { c: "F", v: true });
        txt(xm, o.yArm + 34, U.fs(dd / B * 100, 2) + " % → Wärme", "ts tF");
      }
      /* Stufen-Kästen mit Name und η */
      for (let i = 1; i <= k; i++) {
        const Xi = X[i - 1];
        U.s("rect", { x: r1(Xi - bw), y: yT - 12, width: bw, height: r1(w[i - 1] + 24), class: "body" }, g);
        txt(Xi - bw / 2, yT - 44, o.names[i - 1], "tv tK");
        txt(Xi - bw / 2, yT - 27, eL(i, k) + " = " + U.fs(o.e[i - 1], 4), "ts");
      }
      /* Beschriftung der Leistung zwischen den Stufen (im Band, bei dünnem Band darüber) */
      for (let j = 0; j <= k; j++) {
        const sx = j === 0 ? o.x0 : X[j - 1], exx = j === k ? o.xEnd : X[j] - bw, cx = (sx + exx) / 2;
        const inside = w[j] >= 40, y1 = inside ? yT + w[j] / 2 - 8 : yT - 30;
        U.label(g, r1(cx), r1(y1), o.flow[j] + fv(o.vals[j], o.dec, o.unit), { c: j === o.sought ? "U" : "K", v: true });
        txt(cx, y1 + 17, U.fs(w[j] / B * 100, 2) + " %", "ts");
      }
      return { yT, w, X };
    }

    /* ---------- Bild: Kette / rückwärts ---------- */
    function drawKette(r) {
      const k = r.k;
      const flow = [], loss = [];
      for (let j = 0; j <= k; j++) flow.push(j === 0 ? "P_zu" : j === k ? "P_ab" : "P_" + j);
      for (let i = 1; i <= k; i++) loss.push(k === 1 ? "P_V" : "P_V" + i);
      hint.textContent = "Blau: Leistung, die weiterfließt (Breite ∝ Leistung) · Rot: Verlust · Ziehe die blauen Punkte.";
      return sankey({ x0: 16, xEnd: 612, yT: 96, B: 150, yArm: 334, e: r.e, names: r.e.map((x, i) => nm(i)), flow, loss,
        vals: r.P, lossV: r.PVi, unit: "kW", dec: 3, sought: v.mode === "rueckwaerts" ? 0 : k });
    }

    /* ---------- Bild: Hubwerk (Energiefluss + Kran) ---------- */
    function drawHub(r) {
      const geo1 = sankey({ x0: 16, xEnd: 400, yT: 96, B: 150, yArm: 334, e: [r.eta], names: ["Antrieb"], flow: ["P_zu", "P_ab"], loss: ["P_V"],
        vals: [r.Pzu, r.Pab], lossV: [r.PV], unit: "W", dec: 1, sought: 0 });
      /* Kran rechts: Decke, Seiltrommel, Seil, Last oben (nachher) und gestrichelt unten (vorher) */
      U.ground(g, 470, 26, 660, 26, { side: -1, depth: 10 });
      U.s("line", { x1: 533, y1: 26, x2: 533, y2: 72, class: "ln" }, g);
      U.s("circle", { cx: 533, cy: 72, r: 22, class: "body" }, g);
      U.pin(g, 533, 72, 4);
      txt(505, 76, "Trommel", "ts", "end");
      U.s("line", { x1: 555, y1: 72, x2: 555, y2: 150, class: "ln" }, g);
      U.s("rect", { x: 515, y: 150, width: 80, height: 46, class: "body" }, g);
      txt(555, 173, sn(v.m, 1) + " kg", "tv tK");
      U.s("rect", { x: 515, y: 300, width: 80, height: 46, class: "body dash" }, g);
      txt(555, 323, "vorher", "ts");
      U.arrow(g, 555, 196, 555, 250, { c: "F", w: 3 });
      U.label(g, 563, 236, "F_G" + fv(r.FG, 1, "N"), { c: "F", v: true, anchor: "start" });
      U.s("line", { x1: 515, y1: 196, x2: 495, y2: 196, class: "help" }, g);
      U.s("line", { x1: 515, y1: 346, x2: 495, y2: 346, class: "help" }, g);
      U.dim(g, 502, 346, 502, 196, null);
      U.label(g, 494, 262, "h = " + sn(v.h, 2) + " m", { c: "K", v: true, anchor: "end" });
      txt(494, 280, "in t = " + sn(v.t, 1) + " s", "ts", "end");
      hint.textContent = "Blau: Leistung (Breite ∝ Leistung) · Rot: Verlust (Wärme) · Ziehe den blauen Punkt am Antrieb.";
      return geo1;
    }

    /* ---------- Bild: Flaschenzug (links) + Energiefluss der Arbeit (rechts) ---------- */
    function drawFZ(r) {
      const n = v.ns, rr = 17, x1 = 56, xs = i => x1 + (i - 1) * 2 * rr, xf = xs(n + 1);
      const yC = 22, yUB = 38, Uy = 74, Ly = 210, yLB = Ly + rr + 10, yFree = Ly + 16;
      const up = i => (n - i) % 2 === 0;            /* Strang i endet oben an einer festen Rolle (sonst unten an einer losen) */
      const ups = [], lows = [];
      for (let i = 1; i <= n; i++) (up(i) ? ups : lows).push(xs(i) + rr);
      /* Decke und obere (feste) Flasche */
      const uL = x1 - 10, uR = ups[ups.length - 1] + 12;
      U.ground(g, uL - 14, yC, uR + 14, yC, { side: -1, depth: 9 });
      U.s("line", { x1: (uL + uR) / 2, y1: yC, x2: (uL + uR) / 2, y2: 28, class: "ln" }, g);
      U.s("rect", { x: uL, y: 28, width: uR - uL, height: yUB - 28, class: "body" }, g);
      ups.forEach(x => U.s("line", { x1: x, y1: yUB, x2: x, y2: Uy, class: "ln" }, g));
      /* untere (lose) Flasche mit Last */
      const lowX = lows.slice(); if (n % 2 === 1) lowX.unshift(x1);
      const lL = Math.min(...lowX) - 10, lR = Math.max(...lowX) + 10, xl = (lL + lR) / 2, bwL = n === 1 ? 52 : 80;
      lows.forEach(x => U.s("line", { x1: x, y1: Ly, x2: x, y2: yLB, class: "ln" }, g));
      U.s("rect", { x: lL, y: yLB, width: lR - lL, height: 9, class: "body" }, g);
      U.s("line", { x1: xl, y1: yLB + 9, x2: xl, y2: yLB + 19, class: "ln" }, g);
      const yL0 = yLB + 19, yL1 = yL0 + 40;
      U.s("rect", { x: xl - bwL / 2, y: yL0, width: bwL, height: 40, class: "body" }, g);
      txt(xl, yL0 + 20, "Last", "ts");
      ups.forEach(x => U.s("circle", { cx: x, cy: Uy, r: rr, class: "body" }, g));
      lows.forEach(x => U.s("circle", { cx: x, cy: Ly, r: rr, class: "body" }, g));
      /* Seil: Anfang fest (oben bei geradem n, unten bei ungeradem n), dann abwechselnd um die Rollen, freies Ende nach unten */
      let d = "M" + x1 + "," + (n % 2 === 1 ? yLB : yUB);
      for (let i = 1; i <= n; i++) {
        d += " L" + xs(i) + "," + (up(i) ? Uy : Ly);
        d += up(i) ? " A" + rr + "," + rr + " 0 0 1 " + xs(i + 1) + "," + Uy : " A" + rr + "," + rr + " 0 0 0 " + xs(i + 1) + "," + Ly;
      }
      d += " L" + xf + "," + yFree;
      U.s("path", { d, class: "ln" }, g);
      ups.forEach(x => U.pin(g, x, Uy, 3.5)); lows.forEach(x => U.pin(g, x, Ly, 3.5));
      for (let i = 1; i <= n; i++) U.label(g, xs(i) - 6, (Uy + Ly) / 2, String(i), { c: "V", v: true, anchor: "end" });
      txt(xf + 8, Uy + 46, "freies", "ts", "start");
      txt(xf + 8, Uy + 62, "Ende", "ts", "start");
      /* Kräfte: Zugkraft F am freien Ende, Gewichtskraft an der Last (Längen im Verhältnis) */
      const LG = 70, LF = Math.max(12, Math.min(110, LG * r.F / v.FG));
      U.arrow(g, xf, yFree, xf, yFree + LF, { c: "U", w: 3 });
      U.label(g, xf + 10, yFree + LF / 2, "F" + fv(r.F, 1, "N"), { c: "U", v: true, anchor: "start" });
      txt(xf + 10, yFree + LF / 2 + 17, "ideal: " + sn(r.Fideal, 1) + " N", "ts", "start");
      U.arrow(g, xl, yL1, xl, yL1 + LG, { c: "F", w: 3 });
      U.label(g, xl + 10, yL1 + LG - 12, "F_G = " + sn(v.FG, 1) + " N", { c: "F", v: true, anchor: "start" });
      /* Energiefluss der Arbeit rechts */
      txt(476, 30, "Energieflussbild (Arbeit)", "ts");
      hint.textContent = "Grün: tragende Seilstränge · rechts: Energiefluss · Ziehe den blauen Punkt am Flaschenzug.";
      return sankey({ x0: 352, xEnd: 600, yT: 112, B: 110, yArm: 300, e: [r.eta], names: ["Flaschenzug"], flow: ["W_zu", "W_nutz"], loss: ["W_V"],
        vals: [r.Wzu, r.Wnutz], lossV: [r.WV], unit: "J", dec: 1, sought: -1 });
    }

    /* ---------- Rechnung, die mitläuft ---------- */
    function etaGiven(k) {
      const out = [];
      for (let i = 0; i < k; i++) out.push(String.raw`${em(i + 1, k)} = ${U.ts(v.st[i].eta, 1)}\,\% \quad (\text{${nm(i)}})`);
      return out;
    }
    function pctStep(k, e) {
      return { h: "Prozent in Dezimalzahl umrechnen", m: e.map((x, i) => String.raw`${em(i + 1, k)} = ${U.ts(v.st[i].eta, 1)}\,\% = \frac{${U.ts(v.st[i].eta, 1)}}{100} = ${U.ts(x, 4)}`),
        t: "Prozent heißt „von Hundert“: " + U.fs(v.st[0].eta, 1) + " % sind " + U.fs(v.st[0].eta, 1) + " von 100. In Formeln rechnet man <b>immer mit der Dezimalzahl</b>, " +
          "nie mit der Prozentzahl. Darum durch 100 teilen — das Komma rutscht zwei Stellen nach links." };
    }
    /* η_ges ausrechnen (mit Zwischenprodukt bei drei Stufen) */
    function etaGesLines(r) {
      const e = r.e, k = r.k, m = [];
      if (k === 2) m.push(String.raw`${EG} = \eta_1\cdot\eta_2 = ${U.ts(e[0], 4)}\cdot ${U.ts(e[1], 4)} ${eq(r.etaGes, 6)} ${U.ts(r.etaGes, 6)}`);
      if (k === 3) {
        const p12 = e[0] * e[1];
        m.push(String.raw`${EG} = \eta_1\cdot\eta_2\cdot\eta_3 = ${U.ts(e[0], 4)}\cdot ${U.ts(e[1], 4)}\cdot ${U.ts(e[2], 4)}`);
        m.push(String.raw`${EG} ${eq(p12, 6)} ${U.ts(p12, 6)}\cdot ${U.ts(e[2], 4)} ${eq(r.etaGes, 6)} ${U.ts(r.etaGes, 6)}`);
      }
      m.push(String.raw`\underline{\underline{${EG} ${eq(r.etaGes, 4)} ${U.ts(r.etaGes, 4)} = ${U.ts(U.round(r.etaGes, 4) * 100, 2)}\,\%}}`);
      return m;
    }

    function stKette(r) {
      const k = r.k, e = r.e, P = r.P, st = [];
      st.push({ h: "Was ist gegeben, was ist gesucht?", m: [String.raw`${PZ} = ${tn(r.Pzu)}${kW}`].concat(etaGiven(k)),
        t: String.raw`\(${PZ}\) ist die <b>zugeführte</b> Leistung — sie geht vorne hinein (z. B. als Strom aus dem Netz). ` +
          (k === 1 ? "Sie läuft durch <b>eine</b> Maschine. " : "Sie läuft nacheinander durch " + k + " Stufen — so eine Kette nennt man <b>Antriebsstrang</b>. ") +
          String.raw`Gesucht: die <b>abgegebene</b> Leistung \(${PA}\) (was hinten nutzbar ankommt), die Verluste und der Gesamtwirkungsgrad \(${EG}\).` });
      st.push(pctStep(k, e));
      st.push({ h: "Einheiten: Kilowatt und Watt", k: "info", m: String.raw`${PZ} = ${tn(r.Pzu)}${kW} = ${tn(r.Pzu)}\cdot 1000${Wt} ${eq(r.Pzu * 1000, 1)} ${tn(r.Pzu * 1000, 1)}${Wt}`,
        t: "Das k in kW heißt <b>Kilo</b> = tausend: 1 kW = 1000 W. Wir rechnen hier in kW weiter. Wichtig ist nur, dass <b>alle</b> Leistungen in derselben Einheit stehen." });
      st.push({ h: "Grundformel umstellen", m: [
        String.raw`\eta = \frac{P_{\text{ab}}}{P_{\text{zu}}} \qquad\Big|\cdot P_{\text{zu}}`,
        String.raw`\eta\cdot P_{\text{zu}} = P_{\text{ab}} \qquad\Big|\;\text{Seiten tauschen}`,
        String.raw`P_{\text{ab}} = \eta\cdot P_{\text{zu}}`],
        t: String.raw`Der Wirkungsgrad ist „abgegeben durch zugeführt“. Gesucht ist, was herauskommt. \(P_{\text{zu}}\) steht unten im Bruch (im <b>Nenner</b>).
          Nimmt man beide Seiten mal \(P_{\text{zu}}\), kürzt es sich rechts weg. Diese Formel gilt für <b>jede einzelne Stufe</b>: Sie gibt den Anteil \(\eta\) von dem weiter, was sie bekommt.` });
      for (let i = 1; i <= k; i++) {
        const Pin = P[i - 1], Pout = P[i], L = r.PVi[i - 1];
        st.push({ h: (k === 1 ? "Die Maschine: " : "Stufe " + i + ": ") + nm(i - 1), m: [
          String.raw`${Pm(i, k)} = ${em(i, k)}\cdot ${Pm(i - 1, k)} = ${U.ts(e[i - 1], 4)}\cdot ${tn(Pin)}${kW} ${eq(Pout)} ${k === 1 ? String.raw`\underline{\underline{${tn(Pout)}${kW}}}` : tn(Pout) + kW}`,
          String.raw`${Lm(i, k)} = ${Pm(i - 1, k)} - ${Pm(i, k)} = ${tn(Pin)}${kW} - ${tn(Pout)}${kW} ${eq(L)} ${tn(L)}${kW}`],
          t: (i === 1 ? "Die erste Stufe bekommt die ganze zugeführte Leistung" : String.raw`Diese Stufe bekommt <b>nicht</b> \(${PZ}\), sondern nur das, was die Stufe davor abgibt: \(${Pm(i - 1, k)}\)`) +
            String.raw`. Davon gibt sie den Anteil \(${em(i, k)} = ${U.ts(e[i - 1], 4)}\) weiter. Der Rest \(${Lm(i, k)}\) wird in der Stufe zu Wärme (Reibung, Erwärmung) — das ist der rote Pfeil` +
            (k === 1 ? "" : " Nr. " + i) + " im Bild." });
      }
      if (k >= 2) {
        const chain = k === 2
          ? String.raw`${PA} = \eta_2\cdot ${Pm(1, k)} = \eta_2\cdot(\eta_1\cdot ${PZ}) = \eta_1\cdot\eta_2\cdot ${PZ} \qquad\Big| :${PZ}`
          : String.raw`${PA} = \eta_3\cdot ${Pm(2, k)} = \eta_3\cdot(\eta_2\cdot ${Pm(1, k)}) = \eta_3\cdot\eta_2\cdot(\eta_1\cdot ${PZ}) = \eta_1\cdot\eta_2\cdot\eta_3\cdot ${PZ} \qquad\Big| :${PZ}`;
        const prodS = k === 2 ? String.raw`\eta_1\cdot\eta_2` : String.raw`\eta_1\cdot\eta_2\cdot\eta_3`;
        st.push({ h: "Herleitung: Warum man die Wirkungsgrade malnimmt", m: [chain, String.raw`\frac{${PA}}{${PZ}} = ${prodS} = ${EG}`],
          t: String.raw`Jede Stufe gibt nur den Anteil \(\eta_i\) von dem weiter, was sie bekommt. Wir setzen von hinten nach vorne ein:
            Für jede Leistung schreiben wir „\(\eta\) mal die Leistung davor“. Beim Malnehmen ist die Reihenfolge egal.
            Dann teilen wir beide Seiten durch \(${PZ}\) — rechts kürzt es sich weg. Links steht „abgegeben durch zugeführt“ für die <b>ganze</b> Anlage:
            Genau das ist der Gesamtwirkungsgrad.` });
        st.push({ h: "Gesamtwirkungsgrad ausrechnen", m: etaGesLines(r),
          t: String.raw`Die Wirkungsgrade der Stufen werden <b>multipliziert</b>. Dezimalzahl → Prozent: mal \(100\,\%\) (das Komma rutscht zwei Stellen nach rechts).
            Das darf man, weil \(100\,\% = \frac{100}{100} = 1\) ist — mit 1 malnehmen ändert den Wert nicht.` });
      } else {
        st.push({ h: "Gesamtwirkungsgrad", m: String.raw`\underline{\underline{${EG} = \eta = ${U.ts(e[0], 4)} = ${U.ts(e[0] * 100, 2)}\,\%}}`,
          t: "Bei nur einer Maschine ist der Gesamtwirkungsgrad einfach ihr eigener Wirkungsgrad." });
      }
      if (k >= 2) {
        st.push({ h: "Abgegebene Leistung in einem Schritt", m: [
          String.raw`${PA} = ${EG}\cdot ${PZ} = ${U.ts(r.etaGes, 6)}\cdot ${tn(r.Pzu)}${kW} ${eq(r.Pab)} \underline{\underline{${tn(r.Pab)}${kW}}}`,
          String.raw`${PA} ${eq(r.Pab)} ${tn(r.Pab)}\cdot 1000${Wt} ${eq(r.Pab * 1000, 1)} ${tn(r.Pab * 1000, 1)}${Wt}`],
          t: "Mit dem Gesamtwirkungsgrad geht es ohne die Zwischenschritte — und es kommt dasselbe heraus wie Stufe für Stufe. Gut zur Kontrolle. kW → W: mal 1000." });
        st.push({ h: "Gesamtverlust", m: [
          String.raw`${PVt} = ${PZ} - ${PA} = ${tn(r.Pzu)}${kW} - ${tn(r.Pab)}${kW} ${eq(r.PV)} \underline{\underline{${tn(r.PV)}${kW}}}`,
          String.raw`${PVt} = ${r.PVi.map((x, i) => Lm(i + 1, k)).join(" + ")} = ${r.PVi.map(x => tn(x)).join(" + ")} ${eq(r.PV)} ${tn(r.PV)}${kW}`],
          t: "Was vorne hineingeht und hinten nicht herauskommt, ist Verlust. Die Verluste der einzelnen Stufen ergeben zusammen genau diesen Gesamtverlust — die roten Pfeile zusammen sind so breit wie der Unterschied zwischen Anfang und Ende des blauen Pfeils." });
      } else {
        st.push({ h: "Abgegebene Leistung in Watt", k: "info", m: String.raw`${PA} ${eq(r.Pab)} ${tn(r.Pab)}${kW} = ${tn(r.Pab)}\cdot 1000${Wt} ${eq(r.Pab * 1000, 1)} ${tn(r.Pab * 1000, 1)}${Wt}`,
          t: "kW → W: mal 1000 (das Komma rutscht drei Stellen nach rechts)." });
      }
      st.push({ h: "Verlust mit dem Anteil 1 minus Wirkungsgrad", k: "info", m: String.raw`${PVt} = (1-${EG})\cdot ${PZ} = (1-${U.ts(r.etaGes, 6)})\cdot ${tn(r.Pzu)}${kW} = ${U.ts(1 - r.etaGes, 6)}\cdot ${tn(r.Pzu)}${kW} ${eq(r.PV)} ${tn(r.PV)}${kW}`,
        t: String.raw`Aus \(P_{\text{V}} = P_{\text{zu}} - \eta\cdot P_{\text{zu}}\) wird durch <b>Ausklammern</b> von \(P_{\text{zu}}\) die Form \((1-\eta)\cdot P_{\text{zu}}\).
          \(1-\eta\) ist der Anteil, der verloren geht: hier \(${U.ts((1 - r.etaGes) * 100, 2)}\,\%\).` });
      st.push({ h: "Probe", k: "res", m: [
        String.raw`${PZ} - ${PVt} = ${tn(r.Pzu)}${kW} - ${tn(r.PV)}${kW} ${eq(r.Pzu - r.PV)} ${tn(r.Pzu - r.PV)}${kW} = ${PA}\;\checkmark`,
        String.raw`\frac{${PA}}{${PZ}} = \frac{${tn(r.Pab)}${kW}}{${tn(r.Pzu)}${kW}} ${eq(r.Pab / r.Pzu)} ${U.ts(r.Pab / r.Pzu, 4)} = ${EG}\;\checkmark`],
        t: "Zugeführt minus Verlust muss genau die abgegebene Leistung ergeben (Energieerhaltung: Energie verschwindet nicht, sie wird nur umgewandelt). Und abgegeben durch zugeführt muss wieder der Gesamtwirkungsgrad sein." });
      if (e.some(x => x >= 0.99995)) st.push({ h: "Achtung: 100 Prozent", k: "warn",
        t: "Ein Wirkungsgrad von 100 % hieße: gar kein Verlust. Das gibt es in Wirklichkeit nicht — irgendwo ist immer Reibung, und dabei entsteht Wärme. Im Bild fehlt bei dieser Stufe deshalb der rote Pfeil." });
      if (k >= 2) {
        const sum = e.reduce((a, b) => a + b, 0), mn = Math.min(...e), es = e.map(x => U.ts(x, 4)).join(" + ");
        st.push({ h: "Typische Falle: addieren oder mitteln", k: "info", m: [
          String.raw`${es} = ${U.ts(sum, 4)} \;\ne\; ${EG}`,
          String.raw`\frac{${es}}{${k}} ${eq(sum / k)} ${U.ts(sum / k, 4)} \;\ne\; ${EG}`],
          t: String.raw`Beides ist <b>falsch</b>! Richtig ist nur das Produkt \(${EG} ${eq(r.etaGes)} ${U.ts(r.etaGes, 4)}\).
            Merke: Der Gesamtwirkungsgrad ist immer <b>kleiner als der kleinste</b> Einzelwirkungsgrad (hier \(${U.ts(mn, 4)}\)),
            weil jedes Malnehmen mit einer Zahl kleiner als 1 das Ergebnis weiter verkleinert.` });
      } else {
        st.push({ h: "Was bedeutet das?", k: "info",
          t: "Von je 100 W, die hineingehen, kommen " + U.fs(e[0] * 100, 2) + " W nutzbar heraus; " + U.fs(100 - e[0] * 100, 2) +
            " W werden zu Wärme. Ziehe am blauen Punkt oder am Regler: Je kleiner η, desto breiter der rote Verlustpfeil." });
      }
      return st;
    }

    function stRueck(r) {
      const k = r.k, e = r.e, P = r.P, st = [];
      st.push({ h: "Was ist gegeben, was ist gesucht?", m: [String.raw`${PA} = ${tn(r.Pab)}${kW}`].concat(etaGiven(k)),
        t: String.raw`Jetzt kennt man, was hinten <b>herauskommen</b> soll: \(${PA}\) (z. B. die Leistung, die eine Maschine am Ende braucht).
          Gesucht ist die <b>zugeführte</b> Leistung \(${PZ}\): Wie viel muss man vorne hineinstecken, damit nach allen Verlusten noch genug ankommt?` });
      st.push(pctStep(k, e));
      st.push({ h: "Einheiten: Kilowatt und Watt", k: "info", m: String.raw`${PA} = ${tn(r.Pab)}${kW} = ${tn(r.Pab)}\cdot 1000${Wt} ${eq(r.Pab * 1000, 1)} ${tn(r.Pab * 1000, 1)}${Wt}`,
        t: "Das k in kW heißt <b>Kilo</b> = tausend: 1 kW = 1000 W. Wir rechnen in kW weiter — alle Leistungen in derselben Einheit." });
      if (k >= 2) {
        st.push({ h: "Gesamtwirkungsgrad", m: etaGesLines(r),
          t: String.raw`Die Stufen sind hintereinandergeschaltet: Jede gibt nur den Anteil \(\eta_i\) von dem weiter, was sie bekommt. Darum gilt
            \(P_{\text{ab}} = ${k === 2 ? String.raw`\eta_1\cdot\eta_2` : String.raw`\eta_1\cdot\eta_2\cdot\eta_3`}\cdot P_{\text{zu}}\) — die Wirkungsgrade werden <b>multipliziert</b>
            (Herleitung im Modus „Antriebskette“).` });
      } else {
        st.push({ h: "Gesamtwirkungsgrad", m: String.raw`${EG} = \eta = ${U.ts(e[0], 4)}`, t: "Bei nur einer Maschine ist der Gesamtwirkungsgrad ihr eigener Wirkungsgrad." });
      }
      st.push({ h: "Formel nach der zugeführten Leistung umstellen", m: [
        String.raw`${EG} = \frac{${PA}}{${PZ}} \qquad\Big|\cdot ${PZ}`,
        String.raw`${EG}\cdot ${PZ} = ${PA} \qquad\Big| :${EG}`,
        String.raw`${PZ} = \frac{${PA}}{${EG}}`],
        t: String.raw`\(${PZ}\) steht im Nenner (unten im Bruch). Erst beide Seiten <b>mal</b> \(${PZ}\) — dann steht es oben.
          Dann beide Seiten <b>durch</b> \(${EG}\) teilen, damit \(${PZ}\) allein steht. Die Gegenrechnung von „mal“ ist immer „geteilt durch“.` });
      st.push({ h: "Zugeführte Leistung ausrechnen", m: [
        String.raw`${PZ} = \frac{${tn(r.Pab)}${kW}}{${U.ts(r.etaGes, 6)}} ${eq(r.Pzu)} \underline{\underline{${tn(r.Pzu)}${kW}}}`,
        String.raw`${PZ} ${eq(r.Pzu)} ${tn(r.Pzu)}\cdot 1000${Wt} ${eq(r.Pzu * 1000, 1)} ${tn(r.Pzu * 1000, 1)}${Wt}`],
        t: "Teilen durch eine Zahl kleiner als 1 macht das Ergebnis <b>größer</b>. Das muss so sein: Vorne muss mehr hinein, als hinten herauskommt — die Verluste kommen ja noch dazu." });
      if (k >= 2) {
        const ms = [];
        for (let i = k; i >= 1; i--) ms.push(String.raw`${Pm(i - 1, k)} = \frac{${Pm(i, k)}}{${em(i, k)}} = \frac{${tn(P[i])}${kW}}{${U.ts(e[i - 1], 4)}} ${eq(P[i - 1])} ${tn(P[i - 1])}${kW}`);
        st.push({ h: "Kontrolle: Stufe für Stufe rückwärts", k: "info", m: ms,
          t: "Man kann auch von hinten nach vorne gehen: Jede Stufe muss <b>mehr</b> bekommen, als sie abgibt — nämlich ihre Abgabe geteilt durch ihren Wirkungsgrad (dieselbe Umstellung wie oben, nur für eine Stufe). Am Ende steht wieder dieselbe zugeführte Leistung." });
        st.push({ h: "Verluste der einzelnen Stufen", m: r.PVi.map((x, i) => String.raw`${Lm(i + 1, k)} = ${Pm(i, k)} - ${Pm(i + 1, k)} ${eq(P[i])} ${tn(P[i])}${kW} - ${tn(P[i + 1])}${kW} ${eq(x)} ${tn(x)}${kW}`),
          t: "Jede Stufe verliert, was sie bekommt, minus was sie weitergibt." });
      }
      st.push({ h: "Gesamtverlust", m: String.raw`${PVt} = ${PZ} - ${PA} ${eq(r.Pzu)} ${tn(r.Pzu)}${kW} - ${tn(r.Pab)}${kW} ${eq(r.PV)} ${tn(r.PV)}${kW}`,
        t: "So viel Leistung wird in der Anlage zu Wärme." });
      st.push({ h: "Probe", k: "res", m: [
        String.raw`${PZ} - ${PVt} ${eq(r.Pzu)} ${tn(r.Pzu)}${kW} - ${tn(r.PV)}${kW} ${eq(r.Pzu - r.PV)} ${tn(r.Pzu - r.PV)}${kW} = ${PA}\;\checkmark`,
        String.raw`${EG}\cdot ${PZ} ${eq(r.Pzu)} ${U.ts(r.etaGes, 6)}\cdot ${tn(r.Pzu)}${kW} ${eq(r.etaGes * r.Pzu)} ${tn(r.etaGes * r.Pzu)}${kW} = ${PA}\;\checkmark`],
        t: "Zugeführt minus Verlust muss die gegebene abgegebene Leistung sein. Und rechnet man vorwärts (mal η<sub>ges</sub>), kommt wieder P<sub>ab</sub> heraus." });
      if (r.etaGes < 0.99995) st.push({ h: "Typische Falle: mal statt geteilt", k: "warn",
        m: String.raw`${tn(r.Pab)}${kW}\cdot ${U.ts(r.etaGes, 6)} ${eq(r.Pab * r.etaGes)} ${tn(r.Pab * r.etaGes)}${kW} \;\lt\; ${tn(r.Pab)}${kW} \qquad(\text{falsch!})`,
        t: String.raw`Wer hier mit \(\eta\) malnimmt statt teilt, bekommt <b>weniger</b> als \(P_{\text{ab}}\) heraus. Dann ginge vorne weniger hinein, als hinten herauskommt — unmöglich.
          Faustregel: \(P_{\text{zu}}\) gesucht → durch \(\eta\) teilen; \(P_{\text{ab}}\) gesucht → mit \(\eta\) malnehmen.` });
      if (e.some(x => x >= 0.99995)) st.push({ h: "Achtung: 100 Prozent", k: "warn",
        t: "Ein Wirkungsgrad von 100 % hieße: gar kein Verlust. Das gibt es in Wirklichkeit nicht — irgendwo ist immer Reibung." });
      return st;
    }

    function stHub(r) {
      const st = [], gS = String.raw`9{,}81\,\tfrac{\text{m}}{\text{s}^2}`, WH = String.raw`W_{\text{H}}`, FG = String.raw`\cF{F_G}`;
      const mS = tn(v.m, 1), hS = tn(v.h, 2), tS = tn(v.t, 1);
      st.push({ h: "Was ist gegeben, was ist gesucht?", m: [
        String.raw`m = ${mS}\,\text{kg},\qquad h = ${hS}\,\text{m},\qquad t = ${tS}\,\text{s}`,
        String.raw`\eta = ${U.ts(v.eta, 1)}\,\%,\qquad g = ${gS}`],
        t: String.raw`Ein Kran hebt eine Last <b>gleichmäßig</b> (mit gleichbleibender Geschwindigkeit) um die Höhe \(h\). Gesucht ist die Leistung \(${PZ}\),
          die der Antrieb aus dem Netz <b>aufnehmen</b> muss. Plan: Erst ausrechnen, was nutzbar <b>herauskommen</b> muss (Gewichtskraft → Hubarbeit → Hubleistung),
          dann mit dem Wirkungsgrad auf das schließen, was <b>hineingehen</b> muss. \(g = 9{,}81\,\tfrac{\text{m}}{\text{s}^2}\) ist die Fallbeschleunigung auf der Erde.` });
      st.push({ h: "Gewichtskraft der Last", m: String.raw`${FG} = m\cdot g = ${mS}\,\text{kg}\cdot ${gS} ${eq(r.FG, 2)} ${tn(r.FG, 2)}\,\text{N}`,
        t: String.raw`Die Erde zieht die Masse nach unten. Einheit: \(1\,\text{kg}\cdot\tfrac{\text{m}}{\text{s}^2} = 1\,\text{N}\) (Newton).
          Beim gleichmäßigen Heben zieht das Seil genau mit \(F_G\) nach oben — sonst würde die Last schneller oder langsamer (Gleichgewicht wie in Thema 3).` });
      st.push({ h: "Hubarbeit: die nutzbare Arbeit", m: [
        String.raw`${WH} = ${FG}\cdot h = ${tn(r.FG, 2)}\,\text{N}\cdot ${hS}\,\text{m} ${eq(r.W, 2)} ${tn(r.W, 2)}\,\text{J}`,
        String.raw`${tn(r.W, 2)}\,\text{J} = \frac{${tn(r.W, 2)}}{1000}\,\text{kJ} ${eq(r.W / 1000, 4)} ${tn(r.W / 1000, 4)}\,\text{kJ}`],
        t: String.raw`Arbeit = Kraft mal Weg. Hier zeigen Kraft (Seil zieht nach oben) und Weg (Last bewegt sich nach oben) in dieselbe Richtung.
          \(1\,\text{N}\cdot\text{m} = 1\,\text{J}\) (Joule). Kilo heißt tausend: J → kJ heißt durch 1000 teilen (Komma drei Stellen nach links).` });
      st.push({ h: "Abgegebene Leistung: die Hubleistung", m: [
        String.raw`${PA} = \frac{${WH}}{t} = \frac{${tn(r.W, 2)}\,\text{J}}{${tS}\,\text{s}} ${eq(r.Pab, 2)} ${tn(r.Pab, 2)}${Wt}`,
        String.raw`${tn(r.Pab, 2)}${Wt} = \frac{${tn(r.Pab, 2)}}{1000}${kW} ${eq(r.Pab / 1000, 4)} ${tn(r.Pab / 1000, 4)}${kW}`],
        t: String.raw`Leistung = Arbeit pro Zeit: Wie viel Arbeit wird in jeder Sekunde verrichtet? \(1\,\tfrac{\text{J}}{\text{s}} = 1\,\text{W}\) (Watt).
          Das ist die Leistung, die am Seil ankommen muss — also das, was der Antrieb <b>abgibt</b>.` });
      st.push({ h: "Prozent in Dezimalzahl umrechnen", m: String.raw`\eta = ${U.ts(v.eta, 1)}\,\% = \frac{${U.ts(v.eta, 1)}}{100} = ${U.ts(r.eta, 4)}`,
        t: "In Formeln immer mit der Dezimalzahl rechnen: durch 100 teilen. Das η gilt hier für den <b>ganzen</b> Antrieb (Motor, Getriebe und Trommel zusammen)." });
      st.push({ h: "Formel nach der zugeführten Leistung umstellen", m: [
        String.raw`\eta = \frac{${PA}}{${PZ}} \qquad\Big|\cdot ${PZ}`,
        String.raw`\eta\cdot ${PZ} = ${PA} \qquad\Big| :\eta`,
        String.raw`${PZ} = \frac{${PA}}{\eta}`],
        t: String.raw`\(${PZ}\) steht im Nenner (unten im Bruch). Erst beide Seiten mal \(${PZ}\) — dann steht es oben. Dann beide Seiten durch \(\eta\) teilen, damit \(${PZ}\) allein steht.` });
      st.push({ h: "Zugeführte Leistung ausrechnen", m: [
        String.raw`${PZ} = \frac{${tn(r.Pab, 2)}${Wt}}{${U.ts(r.eta, 4)}} ${eq(r.Pzu, 2)} \underline{\underline{${tn(r.Pzu, 2)}${Wt}}}`,
        String.raw`${tn(r.Pzu, 2)}${Wt} = \frac{${tn(r.Pzu, 2)}}{1000}${kW} ${eq(r.Pzu / 1000, 3)} ${tn(r.Pzu / 1000, 3)}${kW}`],
        t: "Durch eine Zahl kleiner als 1 teilen macht das Ergebnis größer — richtig so: Hinein muss mehr als heraus. In der Praxis wählt man den nächstgrößeren Motor aus dem Katalog." });
      st.push({ h: "Verlustleistung", m: String.raw`${PVt} = ${PZ} - ${PA} ${eq(r.Pzu, 2)} ${tn(r.Pzu, 2)}${Wt} - ${tn(r.Pab, 2)}${Wt} ${eq(r.PV, 2)} ${tn(r.PV, 2)}${Wt}`,
        t: "Diese Leistung wird während des Hebens in Motor, Getriebe und Seiltrommel zu Wärme (roter Pfeil)." });
      st.push({ h: "Energie für einen Hub", k: "info", m: [
        String.raw`W_{\text{zu}} = ${PZ}\cdot t ${eq(r.Pzu, 2)} ${tn(r.Pzu, 2)}${Wt}\cdot ${tS}\,\text{s} ${eq(r.Wzu, 2)} ${tn(r.Wzu, 2)}\,\text{J} ${eq(r.Wzu / 1000, 2)} ${tn(r.Wzu / 1000, 2)}\,\text{kJ}`,
        String.raw`W_{\text{V}} = W_{\text{zu}} - ${WH} ${eq(r.Wzu, 2)} ${tn(r.Wzu, 2)}\,\text{J} - ${tn(r.W, 2)}\,\text{J} ${eq(r.WV, 2)} ${tn(r.WV, 2)}\,\text{J}`],
        t: String.raw`Aus \(P = \frac{W}{t}\) folgt \(W = P\cdot t\) (beide Seiten mal \(t\)). So viel elektrische Energie nimmt der Kran für <b>einen</b> Hub auf; \(W_{\text{V}}\) davon wird zu Wärme.` });
      st.push({ h: "Probe", k: "res", m: [
        String.raw`${PZ} - ${PVt} ${eq(r.Pzu, 2)} ${tn(r.Pzu, 2)}${Wt} - ${tn(r.PV, 2)}${Wt} ${eq(r.Pzu - r.PV, 2)} ${tn(r.Pzu - r.PV, 2)}${Wt} = ${PA}\;\checkmark`,
        String.raw`\frac{${PA}}{${PZ}} ${eq(r.Pzu, 2)} \frac{${tn(r.Pab, 2)}${Wt}}{${tn(r.Pzu, 2)}${Wt}} ${eq(r.Pab / r.Pzu)} ${U.ts(r.Pab / r.Pzu, 4)} = \eta\;\checkmark`],
        t: "Zugeführt minus Verlust ergibt genau die Hubleistung. Und abgegeben durch zugeführt ist wieder der Wirkungsgrad." });
      st.push({ h: "Zweiter Weg: Kraft mal Geschwindigkeit", k: "info", m: [
        String.raw`v = \frac{h}{t} = \frac{${hS}\,\text{m}}{${tS}\,\text{s}} ${eq(r.vH)} ${tn(r.vH)}\,\tfrac{\text{m}}{\text{s}}`,
        String.raw`${PA} = ${FG}\cdot v ${eq(r.vH)} ${tn(r.FG, 2)}\,\text{N}\cdot ${tn(r.vH)}\,\tfrac{\text{m}}{\text{s}} ${eq(r.Pab, 2)} ${tn(r.Pab, 2)}${Wt}\;\checkmark`],
        t: String.raw`Bei gleichmäßiger Bewegung ist die Geschwindigkeit Weg durch Zeit. \(P = F\cdot v\) liefert dieselbe Hubleistung — eine schöne Kontrolle.` });
      if (r.eta >= 0.99995) st.push({ h: "Achtung: 100 Prozent", k: "warn", t: "η = 100 % hieße: gar kein Verlust. Einen solchen Antrieb gibt es nicht." });
      return st;
    }

    function stFZ(r) {
      const n = v.ns, st = [], FG = String.raw`\cF{F_G}`, Fu = String.raw`\cU{F}`, Fi = String.raw`\cU{F_{\text{ideal}}}`, FS = String.raw`\cU{F_S}`;
      const gS = tn(v.FG, 1), hS = tn(v.hFZ, 2), Wn = String.raw`W_{\text{nutz}}`, Wz = String.raw`W_{\text{zu}}`;
      st.push({ h: "Was ist gegeben, was ist gesucht?", m: [
        String.raw`${FG} = ${gS}\,\text{N},\qquad n = ${n}\ \text{tragende Seilstränge}`,
        String.raw`\eta = ${U.ts(v.etaFZ, 1)}\,\%,\qquad h = ${hS}\,\text{m}`],
        t: String.raw`Ein <b>Flaschenzug</b> hat oben feste Rollen und unten lose Rollen, an denen die Last hängt. <b>Tragende Seilstränge</b> sind die Seilstücke,
          an denen die untere (lose) Flasche hängt — im Bild grün nummeriert. Das freie Seilende, an dem man zieht, zählt nicht mit.
          Gesucht: die Zugkraft \(${Fu}\) ohne Reibung (ideal) und mit Reibung (wirklich).` });
      st.push({ h: "Ohne Reibung: Gleichgewicht an der losen Flasche", m: [
        String.raw`\sumV F_V = ${n}\cdot ${FS} - ${FG} \soll 0 \qquad\Big| +${FG}`,
        String.raw`${n}\cdot ${FS} = ${FG} \qquad\Big| :${n}`,
        String.raw`${Fi} = ${FS} = \frac{${FG}}{${n}} = \frac{${gS}\,\text{N}}{${n}} ${eq(r.Fideal, 2)} \underline{\underline{${tn(r.Fideal, 2)}\,\text{N}}}`],
        t: String.raw`Wir schneiden die untere Flasche frei (wie in Thema 3). In einem Seil ist die Kraft ohne Reibung überall gleich groß — wir nennen sie \(F_S\).
          ${n} Stränge ziehen nach oben (+), die Gewichtskraft zieht nach unten (−). Das Ausrufezeichen heißt: soll null sein (Gleichgewicht).
          Erst \(F_G\) auf die andere Seite bringen, dann durch ${n} teilen. Am freien Ende wirkt dieselbe Seilkraft.` });
      st.push({ h: "Seilweg am freien Ende", m: String.raw`s = n\cdot h = ${n}\cdot ${hS}\,\text{m} ${eq(r.s, 2)} ${tn(r.s, 2)}\,\text{m}`,
        t: String.raw`Hebt sich die Last um \(h\), wird <b>jeder</b> der ${n} tragenden Stränge um \(h\) kürzer. Dieses Seil muss man am freien Ende herausziehen.` });
      st.push({ h: "Goldene Regel der Mechanik", k: "info", m: [
        String.raw`${Fi}\cdot s = ${tn(r.Fideal, 2)}\,\text{N}\cdot ${tn(r.s, 2)}\,\text{m} ${eq(r.Fideal * r.s, 2)} ${tn(r.Fideal * r.s, 2)}\,\text{J}`,
        String.raw`${FG}\cdot h = ${gS}\,\text{N}\cdot ${hS}\,\text{m} ${eq(r.Wnutz, 2)} ${tn(r.Wnutz, 2)}\,\text{J}\;\checkmark`],
        t: "Ohne Reibung ist die Arbeit am Seil genauso groß wie die Hubarbeit: Was man an Kraft spart (nur ein n-tel), muss man an Weg zulegen (n-mal so lang)." });
      st.push({ h: "Prozent in Dezimalzahl umrechnen", m: String.raw`\eta = ${U.ts(v.etaFZ, 1)}\,\% = \frac{${U.ts(v.etaFZ, 1)}}{100} = ${U.ts(r.eta, 4)}`,
        t: "In Formeln immer mit der Dezimalzahl rechnen: durch 100 teilen." });
      st.push({ h: "Mit Reibung: Formel herleiten", m: [
        String.raw`\eta = \frac{${Wn}}{${Wz}} = \frac{${FG}\cdot h}{${Fu}\cdot s} = \frac{${FG}\cdot h}{${Fu}\cdot n\cdot h}`,
        String.raw`\eta = \frac{${FG}}{${Fu}\cdot n} \qquad\Big|\cdot ${Fu}`,
        String.raw`\eta\cdot ${Fu} = \frac{${FG}}{n} \qquad\Big| :\eta`,
        String.raw`${Fu} = \frac{${FG}}{n\cdot\eta}`],
        t: String.raw`Nutzbar ist die Hubarbeit \(F_G\cdot h\). Hineingesteckt wird die Zugarbeit „Zugkraft mal Seilweg“ \(F\cdot s\), und \(s = n\cdot h\).
          Die Höhe \(h\) steht oben und unten als Faktor → <b>kürzen</b> (die Hubhöhe spielt für die Kraft also keine Rolle).
          Dann \(F\) aus dem Nenner holen (beide Seiten mal \(F\)) und beide Seiten durch \(\eta\) teilen.` });
      st.push({ h: "Wirkliche Zugkraft ausrechnen", m: String.raw`${Fu} = \frac{${gS}\,\text{N}}{${n}\cdot ${U.ts(r.eta, 4)}} = \frac{${gS}\,\text{N}}{${U.ts(n * r.eta, 4)}} ${eq(r.F, 2)} \underline{\underline{${tn(r.F, 2)}\,\text{N}}}`,
        t: "Erst den Nenner ausrechnen (n mal η), dann teilen. Mit Reibung muss man mehr ziehen als ideal." });
      st.push({ h: "Vergleich: ideal und wirklich", k: "info", m: [
        String.raw`${Fu} = \frac{${Fi}}{\eta} = \frac{${tn(r.Fideal, 2)}\,\text{N}}{${U.ts(r.eta, 4)}} ${eq(r.F, 2)} ${tn(r.F, 2)}\,\text{N}`,
        String.raw`${Fu} - ${Fi} ${eq(r.F, 2)} ${tn(r.F, 2)}\,\text{N} - ${tn(r.Fideal, 2)}\,\text{N} ${eq(r.Fmehr, 2)} ${tn(r.Fmehr, 2)}\,\text{N}`],
        t: "Die wirkliche Kraft ist die ideale Kraft geteilt durch η. Die Mehrkraft braucht man nur, um die Reibung in den Rollenlagern und beim Biegen des Seils zu überwinden." });
      st.push({ h: "Probe über die Arbeit", k: "res", m: [
        String.raw`${Wz} = ${Fu}\cdot s ${eq(r.F, 2)} ${tn(r.F, 2)}\,\text{N}\cdot ${tn(r.s, 2)}\,\text{m} ${eq(r.Wzu, 2)} ${tn(r.Wzu, 2)}\,\text{J}`,
        String.raw`${Wn} = ${FG}\cdot h ${eq(r.Wnutz, 2)} ${tn(r.Wnutz, 2)}\,\text{J},\qquad W_{\text{V}} = ${Wz} - ${Wn} ${eq(r.WV, 2)} ${tn(r.WV, 2)}\,\text{J}`,
        String.raw`\frac{${Wn}}{${Wz}} = \frac{${tn(r.Wnutz, 2)}\,\text{J}}{${tn(r.Wzu, 2)}\,\text{J}} ${eq(r.etaCheck)} ${U.ts(r.etaCheck, 4)} = \eta\;\checkmark`],
        t: "Zugarbeit minus Reibungsverlust ergibt die Hubarbeit, und Hubarbeit durch Zugarbeit ist wieder der Wirkungsgrad. Das rechte Bild zeigt genau diesen Energiefluss." });
      if (r.eta >= 0.99995) st.push({ h: "Achtung: 100 Prozent", k: "warn", t: "Mit η = 100 % ist die wirkliche Kraft gleich der idealen. Das gibt es nur ohne jede Reibung — also nur als Gedankenexperiment." });
      if (n === 1) st.push({ h: "Nur ein Strang", k: "info", t: "Mit n = 1 ist es nur eine feste Rolle: Sie spart keine Kraft, sie lenkt nur die Richtung um (man zieht nach unten statt nach oben). Mit Reibung braucht man sogar mehr Kraft als F<sub>G</sub>." });
      return st;
    }

    /* ---------- Neu zeichnen ---------- */
    function upd() {
      const r = T.compute(v);
      const ng = U.s("g", {}); svg.insertBefore(ng, hl); svg.removeChild(g); g = ng;
      if (v.mode === "hub") {
        geo = drawHub(r);
        ctx.showOut([{ l: String.raw`Gewichtskraft \(\cF{F_G}\)`, v: ap(r.FG, 2) + sn(r.FG, 2) + " N", c: "F" },
          { l: String.raw`Hubarbeit \(W_{\text{H}}\)`, v: ap(r.W, 2) + sn(r.W, 2) + " J", c: "K" },
          { l: String.raw`abgegeben \(\cR{P_{\text{ab}}}\)`, v: ap(r.Pab, 2) + sn(r.Pab, 2) + " W", c: "R" },
          { l: String.raw`zugeführt \(\cR{P_{\text{zu}}}\)`, v: ap(r.Pzu, 2) + sn(r.Pzu, 2) + " W", c: "U" }]);
        U.steps(ctx.form, stHub(r));
      } else if (v.mode === "flaschenzug") {
        geo = drawFZ(r);
        ctx.showOut([{ l: "Zugkraft ohne Reibung (ideal)", v: ap(r.Fideal, 2) + sn(r.Fideal, 2) + " N", c: "K" },
          { l: String.raw`Zugkraft mit Reibung \(\cU{F}\)`, v: ap(r.F, 2) + sn(r.F, 2) + " N", c: "U" },
          { l: String.raw`Seilweg \(s\)`, v: ap(r.s, 2) + sn(r.s, 2) + " m", c: "K" }]);
        U.steps(ctx.form, stFZ(r));
      } else {
        geo = drawKette(r);
        const sought = v.mode === "rueckwaerts"
          ? { l: String.raw`zugeführt \(\cR{P_{\text{zu}}}\)`, v: ap(r.Pzu, 4) + sn(r.Pzu, 4) + " kW", c: "U" }
          : { l: String.raw`abgegeben \(\cR{P_{\text{ab}}}\)`, v: ap(r.Pab, 4) + sn(r.Pab, 4) + " kW", c: "U" };
        ctx.showOut([{ l: String.raw`Gesamtwirkungsgrad \(\eta_{\text{ges}}\)`, v: ap(r.etaGes, 4) + U.fs(r.etaGes, 4) + " = " + U.fs(U.round(r.etaGes, 4) * 100, 2) + " %", c: "K" },
          sought, { l: String.raw`Verluste \(\cF{P_{\text{V}}}\)`, v: ap(r.PV, 4) + sn(r.PV, 4) + " kW", c: "F" }]);
        U.steps(ctx.form, v.mode === "rueckwaerts" ? stRueck(r) : stKette(r));
      }
      handles.forEach(([a, b], i) => {
        const ok = geo && geo.X[i] != null, x = ok ? r1(geo.X[i]) : -100, y = ok ? r1(geo.yT + geo.w[i + 1]) : -100;
        [a, b].forEach(c => { c.setAttribute("cx", x); c.setAttribute("cy", y); });
      });
    }
    build();
  }
};
