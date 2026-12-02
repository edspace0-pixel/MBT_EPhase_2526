/* =====================================================================
   WERKZEUG „Sicherheitszahl“ (Thema 10)
   Modi:  nachweis   Bauteil: Schraube M4 … M24 + Festigkeitsklasse ODER Rundstab d + Stahl; Kraft F; ν_erf
                     → σ_vorh = F/A, ν_vorh = R_e/σ_vorh, ν_B = R_m/σ_vorh, σ_zul = R_e/ν_erf, F_zul = σ_zul·A, Ampel
          auslegung  F, ν_erf, Werkstoff → σ_zul = R_e/ν_erf, A_erf = F/σ_zul
                     → kleinste Schraube mit A_S ≥ A_erf  bzw.  d_erf = √(4·A_erf/π), auf ganze mm aufrunden; Probe
   Grafik: Spannungsskala 0 … R_m mit Zonen (erlaubt / Reserve / bleibend verformt / Bruch) und Marken
           σ_vorh (blau), σ_zul (grün), R_e, R_m; darunter σ_vorh-Kästchen: so oft σ_vorh in R_e passt, so groß ist ν.
           Nachweis: Ampel + Bauteil-Skizze.  Auslegung: Säulen A_S je Gewinde mit A_erf-Linie bzw. Maßstab für d (aufrunden).
   Griffe (bleibende Gruppe hg): blaue Marke σ_vorh → Kraft F (nur Nachweis), grüne Marke σ_zul → ν_erf.
   Farben in Formeln passend zur Grafik: \cF{F} Kraft, \cR{σ_vorh} blau, \cV{σ_zul} grün, \cU{} gesuchte Größe.
   Daten: ISO-Regelgewinde DIN 13 und Festigkeitsklassen-Schulregel aus WORKFLOW.md Abschnitt 5.
   ===================================================================== */
