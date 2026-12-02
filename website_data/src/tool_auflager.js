/* =====================================================================
   WERKZEUG „Auflagerkräfte“ (Thema 4: Momente & Auflagerkräfte)
   Drei Arten (U.seg):
     balken : Balken auf Festlager A (A_H, A_V) und Loslager B (nur senkrecht), bis zu 3 Einzellasten (auch schräg)
     kran   : Drehkran — unten Spurlager C (C_H, C_V), oben Halslager B (nur waagerecht, B_H), Last F im Abstand l
     hebel  : zweiseitiger Hebel — F_1 links im Abstand a_1, gesucht F_2 rechts im Abstand a_2 und die Kraft D im Drehpunkt
   Vorzeichen wie im Aufschrieb: nach rechts +, nach oben +, Momente im Uhrzeigersinn +.
   Bezugspunkt für die Momente immer in einem Lager (Hebelarm 0 → dessen Unbekannte fallen heraus).
   ===================================================================== */
TOOL.auflager = {
  key: "auflager", thema: "auflager",
  title: "Auflagerkräfte",
  teaser: "Lasten auf dem Balken verschieben, den Drehkran verstellen, am Hebel ziehen: Die Lagerkräfte rechnen sich mit Momenten- und Kräftegleichgewicht sofort mit.",
  intro: String.raw`Ein Bauteil liegt in <b>Lagern</b>. Die Lasten drücken auf das Bauteil, die Lager halten mit den <b>Lagerkräften</b> dagegen.
    Hier rechnest du diese Kräfte mit den drei Gleichgewichtsbedingungen aus: Momente \(\sumM M \soll 0\), senkrecht \(\sumV F_V \soll 0\)
    und waagerecht \(\sumH F_H \soll 0\). Der Trick dabei: Den Bezugspunkt für die Momente legt man in ein Lager — dann fallen dessen
    unbekannte Kräfte heraus. Rechts läuft die komplette Rechnung mit deinen Zahlen mit, jede Umformung mit Begründung.`,
  howto: String.raw`<ul>
    <li><b>Art:</b> Balken auf zwei Lagern, Drehkran (wie im Aufschrieb vom 01.12. und in B 55) oder Hebel.</li>
    <li><b>Ziehen:</b> Fasse die Kreise an. Beim Balken sitzen sie am oberen Ende der Lastpfeile (Last verschieben), beim Kran an der Spitze A
      und am oberen Lager B, beim Hebel an den Pfeilenden (Hebelarme ändern).</li>
    <li><b>Lasten:</b> Wähle \(\cF{F_1}\), \(\cF{F_2}\) oder \(\cF{F_3}\) aus, schalte sie an oder aus und stell Betrag, Position \(x\) und den Winkel \(\alpha\)
      zur Waagerechten ein (90° = senkrecht nach unten). Eine schräge Last wird zerlegt; ihr waagerechter Anteil geht nur ins Festlager \(A\).</li>
    <li><b>Freikörperbild:</b> Mit Häkchen sind die Lager (blass) durch ihre Kräfte ersetzt. Die orangen Pfeile zeigen die <b>wirkliche</b> Richtung,
      ihre Länge ist maßstäblich. Ein Minus in der Rechnung heißt: Die Kraft zeigt andersherum als angenommen.</li>
    <li><b>Ausprobieren:</b> Schiebe beim Balken das Loslager \(B\) auf 4 m und die Last ans rechte Ende (6 m). Dann ragt der Balken über das Lager hinaus
      (ein <b>Kragarm</b>), und \(\cU{A_V}\) wird negativ: Das Lager \(A\) muss den Balken nach unten festhalten.</li></ul>`,
  presets: [
    { id: "mitte", label: "Last in der Mitte", v: { mode: "balken", L: 6, xA: 0, xB: 6, sel: 0, fkb: true,
      P: [{ on: true, F: 10, x: 3, a: 90, d: "r" }, { on: false, F: 6, x: 4.5, a: 90, d: "r" }, { on: false, F: 5, x: 1.5, a: 90, d: "r" }] } },
    { id: "aussermittig", label: "Last außermittig", v: { mode: "balken", L: 6, xA: 0, xB: 6, sel: 0, fkb: true,
      P: [{ on: true, F: 12, x: 2, a: 90, d: "r" }, { on: false, F: 6, x: 4.5, a: 90, d: "r" }, { on: false, F: 5, x: 1.5, a: 90, d: "r" }] } },
    { id: "zweilasten", label: "Zwei Lasten", v: { mode: "balken", L: 6, xA: 0, xB: 6, sel: 0, fkb: true,
      P: [{ on: true, F: 10, x: 1.5, a: 90, d: "r" }, { on: true, F: 6, x: 4.5, a: 90, d: "r" }, { on: false, F: 5, x: 3, a: 90, d: "r" }] } },
    { id: "schraeg", label: "Schräge Last (60°)", v: { mode: "balken", L: 6, xA: 0, xB: 6, sel: 0, fkb: true,
      P: [{ on: true, F: 10, x: 4, a: 60, d: "r" }, { on: false, F: 6, x: 1.5, a: 90, d: "r" }, { on: false, F: 5, x: 3, a: 90, d: "r" }] } },
    { id: "kran45", label: "Drehkran (Aufschrieb 01.12.)", v: { mode: "kran", F: 20, l: 4, hB: 4.5, hA: 4.5, fkb: true } },
    { id: "a55", label: "B 55: Drehkran", v: { mode: "kran", F: 20, l: 4, hB: 3, hA: 4.5, fkb: true } },
    { id: "hebel", label: "Hebel (Aufschrieb)", v: { mode: "hebel", F1: 2, a1: 1.5, a2: 0.5, fkb: true } }
  ],
  compute(v) {
    if (v.mode === "kran") {
      const F = v.F, l = v.l, hB = v.hB, ML = F * l;                   /* ML = Lastmoment um C */
      if (!(Math.abs(hB) > 1e-9)) return { BH: NaN, CH: NaN, CV: F, C: NaN, alphaC: NaN, ML, MB: NaN, bad: true };
      const BH = -ML / hB, CH = -BH, CV = F;                           /* ΣM_C: 0 = h_B·B_H + F·l ; ΣF_H: B_H + C_H = 0 ; ΣF_V: C_V − F = 0 */
      return { BH, CH, CV, C: Math.hypot(CH, CV), alphaC: U.atan2(Math.abs(CV), Math.abs(CH)), ML, MB: -CH * hB + F * l };
    }
    if (v.mode === "hebel") {
      const M1 = v.F1 * v.a1;
      if (!(v.a2 > 1e-9)) return { M1, F2: NaN, D: NaN, M2: NaN, MP: NaN, bad: true };
      const F2 = M1 / v.a2, D = v.F1 + F2;                             /* ΣM_D: −F1·a1 + F2·a2 = 0 ; ΣF_V: D − F1 − F2 = 0 */
      return { M1, F2, D, M2: F2 * v.a2, MP: -D * v.a1 + F2 * (v.a1 + v.a2) };
    }
    /* Balken: Lasten zerlegen (α = Winkel zur Waagerechten, 90° = senkrecht nach unten; d = "r" nach rechts unten, "l" nach links unten) */
    const loads = (v.P || []).map((p, i) => {
      const a = Math.max(0, Math.min(90, +p.a)), senk = a >= 90;
      const FV = senk ? p.F : p.F * U.sin(a), FH = senk ? 0 : (p.d === "l" ? -1 : 1) * p.F * U.cos(a);
      return { n: i + 1, on: !!p.on, F: p.F, x: p.x, a, d: p.d === "l" ? "l" : "r", senk, FV, FH };
    }).filter(p => p.on);
    const xA = v.xA, xB = v.xB;
    let sumFV = 0, sumFH = 0, S = 0;                                   /* S = Momentensumme der Lasten um A (↻ +) */
    loads.forEach(p => { sumFV += p.FV; sumFH += p.FH; S += p.FV * (p.x - xA); });
    const AH = -sumFH;
    if (Math.abs(xB - xA) < 1e-9) return { loads, sumFV, sumFH, S, AH, AV: NaN, B: NaN, A: NaN, alphaA: NaN, MB: NaN, bad: true };
    const B = S / (xB - xA), AV = sumFV - B;                           /* ΣM_A: S − B·(x_B − x_A) = 0 ; ΣF_V: A_V − ΣF_V + B = 0 */
    let MB = AV * (xB - xA);                                           /* Probe ΣM_B */
    loads.forEach(p => { MB += p.FV * (p.x - xB); });
    return { loads, sumFV, sumFH, S, AH, AV, B, A: Math.hypot(AH, AV), alphaA: U.atan2(Math.abs(AV), Math.abs(AH)), MB };
  },
  tests: [
    { preset: "mitte", expect: { AV: 5, B: 5, AH: 0, A: 5, MB: 0 } },
    { preset: "aussermittig", expect: { AV: 8, B: 4, AH: 0 } },
    { preset: "zweilasten", expect: { B: 7, AV: 9, AH: 0 } },
    { preset: "schraeg", expect: { B: 5.7735, AV: 2.8868, AH: -5, A: 5.7735, alphaA: 30, MB: 0 } },
    { preset: "schraeg", v: { P: [{ on: true, F: 10, x: 4, a: 60, d: "l" }] }, expect: { AH: 5, B: 5.7735, AV: 2.8868 } },
    { preset: "mitte", v: { xB: 4, P: [{ on: true, F: 10, x: 6, a: 90, d: "r" }] }, expect: { B: 15, AV: -5, MB: 0 } },
    { preset: "kran45", expect: { BH: -17.7778, CH: 17.7778, CV: 20, C: 26.7591, MB: 0 } },
    { preset: "a55", expect: { BH: -26.6667, CH: 26.6667, CV: 20, C: 33.3333 } },
    { preset: "hebel", expect: { M1: 3, F2: 6, D: 8, MP: 0 } }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    const svg = U.s("svg", { viewBox: "0 0 640 470", role: "img", "aria-label": "Zeichnung: Bauteil, Lager, Lasten und Lagerkräfte" }, ctx.viz);
    const hint = U.el("div", { class: "vhint" }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    /* bleibende Gruppe für die Zieh-Griffe (wird nie neu angelegt — sonst bricht das Ziehen beim Neuzeichnen ab) */
    const hg = U.s("g", {}, svg);
    const HD = [0, 1, 2].map(k => {
      const gg = U.s("g", { class: "gF" }, hg);
      const hit = U.s("circle", { r: 20, class: "hit" }, gg), dot = U.s("circle", { r: 7.5, class: "handle" }, gg);
      return { k, g: gg, hit, dot, off: 0 };
    });
    let dragging = false, geo = null, sFz = 0;
    HD.forEach(h => U.drag(svg, h.g, (x, y) => { dragging = true; onDrag(h.k, x, y); }, () => { dragging = false; upd(); }));
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const r10 = x => Math.round(x * 10) / 10, r20 = x => Math.round(x * 20) / 20;
    let shown = new Set();
    function showHandle(k, x, y, c, off) {
      const h = HD[k]; shown.add(k); h.g.style.display = ""; h.g.setAttribute("class", "g" + c); h.off = off || 0;
      [h.hit, h.dot].forEach(e => { e.setAttribute("cx", x); e.setAttribute("cy", y); });
    }
    function onDrag(k, x, y) {
      if (!geo) return;
      if (v.mode === "balken" && geo.m === "balken") {
        const p = v.P[k]; if (!p || !p.on) return;
        p.x = clamp(r10((x - HD[k].off - geo.x0) / geo.s), 0, v.L);
        if (v.sel !== k) { v.sel = k; buildLasten(); } else if (ctl.x) ctl.x.set(p.x);
      } else if (v.mode === "kran" && geo.m === "kran") {
        if (k === 0) {
          v.l = clamp(r10((x - geo.X0) / geo.s), 0.5, Math.min(8, geo.xmax));
          v.hA = clamp(r10((geo.Y0 - y) / geo.s), 1, Math.min(8, geo.ymax));
          ctl.l.set(v.l); ctl.hA.set(v.hA);
        } else {
          v.hB = clamp(r10((geo.Y0 - y) / geo.s), 0.5, Math.min(8, geo.ymax));
          ctl.hB.set(v.hB);
        }
      } else if (v.mode === "hebel" && geo.m === "hebel") {
        if (k === 0) { v.a1 = clamp(r20((geo.D - x) / geo.s), 0.1, Math.min(3, geo.a1max)); ctl.a1.set(v.a1); }
        else { v.a2 = clamp(r20((x - geo.D) / geo.s), 0.1, Math.min(3, geo.a2max)); ctl.a2.set(v.a2); }
      } else return;
      upd();
    }

    /* ---------- Regler ---------- */
    if (!v.mode) v.mode = "balken";
    U.seg(ctx.ctl, { label: "Art", value: v.mode, options: [["balken", "Balken auf zwei Lagern"], ["kran", "Drehkran"], ["hebel", "Hebel"]], on: m => { v.mode = m; build(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);
    let ctl = {}, lbox = null;
    const SUB = ["₁", "₂", "₃"];
    function mk(parent, o) { const s = U.slider(parent, o); s.o = o; s.rng = s.el.querySelector("input[type=range]"); return s; }
    function sld(key, o) { o.value = v[key]; if (!o.on) o.on = x => { v[key] = x; upd(); }; return mk(box, o); }
    function setMax(s, m) { s.o.max = m; s.rng.max = m; if (s.get() > m) s.set(m); }
    function def(o) { Object.keys(o).forEach(k => { if (v[k] == null || !isFinite(v[k])) v[k] = o[k]; }); }

    function build() {
      U.clear(box); ctl = {}; lbox = null; geo = null; sFz = 0;
      if (v.fkb == null) v.fkb = true;
      if (v.mode === "kran") {
        def({ F: 20, l: 4, hB: 4.5, hA: 4.5 });
        U.group(box, "DREHKRAN");
        ctl.F = sld("F", { label: String.raw`Last \(\cF{F}\) an der Spitze A`, min: 0, max: 50, step: 0.5, unit: "kN", d: 1 });
        ctl.l = sld("l", { label: String.raw`Ausladung \(l\) (waagerecht)`, min: 0.5, max: 8, step: 0.1, unit: "m", d: 1 });
        ctl.hB = sld("hB", { label: String.raw`Höhe \(h_B\) des Halslagers B über C`, min: 0.5, max: 8, step: 0.1, unit: "m", d: 1 });
        ctl.hA = sld("hA", { label: "Höhe der Spitze A (nur Zeichnung)", min: 1, max: 8, step: 0.1, unit: "m", d: 1 });
      } else if (v.mode === "hebel") {
        def({ F1: 2, a1: 1.5, a2: 0.5 });
        U.group(box, "ZWEISEITIGER HEBEL");
        ctl.F1 = sld("F1", { label: String.raw`Kraft \(\cF{F_1}\) links`, min: 0, max: 20, step: 0.1, unit: "kN", d: 2 });
        ctl.a1 = sld("a1", { label: String.raw`Hebelarm \(a_1\) links`, min: 0.1, max: 3, step: 0.05, unit: "m", d: 2 });
        ctl.a2 = sld("a2", { label: String.raw`Hebelarm \(a_2\) rechts`, min: 0.1, max: 3, step: 0.05, unit: "m", d: 2 });
      } else {
        def({ L: 6, xA: 0, xB: 6, sel: 0 });
        if (!Array.isArray(v.P)) v.P = [];
        const DP = [{ on: true, F: 10, x: 3, a: 90, d: "r" }, { on: false, F: 6, x: 4.5, a: 90, d: "r" }, { on: false, F: 5, x: 1.5, a: 90, d: "r" }];
        while (v.P.length < 3) v.P.push(Object.assign({}, DP[v.P.length]));
        v.xA = clamp(v.xA, 0, v.L); v.xB = clamp(v.xB, 0, v.L);
        v.P.forEach(p => { p.x = clamp(p.x, 0, v.L); });
        U.group(box, "BALKEN UND LAGER");
        ctl.L = sld("L", { label: String.raw`Balkenlänge \(L\)`, min: 1, max: 12, step: 0.5, unit: "m", d: 1, on: x => { v.L = x; fitL(); upd(); } });
        ctl.xA = sld("xA", { label: String.raw`Festlager \(A\) bei \(x_A\)`, min: 0, max: v.L, step: 0.1, unit: "m", d: 2 });
        ctl.xB = sld("xB", { label: String.raw`Loslager \(B\) bei \(x_B\)`, min: 0, max: v.L, step: 0.1, unit: "m", d: 2 });
        U.group(box, "LASTEN");
        lbox = U.el("div", { style: { display: "grid", gap: "9px" } }); box.appendChild(lbox);
        buildLasten();
      }
      ctl.fkb = U.check(box, { label: "Freikörperbild: Lager durch ihre Kräfte ersetzen", value: v.fkb, on: x => { v.fkb = x; upd(); } });
      upd();
    }
    /* Balkenlänge geändert → Positionen und Reglergrenzen anpassen */
    function fitL() {
      ["xA", "xB"].forEach(k => { v[k] = Math.min(v[k], v.L); setMax(ctl[k], v.L); });
      v.P.forEach(p => { p.x = Math.min(p.x, v.L); });
      if (ctl.x) setMax(ctl.x, v.L);
    }
    /* Regler für die gerade ausgewählte Last */
    function buildLasten() {
      if (!lbox) return;
      U.clear(lbox);
      const k = v.sel = clamp(v.sel | 0, 0, 2), p = v.P[k];
      U.seg(lbox, { label: "Last auswählen", value: k, options: v.P.map((q, i) => [i, "F" + SUB[i] + (q.on ? "" : " (aus)")]), on: i => { v.sel = i; buildLasten(); } });
      U.check(lbox, { label: String.raw`\(\cF{F_${k + 1}}\) wirkt (Häkchen weg = Last aus)`, value: p.on, on: x => { p.on = x; buildLasten(); upd(); } });
      ctl.F = mk(lbox, { label: String.raw`Betrag \(\cF{F_${k + 1}}\)`, min: 0, max: 50, step: 0.5, value: p.F, unit: "kN", d: 1, on: x => { p.F = x; upd(); } });
      ctl.x = mk(lbox, { label: String.raw`Position \(x_${k + 1}\) (ab linkem Balkenende)`, min: 0, max: v.L, step: 0.1, value: p.x, unit: "m", d: 2, on: x => { p.x = x; upd(); } });
      ctl.a = mk(lbox, { label: String.raw`Winkel \(\alpha_${k + 1}\) zur Waagerechten`, min: 0, max: 90, step: 1, value: p.a, unit: "°", d: 0, on: x => { p.a = x; upd(); } });
      ctl.d = U.seg(lbox, { label: "Neigung (nur bei schräger Last)", value: p.d === "l" ? "l" : "r", options: [["l", "↙ nach links unten"], ["r", "↘ nach rechts unten"]], on: x => { p.d = x; upd(); } });
    }

    /* ---------- Zeichenhilfen ---------- */
    function niceF(x) { const e = Math.pow(10, Math.floor(Math.log10(x))); for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * e >= x - 1e-9) return m * e; return 10 * e; }
    /* Kräftemaßstab (px pro kN) — beim Ziehen eingefroren, damit nichts springt */
    function fscale(list, len) {
      if (dragging && sFz) return sFz;
      const fm = Math.max(0.5, ...list.filter(x => isFinite(x)).map(Math.abs));
      sFz = len / niceF(fm * 1.02); return sFz;
    }
    function legend() { U.s("text", { x: 12, y: 22, class: "ts", text: "Vorzeichen:  → +    ↑ +    ↻ +" }, g); }
    /* senkrechte Lagerkraft, Angriff bei (x,y) (Unterkante), in wirklicher Richtung; side = +1 Beschriftung rechts, −1 links */
    function reactV(x, y, val, sF, name, side) {
      if (!isFinite(val)) return;
      const len = Math.min(Math.abs(val) * sF, 150), y0 = y + 3, anchor = side > 0 ? "start" : "end", lx = x + side * (len < 45 ? 26 : 10);
      if (len < 3) { U.label(g, lx, y0 + 26, name + " = 0", { c: "U", anchor }); return; }
      if (val > 0) U.arrow(g, x, y0 + len, x, y0, { c: "U", w: 3.5 });
      else U.arrow(g, x, y0, x, y0 + len, { c: "U", w: 3.5 });
      U.label(g, lx, y0 + Math.max(16, len * 0.62), name + " = " + U.fs(Math.abs(val), 2) + " kN", { c: "U", anchor });
    }
    /* waagerechte Lagerkraft, Angriff bei (x,y), immer links vom Punkt gezeichnet.
       pos: "c" = Beschriftung mittig über dem Pfeil, "oben"/"unten" = rechtsbündig neben dem Lagersymbol (über/unter dem Pfeil) */
    function reactH(x, y, val, sF, name, pos) {
      if (!isFinite(val)) return;
      const len = Math.min(Math.abs(val) * sF, 150), x0 = x - 4, ly = y + (pos === "unten" ? 19 : -15);
      const lab = (t, lx) => (pos === "c" ? U.label(g, Math.max(lx, 64), ly, t, { c: "U" }) : U.label(g, x - (pos === "unten" ? 26 : 34), ly, t, { c: "U", anchor: "end" }));
      if (len < 3) { lab(name + " = 0", x0 - 34); return; }
      if (val > 0) U.arrow(g, x0 - len, y, x0, y, { c: "U", w: 3.5 });
      else U.arrow(g, x0, y, x0 - len, y, { c: "U", w: 3.5 });
      lab(name + " = " + U.fs(Math.abs(val), 2) + " kN", x0 - len / 2);
    }
    /* Halslager: Loslager um 90° gedreht, links am Mast — nimmt nur waagerechte Kräfte auf */
    function halslager(gr, x, y, sz) {
      const bx = x - sz * 1.2;
      U.s("path", { d: "M" + x + "," + y + " L" + bx + "," + (y - sz) + " L" + bx + "," + (y + sz) + "z", class: "body" }, gr);
      U.s("line", { x1: bx - 5, y1: y - sz * 1.3, x2: bx - 5, y2: y + sz * 1.3, class: "ln" }, gr);
      U.ground(gr, bx - 9, y - sz * 1.5, bx - 9, y + sz * 1.5, { side: 1, depth: 8 });
      U.pin(gr, x, y, 4.5);
    }

    /* ---------- Zeichnen: Balken ---------- */
    function drawBalken(r) {
      svg.setAttribute("viewBox", "0 0 640 470");
      legend();
      const L = v.L;
      if (!(dragging && geo && geo.m === "balken")) geo = { m: "balken", x0: 120, s: 470 / L };
      const s = geo.s, X = x => geo.x0 + s * x;
      const yb = 205, yt = yb - 6, yu = yb + 6;
      const sF = fscale([...r.loads.map(p => p.F), r.AV, r.B, r.AH], 110);
      const XA = X(v.xA), XB = X(v.xB);
      /* Lager (blass, wenn sie im Freikörperbild durch ihre Kräfte ersetzt sind) */
      const sym = U.s("g", v.fkb ? { opacity: 0.3 } : {}, g);
      U.festlager(sym, XA, yu, 14); U.loslager(sym, XB, yu, 14);
      U.s("rect", { x: X(0), y: yt, width: s * L, height: yu - yt, class: "body" }, g);
      if (!v.fkb) { U.label(g, XA - 26, yu + 8, "A", { anchor: "end" }); U.label(g, XB - 26, yu + 8, "B", { anchor: "end" }); }
      /* Lasten: Spitze auf der Balkenoberkante, schräge Lasten mit gestrichelten Anteilen */
      r.loads.forEach(p => {
        const len = Math.min(p.F * sF, 150), c = p.senk ? 0 : U.cos(p.a), sn = p.senk ? 1 : U.sin(p.a), sx = p.d === "l" ? -1 : 1;
        const tx = X(p.x), ty = yt - 1, fx = tx - sx * c * len, fy = ty - sn * len;
        if (!p.senk && p.a > 0.5 && len > 6) {
          U.s("line", { x1: fx, y1: fy, x2: tx, y2: fy, class: "help" }, g);
          U.s("line", { x1: fx, y1: fy, x2: fx, y2: ty, class: "help" }, g);
          U.arrow(g, tx, fy, tx, ty, { c: "V", w: 2.4, dash: true });
          U.arrow(g, fx, ty, tx, ty, { c: "H", w: 2.4, dash: true });
          if (len > 40) U.arc(g, tx, ty, 30, sx > 0 ? 180 : 0, sx > 0 ? 180 - p.a : p.a, { label: U.fs(p.a, 0) + "°", v: true, lr: 15 });
        }
        if (len > 2) U.arrow(g, fx, fy, tx, ty, { c: "F", w: 3.5 });
        U.label(g, clamp(fx, 70, 570), fy - 15, "F_" + p.n + " = " + U.fs(p.F, 2) + " kN", { c: "F" });
        showHandle(p.n - 1, fx, fy, "F", fx - tx);
      });
      /* Lagerkräfte */
      if (r.bad) U.label(g, 320, 300, "A und B liegen an derselben Stelle — so nicht lösbar", { c: "F", v: true });
      else if (v.fkb) {
        reactV(XA, yu, r.AV, sF, "A_V", XA > 520 ? -1 : 1);
        reactV(XB, yu, r.B, sF, "B", XB > 520 ? -1 : 1);
        reactH(XA, yb, r.AH, sF, "A_H", "c");
      }
      /* Maßketten: Hebelarme um A, darunter die Balkenlänge */
      const rows = r.loads.map(p => ({ x: p.x, lab: "a_" + p.n, c: "F" }));
      if (!r.bad) rows.push({ x: v.xB, lab: "a_B", c: "U" });
      const ext = (x, y2) => U.s("line", { x1: x, y1: 336, x2: x, y2: y2 + 5, class: "thin" }, g);
      let yy = 352, yA = 0;
      rows.forEach(rw => {
        const a = Math.abs(rw.x - v.xA), Xr = X(rw.x);
        ext(Xr, yy);
        if (a < 1e-9) U.label(g, XA + 8, yy, rw.lab + " = 0", { c: rw.c, v: true, anchor: XA > 520 ? "end" : "start" });
        else {
          const lo = Math.min(XA, Xr), hi = Math.max(XA, Xr), t = rw.lab + " = " + U.fs(a, 2) + " m";
          U.dim(g, lo, yy, hi, yy, null);
          if (hi - lo > 86) U.label(g, (lo + hi) / 2, yy - 8, t, { c: rw.c, v: true });
          else if (hi < 520) U.label(g, hi + 8, yy, t, { c: rw.c, v: true, anchor: "start" });
          else U.label(g, lo - 8, yy, t, { c: rw.c, v: true, anchor: "end" });
        }
        yA = yy; yy += 21;
      });
      if (rows.length) ext(XA, yA);
      ext(X(0), yy); ext(X(L), yy);
      U.dim(g, X(0), yy, X(L), yy, null);
      U.label(g, (X(0) + X(L)) / 2, yy - 8, "L = " + U.fs(L, 2) + " m", { v: true });
      hint.textContent = "Ziehe die Kreise an den Lastpfeilen. Lagerkräfte: wirkliche Richtung, Länge maßstäblich.";
    }

    /* ---------- Zeichnen: Drehkran ---------- */
    function drawKran(r) {
      svg.setAttribute("viewBox", "0 0 640 470");
      legend();
      const top = Math.max(v.hB, v.hA) + 0.5;
      if (!(dragging && geo && geo.m === "kran")) {
        const s = Math.min(240 / top, 290 / Math.max(v.l, 0.5));
        geo = { m: "kran", s, X0: 250, Y0: 330, ymax: (330 - 80) / s - 0.5, xmax: (560 - 250) / s };
      }
      const s = geo.s, X0 = geo.X0, Y0 = geo.Y0, X = x => X0 + s * x, Y = y => Y0 - s * y;
      const sF = fscale([v.F, r.BH, r.CH, r.CV], 105);
      const hZ = v.hB < v.hA - 0.5 ? v.hB : v.hA * 2 / 3, XA = X(v.l), YA = Y(v.hA), YB = Y(v.hB);
      const sym = U.s("g", v.fkb ? { opacity: 0.3 } : {}, g);
      U.festlager(sym, X0, Y0, 15);
      halslager(sym, X0, YB, 13);
      /* Mast, Zugstab, Druckstab */
      U.s("line", { x1: X0, y1: Y0, x2: X0, y2: Y(top), class: "ln3" }, g);
      U.s("line", { x1: X0, y1: Y(hZ), x2: XA, y2: YA, class: "ln" }, g);
      U.s("line", { x1: X0, y1: Y0, x2: XA, y2: YA, class: "ln" }, g);
      U.pin(g, X0, Y(hZ), 4); U.pin(g, XA, YA, 4.5); U.pin(g, X0, YB, 4.5); U.pin(g, X0, Y0, 4.5);
      /* Last */
      const lenF = Math.min(v.F * sF, 150), rs = XA < 540;
      if (lenF > 2) U.arrow(g, XA, YA + 5, XA, YA + 5 + lenF, { c: "F", w: 3.5 });
      U.label(g, XA + (rs ? 12 : -12), YA + 5 + Math.max(14, lenF * 0.6), "F = " + U.fs(v.F, 2) + " kN", { c: "F", anchor: rs ? "start" : "end" });
      U.label(g, XA + 10, YA - 14, "A", { anchor: "start" });
      /* Lagerkräfte */
      if (v.fkb && !r.bad) {
        reactH(X0, YB, r.BH, sF, "B_H", "oben");
        reactH(X0, Y0, r.CH, sF, "C_H", "unten");
        reactV(X0, Y0, r.CV, sF, "C_V", 1);
      } else { U.label(g, X0 + 12, YB + 16, "B", { anchor: "start" }); U.label(g, X0 + 24, Y0 + 2, "C", { anchor: "start" }); }
      U.arc(g, X0, Y0, 34, 160, 110, { cls: "arcM", label: "↻ +", c: "M", lr: 13 });
      /* Maße: Ausladung l oben, Höhe h_B links */
      const yd = Y(top) - 16;
      U.s("line", { x1: XA, y1: yd - 6, x2: XA, y2: YA - 8, class: "thin" }, g);
      U.s("line", { x1: X0, y1: yd - 6, x2: X0, y2: Y(top), class: "thin" }, g);
      U.dim(g, X0, yd, XA, yd, null); U.label(g, (X0 + XA) / 2, yd - 9, "l = " + U.fs(v.l, 2) + " m", { v: true });
      const xd = 110;
      U.s("line", { x1: xd - 6, y1: YB, x2: xd + 14, y2: YB, class: "thin" }, g);
      U.s("line", { x1: xd - 6, y1: Y0, x2: xd + 14, y2: Y0, class: "thin" }, g);
      U.dim(g, xd, Y0, xd, YB, null); U.label(g, xd - 7, (Y0 + YB) / 2, "h_B = " + U.fs(v.hB, 2) + " m", { v: true, anchor: "end" });
      showHandle(0, XA, YA, "F"); showHandle(1, X0, YB, "U");
      hint.textContent = "Ziehe die Spitze A (Ausladung l) oder das Lager B (Höhe über C). Lagerkräfte: wirkliche Richtung, maßstäblich.";
    }

    /* ---------- Zeichnen: Hebel ---------- */
    function drawHebel(r) {
      svg.setAttribute("viewBox", "0 0 640 420");
      legend();
      if (!(dragging && geo && geo.m === "hebel")) {
        const s = 400 / (v.a1 + v.a2), D = 120 + v.a1 * s;
        geo = { m: "hebel", s, D, a1max: (D - 40) / s, a2max: (600 - D) / s };
      }
      const s = geo.s, D = geo.D, X1 = D - v.a1 * s, X2 = D + v.a2 * s;
      const yb = 215, yt = yb - 6, yu = yb + 6;
      const sF = fscale([v.F1, r.F2], 100);
      const sym = U.s("g", v.fkb ? { opacity: 0.3 } : {}, g);
      U.festlager(sym, D, yu, 15);
      U.s("rect", { x: X1 - 12, y: yt, width: X2 - X1 + 24, height: yu - yt, class: "body" }, g);
      U.label(g, D, yt - 14, "D");
      /* Momente als Drehpfeile um D (links gegen, rechts im Uhrzeigersinn) */
      if (r.M1 > 1e-9 && isFinite(r.M2)) {
        U.arc(g, D, yb, 44, 150, 205, { cls: "arcM" });
        U.arc(g, D, yb, 44, 30, -25, { cls: "arcM" });
        U.label(g, 14, 50, "M_1 = " + U.fs(r.M1, 2) + " kNm ↺ (−)", { c: "M", anchor: "start" });
        U.label(g, 14, 72, "M_2 = " + U.fs(r.M2, 2) + " kNm ↻ (+)", { c: "M", anchor: "start" });
      }
      /* Kräfte */
      const l1 = Math.min(v.F1 * sF, 150), l2 = isFinite(r.F2) ? Math.min(r.F2 * sF, 150) : 0;
      if (l1 > 2) U.arrow(g, X1, yt - 1 - l1, X1, yt - 1, { c: "F", w: 3.5 });
      if (l2 > 2) U.arrow(g, X2, yt - 1 - l2, X2, yt - 1, { c: "U", w: 3.5 });
      U.label(g, clamp(X1, 70, 570), yt - 1 - l1 - 15, "F_1 = " + U.fs(v.F1, 2) + " kN", { c: "F" });
      U.label(g, clamp(X2, 70, 570), yt - 1 - l2 - 15, "F_2 = " + U.fs(r.F2, 2) + " kN", { c: "U" });
      if (v.fkb && isFinite(r.D)) reactV(D, yu, r.D, sF, "D", 1);
      /* Maße */
      const yd = 368;
      U.s("line", { x1: X1, y1: yu + 4, x2: X1, y2: yd + 5, class: "thin" }, g);
      U.s("line", { x1: X2, y1: yu + 4, x2: X2, y2: yd + 5, class: "thin" }, g);
      U.s("line", { x1: D, y1: 344, x2: D, y2: yd + 5, class: "thin" }, g);
      U.dim(g, X1, yd, D, yd, null); U.dim(g, D, yd, X2, yd, null);
      U.label(g, (X1 + D) / 2, D - X1 > 92 ? yd - 9 : yd + 17, "a_1 = " + U.fs(v.a1, 2) + " m", { c: "F", v: true });
      U.label(g, (D + X2) / 2, X2 - D > 92 ? yd - 9 : yd + 17, "a_2 = " + U.fs(v.a2, 2) + " m", { c: "U", v: true });
      showHandle(0, X1, yt - 1 - l1, "F"); showHandle(1, X2, yt - 1 - l2, "U");
      hint.textContent = "Ziehe die Pfeilenden nach links oder rechts: Die Hebelarme ändern sich.";
    }

    /* ---------- Hilfen für die mitlaufende Rechnung ---------- */
    const N = (x, d = 2) => U.ts(x, d), NP = (x, d = 2) => U.tps(x, d);
    const EQ = (x, d = 2) => (Math.abs(U.round(x, d) - x) < 1e-9 ? "=" : String.raw`\approx`);
    const kN = (x, d = 2) => N(x, d) + String.raw`\,\text{kN}`, mT = (x, d = 2) => N(x, d) + String.raw`\,\text{m}`;
    const pm = x => (U.round(x, 2) < 0 ? "- " + N(-x) : "+ " + N(x));        /* Zahl mit Rechenzeichen davor */
    const sN = x => (U.round(x, 2) < 0 ? "-" + N(-x) : N(x));                /* erste Zahl einer Summe (gleiche Rundung wie pm) */
    const txt = (x, d = 2) => U.fs(x, d);                                      /* Zahl im Fließtext */
    const z0 = x => U.round(x, 2) === 0;
    const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
    /* Betrag + Richtung einer Lagerkraft aus ihren Anteilen (Pythagoras, tan⁻¹) */
    function gesamt(name, H, V, alpha, wer) {
      const Hn = String.raw`\cU{${name}_H}`, Vn = String.raw`\cU{${name}_V}`, Rn = String.raw`\cU{${name}}`;
      if (z0(H) && z0(V)) return { h: String.raw`Gesamte Lagerkraft \(${Rn}\)`, m: String.raw`${Rn} = 0`, t: `Beide Anteile sind null — das Lager ${name} muss gar nichts halten.` };
      if (z0(H) || z0(V)) {
        const one = z0(H) ? Vn : Hn, val = z0(H) ? V : H;
        const ri = z0(H) ? (V > 0 ? "senkrecht nach oben" : "senkrecht nach unten") : (H > 0 ? "waagerecht nach rechts" : "waagerecht nach links");
        return { h: String.raw`Gesamte Lagerkraft \(${Rn}\)`, m: String.raw`${Rn} = |${one}| ${EQ(Math.abs(val))} \underline{\underline{${kN(Math.abs(val))}}}`,
          t: String.raw`Es gibt nur <b>einen</b> Anteil, der andere ist null. Dann ist \(${Rn}\) genau so groß wie dieser Anteil und zeigt ${ri}.` };
      }
      const q = Math.abs(V) / Math.abs(H), wo = (H > 0 ? "rechts" : "links") + " " + (V > 0 ? "oben" : "unten");
      const exHV = EQ(H) === "=" && EQ(V) === "=";                              /* angezeigte Anteile ungerundet? */
      const eqS = exHV && EQ(H * H) === "=" && EQ(V * V) === "=" ? "=" : String.raw`\approx`;
      return { h: String.raw`Gesamte Lagerkraft \(${Rn}\): Betrag und Richtung`,
        t0: String.raw`\(${Hn}\) und \(${Vn}\) sind die beiden Anteile <b>einer</b> Kraft \(${Rn}\), die ${wer} ausübt. Sie bilden ein <b>rechtwinkliges Dreieck</b>:
          \(${Rn}\) liegt dem rechten Winkel gegenüber → <b>Hypotenuse</b> → Pythagoras. Für die Richtung nehmen wir den Winkel \(\alpha_${name}\) zur Waagerechten.
          Von ihm aus liegt \(|${Vn}|\) <b>gegenüber</b> (Gegenkathete) und \(|${Hn}|\) <b>am Winkel an</b> (Ankathete). Gegenkathete und Ankathete ohne Hypotenuse → \(\tan\).`,
        m: [String.raw`${Rn} = \sqrt{${Hn}^2 + ${Vn}^2} = \sqrt{${NP(H)}^2 + ${NP(V)}^2}\,\text{kN} ${eqS} \sqrt{${N(H * H)} + ${N(V * V)}}\,\text{kN} ${EQ(Math.hypot(H, V))} \underline{\underline{${kN(Math.hypot(H, V))}}}`,
          String.raw`\tan\alpha_${name} = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{|${Vn}|}{|${Hn}|} = \frac{${N(Math.abs(V))}}{${N(Math.abs(H))}} ${exHV ? EQ(q, 4) : String.raw`\approx`} ${U.ts(q, 4)} \qquad\Big|\;\tan^{-1}`,
          String.raw`\alpha_${name} = \tan^{-1}(${U.ts(q, 4)}) ${EQ(alpha, 1)} \underline{\underline{${U.tdeg(alpha, 1)}}}`],
        t: String.raw`Mit den ungerundeten Werten weiterrechnen (Taschenrechner-Speicher). \(${Rn}\) zeigt nach <b>${wo}</b>, unter ${txt(alpha, 1)}° zur Waagerechten.
          Taschenrechner: \(\tan^{-1}\) ist SHIFT + tan, Einstellung DEG (Grad).` };
    }

    /* ---------- Rechnung: Balken ---------- */
    function stepsBalken(r) {
      const st = [], L = v.L, xA = v.xA, xB = v.xB, P = r.loads;
      const sy = p => (p.senk ? String.raw`\cF{F_${p.n}}` : String.raw`\cV{F_{${p.n}V}}`);     /* senkrechter Anteil in den Gleichungen */
      const giv = P.map(p => String.raw`\cF{F_${p.n}} = ${kN(p.F)}\ \text{bei}\ x_${p.n} = ${mT(p.x)},\quad \alpha_${p.n} = ${U.tdeg(p.a, 0)}` +
        (p.senk ? String.raw`\ (\text{senkrecht})` : p.a < 0.5 ? String.raw`\ (\text{waagerecht nach ${p.d === "r" ? "rechts" : "links"}})`
          : String.raw`\ (\text{nach ${p.d === "r" ? "rechts" : "links"} unten})`));
      st.push({ h: "Was ist gegeben?", m: [String.raw`L = ${mT(L)},\qquad x_A = ${mT(xA)}\ (\text{Festlager}),\qquad x_B = ${mT(xB)}\ (\text{Loslager})`].concat(giv),
        t: "Alle Positionen x misst man vom <b>linken Balkenende</b> aus. α ist der Winkel der Last zur Waagerechten: 90° heißt senkrecht nach unten. " +
          "Wir nehmen an, dass alle Kräfte in der Balkenachse angreifen (die Dicke des Balkens spielt keine Rolle)." + (P.length ? "" : " <b>Im Moment ist keine Last eingeschaltet.</b>") });
      /* schräge Lasten zerlegen */
      P.filter(p => !p.senk).forEach(p => {
        const i = p.n, ca = U.cos(p.a), sa = U.sin(p.a), lr = p.d === "r" ? "rechts" : "links";
        st.push({ h: String.raw`Schräge Last \(\cF{F_${i}}\) zerlegen`,
          t0: String.raw`\(\cF{F_${i}}\) und ihre beiden Anteile bilden ein <b>rechtwinkliges Dreieck</b> (gestrichelt in der Zeichnung). \(\cF{F_${i}}\) liegt dem rechten Winkel
            gegenüber → <b>Hypotenuse</b>. Der Winkel \(\alpha_${i} = ${U.tdeg(p.a, 0)}\) liegt zwischen \(\cF{F_${i}}\) und der Waagerechten. Von ihm aus gesehen liegt
            der waagerechte Anteil \(\cH{F_{${i}H}}\) <b>am Winkel an</b> → Ankathete → \(\cos\). Der senkrechte Anteil \(\cV{F_{${i}V}}\) liegt <b>gegenüber</b> → Gegenkathete → \(\sin\).`,
          m: [String.raw`\cos\alpha_${i} = \frac{\text{Ankathete}}{\text{Hypotenuse}} = \frac{\cH{F_{${i}H}}}{\cF{F_${i}}} \qquad\Big|\cdot\cF{F_${i}}`,
            String.raw`\cH{F_{${i}H}} = \cF{F_${i}}\cdot\cos\alpha_${i} = ${kN(p.F)}\cdot\cos ${U.tdeg(p.a, 0)} ${EQ(ca, 4)} ${kN(p.F)}\cdot ${U.ts(ca, 4)} ${EQ(Math.abs(p.FH))} ${kN(Math.abs(p.FH))}`,
            String.raw`\sin\alpha_${i} = \frac{\text{Gegenkathete}}{\text{Hypotenuse}} = \frac{\cV{F_{${i}V}}}{\cF{F_${i}}} \qquad\Big|\cdot\cF{F_${i}}`,
            String.raw`\cV{F_{${i}V}} = \cF{F_${i}}\cdot\sin\alpha_${i} = ${kN(p.F)}\cdot\sin ${U.tdeg(p.a, 0)} ${EQ(sa, 4)} ${kN(p.F)}\cdot ${U.ts(sa, 4)} ${EQ(p.FV)} ${kN(p.FV)}`],
          t: String.raw`Warum mal \(\cF{F_${i}}\)? Der gesuchte Anteil steht im Bruch über \(\cF{F_${i}}\). Multipliziert man beide Seiten mit \(\cF{F_${i}}\), kürzt es sich rechts weg.
            \(\cH{F_{${i}H}}\) zeigt nach <b>${lr}</b> (die Last ${p.a < 0.5 ? "zeigt waagerecht nach " + lr : "ist nach " + lr + " unten geneigt"}), \(\cV{F_{${i}V}}\) zeigt nach <b>unten</b>.
            Ab jetzt rechnen wir nur noch mit den Anteilen — die schräge Kraft selbst kommt in den Gleichungen nicht mehr vor.` });
      });
      st.push({ h: "Freimachen: Lager durch Kräfte ersetzen",
        m: String.raw`\text{Festlager }A:\ \cU{A_H},\ \cU{A_V}\qquad\qquad \text{Loslager }B:\ \cU{B}\ (\text{nur senkrecht})`,
        t: String.raw`Das <b>Festlager</b> \(A\) hält den Balken waagerecht <b>und</b> senkrecht fest → zwei unbekannte Kräfte. Das <b>Loslager</b> \(B\) steht auf Rollen:
          Waagerecht rollt es einfach weg, es kann nur senkrecht drücken → eine Unbekannte. Zusammen 3 Unbekannte — und wir haben genau 3 Gleichungen:
          \(\sumM M \soll 0\), \(\sumV F_V \soll 0\), \(\sumH F_H \soll 0\). Wir <b>nehmen an</b>: \(\cU{A_H}\) zeigt nach rechts, \(\cU{A_V}\) und \(\cU{B}\) zeigen nach oben.
          Kommt am Ende ein Minus heraus, zeigt die Kraft in Wirklichkeit andersherum.` });
      if (!P.length) {
        st.push({ h: "Keine Last", k: "info", m: String.raw`\cU{A_H} = \cU{A_V} = \cU{B} = 0`, t: "Ohne Last muss kein Lager etwas halten. Schalte bei „Lasten“ eine Last an." });
        return st;
      }
      if (r.bad) {
        st.push({ h: "So geht es nicht", k: "warn", m: String.raw`x_A = x_B = ${mT(xA)}\quad\Rightarrow\quad \text{Hebelarm von }\cU{B}\text{ um }A = 0`,
          t: String.raw`\(A\) und \(B\) liegen an derselben Stelle. Dann hat \(\cU{B}\) um \(A\) keinen Hebelarm: In der Momentengleichung stünde \(\cU{B}\cdot 0\,\text{m}\),
            und man müsste durch 0 teilen — das geht nicht. In Wirklichkeit würde der Balken um diesen Punkt kippen wie eine Wippe. Schiebe die beiden Lager auseinander.` });
        return st;
      }
      const lAB = xB - xA, lb = Math.abs(lAB), anyH = P.some(p => Math.abs(p.FH) > 1e-9);
      st.push({ h: "Bezugspunkt für die Momente: Lager A",
        m: String.raw`\cU{A_H}\cdot 0\,\text{m} = 0,\qquad \cU{A_V}\cdot 0\,\text{m} = 0`,
        t: String.raw`Ein <b>Moment</b> ist Kraft mal Hebelarm (\(\cM{M} = F\cdot a\)). Der <b>Hebelarm</b> ist der senkrechte Abstand der <b>Wirkungslinie</b>
          (die Linie, auf der die Kraft liegt, nach beiden Seiten verlängert) vom Bezugspunkt.
          Wir legen den Bezugspunkt in das Lager \(A\): \(\cU{A_H}\) und \(\cU{A_V}\) greifen genau dort an → Hebelarm 0 → Moment 0. Sie fallen aus der Gleichung heraus,
          und nur noch <b>eine</b> Unbekannte bleibt übrig: \(\cU{B}\).` +
          (anyH ? String.raw` Auch die waagerechten Anteile der Lasten fallen heraus: Sie wirken längs der Balkenachse, ihre Wirkungslinie geht durch \(A\) → Hebelarm 0.
            (Darum ist das Zerlegen so praktisch.)` : "") });
      /* Momentensumme um A */
      const tS = [], nS = [], vS = [], why = [];
      P.forEach(p => {
        const a = p.x - xA, aa = Math.abs(a);
        if (aa < 1e-9) { why.push(String.raw`\(${sy(p)}\) greift genau in \(A\) an → Hebelarm 0 → fällt heraus.`); return; }
        const sg = a > 0 ? "+" : "-";
        tS.push(String.raw`${sg}\,${sy(p)}\cdot ${mT(aa)}`);
        nS.push(String.raw`${sg}\,${kN(p.FV)}\cdot ${mT(aa)}`);
        vS.push(p.FV * a);
        why.push(String.raw`\(${sy(p)}\) drückt ${txt(aa)} m <b>${a > 0 ? "rechts" : "links"}</b> von \(A\) nach unten → der Balken würde sich ` +
          (a > 0 ? "<b>im</b> Uhrzeigersinn" : "<b>gegen</b> den Uhrzeigersinn") + String.raw` um \(A\) drehen → ${a > 0 ? "Plus" : "Minus"}.`);
      });
      const sB = lAB > 0 ? "-" : "+", bT = String.raw`${sB}\,\cU{B}\cdot ${mT(lb)}`;
      why.push(String.raw`\(\cU{B}\) drückt ${txt(lb)} m <b>${lAB > 0 ? "rechts" : "links"}</b> von \(A\) nach oben → ` +
        (lAB > 0 ? "<b>gegen</b> den Uhrzeigersinn → Minus." : "<b>im</b> Uhrzeigersinn → Plus."));
      const mM = [String.raw`\sumM M_A = ${tS.join(" ")} ${bT} \soll 0`];
      if (tS.length) {
        mM.push(String.raw`${nS.join(" ")} ${bT} = 0`);
        mM.push(vS.map((x, i) => (i ? " " + pm(x) : sN(x)) + String.raw`\,\text{kNm}`).join("") + " " + bT + " = 0");   /* Kraft · Hebelarm ausgerechnet */
      }
      st.push({ h: String.raw`Momente um A: \(\sumM M_A \soll 0\)`, m: mM,
        t: why.join("<br>") + (vS.length ? String.raw`<br>Jeder Term ist Kraft · Hebelarm, Einheit kN · m = kNm.` : "") });
      /* nach B umstellen */
      const S = r.S, Bv = r.B, Sk = N(S) + String.raw`\,\text{kNm}`, eqB = EQ(S) === "=" ? EQ(Bv) : String.raw`\approx`;
      let mB, tB;
      if (lAB > 0) {
        mB = [String.raw`${Sk} - \cU{B}\cdot ${mT(lb)} = 0 \qquad\Big|\; +\cU{B}\cdot ${mT(lb)}`,
          String.raw`${Sk} = \cU{B}\cdot ${mT(lb)} \qquad\Big|\; :${mT(lb)}`,
          String.raw`\cU{B} = \frac{${Sk}}{${mT(lb)}} ${eqB} \underline{\underline{${kN(Bv)}}}`];
        tB = String.raw`Das Gesuchte \(\cU{B}\) steht mit Minus da. Wir rechnen auf <b>beiden</b> Seiten \(+\cU{B}\cdot ${mT(lb)}\) — dann steht \(\cU{B}\) rechts mit Plus.
          Danach teilen wir beide Seiten durch den Hebelarm \(${mT(lb)}\).`;
      } else {
        mB = [String.raw`${Sk} + \cU{B}\cdot ${mT(lb)} = 0 \qquad\Big|\; ${S < 0 ? "+" : "-"}${N(Math.abs(S))}\,\text{kNm}`,
          String.raw`\cU{B}\cdot ${mT(lb)} = ${N(-S)}\,\text{kNm} \qquad\Big|\; :${mT(lb)}`,
          String.raw`\cU{B} = \frac{${N(-S)}\,\text{kNm}}{${mT(lb)}} ${eqB} \underline{\underline{${kN(Bv)}}}`];
        tB = String.raw`Diesmal steht \(\cU{B}\) mit Plus da. Wir bringen die bekannte Zahl auf die andere Seite (auf beiden Seiten ${S < 0 ? "plus" : "minus"} ${txt(Math.abs(S))} kNm)
          und teilen dann durch den Hebelarm \(${mT(lb)}\).`;
      }
      tB += " Einheit: kNm : m = kN — die Meter kürzen sich. " + (z0(Bv) ? String.raw`\(\cU{B} = 0\): Das Lager \(B\) muss gar nichts tragen.`
        : Bv > 0 ? String.raw`\(\cU{B}\) ist <b>positiv</b> → zeigt wirklich nach oben, wie angenommen: Das Lager drückt den Balken hoch.`
        : String.raw`\(\cU{B}\) ist <b>negativ</b> → zeigt in Wirklichkeit nach <b>unten</b>: Das Lager muss den Balken festhalten, sonst würde er dort abheben.
          (Ein echtes Loslager muss dafür so gebaut sein, dass es auch ziehen kann.)`);
      st.push({ h: String.raw`Nach \(\cU{B}\) umstellen`, m: mB, t: tB });
      /* senkrechte Kräfte → A_V */
      const K = Bv - r.sumFV, AV = r.AV;
      const mV = [String.raw`\sumV F_V = \cU{A_V} ${P.map(p => "- " + sy(p)).join(" ")} + \cU{B} \soll 0`,
        String.raw`\cU{A_V} ${P.map(p => "- " + kN(p.FV)).join(" ")} + ${NP(Bv)}\,\text{kN} = 0`];
      if (!z0(K)) mV.push(String.raw`\cU{A_V} ${pm(K)}\,\text{kN} = 0 \qquad\Big|\; ${K < 0 ? "+" : "-"}${kN(Math.abs(K))}`);
      mV.push(String.raw`\underline{\underline{\cU{A_V} ${EQ(AV)} ${kN(AV)}}}`);
      st.push({ h: String.raw`Senkrechte Kräfte → \(\cU{A_V}\)`, m: mV,
        t: String.raw`Nach oben +, nach unten −. \(\cU{A_V}\) und \(\cU{B}\) sind nach oben angenommen → Plus. Die Lasten drücken nach unten → Minus.` +
          (P.some(p => !p.senk) ? " Achtung: Von einer schrägen Last kommt hier nur ihr <b>senkrechter</b> Anteil vor." : "") +
          String.raw` Für \(\cU{B}\) setzen wir den Wert von eben ein — mit Vorzeichen. Dann fassen wir die bekannten Zahlen zusammen:
          \(${P.map((p, i) => (i ? "- " : "-") + N(p.FV)).join(" ")} ${pm(Bv)} ${EQ(K)} ${N(K)}\)` +
          (z0(K) ? "." : String.raw` und bringen sie auf die andere Seite, damit \(\cU{A_V}\) allein steht.`) + " " +
          (z0(AV) ? String.raw`\(\cU{A_V} = 0\): Lager \(A\) muss senkrecht nichts halten.`
            : AV > 0 ? String.raw`\(\cU{A_V}\) ist <b>positiv</b> → zeigt wirklich nach oben.`
            : String.raw`\(\cU{A_V}\) ist <b>negativ</b> → zeigt in Wirklichkeit nach <b>unten</b>: Das Lager \(A\) hält den Balken fest, sonst würde er bei \(A\) abheben (typisch beim Kragarm).`) });
      /* waagerechte Kräfte → A_H */
      const AH = r.AH, hs = P.filter(p => Math.abs(p.FH) > 1e-9);
      if (!hs.length) {
        st.push({ h: String.raw`Waagerechte Kräfte → \(\cU{A_H}\)`, m: String.raw`\sumH F_H = \cU{A_H} \soll 0 \qquad\Rightarrow\qquad \underline{\underline{\cU{A_H} = 0\,\text{kN}}}`,
          t: String.raw`Keine Last hat einen waagerechten Anteil — alle drücken senkrecht. Waagerecht kommt nur \(\cU{A_H}\) vor, also muss \(\cU{A_H} = 0\) sein.
            Das Festlager muss waagerecht nichts halten. (Das Loslager \(B\) könnte ohnehin keine waagerechte Kraft aufnehmen.)` });
      } else {
        const mH = [String.raw`\sumH F_H = \cU{A_H} ${hs.map(p => (p.FH > 0 ? "+ " : "- ") + String.raw`\cH{F_{${p.n}H}}`).join(" ")} \soll 0`];
        const nH = String.raw`\cU{A_H} ${hs.map(p => (p.FH > 0 ? "+ " : "- ") + kN(Math.abs(p.FH))).join(" ")} = 0`;
        const stH = String.raw` \qquad\Big|\; ${r.sumFH > 0 ? "-" : "+"}${kN(Math.abs(r.sumFH))}`;
        if (hs.length === 1) mH.push(nH + stH);
        else { mH.push(nH); if (!z0(r.sumFH)) mH.push(String.raw`\cU{A_H} ${pm(r.sumFH)}\,\text{kN} = 0` + stH); }
        mH.push(String.raw`\underline{\underline{\cU{A_H} ${EQ(AH)} ${kN(AH)}}}`);
        const whyH = hs.map(p => String.raw`\(\cH{F_{${p.n}H}}\) zeigt nach <b>${p.FH > 0 ? "rechts" : "links"}</b> → ${p.FH > 0 ? "Plus" : "Minus"}.`).join(" ");
        st.push({ h: String.raw`Waagerechte Kräfte → \(\cU{A_H}\)`, m: mH,
          t: String.raw`Nach rechts +, nach links −. \(\cU{A_H}\) ist nach rechts angenommen → Plus. ${whyH} Das Loslager \(B\) kommt hier nicht vor:
            Es rollt waagerecht weg und kann keine waagerechte Kraft aufnehmen. ` +
            (z0(AH) ? "Die waagerechten Anteile heben sich gegenseitig auf — das Festlager muss waagerecht nichts halten."
              : AH < 0 ? String.raw`\(\cU{A_H}\) ist <b>negativ</b> → zeigt in Wirklichkeit nach <b>links</b>. Logisch: ${hs.length > 1 ? "Die waagerechten Anteile schieben den Balken zusammen" : "Die Last schiebt den Balken"} nach rechts, das Festlager hält nach links dagegen.`
              : String.raw`\(\cU{A_H}\) ist <b>positiv</b> → zeigt wirklich nach <b>rechts</b>. Logisch: ${hs.length > 1 ? "Die waagerechten Anteile schieben den Balken zusammen" : "Die Last schiebt den Balken"} nach links, das Festlager hält nach rechts dagegen.`) });
      }
      /* Gesamtkraft in A */
      st.push(gesamt("A", AH, AV, r.alphaA, "das Festlager auf den Balken"));
      /* Probe: Momente um B */
      const tP = [], nP = [], vP = [], whyP = [];
      if (lb > 1e-9) {
        const sg = lAB > 0 ? "+" : "-";
        tP.push(String.raw`${sg}\,\cU{A_V}\cdot ${mT(lb)}`); nP.push(String.raw`${sg}\,${NP(AV)}\cdot ${N(lb)}`); vP.push(AV * lAB);
        whyP.push(String.raw`\(\cU{A_V}\) (nach oben angenommen) sitzt ${txt(lb)} m ${lAB > 0 ? "links" : "rechts"} von \(B\) → ${lAB > 0 ? "im Uhrzeigersinn → Plus" : "gegen den Uhrzeigersinn → Minus"}.`);
      }
      P.forEach(p => {
        const a = p.x - xB, aa = Math.abs(a);
        if (aa < 1e-9) { whyP.push(String.raw`\(${sy(p)}\) greift genau in \(B\) an → fällt heraus.`); return; }
        const sg = a > 0 ? "+" : "-";
        tP.push(String.raw`${sg}\,${sy(p)}\cdot ${mT(aa)}`); nP.push(String.raw`${sg}\,${N(p.FV)}\cdot ${N(aa)}`); vP.push(p.FV * a);
        whyP.push(String.raw`\(${sy(p)}\) drückt ${txt(aa)} m ${a > 0 ? "rechts" : "links"} von \(B\) nach unten → ${a > 0 ? "Plus" : "Minus"}.`);
      });
      /* "=" nur, wenn die angezeigten Faktoren UND die Produkte ungerundet sind */
      const exP = vP.every(x => EQ(x) === "=") && EQ(AV) === "=" && P.every(p => EQ(p.FV) === "=");
      st.push({ h: String.raw`Probe: Momente um B`, k: "res",
        m: [String.raw`\sumM M_B = ${tP.join(" ")} \soll 0`,
          String.raw`${nP.join(" ")} ${exP ? "=" : String.raw`\approx`} ${vP.map((x, i) => (i ? " " + pm(x) : sN(x))).join("")} = ${N(r.MB)} \;\checkmark`],
        t: String.raw`Zur Kontrolle nehmen wir den <b>anderen</b> Lagerpunkt \(B\) als Bezugspunkt (Zahlen in kN und m, Ergebnis in kNm). Jetzt fällt \(\cU{B}\) heraus, dafür kommt \(\cU{A_V}\) vor.
          ${whyP.join(" ")} \(\cU{A_H}\) und die waagerechten Anteile liegen auf der Balkenachse → Hebelarm 0. Kommt 0 heraus, stimmen \(\cU{A_V}\) und \(\cU{B}\).` });
      return st;
    }

    /* ---------- Rechnung: Drehkran ---------- */
    function stepsKran(r) {
      const F = v.F, l = v.l, hB = v.hB, ML = r.ML, BH = r.BH, CH = r.CH, CV = r.CV, st = [];
      st.push({ h: "Was ist gegeben?", m: String.raw`\cF{F} = ${kN(F)},\qquad l = ${mT(l)},\qquad h_B = ${mT(hB)}`,
        t: String.raw`Der Kran steht unten im <b>Spurlager</b> \(C\): Das ist ein Festlager, es hält waagerecht <b>und</b> senkrecht. Oben führt ihn das <b>Halslager</b> \(B\):
          Es hält den Mast nur waagerecht, senkrecht kann der Mast darin gleiten (wie ein Loslager, nur um 90° gedreht).
          \(l\) ist der waagerechte Abstand der Last von der Mastachse (die <b>Ausladung</b>), \(h_B\) die Höhe von \(B\) über \(C\).` });
      st.push({ h: "Freimachen: Lager durch Kräfte ersetzen", m: String.raw`\text{Spurlager }C:\ \cU{C_H},\ \cU{C_V}\qquad\qquad \text{Halslager }B:\ \cU{B_H}`,
        t: String.raw`Wir machen den <b>ganzen Kran</b> frei: Mast, Zugstab und Druckstab zusammen als <b>ein</b> Körper. Die Kräfte in den Stäben sind dann innere Kräfte
          und tauchen nicht auf. 3 Unbekannte, 3 Gleichungen. Wir <b>nehmen an</b>: \(\cU{B_H}\) und \(\cU{C_H}\) zeigen nach rechts, \(\cU{C_V}\) nach oben.
          Ein Minus im Ergebnis heißt dann: andersherum.` });
      st.push({ h: "Bezugspunkt für die Momente: Lager C", m: String.raw`\cU{C_H}\cdot 0\,\text{m} = 0,\qquad \cU{C_V}\cdot 0\,\text{m} = 0`,
        t: String.raw`\(\cU{C_H}\) und \(\cU{C_V}\) greifen genau in \(C\) an → Hebelarm 0 → Moment 0. Sie fallen heraus, und es bleibt nur <b>eine</b> Unbekannte:
          \(\cU{B_H}\). (Violetter Pfeil in der Zeichnung: Drehsinn im Uhrzeigersinn = Plus.)` });
      if (r.bad) { st.push({ h: "So geht es nicht", k: "warn", t: "Das Halslager B sitzt auf der Höhe von C. Dann hat B_H um C keinen Hebelarm, und man müsste durch 0 teilen." }); return st; }
      st.push({ h: String.raw`Momente um C: \(\sumM M_C \soll 0\)`,
        m: [String.raw`\sumM M_C = \cU{B_H}\cdot h_B + \cF{F}\cdot l \soll 0`, String.raw`\cU{B_H}\cdot ${mT(hB)} + ${kN(F)}\cdot ${mT(l)} = 0`],
        t: String.raw`\(\cU{B_H}\) (nach rechts angenommen) greift ${txt(hB)} m <b>über</b> \(C\) an. Eine Kraft nach rechts, die oben am Mast angreift, dreht ihn <b>im</b> Uhrzeigersinn um \(C\) → Plus.
          Der Hebelarm einer <b>waagerechten</b> Kraft ist der <b>senkrechte</b> Abstand — also die Höhe \(h_B\).<br>
          \(\cF{F}\) zieht ${txt(l)} m rechts von \(C\) nach unten → <b>im</b> Uhrzeigersinn → Plus. Der Hebelarm einer <b>senkrechten</b> Kraft ist der <b>waagerechte</b> Abstand —
          also \(l\). Wie hoch die Spitze A liegt, spielt deshalb keine Rolle.` });
      if (z0(ML)) {
        st.push({ h: String.raw`Nach \(\cU{B_H}\) umstellen`, m: String.raw`${N(hB)}\cdot\cU{B_H} = 0 \qquad\Big|\; :${N(hB)} \qquad\Rightarrow\qquad \underline{\underline{\cU{B_H} = 0\,\text{kN}}}`,
          t: "Ohne Last gibt es kein Lastmoment — dann muss das Halslager nichts halten." });
      } else {
        const n2 = Math.round(ML * 2), d2 = Math.round(hB * 2);
        const half = Math.abs(hB * 2 - d2) < 1e-9 && Math.abs(hB - Math.round(hB)) > 1e-9 && Math.abs(ML * 2 - n2) < 1e-9;
        const gg = half ? gcd(n2, d2) : 1;
        const mU = [String.raw`0 = ${N(hB)}\cdot\cU{B_H} + ${N(F)}\cdot ${N(l)}`,
          String.raw`0 = ${N(hB)}\cdot\cU{B_H} + ${N(ML)} \qquad\Big|\; -${N(ML)}`,
          String.raw`-${N(ML)} = ${N(hB)}\cdot\cU{B_H} \qquad\Big|\; :${N(hB)}`];
        if (half) mU.push(String.raw`\cU{B_H} = \frac{-${N(ML)}}{${N(hB)}} = -${N(ML)}\cdot\frac{2}{${d2}} = -\frac{${n2}}{${d2}}` +
          (gg > 1 ? (d2 / gg === 1 ? ` = -${n2 / gg}` : String.raw` = -\frac{${n2 / gg}}{${d2 / gg}}`) : ""));   /* gekürzt; Nenner 1 → ganze Zahl */
        mU.push(String.raw`\cU{B_H} = \frac{-${N(ML)}}{${N(hB)}} ${EQ(BH)} \underline{\underline{${kN(BH)}}}`);
        st.push({ h: String.raw`Nach \(\cU{B_H}\) umstellen`, m: mU,
          t: String.raw`Wie im Aufschrieb: Kräfte in kN, Längen in m, ohne Einheiten; die 0 steht links (Seiten tauschen ist erlaubt). \(${N(F)}\cdot ${N(l)} ${EQ(ML)} ${N(ML)}\).
            Damit \(\cU{B_H}\) allein steht, muss das \(+${N(ML)}\) weg: auf <b>beiden</b> Seiten ${txt(ML)} abziehen. Links bleibt \(0 - ${N(ML)} = -${N(ML)}\),
            rechts \(${N(hB)}\cdot\cU{B_H}\). \(\cU{B_H}\) wird mit ${txt(hB)} malgenommen → durch ${txt(hB)} teilen.` +
            (half ? String.raw` Als Bruch wie im Aufschrieb: \(${N(hB)} = \frac{${d2}}{2}\). Durch einen Bruch teilt man, indem man mit dem <b>Kehrbruch</b>
              (umgedrehter Bruch) malnimmt: \(:\frac{${d2}}{2}\) ist dasselbe wie \(\cdot\frac{2}{${d2}}\).` : "") });
        st.push({ h: "Was bedeutet das Minus?", k: "info", m: String.raw`\cU{B_H} ${EQ(BH)} ${kN(BH)}\quad\Rightarrow\quad \text{nach links}`,
          t: String.raw`\(\cU{B_H}\) ist <b>negativ</b> → zeigt in Wirklichkeit nach <b>links</b>: Das Halslager drückt den Mast oben nach links. Logisch: Die Last will den Kran
            nach rechts umkippen (im Uhrzeigersinn um \(C\)) — oben hält das Lager dagegen. Im Bild ist der Pfeil deshalb nach links gezeichnet.` });
      }
      st.push({ h: String.raw`Waagerechte Kräfte → \(\cU{C_H}\)`,
        m: [String.raw`\sumH F_H = \cU{B_H} + \cU{C_H} \soll 0 \qquad\Big|\; -\cU{B_H}`,
          String.raw`\cU{C_H} = -\cU{B_H} = -${NP(BH)}\,\text{kN}`,
          String.raw`\underline{\underline{\cU{C_H} ${EQ(CH)} ${kN(CH)}}}`],
        t: String.raw`Waagerecht wirken nur \(\cU{B_H}\) und \(\cU{C_H}\) (beide nach rechts angenommen → Plus). \(\cF{F}\) ist senkrecht und kommt hier nicht vor.
          Um \(\cU{C_H}\) allein zu haben: auf beiden Seiten \(\cU{B_H}\) abziehen. Den Wert von \(\cU{B_H}\) <b>mit seinem Minus in Klammern</b> einsetzen — Minus mal Minus gibt Plus. ` +
          (z0(CH) ? "" : String.raw`\(\cU{C_H}\) ist positiv → zeigt wirklich nach rechts: Unten drückt das Spurlager den Mast nach rechts.`) });
      st.push({ h: String.raw`Senkrechte Kräfte → \(\cU{C_V}\)`,
        m: [String.raw`\sumV F_V = \cU{C_V} - \cF{F} \soll 0 \qquad\Big|\; +\cF{F}`, String.raw`\cU{C_V} = \cF{F} = \underline{\underline{${kN(CV)}}}`],
        t: String.raw`Senkrecht: \(\cU{C_V}\) nach oben (+), die Last nach unten (−). Das Halslager kann nichts Senkrechtes aufnehmen → das Spurlager trägt die <b>ganze</b> Last.` });
      st.push(gesamt("C", CH, CV, r.alphaC, "das Spurlager auf den Mast"));
      st.push({ h: "Probe: Momente um B", k: "res",
        m: [String.raw`\sumM M_B = -\cU{C_H}\cdot h_B + \cF{F}\cdot l \soll 0`,
          String.raw`-${N(CH)}\cdot ${N(hB)} + ${N(F)}\cdot ${N(l)} ${EQ(CH) === "=" ? EQ(CH * hB) : String.raw`\approx`} ${N(-CH * hB)} ${pm(ML)} = ${N(r.MB)} \;\checkmark`],
        t: String.raw`Zur Kontrolle der <b>andere</b> Lagerpunkt \(B\) als Bezugspunkt (in kN und m, Ergebnis in kNm): \(\cU{B_H}\) fällt heraus.
          \(\cU{C_H}\) greift ${txt(hB)} m <b>unter</b> \(B\) an und zeigt nach rechts → der Mast würde sich <b>gegen</b> den Uhrzeigersinn um \(B\) drehen → Minus.
          \(\cU{C_V}\) liegt genau senkrecht unter \(B\) (auf der Mastachse) → Hebelarm 0. Die Last: ${txt(l)} m rechts von \(B\) nach unten → Plus. Kommt 0 heraus, stimmt die Rechnung.` });
      st.push({ h: "Was sieht man?", k: "info",
        m: String.raw`|\cU{B_H}|\cdot h_B = ${N(Math.abs(BH))}\,\text{kN}\cdot ${mT(hB)} ${EQ(BH) === "=" ? EQ(Math.abs(BH) * hB) : String.raw`\approx`} ${N(Math.abs(BH) * hB)}\,\text{kNm} = \cF{F}\cdot l`,
        t: String.raw`Das Lastmoment \(\cF{F}\cdot l = ${N(ML)}\,\text{kNm}\) wird von den beiden waagerechten Lagerkräften ausgeglichen: Sie sind gleich groß, zeigen entgegengesetzt
          und haben den Abstand \(h_B\) (ein <b>Kräftepaar</b>). Je näher die Lager beieinander (kleines \(h_B\)), desto größer die Lagerkräfte.
          Die Höhe der Spitze A kommt in keiner Gleichung vor — probiere es mit dem Regler aus.` });
      return st;
    }

    /* ---------- Rechnung: Hebel ---------- */
    function stepsHebel(r) {
      const F1 = v.F1, a1 = v.a1, a2 = v.a2, M1 = r.M1, F2 = r.F2, st = [];
      st.push({ h: "Was ist gegeben?", m: String.raw`\cF{F_1} = ${kN(F1)},\qquad a_1 = ${mT(a1)}\ (\text{links}),\qquad a_2 = ${mT(a2)}\ (\text{rechts})`,
        t: String.raw`Ein <b>zweiseitiger Hebel</b> (wie eine Wippe): Der Drehpunkt \(D\) liegt zwischen den Kräften. Links drückt \(\cF{F_1}\) nach unten.
          Gesucht ist die Kraft \(\cU{F_2}\), die rechts nach unten drücken muss, damit der Hebel im <b>Gleichgewicht</b> ist (sich nicht dreht) — und die Kraft \(\cU{D}\) im Drehpunkt.` });
      st.push({ h: String.raw`Moment von \(\cF{F_1}\)`, m: String.raw`\cM{M_1} = \cF{F_1}\cdot a_1 = ${kN(F1)}\cdot ${mT(a1)} ${EQ(M1)} ${N(M1)}\,\text{kNm}`,
        t: String.raw`Ein <b>Moment</b> ist Kraft mal Hebel: \(\cM{M} = F\cdot h\) (so im Aufschrieb). Der <b>Hebel</b> \(h\) ist der senkrechte Abstand der <b>Wirkungslinie</b>
          (die Linie, auf der die Kraft liegt, nach beiden Seiten verlängert) vom Drehpunkt.
          \(\cF{F_1}\) wirkt senkrecht, der Hebelarm liegt waagerecht — beide stehen senkrecht aufeinander, also ist der Hebel genau \(a_1\). Einheit: kN · m = kNm.
          Drehsinn: \(\cF{F_1}\) drückt <b>links</b> vom Drehpunkt nach unten → der Hebel würde sich <b>gegen</b> den Uhrzeigersinn drehen → Minus.` });
      if (r.bad) { st.push({ h: "So geht es nicht", k: "warn", t: "Der rechte Hebelarm ist 0: Dann kann keine Kraft rechts ein Moment erzeugen (Division durch 0)." }); return st; }
      if (z0(F1)) {
        st.push({ h: "Keine Kraft links", k: "info", m: String.raw`\cU{F_2} = 0,\qquad \cU{D} = 0`, t: "Ohne F₁ dreht nichts — dann braucht man rechts auch keine Gegenkraft. Stell F₁ größer als 0 ein." });
        return st;
      }
      st.push({ h: String.raw`Gleichgewicht: \(\sumM M_D \soll 0\)`,
        m: [String.raw`\sumM M_D = -\cF{F_1}\cdot a_1 + \cU{F_2}\cdot a_2 \soll 0`,
          String.raw`-${kN(F1)}\cdot ${mT(a1)} + \cU{F_2}\cdot ${mT(a2)} = 0`,
          String.raw`-${N(M1)}\,\text{kNm} + \cU{F_2}\cdot ${mT(a2)} = 0 \qquad\Big|\; +${N(M1)}\,\text{kNm}`,
          String.raw`\cU{F_2}\cdot ${mT(a2)} = ${N(M1)}\,\text{kNm} \qquad\Big|\; :${mT(a2)}`,
          String.raw`\cU{F_2} = \frac{${N(M1)}\,\text{kNm}}{${mT(a2)}} ${EQ(M1) === "=" ? EQ(F2) : String.raw`\approx`} \underline{\underline{${kN(F2)}}}`],
        t: String.raw`Bezugspunkt ist der Drehpunkt \(D\): Die Lagerkraft \(\cU{D}\) greift dort an → Hebelarm 0 → fällt heraus. \(\cU{F_2}\) drückt <b>rechts</b> vom Drehpunkt
          nach unten → <b>im</b> Uhrzeigersinn → Plus. Umstellen: Erst das bekannte Moment auf die andere Seite bringen (auf beiden Seiten \(+${N(M1)}\,\text{kNm}\)),
          dann beide Seiten durch den Hebelarm \(a_2\) teilen. Einheit: kNm : m = kN.` });
      st.push({ h: "Hebelgesetz", k: "info",
        m: [String.raw`\cF{F_1}\cdot a_1 = \cU{F_2}\cdot a_2 \qquad\Rightarrow\qquad \cU{F_2} = \cF{F_1}\cdot\frac{a_1}{a_2}`,
          String.raw`\frac{a_1}{a_2} = \frac{${N(a1)}}{${N(a2)}} ${EQ(a1 / a2)} ${N(a1 / a2)} \qquad\Rightarrow\qquad \cU{F_2} = ${kN(F1)}\cdot ${N(a1 / a2)} ${EQ(F2)} ${kN(F2)}`],
        t: String.raw`<b>Kraft mal Kraftarm = Last mal Lastarm.</b> Je kürzer der Hebelarm, desto größer muss die Kraft sein. ` +
          (a2 < a1 ? String.raw`Hier ist \(a_2\) kürzer als \(a_1\) → \(\cU{F_2}\) muss größer sein als \(\cF{F_1}\).`
            : a2 > a1 ? String.raw`Hier ist \(a_2\) länger als \(a_1\) → \(\cU{F_2}\) kommt mit weniger Kraft aus als \(\cF{F_1}\).`
            : String.raw`Hier sind beide Arme gleich lang → beide Kräfte gleich groß.`) });
      st.push({ h: String.raw`Kraft im Drehpunkt: \(\sumV F_V \soll 0\)`,
        m: [String.raw`\sumV F_V = \cU{D} - \cF{F_1} - \cU{F_2} \soll 0 \qquad\Big|\; +\cF{F_1} + \cU{F_2}`,
          String.raw`\cU{D} = \cF{F_1} + \cU{F_2} = ${kN(F1)} + ${kN(F2)} ${EQ(r.D)} \underline{\underline{${kN(r.D)}}}`],
        t: String.raw`Der Drehpunkt ist ein Lager: Er drückt den Hebel mit der Kraft \(\cU{D}\) nach oben (+). \(\cF{F_1}\) und \(\cU{F_2}\) drücken nach unten (−).
          Damit der Hebel nicht nach unten wegsackt, muss \(\cU{D}\) beide Kräfte zusammen tragen.` });
      st.push({ h: String.raw`Probe: Momente um den Angriffspunkt von \(\cF{F_1}\)`, k: "res",
        m: [String.raw`\sumM M_1 = -\cU{D}\cdot a_1 + \cU{F_2}\cdot (a_1 + a_2) \soll 0`,
          String.raw`-${N(r.D)}\cdot ${N(a1)} + ${N(F2)}\cdot ${N(a1 + a2)} ${[r.D, F2, r.D * a1, F2 * (a1 + a2)].every(x => EQ(x) === "=") ? "=" : String.raw`\approx`} -${N(r.D * a1)} ${pm(F2 * (a1 + a2))} = ${N(r.MP)} \;\checkmark`],
        t: String.raw`Zur Kontrolle ein <b>anderer</b> Bezugspunkt: das linke Hebelende, wo \(\cF{F_1}\) angreift (dann fällt \(\cF{F_1}\) heraus; Zahlen in kN und m, Ergebnis in kNm).
          \(\cU{D}\) drückt ${txt(a1)} m rechts davon nach oben → gegen den Uhrzeigersinn → Minus. \(\cU{F_2}\) drückt ${txt(a1 + a2)} m rechts davon nach unten → im Uhrzeigersinn → Plus.
          Kommt 0 heraus, stimmen \(\cU{F_2}\) und \(\cU{D}\).` });
      return st;
    }

    /* ---------- alles neu zeichnen und rechnen ---------- */
    function drawMode(r) { if (v.mode === "kran") drawKran(r); else if (v.mode === "hebel") drawHebel(r); else drawBalken(r); }
    function upd() {
      const r = T.compute(v);
      svg.removeChild(g); g = U.s("g", {}); svg.insertBefore(g, hg);   /* Zeichnung immer UNTER den Griffen */
      shown = new Set();
      try { drawMode(r); } finally { HD.forEach(h => { if (!shown.has(h.k)) h.g.style.display = "none"; }); }   /* nur unbenutzte Griffe ausblenden */
      if (v.mode === "kran") {
        ctx.showOut([{ l: String.raw`Halslager \(\cU{B_H}\)`, v: U.f(r.BH) + " kN", c: "U" }, { l: String.raw`Spurlager \(\cU{C_H}\)`, v: U.f(r.CH) + " kN", c: "U" },
          { l: String.raw`Spurlager \(\cU{C_V}\)`, v: U.f(r.CV) + " kN", c: "U" }, { l: String.raw`gesamt \(\cU{C}\)`, v: U.f(r.C) + " kN", c: "U" }]);
        U.steps(ctx.form, stepsKran(r));
      } else if (v.mode === "hebel") {
        ctx.showOut([{ l: String.raw`Moment \(\cM{M_1} = \cF{F_1}\cdot a_1\)`, v: U.f(r.M1) + " kNm", c: "M" }, { l: String.raw`gesucht \(\cU{F_2}\)`, v: U.f(r.F2) + " kN", c: "U" },
          { l: String.raw`Drehpunkt \(\cU{D}\)`, v: U.f(r.D) + " kN", c: "U" }]);
        U.steps(ctx.form, stepsHebel(r));
      } else {
        ctx.showOut([{ l: String.raw`Festlager \(\cU{A_H}\)`, v: U.f(r.AH) + " kN", c: "U" }, { l: String.raw`Festlager \(\cU{A_V}\)`, v: U.f(r.AV) + " kN", c: "U" },
          { l: String.raw`Loslager \(\cU{B}\)`, v: U.f(r.B) + " kN", c: "U" }, { l: String.raw`gesamt \(\cU{A}\)`, v: U.f(r.A) + " kN", c: "U" }]);
        U.steps(ctx.form, stepsBalken(r));
      }
    }
    build();
  }
};
