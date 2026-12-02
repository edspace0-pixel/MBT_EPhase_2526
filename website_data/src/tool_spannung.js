/* =====================================================================
   WERKZEUG „Spannung“ (Thema 8): σ = F / A
   Querschnitte: Kreis (d), Rechteck (b, h), Rohr (D, d innen), Schraube (A_S aus DIN 13).
   Vorzeichen: F > 0 Zug, F < 0 Druck → σ > 0 Zugspannung, σ < 0 Druckspannung.
   Vergleich mit R_e / R_m (Baustähle, Festigkeitsklassen x.y: R_m = x·100, R_e = x·y·10 N/mm²).
   Zusatzmodus „umgekehrt“: σ_zul gegeben → A_erf = F / σ_zul → Maß (d, h, d innen oder Gewindegröße).
   Hilfsdaten stehen oben (eigener Gültigkeitsbereich, build.py packt jede Werkzeug-Datei in eine Funktion).
   ===================================================================== */
const SP_GEW = {   /* ISO-Regelgewinde DIN 13: Nenn-d, Steigung P, Flanken-d2, Kern-d3 (mm), Spannungsquerschnitt A_S (mm²) */
  M4: { d: 4, P: 0.7, d2: 3.545, d3: 3.141, As: 8.78 },
  M5: { d: 5, P: 0.8, d2: 4.480, d3: 4.019, As: 14.2 },
  M6: { d: 6, P: 1, d2: 5.350, d3: 4.773, As: 20.1 },
  M8: { d: 8, P: 1.25, d2: 7.188, d3: 6.466, As: 36.6 },
  M10: { d: 10, P: 1.5, d2: 9.026, d3: 8.160, As: 58.0 },
  M12: { d: 12, P: 1.75, d2: 10.863, d3: 9.853, As: 84.3 },
  M16: { d: 16, P: 2, d2: 14.701, d3: 13.546, As: 157 },
  M20: { d: 20, P: 2.5, d2: 18.376, d3: 16.933, As: 245 },
  M24: { d: 24, P: 3, d2: 22.051, d3: 20.319, As: 353 }
};
const SP_MS = Object.keys(SP_GEW);
const SP_STAHL = {
  S235: { Re: 235, Rm: 360, wo: "Baustahl (Träger, Bleche, einfache Bauteile)" },
  E295: { Re: 295, Rm: 490, wo: "Maschinenbaustahl (Wellen, Bolzen, Achsen)" },
  S355: { Re: 355, Rm: 470, wo: "höherfester Baustahl" }
};
const SP_FK = ["4.6", "4.8", "5.6", "5.8", "6.8", "8.8", "9.8", "10.9", "12.9"];
const SP_DEF = { mode: "nachweis", q: "kreis", F: 50, d: 20, b: 30, h: 10, D: 40, di: 30, M: "M12", szul: 160, wk: "0" };
function spWerkstoff(wk) {
  if (SP_STAHL[wk]) return Object.assign({ name: wk, art: "stahl" }, SP_STAHL[wk]);
  if (SP_FK.indexOf(wk) >= 0) { const p = wk.split("."), x = +p[0], y = +p[1]; return { name: wk, art: "fk", x, y, Rm: x * 100, Re: x * y * 10 }; }
  return null;
}
/* Tausender-Abstand in TeX-Zahlen: "50000" → "50\,000" (erst ab 5 Stellen, wie im Thema) */
function spG(s) { return String(s).replace(/^(-?)(\d+)/, (m0, sg, i) => sg + (i.length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") : i)); }

TOOL.spannung = {
  key: "spannung", thema: "spannung",
  title: "Spannung",
  teaser: "Kraft und Querschnitt verstellen: σ = F / A rechnet sich sofort mit — für Rundstab, Rechteck, Rohr und Schraube, mit Vergleich zur Streckgrenze.",
  intro: String.raw`Wie stark wird ein Bauteil <b>innen</b> belastet? Das sagt die <b>Spannung</b> \(\cU{\sigma} = \dfrac{\cF{F}}{A}\): Kraft geteilt durch Querschnittsfläche.
    Links siehst du den Stab mit seinen Kräften, den gedachten Schnitt und die Schnittfläche in echtem Maßstab. Rechts läuft die komplette Rechnung
    mit deinen Zahlen mit — bis zum Vergleich mit der Streckgrenze \(R_e\) des Werkstoffs. Im Modus <b>umgekehrt</b> rechnest du aus,
    wie dick ein Bauteil mindestens sein muss.`,
  howto: String.raw`<ul>
    <li><b>Kraft:</b> positiv = <b>Zug</b> (die Pfeile zeigen vom Stab weg), negativ = <b>Druck</b> (die Pfeile zeigen auf den Stab zu).</li>
    <li><b>Querschnitt:</b> Kreis, Rechteck, Rohr oder Schraube. Ziehe am blauen Griff im Querschnitt — die Fläche ändert sich, und du siehst sofort,
      wie die Spannung kleiner oder größer wird. Das Raster zeigt den Maßstab.</li>
    <li><b>Schraube:</b> Hier zählt nicht der Nenndurchmesser, sondern der <b>Spannungsquerschnitt</b> \(A_S\) aus der Gewindetabelle.</li>
    <li><b>Werkstoff:</b> Wählst du einen Werkstoff, zeigt der Balken unten, ob die Spannung unter der Streckgrenze \(R_e\) bleibt (grüner Bereich)
      oder darüber liegt (roter Bereich).</li>
    <li><b>Umgekehrt:</b> Gib die zulässige Spannung \(\sigma_{\text{zul}}\) vor. Das Werkzeug rechnet die nötige Fläche \(A_{\text{erf}}\)
      und daraus das Maß aus — mit jeder Umformung.</li></ul>`,
  presets: [
    { id: "rundstab", label: "Rundstab Ø 20 mm", v: { mode: "nachweis", q: "kreis", F: 50, d: 20, wk: "S235" } },
    { id: "rechteck", label: "Rechteck 30 × 10 mm", v: { mode: "nachweis", q: "rechteck", F: 45, b: 30, h: 10, wk: "S235" } },
    { id: "rohr", label: "Rohr 40 / 30 mm", v: { mode: "nachweis", q: "rohr", F: 60, D: 40, di: 30, wk: "E295" } },
    { id: "m12", label: "Schraube M12", v: { mode: "nachweis", q: "schraube", F: 20, M: "M12", wk: "8.8" } },
    { id: "druck", label: "Druckstütze Ø 50 mm", v: { mode: "nachweis", q: "kreis", F: -100, d: 50, wk: "S235" } },
    { id: "auslegen", label: "Umgekehrt: d gesucht", v: { mode: "umgekehrt", q: "kreis", F: 80, szul: 160, d: 26, wk: "0" } }
  ],
  compute(v0) {
    const v = Object.assign({}, SP_DEF, v0);
    const q = v.q, F = +v.F || 0, FN = F * 1000, um = v.mode === "umgekehrt";
    const r = { q, F, FN, um, A: NaN, sigma: NaN };
    const dims = { d: +v.d, b: +v.b, h: +v.h, D: +v.D, di: +v.di, M: SP_GEW[v.M] ? v.M : "M12" };
    if (um) {
      r.szul = +v.szul;
      r.nullF = Math.abs(FN) < 1e-9;
      r.A_erf = r.szul > 0 ? Math.abs(FN) / r.szul : NaN;
      if (!r.nullF && isFinite(r.A_erf)) {
        if (q === "kreis") { r.derf = Math.sqrt(4 * r.A_erf / Math.PI); r.dgew = Math.max(1, Math.ceil(r.derf - 1e-9)); dims.d = r.dgew; }
        else if (q === "rechteck") { r.herf = r.A_erf / dims.b; r.hgew = Math.max(1, Math.ceil(r.herf - 1e-9)); dims.h = r.hgew; }
        else if (q === "rohr") {
          r.q4 = 4 * r.A_erf / Math.PI; r.rest = dims.D * dims.D - r.q4;
          if (r.rest > 1e-9) { r.dimax = Math.sqrt(r.rest); r.digew = Math.floor(r.dimax + 1e-9); dims.di = r.digew; }
          else { r.zuklein = true; r.Dmin = Math.sqrt(r.q4); dims.di = 0; }
        } else { r.Mgew = SP_MS.find(k => SP_GEW[k].As >= r.A_erf - 1e-9) || null; dims.M = r.Mgew || "M24"; }
      }
    }
    r.dims = dims;
    if (q === "kreis") r.A = Math.PI * dims.d * dims.d / 4;
    else if (q === "rechteck") r.A = dims.b * dims.h;
    else if (q === "rohr") r.A = Math.PI / 4 * (dims.D * dims.D - dims.di * dims.di);
    else r.A = SP_GEW[dims.M].As;
    r.sigma = r.A > 1e-12 ? FN / r.A : NaN;
    const w = spWerkstoff(v.wk);
    if (w) { r.Re = w.Re; r.Rm = w.Rm; r.nu = !isFinite(r.sigma) ? NaN : Math.abs(r.sigma) > 1e-12 ? w.Re / Math.abs(r.sigma) : Infinity; }
    return r;
  },
  tests: [
    { preset: "rundstab", expect: { A: 314.1593, sigma: 159.1549, Re: 235, Rm: 360, nu: 1.4765 } },
    { preset: "rechteck", expect: { A: 300, sigma: 150, nu: 1.5667 } },
    { preset: "rohr", expect: { A: 549.7787, sigma: 109.1348, nu: 2.7031 } },
    { preset: "m12", expect: { A: 84.3, sigma: 237.2479, Re: 640, Rm: 800, nu: 2.6976 } },
    { preset: "druck", expect: { A: 1963.4954, sigma: -50.9296, nu: 4.6142 } },
    { preset: "auslegen", expect: { A_erf: 500, derf: 25.2313, dgew: 26, A: 530.9292, sigma: 150.6792 } },
    { preset: "rundstab", v: { mode: "umgekehrt", szul: 120 }, expect: { A_erf: 416.6667, derf: 23.0329, dgew: 24, sigma: 110.5243 } },
    { preset: "rechteck", v: { mode: "umgekehrt", szul: 160 }, expect: { A_erf: 281.25, herf: 9.375, hgew: 10, sigma: 150 } },
    { preset: "rohr", v: { mode: "umgekehrt", szul: 150 }, expect: { A_erf: 400, dimax: 33.0258, digew: 33, A: 401.3385, sigma: 149.4998 } },
    { preset: "m12", v: { mode: "umgekehrt", szul: 200 }, expect: { A_erf: 100, Mgew: "M16", A: 157, sigma: 127.3885 } },
    { preset: "m12", v: { wk: "10.9" }, expect: { Re: 900, Rm: 1000 } },
    { preset: "m12", v: { wk: "4.6" }, expect: { Re: 240, Rm: 400 } }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    Object.keys(SP_DEF).forEach(k => { if (v[k] == null) v[k] = SP_DEF[k]; });
    const W = 640, H = 500, CX = 515, CY = 160, X0 = 95, XE = 285;
    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Stab mit Kräften und gedachtem Schnitt, Querschnitt in echtem Maßstab und Spannungsbalken" }, ctx.viz);
    const hint = U.el("div", { class: "vhint" }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    /* bleibende Gruppe für die Zieh-Griffe (wird nie neu angelegt, sonst bricht das Ziehen ab) */
    const hg = U.s("g", { class: "gR" }, svg);
    const mkHandle = () => { const grp = U.s("g", {}, hg); return { grp, hit: U.s("circle", { r: 20, class: "hit" }, grp), dot: U.s("circle", { r: 7, class: "handle" }, grp) }; };
    const H1 = mkHandle(), H2 = mkHandle();
    const putHandle = (hd, x, y) => { hd.grp.style.display = ""; hd.hit.setAttribute("cx", x); hd.hit.setAttribute("cy", y); hd.dot.setAttribute("cx", x); hd.dot.setAttribute("cy", y); };
    const hideHandle = hd => { hd.grp.style.display = "none"; };
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), half = x => Math.round(x * 2) / 2;
    let geo = { s: 1 }, range = 0, dragging = false, ctl = {}, fkLast = "8.8";

    U.drag(svg, H1.grp, (x, y) => {
      if (v.mode !== "nachweis") return;
      const dx = (x - CX) / geo.s, dy = (CY - y) / geo.s;
      if (v.q === "kreis") { v.d = clamp(half(2 * Math.hypot(dx, dy)), 1, 200); if (ctl.d) ctl.d.set(v.d); }
      else if (v.q === "rechteck") { v.b = clamp(half(2 * Math.abs(dx)), 1, 200); v.h = clamp(half(2 * Math.abs(dy)), 1, 200); if (ctl.b) ctl.b.set(v.b); if (ctl.h) ctl.h.set(v.h); }
      else if (v.q === "rohr") { v.D = clamp(half(2 * Math.hypot(dx, dy)), Math.max(2, v.di + 1), 300); if (ctl.D) ctl.D.set(v.D); }
      else return;
      dragging = true; upd();
    }, () => { dragging = false; upd(); });
    U.drag(svg, H2.grp, (x, y) => {
      if (v.mode !== "nachweis" || v.q !== "rohr") return;
      v.di = clamp(half(2 * Math.hypot((x - CX) / geo.s, (CY - y) / geo.s)), 0, Math.max(0, v.D - 1)); if (ctl.di) ctl.di.set(v.di);
      dragging = true; upd();
    }, () => { dragging = false; upd(); });

    /* ---------- Regler ---------- */
    U.seg(ctx.ctl, { label: "Was willst du rechnen?", value: v.mode, options: [["nachweis", "Spannung σ ausrechnen"], ["umgekehrt", "umgekehrt: Querschnitt auslegen"]],
      on: m => { v.mode = m; range = 0; build(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);

    function build() {
      U.clear(box); ctl = {};
      const um = v.mode === "umgekehrt";
      ctl.F = U.slider(box, { label: String.raw`Kraft \(\cF{F}\) (+ Zug, − Druck)`, min: -300, max: 300, step: 0.1, value: v.F, unit: "kN", d: 2, on: x => { v.F = x; upd(); } });
      if (um) ctl.szul = U.slider(box, { label: String.raw`zulässige Spannung \(\sigma_{\text{zul}}\)`, min: 10, max: 1000, step: 1, value: v.szul, unit: "N/mm²", d: 0, on: x => { v.szul = x; upd(); } });
      ctl.q = U.seg(box, { label: "Querschnitt", value: v.q, options: [["kreis", "Kreis"], ["rechteck", "Rechteck"], ["rohr", "Rohr"], ["schraube", "Schraube"]],
        on: x => { v.q = x; range = 0; build(); } });
      if (v.q === "kreis") {
        if (!um) ctl.d = U.slider(box, { label: String.raw`Durchmesser \(d\)`, min: 1, max: 200, step: 0.5, value: v.d, unit: "mm", d: 2, on: x => { v.d = x; upd(); } });
        else U.note(box, "Der Durchmesser d wird ausgerechnet — dafür gibt es hier keinen Regler.");
      } else if (v.q === "rechteck") {
        ctl.b = U.slider(box, { label: String.raw`Breite \(b\)`, min: 1, max: 200, step: 0.5, value: v.b, unit: "mm", d: 2, on: x => { v.b = x; upd(); } });
        if (!um) ctl.h = U.slider(box, { label: String.raw`Höhe \(h\)`, min: 1, max: 200, step: 0.5, value: v.h, unit: "mm", d: 2, on: x => { v.h = x; upd(); } });
        else U.note(box, "Die Breite b gibst du vor, die Höhe h wird ausgerechnet.");
      } else if (v.q === "rohr") {
        ctl.D = U.slider(box, { label: String.raw`Außendurchmesser \(D\)`, min: 2, max: 300, step: 0.5, value: v.D, unit: "mm", d: 2, on: x => { v.D = x; upd(); } });
        if (!um) ctl.di = U.slider(box, { label: String.raw`Innendurchmesser \(d\)`, min: 0, max: 295, step: 0.5, value: v.di, unit: "mm", d: 2, on: x => { v.di = x; upd(); } });
        else U.note(box, "Den Außendurchmesser D gibst du vor, der größte mögliche Innendurchmesser d wird ausgerechnet.");
      } else {
        if (!um) ctl.M = U.seg(box, { label: "Gewinde (DIN 13)", value: v.M, options: SP_MS.map(m => [m, m]), on: x => { v.M = x; upd(); } });
        else U.note(box, "Die passende Gewindegröße wird aus der Tabelle gesucht.");
      }
      const grp = SP_FK.indexOf(v.wk) >= 0 ? "fk" : (SP_STAHL[v.wk] ? v.wk : "0");
      ctl.wk = U.seg(box, { label: String.raw`Werkstoff (Vergleich mit \(R_e\))`, value: grp,
        options: [["0", "ohne"], ["S235", "S235"], ["E295", "E295"], ["S355", "S355"], ["fk", "Schraube x.y"]],
        on: x => { v.wk = x === "fk" ? fkLast : x; build(); } });
      if (grp === "fk") ctl.fk = U.seg(box, { label: "Festigkeitsklasse", value: v.wk, options: SP_FK.map(c => [c, c]), on: x => { v.wk = x; fkLast = x; upd(); } });
      range = 0;
      upd();
    }

    /* ---------- Zeichenhilfen ---------- */
    function niceFine(x) { if (!(x > 0)) return 1; const e = Math.pow(10, Math.floor(Math.log10(x))); for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * e >= x - 1e-12) return m * e; return 10 * e; }
    function maxDim(dm) { return v.q === "kreis" ? dm.d : v.q === "rechteck" ? Math.max(dm.b, dm.h) : v.q === "rohr" ? dm.D : SP_GEW[dm.M].d; }
    function rescale(need) {
      if (dragging && range && need <= range * 1.2) return;            /* beim Ziehen Maßstab festhalten */
      if (!range || need > range * 0.98 || need < range * 0.45) range = niceFine(Math.max(need, 0.5) * 1.08);
    }
    function small(x, y, txt, anchor) { const t = U.s("text", { x, y, class: "ts", "text-anchor": anchor || "middle", "dominant-baseline": "middle" }, g); t.textContent = txt; return t; }
    function rectP(x, y, w, h, cls) { return U.s("rect", { x, y, width: Math.max(0, w), height: Math.max(0, h), class: cls }, g); }
    function mittel(L) {   /* Mittellinien wie in der technischen Zeichnung */
      U.s("line", { x1: CX - L, y1: CY, x2: CX + L, y2: CY, class: "help" }, g);
      U.s("line", { x1: CX, y1: CY - L, x2: CX, y2: CY + L, class: "help" }, g);
    }
    function dimH(x1, x2, y, yFrom, label, above) {   /* waagerechte Maßlinie mit Maßhilfslinien */
      const e = above ? -5 : 5;
      U.s("line", { x1, y1: yFrom, x2: x1, y2: y + e, class: "thin" }, g);
      U.s("line", { x1: x2, y1: yFrom, x2, y2: y + e, class: "thin" }, g);
      if (x2 - x1 > 6) U.dim(g, x1, y, x2, y, null);
      U.label(g, (x1 + x2) / 2, y + (above ? -12 : 14), label, { c: "G", v: true });
    }
    function dimV(y1, y2, x, xFrom, label) {          /* senkrechte Maßlinie, Text gedreht */
      U.s("line", { x1: xFrom, y1, x2: x + 5, y2: y1, class: "thin" }, g);
      U.s("line", { x1: xFrom, y1: y2, x2: x + 5, y2, class: "thin" }, g);
      if (y2 - y1 > 6) U.dim(g, x, y1, x, y2, null);
      const t = U.s("text", { x: 0, y: 0, transform: "translate(" + (x + 13) + "," + ((y1 + y2) / 2) + ") rotate(-90)", class: "tv tG", "text-anchor": "middle", "dominant-baseline": "middle" }, g);
      t.textContent = label;
    }

    /* ---------- Querschnitt (rechts, maßstäblich) ---------- */
    function drawQuer(r, s) {
      const dm = r.dims, gs = U.nice(range / 6), n = Math.floor(95 / (gs * s) + 1e-9);
      for (let k = -n; k <= n; k++) {
        const p = k * gs * s;
        U.s("line", { x1: CX + p, y1: CY - 95, x2: CX + p, y2: CY + 95, class: "grid" }, g);
        U.s("line", { x1: CX - 95, y1: CY + p, x2: CX + 95, y2: CY + p, class: "grid" }, g);
      }
      small(CX, 18, "Querschnitt (Raster: " + U.fs(gs, 2) + " mm)");
      const nw = v.mode === "nachweis";
      hideHandle(H1); hideHandle(H2);
      if (v.q === "kreis") {
        const R = dm.d / 2 * s;
        ["fillR", "gnd", "ln"].forEach(c => U.s("circle", { cx: CX, cy: CY, r: R, class: c }, g));
        mittel(R + 10);
        dimH(CX - R, CX + R, CY + R + 22, CY, "d = " + U.fs(dm.d, 2) + " mm", false);
        if (nw) putHandle(H1, CX + R * Math.SQRT1_2, CY - R * Math.SQRT1_2);
      } else if (v.q === "rechteck") {
        const bw = dm.b * s, hh = dm.h * s;
        ["fillR", "gnd", "ln"].forEach(c => rectP(CX - bw / 2, CY - hh / 2, bw, hh, c));
        dimH(CX - bw / 2, CX + bw / 2, CY + hh / 2 + 22, CY + hh / 2, "b = " + U.fs(dm.b, 2) + " mm", false);
        dimV(CY - hh / 2, CY + hh / 2, CX + bw / 2 + 18, CX + bw / 2, "h = " + U.fs(dm.h, 2) + " mm");
        if (nw) putHandle(H1, CX + bw / 2, CY - hh / 2);
      } else if (v.q === "rohr") {
        const Ro = dm.D / 2 * s, Ri = Math.min(dm.di, dm.D) / 2 * s;
        const circ = rr => "M" + (CX + rr) + "," + CY + " A" + rr + "," + rr + " 0 1 0 " + (CX - rr) + "," + CY + " A" + rr + "," + rr + " 0 1 0 " + (CX + rr) + "," + CY + " Z";
        const ring = circ(Ro) + (Ri > 0.3 ? " " + circ(Ri) : "");
        ["fillR", "gnd"].forEach(c => U.s("path", { d: ring, class: c, "fill-rule": "evenodd" }, g));
        U.s("circle", { cx: CX, cy: CY, r: Ro, class: "ln" }, g);
        if (Ri > 0.3) U.s("circle", { cx: CX, cy: CY, r: Ri, class: "ln" }, g);
        mittel(Ro + 10);
        dimH(CX - Ro, CX + Ro, CY + Ro + 22, CY, "D = " + U.fs(dm.D, 2) + " mm", false);
        if (Ri > 0.3) dimH(CX - Ri, CX + Ri, CY - Ro - 18, CY, "d = " + U.fs(dm.di, 2) + " mm", true);
        if (nw) { putHandle(H1, CX + Ro * Math.SQRT1_2, CY - Ro * Math.SQRT1_2); putHandle(H2, CX - Ri * Math.SQRT1_2, CY + Ri * Math.SQRT1_2); }
      } else {
        const G = SP_GEW[dm.M], Rn = G.d / 2 * s, R3 = G.d3 / 2 * s, RS = Math.sqrt(G.As / Math.PI) * s;
        U.s("circle", { cx: CX, cy: CY, r: Rn, class: "help" }, g);
        ["fillR", "gnd", "ln"].forEach(c => U.s("circle", { cx: CX, cy: CY, r: RS, class: c }, g));
        U.s("circle", { cx: CX, cy: CY, r: R3, class: "thin" }, g);
        mittel(Rn + 10);
        dimH(CX - Rn, CX + Rn, CY + Rn + 22, CY, "d = " + U.fs(G.d, 2) + " mm (Nenn-Ø)", false);
      }
      U.label(g, CX, 316, (v.q === "schraube" ? "A_S = " + U.fs(r.A, 2) : "A = " + U.fs(r.A, 2)) + " mm²", { c: "R", v: true });
      let yl = 334;
      if (r.um && isFinite(r.A_erf) && !r.nullF) { U.label(g, CX, yl, "nötig: A_erf = " + U.fs(r.A_erf, 2) + " mm²", { c: "G", v: true }); yl += 17; }
      if (v.q === "schraube") small(CX, yl, "dünner Kreis: Kern-Ø d₃");
    }

    /* ---------- Stab in Seitenansicht (links) ---------- */
    function profil(r, sS, cy, xEnd, full) {
      const dm = r.dims;
      if (v.q === "schraube") {
        const G = SP_GEW[dm.M], t = clamp(G.d * sS, 8, 80), t3 = t * G.d3 / G.d, tS = t * Math.sqrt(4 * G.As / Math.PI) / G.d;
        const hk = Math.min(1.6 * t, t + 30), kw = clamp(0.6 * t, 10, 28), xt = 200, xm = 250;
        rectP(X0, cy - hk / 2, kw, hk, "body");                                      /* Kopf */
        [-1, 1].forEach(sg => U.s("line", { x1: X0, y1: cy + sg * hk / 4, x2: X0 + kw, y2: cy + sg * hk / 4, class: "thin" }, g));
        rectP(X0 + kw, cy - t / 2, xEnd - X0 - kw, t, "body");                       /* Schaft */
        if (xEnd > xt) {                                                             /* Gewinde: Kern dünn, Gewindeende dick */
          [-1, 1].forEach(sg => U.s("line", { x1: xt, y1: cy + sg * t3 / 2, x2: xEnd, y2: cy + sg * t3 / 2, class: "thin" }, g));
          U.s("line", { x1: xt, y1: cy - t / 2, x2: xt, y2: cy + t / 2, class: "ln" }, g);
        }
        if (full) {                                                                  /* Mutter */
          rectP(xm, cy - hk / 2, 18, hk, "body");
          [-1, 1].forEach(sg => U.s("line", { x1: xm, y1: cy + sg * hk / 4, x2: xm + 18, y2: cy + sg * hk / 4, class: "thin" }, g));
        }
        return { top: cy - hk / 2, bot: cy + hk / 2, bands: [[cy - tS / 2, cy + tS / 2]] };
      }
      const hmm = v.q === "kreis" ? dm.d : v.q === "rechteck" ? dm.h : dm.D;
      const t = clamp(hmm * sS, 8, 80);
      rectP(X0, cy - t / 2, xEnd - X0, t, "body");
      let bands = [[cy - t / 2, cy + t / 2]];
      if (v.q === "rohr") {                                                          /* Bohrung als verdeckte Kanten */
        const ti = clamp(Math.min(dm.di, dm.D) / dm.D * t, 0, t);
        if (ti > 0.5) {
          [-1, 1].forEach(sg => U.s("line", { x1: X0, y1: cy + sg * ti / 2, x2: xEnd, y2: cy + sg * ti / 2, class: "help" }, g));
          bands = [[cy - t / 2, cy - ti / 2], [cy + ti / 2, cy + t / 2]];
        }
      }
      return { top: cy - t / 2, bot: cy + t / 2, bands };
    }
    function kraefte(r, cy, xL, xR) {
      if (Math.abs(r.F) < 1e-9) { small(xL - 30, cy, "F = 0"); return; }
      const zug = r.F > 0, L = 58, o = { c: "F", w: 3.5 };
      if (zug) U.arrow(g, xL, cy, xL - L, cy, o); else U.arrow(g, xL - L, cy, xL, cy, o);
      U.label(g, xL - L / 2, cy - 16, "F", { c: "F" });
      if (xR != null) {
        if (zug) U.arrow(g, xR, cy, xR + L, cy, o); else U.arrow(g, xR + L, cy, xR, cy, o);
        U.label(g, xR + 6, cy - 18, "F = " + U.fs(Math.abs(r.F), 2) + " kN", { c: "F", anchor: "start" });
        small(xR + L / 2, cy + 17, zug ? "Zug" : "Druck");
      }
    }
    function sigmaPfeile(r, bands, xc, cy) {
      if (!isFinite(r.sigma)) { small(xc + 10, cy, "keine Fläche!", "start"); return; }
      if (Math.abs(r.sigma) < 1e-9) { small(xc + 10, cy, "σ = 0", "start"); return; }
      const zug = r.sigma > 0, L = 30, o = { c: "U", w: 1.8, head: 7 };
      bands.forEach(([y1, y2]) => {
        const hb = y2 - y1, n = clamp(Math.round(hb / 11), 1, 7);
        for (let k = 0; k < n; k++) {
          const y = y1 + (k + 0.5) * hb / n;
          if (zug) U.arrow(g, xc, y, xc + L, y, o); else U.arrow(g, xc + L, y, xc, y, o);
        }
      });
      U.label(g, xc + L + 8, cy, (zug ? "σ_z = " + U.fs(r.sigma, 2) : "σ_d = " + U.fs(-r.sigma, 2)) + " N/mm²", { c: "U", anchor: "start" });
    }
    function drawStab(r, s) {
      const sS = s * 0.45, xc = v.q === "schraube" ? 228 : 190, cy1 = 100, cy2 = 248;
      small(20, 18, "Seitenansicht mit Kräften", "start");
      const a = profil(r, sS, cy1, XE, true);
      U.s("line", { x1: xc, y1: a.top - 10, x2: xc, y2: a.bot + 10, class: "ln dash" }, g);
      small(xc, a.top - 20, "✂ gedachter Schnitt");
      kraefte(r, cy1, X0, XE);
      const b = profil(r, sS, cy2, xc, false);
      small(20, b.top - 12, "linkes Teilstück, freigemacht:", "start");
      kraefte(r, cy2, X0, null);
      sigmaPfeile(r, b.bands, xc, cy2);
      small(20, b.bot + 18, "Am Schnitt: σ · A hält F das Gleichgewicht.", "start");
    }

    /* ---------- Spannungsbalken (unten) ---------- */
    function drawBalken(r) {
      /* Zeilen: Titel 334 · σ_zul 352 · σ 370 · Balken 394–412 · Skala 426 · R_e (und R_m) 444 · R_m bei Enge 462 */
      const x0 = 50, x1 = 590, y0 = 394, hb = 18;
      const sg = Math.abs(r.sigma), hasS = isFinite(sg), w = r.Re ? { Re: r.Re, Rm: r.Rm } : null, sz = r.um ? v.szul : 0;
      let smax = Math.max(hasS ? sg : 0, sz, 1) * (w ? 1.08 : 1.25);
      smax = w && smax <= w.Rm ? w.Rm : niceFine(w ? Math.max(smax, w.Rm) : smax);
      const X = x => x0 + (x1 - x0) * clamp(x / smax, 0, 1);
      const anc = x => (x < x0 + 90 ? "start" : x > x1 - 90 ? "end" : "middle");
      const xs = hasS ? X(sg) : -999, frei = x => Math.abs(x - xs) > 60;   /* Zonen-Text nicht unter den σ-Pfeil legen */
      small(x0, 334, w ? "Spannung |σ| in N/mm² im Vergleich mit dem Werkstoff" : "Spannung |σ| in N/mm² (Werkstoff wählen zum Vergleich)", "start");
      if (w) {
        const xa = X(w.Re), xb = X(w.Rm);
        rectP(x0, y0, xa - x0, hb, "fillV");
        rectP(xa, y0, xb - xa, hb, "fillF");
        if (x1 - xb > 1) { rectP(xb, y0, x1 - xb, hb, "fillF"); rectP(xb, y0, x1 - xb, hb, "fillF"); }
        /* Zonen-Text in die Mitte der Zone; liegt dort der σ-Pfeil, daneben ausweichen (oder weglassen) */
        const zone = (a, b, txt, hw) => {
          if (b - a < 2 * hw + 6) return;
          let c = (a + b) / 2;
          if (!frei(c)) { if (xs + 15 + 2 * hw < b) c = xs + 12 + hw; else if (xs - 15 - 2 * hw > a) c = xs - 12 - hw; else return; }
          small(c, y0 + hb / 2, txt);
        };
        zone(x0, xa, "elastisch", 30);
        if (xb - xa > 125) zone(xa, xb, "bleibend verformt", 55); else zone(xa, xb, "fließt", 18);
        zone(xb, x1, "Bruch", 18);
        [xa, xb].forEach(x => U.s("line", { x1: x, y1: y0 - 5, x2: x, y2: y0 + hb + 5, class: "ln" }, g));
        U.label(g, xa, 444, "R_e = " + w.Re, { c: "K", v: true, anchor: xa < x0 + 40 ? "start" : "middle" });
        const eng = xb - xa < 110;
        U.label(g, xb, eng ? 462 : 444, "R_m = " + w.Rm, { c: "K", v: true, anchor: xb > x1 - 40 ? "end" : "middle" });
      }
      rectP(x0, y0, x1 - x0, hb, "thin");
      const st = U.nice(smax / 6);
      for (let k = 0; k * st <= smax + 1e-9; k++) {
        const x = X(k * st);
        U.s("line", { x1: x, y1: y0 + hb, x2: x, y2: y0 + hb + 5, class: "thin" }, g);
        small(x, y0 + hb + 14, U.fs(k * st, 2));
      }
      if (r.um) {
        const xz = X(sz);
        U.s("line", { x1: xz, y1: 359, x2: xz, y2: y0 + hb + 4, class: "ln dash" }, g);
        U.label(g, xz, 352, "σ_zul = " + U.fs(sz, 0) + " N/mm²", { c: "M", v: true, anchor: anc(xz) });
      }
      if (hasS) {
        U.arrow(g, xs, y0 - 18, xs, y0 + hb, { c: "U", w: 2.5, head: 9 });
        const txt = (r.um ? "σ_vorh = " : r.sigma < 0 ? "|σ| = " : "σ = ") + U.fs(sg, 2) + " N/mm²" + (r.sigma < 0 && !r.um ? " (Druck)" : "");
        U.label(g, xs, 370, txt, { c: "U", v: true, anchor: anc(xs) });
      }
    }

    function draw(r) {
      rescale(maxDim(r.dims));
      const s = 180 / range; geo = { s };
      drawQuer(r, s);
      drawStab(r, s);
      drawBalken(r);
      hint.textContent = v.mode === "umgekehrt" ? "Das Maß wird ausgerechnet und gerundet."
        : v.q === "schraube" ? "Gewindegröße unten auswählen (M4 … M24)." : "Tipp: Ziehe am blauen Griff im Querschnitt.";
    }

    /* ---------- Rechnung, die mitläuft ---------- */
    const mm = x => U.ts(x, 2) + String.raw`\,\text{mm}`;
    const mm2 = x => spG(U.ts(x, 2)) + String.raw`\,\text{mm}^2`;
    const Nmm = x => U.t(x, 2) + String.raw`\,\text{N/mm}^2`;
    const kN = x => U.ts(x, 2) + String.raw`\,\text{kN}`;
    const tN = x => spG(U.ts(x, 1));

    function flaecheSteps(r) {
      const dm = r.dims, A = r.A;
      if (v.q === "kreis") {
        const d = dm.d;
        return [
          { h: "Querschnitt Kreis: Formel herleiten", m: [String.raw`A = \pi\cdot r^2 \qquad\text{mit}\qquad r = \frac{d}{2}`,
            String.raw`A = \pi\cdot\left(\frac{d}{2}\right)^2 = \pi\cdot\frac{d^2}{2^2} = \frac{\pi\cdot d^2}{4}`],
            t: String.raw`Die Kreisfläche kennst du als π·r². Im Maschinenbau ist aber fast immer der <b>Durchmesser</b> d angegeben — den kann man
              mit dem Messschieber direkt messen. Der Radius ist der halbe Durchmesser: r = d/2. Quadriert man einen Bruch, wird oben <i>und</i> unten
              quadriert: (d/2)² = d²/4.` },
          { h: "Kreisfläche ausrechnen", m: String.raw`A = \frac{\pi\cdot d^2}{4} = \frac{\pi\cdot(${mm(d)})^2}{4} = \frac{\pi\cdot ${spG(U.ts(d * d, 2))}\,\text{mm}^2}{4} = ${mm2(A)}`,
            t: String.raw`Reihenfolge: erst quadrieren (${U.fs(d)} · ${U.fs(d)} = ${U.fs(d * d)}; dabei wird auch die Einheit quadriert: mm · mm = mm²),
              dann mal π, dann durch 4. Kontrolle mit dem Radius: π · (${U.fs(d / 2)} mm)² ergibt dasselbe.` }
        ];
      }
      if (v.q === "rechteck") {
        return [{ h: "Querschnitt Rechteck", m: String.raw`A = b\cdot h = ${mm(dm.b)}\cdot ${mm(dm.h)} = ${mm2(A)}`,
          t: "Rechteckfläche = Breite mal Höhe. Auch die Einheiten werden malgenommen: mm · mm = mm² (Quadratmillimeter)." }];
      }
      if (v.q === "rohr") {
        const D = dm.D, di = dm.di;
        return [
          { h: "Querschnitt Rohr: außen minus innen", m: [String.raw`A = A_{\text{außen}} - A_{\text{innen}} = \frac{\pi\cdot D^2}{4} - \frac{\pi\cdot d^2}{4}`,
            String.raw`A = \frac{\pi}{4}\cdot\left(D^2 - d^2\right)`],
            t: String.raw`Ein Rohr ist eine volle Kreisfläche mit dem Außendurchmesser D, aus der in der Mitte das Loch mit dem Innendurchmesser d fehlt.
              Also: große Kreisfläche minus Lochfläche. In der zweiten Zeile ist π/4 <b>ausgeklammert</b>, weil es in beiden Teilen vorkommt.` },
          { h: "Rohrfläche ausrechnen", m: String.raw`A = \frac{\pi}{4}\cdot\left((${mm(D)})^2 - (${mm(di)})^2\right) = \frac{\pi}{4}\cdot\left(${spG(U.ts(D * D, 2))} - ${spG(U.ts(di * di, 2))}\right)\text{mm}^2 = \frac{\pi}{4}\cdot ${spG(U.ts(D * D - di * di, 2))}\,\text{mm}^2 = ${mm2(A)}`,
            t: String.raw`Erst <b>beide</b> Durchmesser quadrieren, dann abziehen. Falle: (${U.fs(D)} − ${U.fs(di)})² = ${U.fs((D - di) * (D - di))} wäre falsch!
              Zum Vorstellen: Die Wand ist s = (D − d)/2 = ${U.fs((D - di) / 2)} mm dick.` }
        ];
      }
      const M = dm.M, G = SP_GEW[M], dS = (G.d2 + G.d3) / 2, AS = Math.PI * dS * dS / 4, An = Math.PI * G.d * G.d / 4;
      return [
        { h: "Querschnitt Schraube " + M + String.raw`: Spannungsquerschnitt \(A_S\)`, m: String.raw`\text{${M}}:\quad d = ${mm(G.d)},\quad P = ${mm(G.P)},\quad A = A_S = ${U.ts(G.As, 2)}\,\text{mm}^2`,
          t: String.raw`Bei einer Schraube rechnet man <b>nicht</b> mit dem Nenndurchmesser d = ${U.fs(G.d)} mm. Das Gewinde ist wie eine Rille in den Bolzen
            hineingeschnitten — dort ist weniger Werkstoff übrig. Darum steht in der Gewindetabelle (DIN 13) der <b>Spannungsquerschnitt</b> A<sub>S</sub>:
            die Fläche, mit der man die Spannung im Gewinde ausrechnet.` },
        { h: String.raw`Woher kommt \(A_S\)? (zum Verstehen)`, k: "info", m: [String.raw`d_S = \frac{d_2 + d_3}{2} = \frac{${U.ts(G.d2, 3)}\,\text{mm} + ${U.ts(G.d3, 3)}\,\text{mm}}{2} = ${U.t(dS, 3)}\,\text{mm}`,
          String.raw`A_S = \frac{\pi\cdot d_S^2}{4} = \frac{\pi\cdot(${U.t(dS, 3)}\,\text{mm})^2}{4} \approx ${U.t(AS)}\,\text{mm}^2 \approx ${U.ts(G.As, 2)}\,\text{mm}^2`],
          t: String.raw`d<sub>2</sub> ist der <b>Flankendurchmesser</b> (Mitte der Gewindeflanken), d<sub>3</sub> der <b>Kerndurchmesser</b> (Grund der Rillen).
            A<sub>S</sub> ist die Kreisfläche mit dem Mittelwert d<sub>S</sub> aus beiden. Mit dem Nenndurchmesser wäre die Fläche
            π · ${U.fs(G.d)}² / 4 = ${U.fs(An)} mm² — um ${U.fs((An / G.As - 1) * 100, 0)} % zu groß. Die Spannung käme dann zu klein heraus,
            und die Schraube sähe stärker aus, als sie ist.` }
      ];
    }

    function werkstoffSteps(r) {
      const w = spWerkstoff(v.wk), st = [], sg = r.sigma, as = Math.abs(sg);
      if (!w) {
        st.push({ h: "Hält das?", k: "info", t: String.raw`Ob ${U.fs(as)} N/mm² viel oder wenig ist, hängt vom <b>Werkstoff</b> ab. Wähle unten einen Werkstoff (zum Beispiel S235),
          dann wird die Spannung mit seiner Streckgrenze R<sub>e</sub> verglichen.` });
        return st;
      }
      if (w.art === "fk") {
        st.push({ h: "Werkstoff: Festigkeitsklasse " + w.name, m: [String.raw`R_m = ${w.x}\cdot 100\,\text{N/mm}^2 = ${w.Rm}\,\text{N/mm}^2`,
          String.raw`R_e = ${w.x}\cdot ${w.y}\cdot 10\,\text{N/mm}^2 = ${w.Re}\,\text{N/mm}^2`],
          t: String.raw`Die Zahl auf dem Schraubenkopf verrät die Festigkeit. <b>Erste Zahl · 100</b> = Zugfestigkeit R<sub>m</sub> (da reißt die Schraube).
            <b>Erste Zahl · zweite Zahl · 10</b> = Streckgrenze R<sub>e</sub> (ab da verformt sie sich bleibend).` +
            (w.x >= 8 ? " Ab 8.8 heißt dieser Wert genau genommen R<sub>p0,2</sub> (0,2-%-Dehngrenze), weil diese Stähle keine deutlich sichtbare Streckgrenze haben. Gerechnet wird damit genauso." : "") +
            ' Mehr dazu in <a href="#/thema/festigkeit">Thema 9 · Festigkeitsklassen</a>.' });
      } else {
        st.push({ h: "Werkstoff: " + w.name, m: String.raw`R_e = ${w.Re}\,\text{N/mm}^2,\qquad R_m = ${w.Rm}\,\text{N/mm}^2`,
          t: String.raw`${w.name} ist ein ${w.wo}. Die Zahl im Namen ist die <b>Streckgrenze</b> R<sub>e</sub>: Bis dahin dehnt sich der Stahl nur
            elastisch (er federt zurück). Die <b>Zugfestigkeit</b> R<sub>m</sub> ist die höchste Spannung, die er aushält, bevor er reißt — sie steht in der Werkstofftabelle.` });
      }
      if (!(as > 1e-9)) return st;
      if (as < w.Re) {
        st.push({ h: "Vergleich mit der Streckgrenze", k: "res", m: String.raw`|\cU{\sigma}| = ${Nmm(as)} \;<\; R_e = ${w.Re}\,\text{N/mm}^2\;\checkmark`,
          t: String.raw`Die Spannung bleibt unter der Streckgrenze. Der Werkstoff wird nur <b>elastisch</b> gedehnt bzw. gestaucht — wie ein Gummiband federt er
            beim Entlasten auf die alte Länge zurück. Er ist zu ${U.fs(as / w.Re * 100, 1)} % ausgenutzt (|σ| : R<sub>e</sub>).` });
      } else if (as < w.Rm) {
        st.push({ h: "Vergleich mit der Streckgrenze", k: "warn", m: String.raw`|\cU{\sigma}| = ${Nmm(as)} \;\ge\; R_e = ${w.Re}\,\text{N/mm}^2`,
          t: String.raw`Die Spannung liegt <b>über der Streckgrenze</b>! Der Werkstoff beginnt zu fließen: Nach dem Entlasten bleibt das Bauteil dauerhaft
            ${sg > 0 ? "länger" : "kürzer"} (bleibende Verformung). Das darf nicht passieren → größeren Querschnitt oder festeren Werkstoff wählen.` });
      } else {
        st.push({ h: "Vergleich mit der Zugfestigkeit", k: "warn", m: String.raw`|\cU{\sigma}| = ${Nmm(as)} \;\ge\; R_m = ${w.Rm}\,\text{N/mm}^2`,
          t: sg > 0 ? "Die Spannung erreicht sogar die <b>Zugfestigkeit</b> R<sub>m</sub>: Das Bauteil <b>reißt</b>. Querschnitt deutlich vergrößern oder festeren Werkstoff wählen."
            : "Die Druckspannung liegt weit über der Streckgrenze: Das Bauteil wird bleibend zusammengestaucht. Querschnitt deutlich vergrößern." });
      }
      const nu = w.Re / as;
      st.push({ h: "Ausblick: Sicherheitszahl ν", k: "info", m: String.raw`\nu = \frac{R_e}{|\cU{\sigma}|} = \frac{${w.Re}\,\text{N/mm}^2}{${Nmm(as)}} = ${U.t(nu)}`,
        t: (nu >= 1
          ? String.raw`Die <b>Sicherheitszahl</b> ν (griechisch „ny“) sagt, wie viel Reserve bleibt: Die Spannung dürfte noch ${U.fs(nu)}-mal so groß werden,
            bis die Streckgrenze erreicht ist.`
          : String.raw`ν ist kleiner als 1: Es gibt <b>keine Reserve</b> — die Streckgrenze ist schon überschritten.`) +
          ' Die Einheiten kürzen sich weg, ν hat keine Einheit. Mehr dazu in <a href="#/thema/sicherheit">Thema 10 · Sicherheitszahl</a>.' });
      return st;
    }

    function stepsNw(r) {
      const dm = r.dims, F = v.F, A = r.A, sg = r.sigma, st = [];
      const qtxt = { kreis: String.raw`\text{Kreis: } d = ${mm(dm.d)}`, rechteck: String.raw`\text{Rechteck: } b = ${mm(dm.b)},\ h = ${mm(dm.h)}`,
        rohr: String.raw`\text{Rohr: } D = ${mm(dm.D)},\ d = ${mm(dm.di)}`, schraube: String.raw`\text{Schraube }\text{${dm.M}}` }[v.q];
      st.push({ h: "Was ist gegeben?", m: String.raw`\cF{F} = ${kN(F)}${F > 0 ? String.raw`\ (\text{Zug})` : F < 0 ? String.raw`\ (\text{Druck})` : ""},\qquad ${qtxt}`,
        t: String.raw`Gesucht ist die <b>Spannung</b> σ (sprich: „sigma“) — wie stark der Werkstoff <b>innen</b> belastet ist. Dafür brauchen wir zwei Dinge:
          die Kraft in Newton und die Querschnittsfläche A in mm². Der <b>Querschnitt</b> ist die Fläche, die man sieht, wenn man den Stab quer durchschneidet.` });
      st.push(...flaecheSteps(r));
      if (!(A > 1e-12)) {
        st.push({ h: "Innendurchmesser zu groß", k: "warn", m: String.raw`d = ${mm(dm.di)} \;\ge\; D = ${mm(dm.D)}`,
          t: "Das Loch wäre so groß wie das ganze Rohr (oder größer) — dann bleibt kein Werkstoff übrig, die Fläche wäre null oder negativ. Der Innendurchmesser muss kleiner sein als der Außendurchmesser." });
        return st;
      }
      st.push({ h: "Kraft in Newton umrechnen", m: String.raw`\cF{F} = ${kN(F)} = ${U.ts(F)}\cdot 1000\,\text{N} = ${tN(F * 1000)}\,\text{N}`,
        t: "1 kN (Kilonewton) = 1000 N — „Kilo“ heißt tausend, wie bei 1 kg = 1000 g. Wir rechnen in N, weil die Fläche in mm² dasteht; dann kommt die Spannung direkt in N/mm² heraus." });
      st.push({ h: "Spannung σ = F : A", m: [String.raw`\cU{\sigma} = \frac{\cF{F}}{A}`,
        String.raw`\cU{\sigma} = \frac{${tN(F * 1000)}\,\text{N}}{${mm2(A)}} = ${U.t(sg)}\,\frac{\text{N}}{\text{mm}^2}`],
        t: "Spannung heißt <b>Kraft pro Fläche</b>: Man verteilt die Kraft gleichmäßig auf jeden Quadratmillimeter des Querschnitts. Die Einheit entsteht von selbst: N geteilt durch mm² ergibt N/mm². (Andere Schreibweise: 1 N/mm² = 1 MPa, Megapascal.)" });
      if (Math.abs(F) < 1e-9) {
        st.push({ h: "Keine Kraft — keine Spannung", k: "info", m: String.raw`\cU{\sigma} = 0\,\text{N/mm}^2`,
          t: "Ohne Kraft wird der Werkstoff nicht belastet. Stell eine Zugkraft (+) oder Druckkraft (−) ein." });
        return st;
      }
      if (sg > 0) {
        st.push({ h: "Zug oder Druck? Ergebnis", k: "res", m: String.raw`\underline{\underline{\cU{\sigma_z} = ${Nmm(sg)}}}\quad(\text{Zugspannung})`,
          t: String.raw`Plus-Zeichen: Die Kräfte ziehen <b>nach außen</b> → <b>Zugspannung</b> σ<sub>z</sub>. Der Stab wird ein klein wenig länger.
            Zum Vorstellen: Jeder einzelne Quadratmillimeter (ein Kästchen auf Millimeterpapier) muss ${U.fs(sg)} N halten — so viel wie die
            Gewichtskraft von etwa ${U.fs(sg / 9.81, 1)} kg.` });
      } else {
        st.push({ h: "Zug oder Druck? Ergebnis", k: "res", m: String.raw`\cU{\sigma} = ${U.t(sg)}\,\text{N/mm}^2 \;\Rightarrow\; \underline{\underline{\cU{\sigma_d} = ${Nmm(-sg)}}}\quad(\text{Druckspannung})`,
          t: String.raw`Minus-Zeichen: Die Kräfte drücken <b>nach innen</b> → <b>Druckspannung</b> σ<sub>d</sub>. Man schreibt meist den Betrag (ohne Minus)
            und dazu das Wort „Druck“. Der Stab wird ein klein wenig kürzer. Lange, dünne Druckstäbe können außerdem seitlich <b>ausknicken</b> — das ist eine eigene Rechnung.` });
        if (v.q === "schraube") st.push({ h: "Hinweis: Schraube auf Druck?", k: "info",
          t: "Schrauben werden fast immer auf <b>Zug</b> belastet: Beim Anziehen ziehen sie die Bauteile zusammen. Druck auf eine Schraube ist in der Praxis selten." });
      }
      st.push(...werkstoffSteps(r));
      st.push({ h: "Probe: rückwärts rechnen", k: "res", m: String.raw`\cU{\sigma}\cdot A = ${U.tp(sg)}\,\frac{\text{N}}{\text{mm}^2}\cdot ${mm2(A)} = ${tN(sg * A)}\,\text{N} = ${kN(sg * A / 1000)}\;\checkmark`,
        t: "Spannung mal Fläche muss wieder die Kraft ergeben. Die mm² kürzen sich weg, übrig bleibt N. (Mit den gerundeten Zahlen kann die letzte Stelle etwas abweichen.)" });
      return st;
    }

    function stepsUm(r) {
      const st = [], F = v.F, FN = Math.abs(F) * 1000, sz = v.szul, dm = r.dims, w = spWerkstoff(v.wk);
      st.push({ h: "Was ist gegeben, was ist gesucht?", m: String.raw`\cF{F} = ${kN(F)}${F > 0 ? String.raw`\ (\text{Zug})` : F < 0 ? String.raw`\ (\text{Druck})` : ""},\qquad \sigma_{\text{zul}} = ${U.ts(sz)}\,\text{N/mm}^2`,
        t: String.raw`Jetzt andersherum: Die Spannung darf höchstens σ<sub>zul</sub> sein (<b>zulässige Spannung</b>). Gesucht ist, wie groß der Querschnitt
          <b>mindestens</b> sein muss — die <b>erforderliche Fläche</b> A<sub>erf</sub> — und daraus das Maß.` + (F < 0 ? " Bei Druck rechnet man mit dem Betrag der Kraft (ohne Minus)." : "") });
      if (r.nullF) {
        st.push({ h: "Keine Kraft", k: "warn", t: "Bei F = 0 wird der Werkstoff gar nicht belastet — rechnerisch braucht man dann keine Fläche. Stell eine Kraft ein." });
        return st;
      }
      st.push({ h: "Kraft in Newton", m: String.raw`|\cF{F}| = ${kN(Math.abs(F))} = ${U.ts(Math.abs(F))}\cdot 1000\,\text{N} = ${tN(FN)}\,\text{N}`,
        t: "1 kN = 1000 N. Mit N und N/mm² kommt die Fläche direkt in mm² heraus." });
      st.push({ h: "Formel nach A umstellen", m: [String.raw`\sigma = \frac{F}{A} \qquad \Big|\cdot A`, String.raw`\sigma\cdot A = F \qquad \Big|:\sigma`, String.raw`A = \frac{F}{\sigma}`],
        t: "A steht unten im Bruch. Mal A auf beiden Seiten: Rechts kürzt sich A weg, links steht σ·A. Dann durch σ teilen, damit A allein steht." });
      st.push({ h: "Erforderliche Fläche", m: String.raw`\cU{A_{\text{erf}}} = \frac{|\cF{F}|}{\sigma_{\text{zul}}} = \frac{${tN(FN)}\,\text{N}}{${U.ts(sz)}\,\frac{\text{N}}{\text{mm}^2}} = ${mm2(r.A_erf)}`,
        t: "Einheiten: Durch einen Bruch teilt man, indem man mit dem Kehrwert malnimmt: N · mm²/N = mm² (das N kürzt sich). Kleiner darf die Fläche nicht sein, sonst wird die Spannung größer als erlaubt." });
      let areaTex = "";
      if (v.q === "kreis") {
        st.push({ h: "Kreisformel nach d umstellen", m: [String.raw`A = \frac{\pi\cdot d^2}{4} \qquad \Big|\cdot 4`, String.raw`4\cdot A = \pi\cdot d^2 \qquad \Big|:\pi`,
          String.raw`\frac{4\cdot A}{\pi} = d^2 \qquad \Big|\sqrt{\phantom{x}}`, String.raw`d = \sqrt{\frac{4\cdot A}{\pi}}`],
          t: "Ziel: d allein auf einer Seite. Zuerst stört der Bruch → mal 4. Dann steht π vor d² → durch π teilen. Zum Schluss ist d noch quadriert → Wurzel ziehen (die Wurzel macht das Quadrieren rückgängig). Die Seiten tauschen darf man immer." });
        st.push({ h: "Erforderlicher Durchmesser", m: String.raw`\cU{d_{\text{erf}}} = \sqrt{\frac{4\cdot ${mm2(r.A_erf)}}{\pi}} = \sqrt{${mm2(4 * r.A_erf / Math.PI)}} = ${U.t(r.derf)}\,\text{mm}`,
          t: "Die Wurzel aus mm² ist mm — passt, ein Durchmesser ist eine Länge." });
        st.push({ h: "Durchmesser wählen: aufrunden!", k: "res", m: String.raw`d_{\text{erf}} = ${U.t(r.derf)}\,\text{mm}\quad\Rightarrow\quad \underline{\underline{d = ${r.dgew}\,\text{mm}}}`,
          t: "Immer <b>auf</b>runden — auch wenn hinter dem Komma nur eine kleine Zahl steht! Ein dünnerer Stab hätte weniger Fläche als nötig. Wir nehmen die nächste ganze Millimeterzahl." });
        areaTex = String.raw`A = \frac{\pi\cdot(${r.dgew}\,\text{mm})^2}{4} = ${mm2(r.A)}`;
      } else if (v.q === "rechteck") {
        st.push({ h: "Rechteckformel nach h umstellen", m: [String.raw`A = b\cdot h \qquad \Big|:b`, String.raw`\frac{A}{b} = h \quad\Longleftrightarrow\quad h = \frac{A}{b}`],
          t: "Die Breite b ist vorgegeben (Regler). Um h allein zu haben, teilt man beide Seiten durch b." });
        st.push({ h: "Erforderliche Höhe", m: String.raw`\cU{h_{\text{erf}}} = \frac{${mm2(r.A_erf)}}{${mm(dm.b)}} = ${U.t(r.herf)}\,\text{mm}`,
          t: "mm² geteilt durch mm ergibt mm (ein mm kürzt sich)." });
        st.push({ h: "Höhe wählen: aufrunden!", k: "res", m: String.raw`h_{\text{erf}} = ${U.t(r.herf)}\,\text{mm}\quad\Rightarrow\quad \underline{\underline{h = ${r.hgew}\,\text{mm}}}`,
          t: "Aufrunden auf ganze Millimeter, damit genug Fläche da ist." });
        areaTex = String.raw`A = ${mm(dm.b)}\cdot ${r.hgew}\,\text{mm} = ${mm2(r.A)}`;
      } else if (v.q === "rohr") {
        const D = dm.D;
        st.push({ h: "Rohrformel nach d umstellen", m: [String.raw`A = \frac{\pi}{4}\cdot\left(D^2 - d^2\right) \qquad \Big|\cdot\frac{4}{\pi}`,
          String.raw`\frac{4\cdot A}{\pi} = D^2 - d^2 \qquad \Big|+d^2`, String.raw`\frac{4\cdot A}{\pi} + d^2 = D^2 \qquad \Big|-\frac{4\cdot A}{\pi}`,
          String.raw`d^2 = D^2 - \frac{4\cdot A}{\pi} \qquad \Big|\sqrt{\phantom{x}}`, String.raw`d = \sqrt{D^2 - \frac{4\cdot A}{\pi}}`],
          t: String.raw`Der Außendurchmesser D ist vorgegeben (Regler), gesucht ist der <b>größte</b> Innendurchmesser d, bei dem noch genug Werkstoff übrig bleibt.
            Schritt für Schritt: π/4 wegschaffen (mal 4/π, das ist der Kehrwert), dann d² auf die linke Seite holen (plus d²), dann 4A/π nach rechts bringen (minus), zum Schluss die Wurzel.` });
        st.push({ h: "Zahlen einsetzen", m: [String.raw`\frac{4\cdot A_{\text{erf}}}{\pi} = \frac{4\cdot ${mm2(r.A_erf)}}{\pi} = ${mm2(r.q4)}`,
          r.zuklein ? String.raw`D^2 - \frac{4\cdot A_{\text{erf}}}{\pi} = ${mm2(D * D)} - ${mm2(r.q4)} = ${mm2(r.rest)} \;\le\; 0`
            : String.raw`\cU{d_{\max}} = \sqrt{(${mm(D)})^2 - ${mm2(r.q4)}} = \sqrt{${mm2(r.rest)}} = ${U.t(r.dimax)}\,\text{mm}`] });
        if (r.zuklein) {
          st.push({ h: "Außendurchmesser zu klein!", k: "warn", m: String.raw`D_{\min} = \sqrt{\frac{4\cdot A_{\text{erf}}}{\pi}} = \sqrt{${mm2(r.q4)}} = ${U.t(r.Dmin)}\,\text{mm}`,
            t: String.raw`Unter der Wurzel stünde eine Zahl kleiner oder gleich 0. Das heißt: Selbst ein <b>voller</b> Stab mit D = ${U.fs(D)} mm hat zu wenig Fläche.
              Der Außendurchmesser muss größer als ${U.fs(r.Dmin)} mm sein — schieb den Regler für D nach rechts.` });
          return st;
        }
        st.push({ h: "Innendurchmesser wählen: abrunden!", k: "res", m: String.raw`d_{\max} = ${U.t(r.dimax)}\,\text{mm}\quad\Rightarrow\quad \underline{\underline{d = ${r.digew}\,\text{mm}}}`,
          t: "Hier wird <b>ab</b>gerundet! Ein größeres Loch hieße weniger Werkstoff. Das Loch darf also höchstens d<sub>max</sub> groß sein — wir nehmen die ganze Millimeterzahl darunter." +
            (r.digew <= 0 ? " Hier bleibt kein Loch übrig: Es wird ein voller Stab." : " Wanddicke: s = (D − d)/2 = " + U.fs((D - r.digew) / 2) + " mm.") });
        areaTex = String.raw`A = \frac{\pi}{4}\cdot\left((${mm(D)})^2 - (${r.digew}\,\text{mm})^2\right) = ${mm2(r.A)}`;
      } else {
        const idx = r.Mgew ? SP_MS.indexOf(r.Mgew) : SP_MS.length, prev = idx > 0 ? SP_MS[idx - 1] : null;
        st.push({ h: "Passende Schraube in der Tabelle suchen", m: [String.raw`A_{S,\text{erf}} = ${mm2(r.A_erf)}`,
          prev ? String.raw`\text{${prev}}:\ A_S = ${U.ts(SP_GEW[prev].As, 2)}\,\text{mm}^2 < ${mm2(r.A_erf)}\quad(\text{zu klein})` : null,
          r.Mgew ? String.raw`\text{${r.Mgew}}:\ A_S = ${U.ts(SP_GEW[r.Mgew].As, 2)}\,\text{mm}^2 \ge ${mm2(r.A_erf)}\;\checkmark` : null].filter(Boolean),
          t: String.raw`Bei Schrauben stellt man nicht nach d um, sondern sucht in der Gewindetabelle (Spalte A<sub>S</sub>) von klein nach groß die <b>erste</b> Schraube,
            deren Spannungsquerschnitt mindestens so groß ist wie A<sub>S,erf</sub>. Zur Auswahl stehen hier M4 bis M24.` });
        if (!r.Mgew) {
          st.push({ h: "Keine Schraube groß genug", k: "warn", t: String.raw`Selbst M24 (A<sub>S</sub> = 353 mm²) reicht nicht. Dann nimmt man mehrere Schrauben
            oder eine festere Schraube (damit darf σ<sub>zul</sub> größer sein).` });
          return st;
        }
        st.push({ h: "Schraube wählen", k: "res", m: String.raw`\underline{\underline{\text{${r.Mgew}}}}\qquad (A_S = ${U.ts(SP_GEW[r.Mgew].As, 2)}\,\text{mm}^2)`,
          t: "Die kleinste Schraube aus der Tabelle, die genug Spannungsquerschnitt hat." });
        areaTex = String.raw`A_S = ${U.ts(r.A, 2)}\,\text{mm}^2\quad(\text{Tabelle})`;
      }
      const sv = Math.abs(r.sigma), ok = sv <= sz * (1 + 1e-9);
      st.push({ h: "Probe mit dem gewählten Maß", k: ok ? "res" : "warn", m: [areaTex,
        String.raw`\sigma_{\text{vorh}} = \frac{${tN(FN)}\,\text{N}}{${mm2(r.A)}} = ${Nmm(sv)} \;${ok ? String.raw`\le` : ">"}\; \sigma_{\text{zul}} = ${U.ts(sz)}\,\text{N/mm}^2${ok ? String.raw`\;\checkmark` : ""}`],
        t: ok ? "Mit dem gewählten Maß ist die <b>vorhandene</b> Spannung σ<sub>vorh</sub> höchstens so groß wie die zulässige. Passt!"
          : "Die vorhandene Spannung ist größer als die zulässige — das gewählte Maß reicht nicht." });
      if (w) {
        if (sz > w.Re) st.push({ h: String.raw`Achtung: \(\sigma_{\text{zul}}\) zu groß`, k: "warn", m: String.raw`\sigma_{\text{zul}} = ${U.ts(sz)}\,\text{N/mm}^2 \;>\; R_e = ${w.Re}\,\text{N/mm}^2`,
          t: String.raw`Die zulässige Spannung ist größer als die Streckgrenze von ${w.name}: Das Bauteil würde sich bleibend verformen. σ<sub>zul</sub> muss immer kleiner als R<sub>e</sub> sein.` });
        else st.push({ h: String.raw`Woher kommt \(\sigma_{\text{zul}}\)?`, k: "info", m: String.raw`\sigma_{\text{zul}} = \frac{R_e}{\nu}\quad\Rightarrow\quad \nu = \frac{R_e}{\sigma_{\text{zul}}} = \frac{${w.Re}\,\text{N/mm}^2}{${U.ts(sz)}\,\text{N/mm}^2} = ${U.t(w.Re / sz)}`,
          t: String.raw`Die zulässige Spannung legt man so fest, dass bis zur Streckgrenze noch Reserve bleibt. Mit ${w.name} (R<sub>e</sub> = ${w.Re} N/mm²) steckt in
            σ<sub>zul</sub> = ${U.fs(sz)} N/mm² die Sicherheitszahl ν = ${U.fs(w.Re / sz)}. Mehr dazu in <a href="#/thema/sicherheit">Thema 10 · Sicherheitszahl</a>.` });
      } else {
        st.push({ h: String.raw`Woher kommt \(\sigma_{\text{zul}}\)?`, k: "info", m: String.raw`\sigma_{\text{zul}} = \frac{R_e}{\nu}`,
          t: String.raw`Die zulässige Spannung bekommt man aus der Streckgrenze R<sub>e</sub> des Werkstoffs und der Sicherheitszahl ν.
            Wähle unten einen Werkstoff, dann siehst du, welches ν in deinem σ<sub>zul</sub> steckt. Mehr dazu in <a href="#/thema/sicherheit">Thema 10 · Sicherheitszahl</a>.` });
      }
      return st;
    }

    function tiles(r) {
      if (v.mode === "umgekehrt") {
        const t = [{ l: String.raw`nötig \(A_{\text{erf}}\)`, v: U.f(r.A_erf) + " mm²", c: "U" }];
        if (v.q === "kreis") t.push({ l: String.raw`\(d_{\text{erf}}\)`, v: U.f(r.derf) + " mm", c: "U" }, { l: "gewählt", v: "d = " + (r.dgew || "—") + " mm", c: "V" });
        else if (v.q === "rechteck") t.push({ l: String.raw`\(h_{\text{erf}}\)`, v: U.f(r.herf) + " mm", c: "U" }, { l: "gewählt", v: "h = " + (r.hgew || "—") + " mm", c: "V" });
        else if (v.q === "rohr") t.push({ l: String.raw`\(d_{\max}\) innen`, v: U.f(r.dimax) + " mm", c: "U" }, { l: "gewählt", v: r.zuklein ? "D zu klein" : "d = " + r.digew + " mm", c: r.zuklein ? "F" : "V" });
        else t.push({ l: "gewählt", v: r.Mgew || "keine", c: r.Mgew ? "V" : "F" });
        t.push({ l: String.raw`\(\sigma_{\text{vorh}}\)`, v: U.f(Math.abs(r.sigma)) + " N/mm²", c: "R" });
        ctx.showOut(t);
        return;
      }
      const t = [{ l: v.q === "schraube" ? String.raw`Fläche \(A_S\)` : String.raw`Fläche \(A\)`, v: U.f(r.A) + " mm²", c: "R" },
        { l: String.raw`Spannung \(\sigma\)`, v: U.f(r.sigma) + " N/mm²", c: "U" },
        { l: "Belastung", v: !isFinite(r.sigma) ? "—" : r.F > 0 ? "Zug" : r.F < 0 ? "Druck" : "keine", c: "F" }];
      if (r.Re) t.push({ l: String.raw`Reserve \(\nu = R_e : |\sigma|\)`, v: isFinite(r.nu) ? U.f(r.nu) : "—", c: r.nu >= 1 ? "V" : "F" });
      ctx.showOut(t);
    }

    function upd() {
      const r = T.compute(v);
      svg.removeChild(g); g = U.s("g", {}); svg.insertBefore(g, hg);   /* Zeichnung immer UNTER den Griffen */
      draw(r);
      tiles(r);
      U.steps(ctx.form, v.mode === "umgekehrt" ? stepsUm(r) : stepsNw(r));
    }
    build();
  }
};