TOOL.sicherheit = {
  key: "sicherheit", thema: "sicherheit",
  title: "Sicherheitszahl",
  teaser: "Hält die Schraube? Spannung σ = F/A, Sicherheit ν = R<sub>e</sub>/σ und zulässige Spannung mit Ampel und Spannungsskala — oder rückwärts: die kleinste passende Schraube bzw. den nötigen Stabdurchmesser finden.",
  intro: String.raw`Die <b>Sicherheitszahl</b> \(\nu\) (griechischer Buchstabe „nü“) sagt, wie viel <b>Reserve</b> ein Bauteil hat:
    Wie viel Mal so groß ist die Grenze des Werkstoffs \(R_e\) wie die Spannung, die wirklich im Bauteil herrscht?
    Hier kannst du einen <b>Festigkeitsnachweis</b> machen (hält ein vorhandenes Bauteil?) oder ein Bauteil <b>auslegen</b>
    (wie groß muss es mindestens sein?). Links siehst du alle Spannungen auf einer Skala — \(\cR{\sigma_{\text{vorh}}}\) blau,
    \(\cV{\sigma_{\text{zul}}}\) grün —, rechts läuft die komplette Rechnung mit deinen Zahlen mit.`,
  howto: String.raw`<ul>
    <li><b>Art der Aufgabe:</b> „Nachweis“ prüft ein vorhandenes Bauteil: Hält es die Kraft mit der verlangten Sicherheit?
      „Auslegen“ geht rückwärts: Wie groß muss die Schraube oder der Stab mindestens sein?</li>
    <li><b>Bauteil:</b> Schraube M4 … M24 mit Festigkeitsklasse (z. B. 8.8) oder Rundstab mit Durchmesser \(d\) aus Baustahl S235, E295 oder S355.</li>
    <li><b>Ziehen:</b> Die <b>blaue</b> Marke ist die vorhandene Spannung \(\cR{\sigma_{\text{vorh}}}\) — ziehst du sie, ändert sich die Kraft.
      Die <b>grüne</b> Marke ist die zulässige Spannung \(\cV{\sigma_{\text{zul}}}\) — ziehst du sie, ändert sich die verlangte Sicherheit \(\nu_{\text{erf}}\).</li>
    <li><b>Die Skala:</b> grün = erlaubt (bis \(\sigma_{\text{zul}}\)), orange = Reserve (bis \(R_e\): das Bauteil federt noch zurück,
      aber die verlangte Reserve fehlt), rot = bleibend verformt (ab \(R_e\)), dunkelrot = Bruch (ab \(R_m\)).</li>
    <li><b>Die blauen Kästchen</b> sind \(\sigma_{\text{vorh}}\), mehrmals hintereinander gelegt. So oft, wie sie in \(R_e\) hineinpassen,
      so groß ist die Sicherheitszahl \(\nu_{\text{vorh}}\).</li>
    <li><b>Ampel:</b> grün = hält (Nachweis erfüllt), orange = hält nicht, weil die Reserve zu klein ist, rot = verformt sich bleibend oder reißt.</li>
    <li>Mehr dazu im Thema: <a href="#/thema/sicherheit/si-nachweis">Festigkeitsnachweis</a> und <a href="#/thema/sicherheit/si-auslegung">Auslegung</a>.</li></ul>`,
  /* ISO-Regelgewinde DIN 13: Maße in mm, A_S in mm² (as = Schreibweise wie in der Tabelle) */
  GW: [
    { n: "M4", d: 4, P: 0.7, d2: 3.545, d3: 3.141, AS: 8.78, as: "8,78" },
    { n: "M5", d: 5, P: 0.8, d2: 4.480, d3: 4.019, AS: 14.2, as: "14,2" },
    { n: "M6", d: 6, P: 1, d2: 5.350, d3: 4.773, AS: 20.1, as: "20,1" },
    { n: "M8", d: 8, P: 1.25, d2: 7.188, d3: 6.466, AS: 36.6, as: "36,6" },
    { n: "M10", d: 10, P: 1.5, d2: 9.026, d3: 8.160, AS: 58.0, as: "58,0" },
    { n: "M12", d: 12, P: 1.75, d2: 10.863, d3: 9.853, AS: 84.3, as: "84,3" },
    { n: "M16", d: 16, P: 2, d2: 14.701, d3: 13.546, AS: 157, as: "157" },
    { n: "M20", d: 20, P: 2.5, d2: 18.376, d3: 16.933, AS: 245, as: "245" },
    { n: "M24", d: 24, P: 3, d2: 22.051, d3: 20.319, AS: 353, as: "353" }
  ],
  /* Festigkeitsklassen x.y: R_m = x·100, R_e = x·y·10 (N/mm², Nennwerte, Schulregel) */
  FK: ["4.6", "4.8", "5.6", "5.8", "6.8", "8.8", "9.8", "10.9", "12.9"],
  /* Baustähle: R_e / R_m in N/mm² */
  ST: { S235: { Re: 235, Rm: 360 }, E295: { Re: 295, Rm: 490 }, S355: { Re: 355, Rm: 470 } },
  gw(n) { return this.GW.find(x => x.n === n) || this.GW[4]; },
  fkxy(s) { const p = String(s).split(".").map(Number); return { x: p[0], y: p[1] }; },
  werk(v) {
    if (v.teil === "stab") { const s = this.ST[v.st] || this.ST.S235; return { Re: s.Re, Rm: s.Rm }; }
    const k = this.fkxy(v.fk);
    return { Re: k.x * k.y * 10, Rm: k.x * 100, x: k.x, y: k.y };
  },
  presets: [
    { id: "nachweis", label: "Nachweis: M10, 8.8, 15 kN", v: { mode: "nachweis", teil: "schraube", g: "M10", fk: "8.8", st: "S235", d: 16, F: 15, nu: 2, bruch: false } },
    { id: "auslegung", label: "Auslegen: Schraube 8.8 für 25 kN", v: { mode: "auslegung", teil: "schraube", g: "M10", fk: "8.8", st: "S235", d: 16, F: 25, nu: 2, bruch: false } },
    { id: "stab", label: "Auslegen: Rundstab S235, 30 kN", v: { mode: "auslegung", teil: "stab", g: "M10", fk: "8.8", st: "S235", d: 16, F: 30, nu: 1.5, bruch: false } },
    { id: "bruch", label: String.raw`Bruchsicherheit \(\nu_B\): M10, 8.8`, v: { mode: "nachweis", teil: "schraube", g: "M10", fk: "8.8", st: "S235", d: 16, F: 15, nu: 2, bruch: true } }
  ],
  compute(v) {
    const T = TOOL.sicherheit, w = T.werk(v), Re = w.Re, Rm = w.Rm;
    const Fn = v.F * 1000, sigmaZul = Re / v.nu;                       /* Kraft in N; σ_zul = R_e / ν_erf */
    if (v.mode === "auslegung") {
      const Aerf = Fn / sigmaZul;                                       /* A_erf = F / σ_zul */
      if (v.teil === "stab") {
        const dErf = Math.sqrt(4 * Aerf / Math.PI);
        const dWahl = Math.max(1, Math.ceil(dErf - 1e-9));               /* immer aufrunden (ganze mm) */
        const A = Math.PI * dWahl * dWahl / 4, sigma = Fn / A;
        return { Re, Rm, sigmaZul, Aerf, dErf, dWahl, A, sigma, nu: Re / sigma, wahl: dWahl + " mm", ok: true };
      }
      const idx = T.GW.findIndex(x => x.AS >= Aerf * (1 - 1e-12));      /* kleinste Schraube mit A_S ≥ A_erf */
      const A = idx >= 0 ? T.GW[idx].AS : NaN, sigma = Fn / A;
      return { Re, Rm, sigmaZul, Aerf, idx, wahl: idx >= 0 ? T.GW[idx].n : "keine", A, sigma, nu: Re / sigma, ok: idx >= 0 };
    }
    const A = v.teil === "stab" ? Math.PI * v.d * v.d / 4 : T.gw(v.g).AS;
    const sigma = Fn / A, nu = Re / sigma, nuB = Rm / sigma;
    const ok = nu >= v.nu * (1 - 1e-12);
    /* Ampel: b = reißt (σ > R_m), r = bleibend verformt (σ > R_e), y = zu wenig Reserve, g = hält */
    const lamp = nuB < 1 ? "b" : nu < 1 ? "r" : ok ? "g" : "y";
    return { Re, Rm, A, sigma, nu, nuB, sigmaZul, Fzul: sigmaZul * A / 1000, ok, lamp };
  },
  tests: [
    { preset: "nachweis", expect: { sigma: 258.62069, nu: 2.474667, sigmaZul: 320, nuB: 3.093333, Fzul: 18.56, ok: true, lamp: "g" } },
    { preset: "auslegung", expect: { sigmaZul: 320, Aerf: 78.125, wahl: "M12", A: 84.3, sigma: 296.55991, nu: 2.15808 } },
    { preset: "stab", expect: { sigmaZul: 156.66667, Aerf: 191.48936, dErf: 15.614475, dWahl: 16, A: 201.06193, sigma: 149.20776, nu: 1.574985 } },
    { preset: "bruch", expect: { sigma: 258.62069, nu: 2.474667, nuB: 3.093333, ok: true } },
    { preset: "nachweis", v: { F: 30 }, expect: { sigma: 517.24138, nu: 1.237333, ok: false, lamp: "y" } },
    { preset: "nachweis", v: { g: "M4" }, expect: { sigma: 1708.42825, nuB: 0.468267, lamp: "b" } },
    { preset: "auslegung", v: { F: 200, fk: "4.6" }, expect: { sigmaZul: 120, Aerf: 1666.66667, wahl: "keine", ok: false } }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    const DEF = { mode: "nachweis", teil: "schraube", g: "M10", fk: "8.8", st: "S235", d: 16, F: 15, nu: 2, bruch: false };
    Object.keys(DEF).forEach(k => { if (v[k] == null) v[k] = DEF[k]; });
    if (!T.GW.some(x => x.n === v.g)) v.g = "M10";
    if (T.FK.indexOf(v.fk) < 0) v.fk = "8.8";
    if (!T.ST[v.st]) v.st = "S235";
    const W = 640, X0 = 40, X1 = 600;
    const svg = U.s("svg", { viewBox: "0 0 640 470", role: "img", "aria-label": "Spannungsskala mit vorhandener und zulässiger Spannung, Streckgrenze und Zugfestigkeit; Ampel bzw. Auswahl des Bauteils" }, ctx.viz);
    const hint = U.el("div", { class: "vhint", style: { position: "static", padding: "0 10px 6px" } }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    /* bleibende Gruppe für die Zieh-Griffe (wird nie neu angelegt, sonst bricht das Ziehen ab) */
    const hg = U.s("g", {}, svg);
    function mkHandle(c) {
      const grp = U.s("g", { class: "g" + c }, hg);
      const hit = U.s("circle", { r: 20, cx: -100, cy: -100, class: "hit" }, grp), dot = U.s("circle", { r: 7.5, cx: -100, cy: -100, class: "handle" }, grp);
      return { grp, place(x, y) { grp.style.display = ""; [hit, dot].forEach(e => { e.setAttribute("cx", x); e.setAttribute("cy", y); }); }, hide() { grp.style.display = "none"; } };
    }
    const hS = mkHandle("R"), hZ = mkHandle("V");
    let geo = null, dragging = false, smaxFix = 0, ctl = {};
    U.drag(svg, hS.grp, x => {
      if (!geo || v.mode !== "nachweis") return;
      dragging = true;
      const s = Math.max(0, geo.inv(x));                                         /* Spannung an der Mausposition */
      v.F = Math.min(300, Math.max(0.1, Math.round(s * geo.A / 100) / 10));      /* F = σ·A, in kN auf 0,1 gerundet */
      if (ctl.F) ctl.F.set(v.F);
      upd();
    }, () => { dragging = false; upd(); });
    U.drag(svg, hZ.grp, x => {
      if (!geo) return;
      dragging = true;
      const sz = Math.max(1, geo.inv(x));
      v.nu = Math.min(5, Math.max(0.5, Math.round(geo.Re / sz * 20) / 20));      /* ν = R_e/σ_zul, auf 0,05 gerundet */
      if (ctl.nu) ctl.nu.set(v.nu);
      upd();
    }, () => { dragging = false; upd(); });

    /* ---------- Regler ---------- */
    U.seg(ctx.ctl, { label: "Art der Aufgabe", value: v.mode, options: [["nachweis", "Nachweis: hält es?"], ["auslegung", "Auslegen: wie groß?"]], on: m => { v.mode = m; build(); } });
    U.seg(ctx.ctl, { label: "Bauteil", value: v.teil, options: [["schraube", "Schraube"], ["stab", "Rundstab"]], on: m => { v.teil = m; build(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);
    function build() {
      U.clear(box); ctl = {};
      if (v.teil === "schraube") {
        if (v.mode === "nachweis") U.seg(box, { label: "Gewinde", value: v.g, options: T.GW.map(x => [x.n, x.n]), on: x => { v.g = x; smaxFix = 0; upd(); } });
        U.seg(box, { label: "Festigkeitsklasse", value: v.fk, options: T.FK.map(x => [x, x]), on: x => { v.fk = x; smaxFix = 0; upd(); } });
      } else {
        if (v.mode === "nachweis") ctl.d = U.slider(box, { label: String.raw`Durchmesser \(d\)`, min: 3, max: 60, step: 0.5, value: v.d, unit: "mm", d: 1, on: x => { v.d = x; upd(); } });
        U.seg(box, { label: "Stahl", value: v.st, options: Object.keys(T.ST).map(k => [k, k]), on: x => { v.st = x; smaxFix = 0; upd(); } });
      }
      ctl.F = U.slider(box, { label: String.raw`Zugkraft \(\cF{F}\)`, min: 0.1, max: 300, step: 0.1, value: v.F, unit: "kN", d: 2, on: x => { v.F = x; upd(); } });
      ctl.nu = U.slider(box, { label: String.raw`verlangte Sicherheit \(\nu_{\text{erf}}\)`, min: 0.5, max: 5, step: 0.05, value: v.nu, unit: "", d: 2, on: x => { v.nu = x; upd(); } });
      if (v.mode === "nachweis") U.check(box, { label: String.raw`auch die Sicherheit gegen Bruch \(\nu_B\) berechnen`, value: v.bruch, on: x => { v.bruch = x; upd(); } });
      smaxFix = 0;
      upd();
    }

    /* ---------- kleine Helfer ---------- */
    const FF = String.raw`\cF{F}`, SV = String.raw`\cR{\sigma_{\text{vorh}}}`, SZ = String.raw`\cV{\sigma_{\text{zul}}}`,
      NV = String.raw`\cU{\nu_{\text{vorh}}}`, NE = String.raw`\nu_{\text{erf}}`, NB = String.raw`\cU{\nu_B}`,
      AE = String.raw`\cU{A_{\text{erf}}}`, DE = String.raw`\cU{d_{\text{erf}}}`, NM = String.raw`\,\text{N/mm}^2`;
    /* „=“ wenn die gezeigte Zahl exakt ist, sonst „≈“ */
    const eq = (x, d = 2) => (isFinite(x) && Math.abs(U.round(x, d) - x) < 1e-9 ? "=" : String.raw`\approx`);
    /* TeX-Zahl mit Tausender-Abstand ab 10 000: 15000 → 15\,000 */
    const tn = (x, d = 2) => { const s = U.ts(x, d), m = /^(-?)(\d+)(.*)$/.exec(s); if (!m || m[2].length < 5) return s; return m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") + m[3]; };
    const tas = x => x.as.replace(",", "{,}");
    /* Nachkommastellen für ν: mehr, wenn ν sehr nah an ν_erf liegt (sonst sähe „2,00 < 2“ komisch aus) */
    const dn = x => (Math.abs(x - v.nu) < 0.005 ? 4 : 2);
    /* SVG-Text mit beliebig vielen Indizes: "σ_vorh = 258 ≤ σ_zul" */
    function lab(gr, x, y, s, o = {}) {
      const t = U.s("text", { x, y, class: (o.cls || (o.it ? "tx" : "tv")) + " t" + (o.c || "K"), "text-anchor": o.anchor || "middle", "dominant-baseline": "middle" }, gr);
      if (o.style) t.setAttribute("style", o.style);
      const re = /_\{([^}]*)\}|_([A-Za-z0-9]+)/g;
      let last = 0, m, low = false;
      const plain = str => { const sp = U.s("tspan", low ? { dy: "-0.32em" } : {}, t); sp.textContent = str; low = false; };
      while ((m = re.exec(s))) {
        if (m.index > last) plain(s.slice(last, m.index));
        const sb = U.s("tspan", { dy: low ? "0" : "0.32em", "font-size": "74%" }, t);
        sb.textContent = m[1] != null ? m[1] : m[2]; low = true;
        last = re.lastIndex;
      }
      if (last < s.length) plain(s.slice(last));
      return t;
    }
    const mix = (c, p) => "color-mix(in srgb,var(--c" + c + ") " + p + "%,transparent)";

    /* ---------- Zeichnen: Spannungsskala ---------- */
    function drawScale(r, sig, sigTxt, top) {
      const Re = r.Re, Rm = r.Rm, sz = r.sigmaZul;
      if (!(dragging && smaxFix)) {
        let m = Rm * 1.1;
        [sig, sz].forEach(s => { if (isFinite(s) && s > Rm * 1.02) m = Math.max(m, s * 1.08); });
        smaxFix = Math.min(m, Rm * 2.2);
      }
      const smax = smaxFix, k = (X1 - X0) / smax;
      const X = s => X0 + Math.max(0, Math.min(s, smax)) * k;
      const yT = top + 62, yB = yT + 32;
      lab(g, X0, top + 8, "Spannungsskala: Spannung σ in N/mm²", { anchor: "start", c: "G", cls: "ts" });
      /* Zonen */
      const xsig = sigTxt && isFinite(sig) ? X(sig) : -999;
      const zone = (a, b, fill, txt) => {
        const xa = X(a), xb = X(b);
        if (xb - xa < 0.5) return;
        U.s("rect", { x: xa, y: yT, width: xb - xa, height: yB - yT, style: "fill:" + fill + ";stroke:none" }, g);
        /* Zonen-Name nicht über die blaue Marke schreiben: dann in den breiteren Teil daneben */
        let pa = xa, pb = xb;
        if (xsig > xa && xsig < xb) { if (xsig - xa > xb - xsig) pb = xsig - 4; else pa = xsig + 4; }
        if (txt && pb - pa > txt.length * 6.6 + 10) lab(g, (pa + pb) / 2, (yT + yB) / 2, txt, { cls: "ts", c: "K" });
      };
      zone(0, Math.min(sz, Re), mix("V", 22), "erlaubt");
      zone(Math.min(sz, Re), Re, mix("U", 24), "Reserve");
      zone(Re, Rm, mix("F", 20), "bleibend verformt");
      zone(Rm, smax, mix("F", 45), "Bruch");
      U.s("rect", { x: X0, y: yT, width: X1 - X0, height: yB - yT, class: "thin" }, g);
      /* Teilung (Zahlen nicht direkt unter einer Marke, damit nichts überlappt) */
      const marks = [X(sz), X(Re), X(Rm)];
      const step = U.nice(smax / 7);
      for (let i = 0; i * step <= smax + 1e-9; i++) {
        const x = X(i * step);
        U.s("line", { x1: x, y1: yB, x2: x, y2: yB + 5, class: "thin" }, g);
        if (marks.every(mm => Math.abs(mm - x) > 20)) lab(g, x, yB + 15, U.fs(i * step, 0), { cls: "ts", c: "G" });
      }
      /* Marken R_e, R_m (schwarz) und σ_zul (grün, gestrichelt) */
      U.s("line", { x1: X(Re), y1: yT - 5, x2: X(Re), y2: yB + 5, class: "ln" }, g);
      U.s("line", { x1: X(Rm), y1: yT - 5, x2: X(Rm), y2: yB + 5, class: "ln" }, g);
      U.s("line", { x1: X(sz), y1: yT - 7, x2: X(sz), y2: yB + 7, class: "dash", style: "stroke:var(--cV);stroke-width:3;fill:none" }, g);
      /* Beschriftungen unter der Skala, in Zeilen verteilt, damit sie sich nicht überdecken */
      const items = [{ x: X(sz), t: "σ_zul = " + U.fs(sz, 2), c: "V" }, { x: X(Re), t: "R_e = " + U.fs(Re, 0), c: "K" }, { x: X(Rm), t: "R_m = " + U.fs(Rm, 0), c: "K" }]
        .sort((a, b) => a.x - b.x);
      const rows = [yB + 38, yB + 58, yB + 78], placed = [[], [], []];
      let maxRi = 0;
      items.forEach(it => {
        const w = it.t.length * 6.8 + 8, cx = Math.max(8 + w / 2, Math.min(W - 8 - w / 2, it.x));
        let ri = 0;
        while (ri < 2 && !placed[ri].every(p => Math.abs(p.cx - cx) > (p.w + w) / 2 + 6)) ri++;
        placed[ri].push({ cx, w }); maxRi = Math.max(maxRi, ri);
        U.s("line", { x1: it.x, y1: yB + 8, x2: cx, y2: rows[ri] - 9, class: "help" }, g);
        lab(g, cx, rows[ri], it.t, { c: it.c });
      });
      const out = { X, k, smax, inv: x => (x - X0) / k, xz: X(sz), yz: yB + 2, bottom: rows[maxRi] + 10, xs: null, ys: top + 42 };
      /* σ_vorh: blauer Zeiger von oben (Griff oben am Zeiger, Text darüber) */
      if (sigTxt && isFinite(sig)) {
        const xs = X(sig);
        U.arrow(g, xs, top + 42, xs, yT - 2, { c: "R", w: 3, head: 11 });
        U.s("line", { x1: xs, y1: yT, x2: xs, y2: yB, style: "stroke:var(--cR);stroke-width:3.5" }, g);
        const anc = xs < X0 + 120 ? "start" : xs > X1 - 120 ? "end" : "middle";
        lab(g, anc === "start" ? Math.max(8, xs - 10) : anc === "end" ? Math.min(W - 8, xs + 10) : xs, top + 24, sigTxt + (sig > smax ? "  (weiter rechts)" : ""), { c: "R", anchor: anc, style: "font-weight:700" });
        out.xs = xs;
      }
      return out;
    }

    /* ---------- Zeichnen: „Wie oft passt σ_vorh hinein?“ ---------- */
    function drawFactor(r, y, lim, limTxt, n, nuTxt, sc) {
      const sig = r.sigma, w1 = sig * sc.k, xl = sc.X(lim);
      lab(g, X0, y, "Wie oft passt σ_vorh in " + limTxt + " hinein?   " + nuTxt + " = " + limTxt + " : σ_vorh = " + U.fs(n, 2), { anchor: "start", c: "K" });
      const yb = y + 14, hb = 20;
      const full = "fill:" + mix("R", 20) + ";stroke:var(--cR);stroke-width:1.2", part = "fill:" + mix("R", 8) + ";stroke:var(--cR);stroke-width:1.2;stroke-dasharray:4 3";
      if (!(w1 > 0)) return;
      if (n >= 1 && (n > 16 || w1 < 9)) {
        U.s("rect", { x: X0, y: yb, width: xl - X0, height: hb, style: full }, g);
        lab(g, (X0 + xl) / 2, yb + hb / 2, "σ_vorh passt " + U.fs(n, 1) + "-mal hinein", { cls: "ts", c: "K" });
      } else if (n >= 1) {
        const nf = Math.floor(n + 1e-9);
        for (let i = 0; i < nf; i++) {
          U.s("rect", { x: X0 + i * w1, y: yb, width: w1, height: hb, style: full }, g);
          if (w1 > 14) lab(g, X0 + (i + 0.5) * w1, yb + hb / 2, String(i + 1), { cls: "ts", c: "K" });
        }
        const rest = n - nf;
        if (rest * w1 > 0.8) {
          U.s("rect", { x: X0 + nf * w1, y: yb, width: rest * w1, height: hb, style: part }, g);
          if (rest * w1 > 30) lab(g, X0 + (nf + rest / 2) * w1, yb + hb / 2, U.fs(rest, 2), { cls: "ts", c: "K" });
        }
      } else {
        const xe = Math.min(X1, X0 + w1);
        U.s("rect", { x: X0, y: yb, width: xe - X0, height: hb, style: part }, g);
        /* Text in den breiteren Teil links oder rechts der Grenzlinie, damit er die Linie nicht kreuzt */
        const tx = xl - X0 > xe - xl ? (X0 + xl) / 2 : (xl + xe) / 2;
        lab(g, tx, yb + hb / 2, "1 · σ_vorh ist größer als " + limTxt, { cls: "ts", c: "K" });
      }
      U.s("line", { x1: xl, y1: yb - 5, x2: xl, y2: yb + hb + 5, class: "ln" }, g);
      const yd = yb + hb + 11;
      U.dim(g, X0, yd, xl, yd, null);
      const txt = limTxt + " = " + (n < 1 ? "nur " : "") + U.fs(n, 2) + " · σ_vorh";
      if (xl - X0 > 170) lab(g, (X0 + xl) / 2, yd + 13, txt, { c: "G" });
      else lab(g, X0, yd + 13, txt, { c: "G", anchor: "start" });
    }

    /* ---------- Zeichnen: Ampel + Urteil ---------- */
    function drawAmpel(r, y) {
      U.s("rect", { x: 40, y, width: 50, height: 132, class: "body" }, g);
      [["F", "br"], ["U", "y"], ["V", "g"]].forEach(([c, on], i) => {
        const act = on.indexOf(r.lamp) >= 0;
        U.s("circle", { cx: 65, cy: y + 24 + i * 42, r: 16, class: act ? "mk" + c : null,
          style: act ? "stroke:var(--ink);stroke-width:1.5" : "fill:" + mix(c, 14) + ";stroke:var(--line);stroke-width:1.5" }, g);
      });
      const V = { g: ["hält ✓", "V", "Nachweis erfüllt"], y: ["hält nicht ✗", "U", "zu wenig Reserve"],
        r: ["hält nicht ✗", "F", "verformt sich bleibend"], b: ["hält nicht ✗", "F", "reißt!"] }[r.lamp];
      lab(g, 106, y + 22, V[0], { c: V[1], anchor: "start", style: "font-weight:700" });
      lab(g, 106, y + 46, V[2], { c: V[1], anchor: "start" });
      const nuS = U.fs(r.nu, dn(r.nu)), cmp = r.ok ? " ≥ " : " < ";
      lab(g, 106, y + 76, "ν_vorh = " + nuS + cmp + "ν_erf = " + U.fs(v.nu, 2), { anchor: "start", cls: "ts", c: "G" });
      lab(g, 106, y + 96, "σ_vorh = " + U.fs(r.sigma, 2) + (r.ok ? " ≤ " : " > ") + "σ_zul = " + U.fs(r.sigmaZul, 2), { anchor: "start", cls: "ts", c: "G" });
      if (r.lamp === "r") lab(g, 106, y + 116, "σ_vorh > R_e: bleibende Verformung", { anchor: "start", cls: "ts", c: "F" });
      if (r.lamp === "b") lab(g, 106, y + 116, "σ_vorh > R_m: Bruch", { anchor: "start", cls: "ts", c: "F" });
    }

    /* ---------- Zeichnen: Bauteil-Skizze (Zug) ---------- */
    function drawTeil(r, y) {
      const cy = y + 54;
      lab(g, 530, cy - 34, "F = " + U.fs(v.F, 2) + " kN (Zug)", { c: "F" });
      if (v.teil === "schraube") {
        const gw = T.gw(v.g);
        U.s("rect", { x: 470, y: cy - 24, width: 18, height: 48, class: "body" }, g);
        U.s("rect", { x: 488, y: cy - 10, width: 100, height: 20, class: "body" }, g);
        for (let i = 0; i < 9; i++) { const x = 536 + i * 5.6; U.s("line", { x1: x, y1: cy - 10, x2: x + 4, y2: cy + 10, class: "thin" }, g); }
        U.arrow(g, 470, cy, 430, cy, { c: "F", w: 3 });
        U.arrow(g, 588, cy, 628, cy, { c: "F", w: 3 });
        lab(g, 530, cy + 36, gw.n + " · Klasse " + v.fk);
        lab(g, 530, cy + 58, "A_S = " + gw.as + " mm²", { cls: "ts", c: "G" });
      } else {
        const th = Math.max(8, Math.min(40, 6 + v.d * 0.6));
        U.s("rect", { x: 466, y: cy - th / 2, width: 130, height: th, class: "body" }, g);
        U.arrow(g, 466, cy, 428, cy, { c: "F", w: 3 });
        U.arrow(g, 596, cy, 632, cy, { c: "F", w: 3 });
        lab(g, 530, cy + 36, "Rundstab Ø " + U.fs(v.d, 1) + " mm · " + v.st);
        lab(g, 530, cy + 58, "A = π·d²/4 = " + U.fs(r.A, 2) + " mm²", { cls: "ts", c: "G" });
      }
    }

    /* ---------- Zeichnen: Auslegung Schraube (Säulen A_S) ---------- */
    function drawChart(r, y) {
      const Amax = Math.max(353, isFinite(r.Aerf) ? Math.min(r.Aerf, 3000) * 1.06 : 0);
      const base = y + 206, k = 160 / Amax;
      lab(g, X0, y + 8, "Spannungsquerschnitt A_S der Gewinde in mm²", { anchor: "start", cls: "ts", c: "G" });
      U.s("line", { x1: 376, y1: y + 8, x2: 404, y2: y + 8, class: "dash", style: "stroke:var(--cU);stroke-width:2.5" }, g);
      lab(g, 410, y + 8, "A_erf = " + U.fs(r.Aerf, 2) + " mm²", { anchor: "start", c: "U" });
      U.s("line", { x1: 44, y1: base, x2: 620, y2: base, class: "ln" }, g);
      T.GW.forEach((gw, i) => {
        const cx = 76 + i * 62, bw = 38, h = Math.max(1.5, gw.AS * k), passt = gw.AS >= r.Aerf * (1 - 1e-12), sel = i === r.idx;
        U.s("rect", { x: cx - bw / 2, y: base - h, width: bw, height: h,
          style: sel ? "fill:" + mix("R", 30) + ";stroke:var(--cR);stroke-width:2.5" : passt ? "fill:" + mix("V", 18) + ";stroke:var(--cV);stroke-width:1" : "fill:" + mix("F", 14) + ";stroke:var(--cF);stroke-width:1" }, g);
        lab(g, cx, base - h - 10, gw.as, { cls: "ts", c: sel ? "R" : "G" });
        lab(g, cx, base + 16, gw.n, { c: sel ? "R" : "K", style: sel ? "font-weight:700" : null });
        lab(g, cx, base + 37, sel ? "✓ gewählt" : passt ? "✓" : "✗", { c: sel ? "R" : passt ? "V" : "F" });
      });
      const ya = base - Math.min(r.Aerf, Amax) * k;
      U.s("line", { x1: 44, y1: ya, x2: 620, y2: ya, class: "dash", style: "stroke:var(--cU);stroke-width:2.2" }, g);
      if (r.idx < 0) lab(g, 330, y + 34, "Keine Schraube bis M24 reicht!", { c: "F", style: "font-weight:700" });
      return base + 48;
    }

    /* ---------- Zeichnen: Auslegung Rundstab (Maßstab + Kreise) ---------- */
    function drawStab(r, y) {
      const dE = r.dErf, dW = r.dWahl;
      lab(g, X0, y + 8, "Durchmesser in mm: erforderlich → gewählt", { anchor: "start", cls: "ts", c: "G" });
      const a = Math.max(0, Math.floor(dE) - 2), b = a + 6, xa = 60, xb = 330, yR = y + 96;
      const xd = d => xa + (d - a) / (b - a) * (xb - xa);
      U.s("line", { x1: xa - 8, y1: yR, x2: xb + 8, y2: yR, class: "ln" }, g);
      for (let i = 0; i <= (b - a) * 2; i++) {
        const d = a + i / 2, x = xd(d), big = i % 2 === 0;
        U.s("line", { x1: x, y1: yR, x2: x, y2: yR + (big ? 9 : 5), class: "thin" }, g);
        if (big && Math.abs(d - dW) > 1e-9) lab(g, x, yR + 22, String(d), { cls: "ts", c: "G" });
      }
      U.arrow(g, xd(dE), y + 44, xd(dE), yR - 2, { c: "U", w: 2.5 });
      lab(g, xd(dE), y + 32, "d_erf = " + U.fs(dE, 2) + " mm", { c: "U" });
      U.arrow(g, xd(dW), yR + 54, xd(dW), yR + 2, { c: "R", w: 2.5 });
      lab(g, xd(dW), yR + 66, "gewählt: d = " + dW + " mm", { c: "R", style: "font-weight:700" });
      if (xd(dW) - xd(dE) > 6) {
        U.arrow(g, xd(dE) + 2, yR - 16, xd(dW) - 1, yR - 16, { c: "K", w: 1.6, head: 7 });
        lab(g, xd(dW) + 8, yR - 18, "aufrunden", { cls: "ts", c: "K", anchor: "start" });
      }
      lab(g, xa - 10, yR + 96, "Rundstäbe gibt es in ganzen mm:", { cls: "ts", c: "G", anchor: "start" });
      lab(g, xa - 10, yR + 114, "immer aufrunden, nie abrunden!", { cls: "ts", c: "G", anchor: "start" });
      /* Querschnitte: gewählt (blau) und erforderlich (orange, gestrichelt) */
      const cx = 502, cy = y + 104, R = 72, rE = R * dE / dW;
      U.s("circle", { cx, cy, r: R, style: "fill:" + mix("R", 18) + ";stroke:var(--cR);stroke-width:2.2" }, g);
      U.s("circle", { cx, cy, r: rE, class: "dash", style: "fill:none;stroke:var(--cU);stroke-width:2" }, g);
      U.dim(g, cx - R, cy, cx + R, cy, null);
      lab(g, cx, cy - 13, "d = " + dW + " mm", { c: "R" });
      lab(g, cx, y + 196, "A = " + U.fs(r.A, 2) + " mm² (blau)", { c: "R" });
      lab(g, cx, y + 216, "A_erf = " + U.fs(r.Aerf, 2) + " mm² (gestrichelt)", { c: "U" });
      return y + 226;
    }

    /* ---------- Rechnung: gemeinsame Bausteine ---------- */
    function stepGegeben(sch) {
      return { h: "Kraft in Newton umrechnen", m: String.raw`${FF} = ${U.ts(v.F)}\,\text{kN} = ${U.ts(v.F)}\cdot 1000\,\text{N} = ${tn(v.F * 1000, 1)}\,\text{N}`,
        t: String.raw`Es gilt \(1\,\text{kN} = 1000\,\text{N}\), also mal 1000. Warum? \(R_e\) und \(R_m\) stehen in \(\text{N/mm}^2\).
          Ist die Kraft in N und die Fläche in mm², kommt die Spannung auch in \(\text{N/mm}^2\) heraus — dann kann man sie direkt mit \(R_e\) vergleichen.` };
    }
    function stepNuWarn() {
      if (v.nu < 1 - 1e-9) return { k: "warn", h: "Achtung: verlangte Sicherheit kleiner als 1", m: String.raw`${NE} = ${U.ts(v.nu)} \lt 1`,
        t: String.raw`Das ist unsinnig: Dann wäre die erlaubte Spannung \(\sigma_{\text{zul}}\) größer als die Streckgrenze \(R_e\).
          Man würde also erlauben, dass sich das Bauteil <b>bleibend verformt</b>. Eine verlangte Sicherheit muss immer größer als 1 sein.` };
      if (Math.abs(v.nu - 1) < 1e-9) return { k: "info", h: "Sicherheit genau 1 heißt: keine Reserve",
        t: String.raw`Mit \(\nu_{\text{erf}} = 1\) darf die Spannung bis genau an die Streckgrenze gehen. In der Praxis verlangt man immer mehr als 1,
          weil Kräfte, Werkstoffe und Maße schwanken.` };
      return null;
    }
    function stepWerk(w) {
      if (v.teil === "schraube") {
        const x = w.x, y = w.y;
        return { h: String.raw`Werkstoff: \(R_e\) und \(R_m\) aus der Festigkeitsklasse`, m: [
          String.raw`\text{Klasse } ${v.fk}:\qquad x = ${x},\quad y = ${y}`,
          String.raw`R_m = x\cdot 100${NM} = ${x}\cdot 100${NM} = ${w.Rm}${NM}`,
          String.raw`R_e = x\cdot y\cdot 10${NM} = ${x}\cdot ${y}\cdot 10${NM} = ${w.Re}${NM}`],
          t: String.raw`Die Festigkeitsklasse steht auf dem Schraubenkopf. Erste Zahl mal 100 ergibt die <b>Zugfestigkeit</b> \(R_m\) (da reißt die Schraube).
            Beide Zahlen malnehmen und dann mal 10 ergibt die <b>Streckgrenze</b> \(R_e\) (ab da verformt sie sich bleibend).
            Kontrolle: \(R_e : R_m = ${w.Re} : ${w.Rm} = ${U.ts(y / 10, 1)}\) — das ist die zweite Zahl geteilt durch 10.` +
            (x >= 8 ? String.raw` Ab Klasse 8.8 heißt die Streckgrenze genau genommen \(R_{p0{,}2}\) (0,2-%-Dehngrenze); gerechnet wird genauso.` : "") };
      }
      return { h: String.raw`Werkstoff: \(R_e\) und \(R_m\) des Stahls`, m: String.raw`\text{${v.st}}:\qquad R_e = ${w.Re}${NM},\qquad R_m = ${w.Rm}${NM}`,
        t: String.raw`Bei Baustählen steht die Streckgrenze schon im Namen: ${v.st} → \(R_e = ${w.Re}\,\text{N/mm}^2\).
          Die Zugfestigkeit \(R_m\) steht in der Werkstofftabelle.` };
    }
    function stepZul(r, w, titel) {
      return { h: titel, m: [
        String.raw`${NE} = \frac{R_e}{${SZ}} \qquad\Big|\cdot ${SZ}`,
        String.raw`${NE}\cdot ${SZ} = R_e \qquad\Big|:${NE}`,
        String.raw`${SZ} = \frac{R_e}{${NE}} = \frac{${w.Re}${NM}}{${U.ts(v.nu)}} ${eq(r.sigmaZul)} ${U.ts(r.sigmaZul)}${NM}`],
        t: String.raw`Die Sicherheitszahl gilt auch mit der <b>zulässigen</b> Spannung: \(\nu_{\text{erf}} = R_e/\sigma_{\text{zul}}\).
          Gesucht ist \(\sigma_{\text{zul}}\), es steht aber unter dem Bruchstrich. Darum zuerst beide Seiten <b>mal</b> \(\sigma_{\text{zul}}\) — dann ist der Bruch weg.
          Danach beide Seiten <b>durch</b> \(\nu_{\text{erf}}\), damit \(\sigma_{\text{zul}}\) allein steht. \(\sigma_{\text{zul}}\) ist die größte Spannung,
          die bei der verlangten Sicherheit <b>erlaubt</b> ist (grüne Marke in der Grafik).` };
    }

    /* ---------- Rechnung: Nachweis ---------- */
    function stepsNachweis(r) {
      const st = [], Fn = v.F * 1000, sch = v.teil === "schraube", gw = T.gw(v.g), w = T.werk(v);
      const As = sch ? "A_S" : "A", Av = sch ? tas(gw) : U.ts(r.A);
      const teil = sch ? String.raw`\text{Schraube ${gw.n}},\quad \text{Klasse } ${v.fk}` : String.raw`\text{Rundstab } d = ${U.ts(v.d, 1)}\,\text{mm},\quad \text{${v.st}}`;
      st.push({ h: "Was ist gegeben, was ist gesucht?", m: String.raw`${teil},\quad ${FF} = ${U.ts(v.F)}\,\text{kN},\quad ${NE} = ${U.ts(v.nu)}`,
        t: String.raw`Gesucht: Hält das Bauteil die Kraft <b>mit der verlangten Reserve</b>? Dazu rechnen wir die <b>vorhandene Sicherheit</b> \(\nu_{\text{vorh}}\) aus
          und vergleichen sie mit der <b>verlangten</b> (erforderlichen) Sicherheit \(\nu_{\text{erf}}\). Das nennt man <b>Festigkeitsnachweis</b>.` });
      st.push(stepNuWarn());
      st.push(stepGegeben());
      if (sch) {
        const Av0 = Math.PI * gw.d * gw.d / 4;
        st.push({ h: String.raw`Querschnitt: Spannungsquerschnitt \(A_S\) aus der Tabelle`, m: String.raw`A_S = ${tas(gw)}\,\text{mm}^2\qquad(\text{${gw.n}, Gewindetabelle DIN 13})`,
          t: String.raw`Eine Schraube reißt dort, wo sie am dünnsten ist: <b>im Gewinde</b>. Die Gewinderillen machen den Querschnitt kleiner als den vollen Kreis
            mit \(d = ${gw.d}\,\text{mm}\) (der hätte \(\pi\cdot ${gw.d}^2/4 \approx ${U.ts(Av0)}\,\text{mm}^2\)). Darum rechnet man mit dem <b>Spannungsquerschnitt</b> \(A_S\) aus der Tabelle.` });
      } else {
        st.push({ h: "Querschnitt: Kreisfläche des Stabs", m: String.raw`A = \frac{\pi\cdot d^2}{4} = \frac{\pi\cdot(${U.ts(v.d, 1)}\,\text{mm})^2}{4} = \frac{\pi\cdot ${U.ts(v.d * v.d, 2)}\,\text{mm}^2}{4} ${eq(r.A)} ${U.ts(r.A)}\,\text{mm}^2`,
          t: String.raw`Der Rundstab hat einen kreisrunden Querschnitt. \(d^2\) heißt \(d\cdot d\) — auch die Einheit wird quadriert: \(\text{mm}\cdot\text{mm} = \text{mm}^2\).
            Reihenfolge: erst quadrieren, dann mal \(\pi\), dann durch 4.` });
      }
      st.push({ h: String.raw`Vorhandene Spannung \(\sigma_{\text{vorh}}\)`, m: String.raw`${SV} = \frac{${FF}}{${As}} = \frac{${tn(Fn, 1)}\,\text{N}}{${Av}\,\text{mm}^2} ${eq(r.sigma)} ${U.ts(r.sigma)}${NM}`,
        t: String.raw`Spannung = Kraft geteilt durch die Fläche, die die Kraft trägt. „vorh“ heißt <b>vorhanden</b>: So stark ist der Werkstoff jetzt wirklich belastet —
          auf jeden Quadratmillimeter kommen rund ${U.fs(r.sigma, 0)} N. Das ist die blaue Marke in der Grafik.` });
      st.push(stepWerk(w));
      st.push({ h: String.raw`Vorhandene Sicherheit \(\nu_{\text{vorh}}\)`, m: String.raw`${NV} = \frac{R_e}{${SV}} = \frac{${w.Re}${NM}}{${U.ts(r.sigma)}${NM}} ${eq(r.nu, dn(r.nu))} \underline{\underline{${U.ts(r.nu, dn(r.nu))}}}`,
        t: String.raw`Die Sicherheitszahl vergleicht die Grenze des Werkstoffs mit der vorhandenen Spannung: Wie viel Mal so groß ist \(R_e\) wie \(\sigma_{\text{vorh}}\)?
          Die Einheit \(\text{N/mm}^2\) steht oben und unten und kürzt sich weg — \(\nu\) hat <b>keine Einheit</b>.
          Hier ist \(R_e\) also ${U.fs(r.nu, 2)}-mal so groß wie \(\sigma_{\text{vorh}}\) (blaue Kästchen in der Grafik). Mit dem ungerundeten Wert von \(\sigma_{\text{vorh}}\) rechnen.` });
      const nuS = U.ts(r.nu, dn(r.nu)), bad = r.lamp === "r" || r.lamp === "b";
      if (r.ok) st.push({ k: bad ? "warn" : "", h: "Vergleich: Reicht die Sicherheit?", m: String.raw`${NV} ${eq(r.nu, dn(r.nu))} ${nuS} \;\geq\; ${NE} = ${U.ts(v.nu)}\quad\cV{\checkmark}`,
        t: bad ? "Rein rechnerisch ist ν<sub>vorh</sub> ≥ ν<sub>erf</sub>. Aber ν<sub>erf</sub> kleiner als 1 ist unsinnig — das Bauteil wird trotzdem überlastet (siehe unten)."
          : "Die vorhandene Sicherheit ist mindestens so groß wie die verlangte. <b>Nachweis erfüllt — das Bauteil hält.</b>" });
      else st.push({ k: "warn", h: "Vergleich: Reicht die Sicherheit?", m: String.raw`${NV} ${eq(r.nu, dn(r.nu))} ${nuS} \;\lt\; ${NE} = ${U.ts(v.nu)}\quad\cF{\times}`,
        t: "Die vorhandene Sicherheit ist kleiner als verlangt. <b>Nachweis nicht erfüllt — das Bauteil hält nicht.</b> Abhilfe: " +
          (sch ? "ein größeres Gewinde oder eine festere Festigkeitsklasse" : "ein dickerer Stab oder ein festerer Stahl") + " — oder weniger Kraft." });
      if (r.lamp === "b") st.push({ k: "warn", h: String.raw`Die Spannung ist sogar größer als \(R_m\)`, m: String.raw`${SV} ${eq(r.sigma)} ${U.ts(r.sigma)}${NM} \;>\; R_m = ${w.Rm}${NM}`,
        t: "Die Spannung liegt über der Zugfestigkeit: Das Bauteil <b>reißt</b>. (Die Bruchsicherheit ν<sub>B</sub> ist kleiner als 1.)" });
      else if (r.lamp === "r") st.push({ k: "warn", h: String.raw`Die Spannung ist größer als \(R_e\)`, m: String.raw`${SV} ${eq(r.sigma)} ${U.ts(r.sigma)}${NM} \;>\; R_e = ${w.Re}${NM}`,
        t: "Die Spannung liegt über der Streckgrenze: Das Bauteil wird <b>bleibend gedehnt</b> — es wird länger und federt nicht mehr ganz zurück. Danach ist es unbrauchbar." });
      st.push(stepZul(r, w, String.raw`Gegenprobe: zulässige Spannung \(\sigma_{\text{zul}}\) — Formel umstellen`));
      st.push({ k: r.ok ? "" : "warn", h: "Spannungen vergleichen",
        m: String.raw`${SV} ${eq(r.sigma)} ${U.ts(r.sigma)}${NM} \;${r.ok ? String.raw`\leq` : ">"}\; ${SZ} ${eq(r.sigmaZul)} ${U.ts(r.sigmaZul)}${NM}\quad${r.ok ? String.raw`\cV{\checkmark}` : String.raw`\cF{\times}`}`,
        t: (r.ok ? "Die vorhandene Spannung ist nicht größer als die zulässige: Die blaue Marke liegt im grünen Bereich."
          : "Die vorhandene Spannung ist größer als die zulässige: Die blaue Marke liegt rechts von der grünen.") +
          " Das Urteil ist dasselbe wie mit ν — beide Wege sind gleichwertig. Du kannst dir aussuchen, welchen du rechnest." });
      st.push({ k: "info", h: "Wie viel Kraft wäre höchstens erlaubt?", m: [
        String.raw`${SZ} = \frac{F_{\text{zul}}}{${As}} \qquad\Big|\cdot ${As}`,
        String.raw`F_{\text{zul}} = ${SZ}\cdot ${As} = ${U.ts(r.sigmaZul)}${NM}\cdot ${Av}\,\text{mm}^2 ${eq(r.Fzul * 1000, 1)} ${tn(r.Fzul * 1000, 1)}\,\text{N} ${eq(r.Fzul)} ${U.ts(r.Fzul)}\,\text{kN}`],
        t: String.raw`Die Fläche steht unter dem Bruchstrich, also beide Seiten mal \(${As}\). Einheiten: \(\frac{\text{N}}{\text{mm}^2}\cdot\text{mm}^2 = \text{N}\) — mm² kürzt sich weg.
          Bis zu dieser Kraft ist die verlangte Sicherheit eingehalten (dann sitzt die blaue Marke genau auf der grünen).` });
      if (v.bruch) st.push({ h: String.raw`Sicherheit gegen Bruch \(\nu_B\)`, m: [
        String.raw`${NB} = \frac{R_m}{${SV}} = \frac{${w.Rm}${NM}}{${U.ts(r.sigma)}${NM}} ${eq(r.nuB)} \underline{\underline{${U.ts(r.nuB)}}}`,
        String.raw`\frac{${NB}}{${NV}} = \frac{R_m}{R_e} = \frac{${w.Rm}}{${w.Re}} ${eq(w.Rm / w.Re)} ${U.ts(w.Rm / w.Re)}`],
        t: String.raw`Gleiche Idee, aber mit der <b>Zugfestigkeit</b> \(R_m\) statt der Streckgrenze: Wie weit ist das Bauteil vom <b>Abreißen</b> entfernt? „B“ steht für Bruch.
          Weil \(R_m\) größer ist als \(R_e\), ist \(\nu_B\) immer größer als \(\nu_{\text{vorh}}\) — genau um den Faktor \(R_m/R_e\) (zweite Zeile).
          Lass dich davon nicht täuschen: Schon ab \(R_e\) ist das Bauteil kaputt, weil es bleibend verformt ist. Darum rechnet man den Nachweis normalerweise mit \(R_e\).` });
      const urteil = { g: "hält ✓ (Nachweis erfüllt)", y: "hält nicht ✗ (zu wenig Reserve)", r: "hält nicht ✗ (verformt sich bleibend)", b: "hält nicht ✗ (reißt)" }[r.lamp];
      st.push({ k: "res", h: "Probe und Ergebnis", m: String.raw`${NV}\cdot ${SV} = ${U.ts(r.nu, 4)}\cdot ${U.ts(r.sigma)}${NM} \approx ${U.ts(r.nu * r.sigma, 1)}${NM} = R_e\;\checkmark`,
        t: String.raw`Rückwärts gerechnet: Sicherheit mal vorhandene Spannung muss wieder die Streckgrenze ergeben (kleine Abweichungen kommen vom Runden).
          <b>Ergebnis:</b> \(\nu_{\text{vorh}} ${eq(r.nu, dn(r.nu))} ${nuS}\) — das Bauteil <b>${urteil}</b>.` });
      return st;
    }

    /* ---------- Rechnung: Auslegung ---------- */
    function stepsAuslegung(r) {
      const st = [], Fn = v.F * 1000, sch = v.teil === "schraube", w = T.werk(v), Amin = r.Aerf;   /* Name ohne „ae“, sonst meldet build.py einen Umlaut-Verdacht */
      st.push({ h: "Was ist gegeben, was ist gesucht?",
        m: String.raw`${FF} = ${U.ts(v.F)}\,\text{kN},\quad ${sch ? String.raw`\text{Festigkeitsklasse } ${v.fk}` : String.raw`\text{Stahl ${v.st}}`},\quad ${NE} = ${U.ts(v.nu)}`,
        t: sch ? "Gesucht ist die <b>kleinste</b> Schraube (M4 … M24), die die Kraft mit der verlangten Sicherheit trägt. Das heißt <b>Auslegen</b> (oder Bemessen): Das Bauteil gibt es noch nicht — wir suchen seine Größe. Der Weg ist der Nachweis rückwärts: Sicherheit → zulässige Spannung → nötige Fläche → Schraube aus der Tabelle."
          : "Gesucht ist der <b>kleinste</b> Durchmesser d (in ganzen Millimetern) für einen Rundstab, der die Kraft mit der verlangten Sicherheit trägt. Der Weg ist der Nachweis rückwärts: Sicherheit → zulässige Spannung → nötige Fläche → Durchmesser." });
      st.push(stepNuWarn());
      st.push(stepGegeben());
      st.push(stepWerk(w));
      st.push(stepZul(r, w, String.raw`Zulässige Spannung \(\sigma_{\text{zul}}\) — Formel umstellen`));
      const unger = Math.abs(U.round(r.sigmaZul, 2) - r.sigmaZul) > 1e-9;
      st.push({ h: String.raw`Erforderliche Fläche \(A_{\text{erf}}\) — Formel umstellen`, m: [
        String.raw`${SZ} = \frac{${FF}}{${AE}} \qquad\Big|\cdot ${AE}`,
        String.raw`${SZ}\cdot ${AE} = ${FF} \qquad\Big|:${SZ}`,
        String.raw`${AE} = \frac{${FF}}{${SZ}} = \frac{${tn(Fn, 1)}\,\text{N}}{${U.ts(r.sigmaZul)}${NM}} ${eq(Amin, 3)} ${U.ts(Amin, 3)}\,\text{mm}^2`],
        t: String.raw`Die Spannungsformel \(\sigma = F/A\) gilt auch hier: Bei der kleinsten erlaubten Fläche ist die Spannung genau \(\sigma_{\text{zul}}\).
          Die Fläche steht unter dem Bruchstrich: erst beide Seiten mal \(A_{\text{erf}}\), dann beide Seiten durch \(\sigma_{\text{zul}}\).
          Einheit: \(\text{N} : \frac{\text{N}}{\text{mm}^2} = \text{N}\cdot\frac{\text{mm}^2}{\text{N}} = \text{mm}^2\) (durch einen Bruch teilen = mit dem Kehrwert malnehmen).` +
          (unger ? String.raw` Rechne mit dem <b>ungerundeten</b> \(\sigma_{\text{zul}}\) aus dem Taschenrechner weiter (Taste Ans).` : "") });
      if (sch) {
        const gsel = r.idx >= 0 ? T.GW[r.idx] : null;
        const CK = String.raw`\cV{\checkmark}`, CX = String.raw`\cF{\times}`, KP = String.raw`\;\leftarrow\text{ kleinste passende}`;
        const passt = T.GW.map(x => x.AS >= r.Aerf * (1 - 1e-12));
        const rows = T.GW.map((x, i) => String.raw`\text{${x.n}} & ${tas(x)} & ${passt[i] ? CK : CX}${i === r.idx ? KP : ""}`).join(String.raw` \\ `);
        const tab = String.raw`\begin{array}{l|r|l} \text{Gewinde} & A_S\text{ in mm}^2 & A_S \geq A_{\text{erf}}\,? \\ \hline ${rows} \end{array}`;
        if (gsel) {
          st.push({ h: "Gewinde aus der Tabelle wählen — aufrunden!", m: [tab,
            String.raw`\Rightarrow\quad \underline{\underline{\text{${gsel.n}}}}\quad\text{mit } A_S = ${tas(gsel)}\,\text{mm}^2 \;\geq\; ${AE} ${eq(Amin, 2)} ${U.ts(Amin)}\,\text{mm}^2`],
            t: String.raw`Wir gehen die Tabelle von klein nach groß durch und nehmen die <b>erste</b> Schraube, deren Spannungsquerschnitt \(A_S\) mindestens so groß ist wie \(A_{\text{erf}}\).
              Warum nie die kleinere? Weniger Fläche heißt mehr Spannung — dann wäre die Sicherheit zu klein. Darum geht man immer zum nächstgrößeren Gewinde (<b>aufrunden</b>).` });
          st.push({ k: "res", h: "Probe mit der gewählten Schraube", m: [
            String.raw`${SV} = \frac{${FF}}{A_S} = \frac{${tn(Fn, 1)}\,\text{N}}{${tas(gsel)}\,\text{mm}^2} ${eq(r.sigma)} ${U.ts(r.sigma)}${NM} \;\leq\; ${SZ} ${eq(r.sigmaZul)} ${U.ts(r.sigmaZul)}${NM}\;\cV{\checkmark}`,
            String.raw`\nu_{\text{vorh}} = \frac{R_e}{${SV}} = \frac{${w.Re}${NM}}{${U.ts(r.sigma)}${NM}} ${eq(r.nu, dn(r.nu))} ${U.ts(r.nu, dn(r.nu))} \;\geq\; ${NE} = ${U.ts(v.nu)}\;\cV{\checkmark}`],
            t: `Mit ${gsel.n} ist die Spannung nicht größer als erlaubt und die Sicherheit mindestens so groß wie verlangt. Die Sicherheit ist meist etwas größer als nötig, weil wir aufgerundet haben — das ist gewollt. <b>Ergebnis: ${gsel.n}</b> (Klasse ${v.fk}).` });
          if (r.idx > 0) {
            const p = T.GW[r.idx - 1], sp = Fn / p.AS, np = w.Re / sp;
            st.push({ k: "info", h: "Warum nicht die nächstkleinere?", m: String.raw`\text{${p.n}}:\quad \sigma = \frac{${tn(Fn, 1)}\,\text{N}}{${tas(p)}\,\text{mm}^2} ${eq(sp)} ${U.ts(sp)}${NM} > ${SZ},\qquad \nu ${eq(np)} ${U.ts(np)} \lt ${NE}\quad\cF{\times}`,
              t: `${p.n} hat zu wenig Fläche: zu viel Spannung, zu wenig Sicherheit. Sie fällt durch.` });
          }
        } else {
          st.push({ k: "warn", h: "Keine Schraube aus der Tabelle reicht", m: tab,
            t: String.raw`Selbst M24 (\(A_S = 353\,\text{mm}^2\)) ist zu klein. Abhilfe: eine festere Festigkeitsklasse (größeres \(R_e\) → größeres \(\sigma_{\text{zul}}\) → kleinere Fläche),
              mehrere Schrauben (die Kraft teilt sich auf) oder ein Gewinde größer als M24 (nicht in unserer Tabelle).` });
        }
        return st;
      }
      /* Rundstab */
      const q = 4 * r.Aerf / Math.PI;
      st.push({ h: "Durchmesser aus der Fläche — Formel umstellen", m: [
        String.raw`${AE} = \frac{\pi\cdot ${DE}^2}{4} \qquad\Big|\cdot 4`,
        String.raw`4\cdot ${AE} = \pi\cdot ${DE}^2 \qquad\Big|:\pi`,
        String.raw`${DE}^2 = \frac{4\cdot ${AE}}{\pi} \qquad\Big|\;\sqrt{\phantom{x}}`,
        String.raw`${DE} = \sqrt{\frac{4\cdot ${AE}}{\pi}} = \sqrt{\frac{4\cdot ${U.ts(Amin, 3)}\,\text{mm}^2}{\pi}} ${eq(q)} \sqrt{${U.ts(q)}\,\text{mm}^2} ${eq(r.dErf, 3)} ${U.ts(r.dErf, 3)}\,\text{mm}`],
        t: String.raw`In der Kreisformel steckt \(d\) ganz innen: erst hoch 2, dann mal \(\pi\), dann durch 4. Beim Umstellen machen wir das in <b>umgekehrter Reihenfolge</b> rückgängig:
          mal 4, durch \(\pi\), zum Schluss die Wurzel (die Wurzel macht das Quadrat rückgängig). Aus \(\text{mm}^2\) wird unter der Wurzel \(\text{mm}\).` });
      const ganz = Math.abs(r.dErf - Math.round(r.dErf)) < 1e-9;
      st.push({ h: "Auf ganze Millimeter aufrunden", m: String.raw`${DE} ${eq(r.dErf, 3)} ${U.ts(r.dErf, 3)}\,\text{mm}\quad\xrightarrow{\text{aufrunden}}\quad \underline{\underline{d = ${r.dWahl}\,\text{mm}}}`,
        t: ganz ? String.raw`\(d_{\text{erf}}\) ist schon eine ganze Zahl — da gibt es nichts zu runden.`
          : String.raw`Rundstäbe gibt es in ganzen Millimetern. Wir runden <b>immer auf</b> — auch wenn hinter dem Komma nur wenig steht (z. B. 15,1 mm → 16 mm).
            Abrunden würde die Fläche kleiner machen, die Spannung größer und die Sicherheit zu klein.` });
      st.push({ k: "res", h: "Probe mit dem gewählten Durchmesser", m: [
        String.raw`A = \frac{\pi\cdot(${r.dWahl}\,\text{mm})^2}{4} ${eq(r.A)} ${U.ts(r.A)}\,\text{mm}^2 \;\geq\; ${AE} ${eq(Amin)} ${U.ts(Amin)}\,\text{mm}^2\;\cV{\checkmark}`,
        String.raw`${SV} = \frac{${FF}}{A} = \frac{${tn(Fn, 1)}\,\text{N}}{${U.ts(r.A)}\,\text{mm}^2} ${eq(r.sigma)} ${U.ts(r.sigma)}${NM} \;\leq\; ${SZ} ${eq(r.sigmaZul)} ${U.ts(r.sigmaZul)}${NM}\;\cV{\checkmark}`,
        String.raw`\nu_{\text{vorh}} = \frac{R_e}{${SV}} = \frac{${w.Re}${NM}}{${U.ts(r.sigma)}${NM}} ${eq(r.nu, dn(r.nu))} ${U.ts(r.nu, dn(r.nu))} \;\geq\; ${NE} = ${U.ts(v.nu)}\;\cV{\checkmark}`],
        t: `Mit d = ${r.dWahl} mm ist die Fläche groß genug, die Spannung nicht größer als erlaubt und die Sicherheit mindestens so groß wie verlangt. <b>Ergebnis: Rundstab mit d = ${r.dWahl} mm</b> aus ${v.st}.` });
      if (r.dWahl - 1 >= 1) {
        const d1 = r.dWahl - 1, A1 = Math.PI * d1 * d1 / 4, s1 = Fn / A1, n1 = w.Re / s1;
        st.push({ k: "info", h: "Warum nicht 1 mm weniger?", m: String.raw`d = ${d1}\,\text{mm}:\quad A ${eq(A1)} ${U.ts(A1)}\,\text{mm}^2,\quad \sigma ${eq(s1)} ${U.ts(s1)}${NM} > ${SZ},\quad \nu ${eq(n1)} ${U.ts(n1)} \lt ${NE}\quad\cF{\times}`,
          t: `Mit ${d1} mm wäre die Fläche kleiner als A<sub>erf</sub>: zu viel Spannung, zu wenig Sicherheit. Darum wird nicht abgerundet.` });
      }
      return st;
    }

    /* ---------- alles neu zeichnen und rechnen ---------- */
    function upd() {
      const r = T.compute(v);
      svg.removeChild(g); g = U.s("g", {}); svg.insertBefore(g, hg);     /* Zeichnung immer UNTER den Griffen */
      hS.hide(); hZ.hide();
      let H;
      if (v.mode === "nachweis") {
        const sc = drawScale(r, r.sigma, "σ_vorh = " + U.fs(r.sigma, 2) + " N/mm²", 4);
        if (sc.xs != null) hS.place(sc.xs, sc.ys);
        hZ.place(sc.xz, sc.yz);
        let y = sc.bottom + 22;
        drawFactor(r, y, r.Re, "R_e", r.nu, "ν_vorh", sc); y += 86;
        if (v.bruch) { drawFactor(r, y, r.Rm, "R_m", r.nuB, "ν_B", sc); y += 86; }
        drawAmpel(r, y + 2); drawTeil(r, y + 2);
        H = y + 142;
        geo = { inv: sc.inv, A: r.A, Re: r.Re };
        ctx.showOut([
          { l: String.raw`vorhanden \(\sigma_{\text{vorh}}\)`, v: U.f(r.sigma) + " N/mm²", c: "R" },
          { l: String.raw`zulässig \(\sigma_{\text{zul}}\)`, v: U.fs(r.sigmaZul, 2) + " N/mm²", c: "V" },
          { l: String.raw`Sicherheit \(\nu_{\text{vorh}}\)`, v: U.f(r.nu, dn(r.nu)), c: "U" },
          v.bruch ? { l: String.raw`gegen Bruch \(\nu_B\)`, v: U.f(r.nuB), c: "U" } : null,
          { l: "Urteil", v: r.lamp === "g" ? "hält ✓" : "hält nicht ✗", c: r.lamp === "g" ? "V" : r.lamp === "y" ? "U" : "F" }
        ].filter(Boolean));
        U.steps(ctx.form, stepsNachweis(r));
        hint.textContent = "Tipp: Ziehe die blaue Marke (ändert die Kraft) oder die grüne Marke (ändert die verlangte Sicherheit).";
      } else {
        const stab = v.teil === "stab", has = isFinite(r.sigma);
        const sc = drawScale(r, r.sigma, has ? "σ_vorh mit " + (stab ? "d = " + r.dWahl + " mm" : r.wahl) + " = " + U.fs(r.sigma, 2) + " N/mm²" : null, 4);
        hZ.place(sc.xz, sc.yz);
        const y = sc.bottom + 14;
        H = (stab ? drawStab(r, y) : drawChart(r, y)) + 6;
        geo = { inv: sc.inv, A: NaN, Re: r.Re };
        ctx.showOut(stab ? [
          { l: String.raw`zulässig \(\sigma_{\text{zul}}\)`, v: U.fs(r.sigmaZul, 2) + " N/mm²", c: "V" },
          { l: String.raw`nötig \(A_{\text{erf}}\)`, v: U.f(r.Aerf) + " mm²", c: "U" },
          { l: String.raw`\(d_{\text{erf}}\)`, v: U.f(r.dErf) + " mm", c: "U" },
          { l: "gewählt", v: "d = " + r.dWahl + " mm", c: "R" }
        ] : [
          { l: String.raw`zulässig \(\sigma_{\text{zul}}\)`, v: U.fs(r.sigmaZul, 2) + " N/mm²", c: "V" },
          { l: String.raw`nötig \(A_{\text{erf}}\)`, v: U.f(r.Aerf) + " mm²", c: "U" },
          { l: "gewählt", v: r.idx >= 0 ? r.wahl + " (" + T.GW[r.idx].as + " mm²)" : "keine bis M24", c: r.idx >= 0 ? "R" : "F" },
          { l: String.raw`Sicherheit damit \(\nu_{\text{vorh}}\)`, v: r.idx >= 0 ? U.f(r.nu) : "—", c: "U" }
        ]);
        U.steps(ctx.form, stepsAuslegung(r));
        hint.textContent = "Tipp: Ziehe die grüne Marke (ändert die verlangte Sicherheit) und beobachte, welches Bauteil gewählt wird.";
      }
      svg.setAttribute("viewBox", "0 0 " + W + " " + Math.round(H));
    }
    build();
  }
};
