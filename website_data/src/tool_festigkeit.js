/* =====================================================================
   WERKZEUG „Schrauben-Festigkeitsklassen“ (Thema 9)
   Eingaben: Festigkeitsklasse x.y (4.6 … 12.9), Gewinde M4 … M24 (DIN 13, A_S aus der Tabelle),
             optional Betriebskraft F (kN), optional Baustahl zum Vergleich (S235, E295, S355).
   Rechnung: R_m = x·100 N/mm², R_e = x·y·10 N/mm² (Nennwerte, Schulregel), R_e/R_m = y/10,
             F_e = R_e·A_S, F_m = R_m·A_S; mit F: σ_vorh = F/A_S, ν = R_e/σ_vorh.
   Grafik:   oben Sechskantkopf von oben mit Prägung (erste Zahl blau → R_m, zweite Zahl grün → R_e),
             unten links schematisches Spannungs-Dehnungs-Diagramm (gleicher Maßstab für alle Klassen,
             ab 8.8 mit 0,2-%-Parallele), unten rechts Balken F_e, F_m und F (roter Balken ziehbar).
   Farben in diesem Werkzeug: \cR{} erste Zahl x und alles, was zu R_m gehört (R_m, F_m);
             \cV{} zweite Zahl y und alles, was zu R_e gehört (R_e, F_e); \cF{} Betriebskraft F und σ_vorh.
   ===================================================================== */
TOOL.festigkeit = {
  key: "festigkeit", thema: "festigkeit",
  title: "Schrauben-Festigkeitsklassen",
  teaser: "Was bedeutet „8.8“ auf dem Schraubenkopf? Klasse und Gewinde wählen: R<sub>m</sub>, R<sub>e</sub>, F<sub>e</sub> und F<sub>m</sub> rechnen sich sofort mit — auf Wunsch mit Betriebskraft und Sicherheitszahl.",
  intro: String.raw`Auf fast jedem Schraubenkopf steht eine <b>Festigkeitsklasse</b>, zum Beispiel <b>8.8</b> oder <b>10.9</b>.
    Aus diesen zwei Zahlen rechnest du die <b>Zugfestigkeit</b> \(\cR{R_m}\) (hier reißt die Schraube) und die
    <b>Streckgrenze</b> \(\cV{R_e}\) (bis hier federt sie zurück) aus. Mit dem <b>Spannungsquerschnitt</b> \(A_S\) aus der
    Gewindetabelle werden daraus Kräfte: \(\cV{F_e}\) und \(\cR{F_m}\). Rechts läuft die ganze Rechnung mit deinen Zahlen mit.`,
  howto: String.raw`<ul>
    <li><b>Festigkeitsklasse:</b> Wähle die Prägung vom Schraubenkopf. Im Bild siehst du, welche Zahl wofür steht:
      die erste Zahl (blau) gehört zu \(\cR{R_m}\), die zweite Zahl (grün) zu \(\cV{R_e}\).</li>
    <li><b>Gewinde:</b> M4 … M24 (ISO-Regelgewinde, DIN 13). Die Klasse bestimmt die <b>Spannungen</b>, das Gewinde die <b>Fläche</b> \(A_S\) —
      beides zusammen ergibt die <b>Kräfte</b>.</li>
    <li><b>Betriebskraft:</b> Schalte „Betriebskraft F vergleichen“ ein und ziehe den roten Balken hoch oder runter.
      Die Rechnung zeigt die vorhandene Spannung \(\cF{\sigma_{\text{vorh}}}\), ob die Schraube hält, und die Sicherheitszahl \(\nu\).</li>
    <li><b>Diagramm:</b> Nach oben ist die <b>Spannung</b> \(\sigma\) aufgetragen (Kraft pro Fläche), nach rechts die <b>Dehnung</b> \(\varepsilon\)
      (um wie viel die Schraube beim Ziehen länger geworden ist, im Verhältnis zu ihrer Länge). Die Kurve zeigt, was beim immer stärkeren Ziehen passiert.
      Alle Klassen sind im <b>gleichen Maßstab</b> gezeichnet — vergleiche 4.6 mit 12.9!
      Im grün getönten Bereich unter \(\cV{R_e}\) federt die Schraube nach dem Entlasten zurück.
      Mit „Zum Vergleich: Baustahl“ erscheint zusätzlich eine graue Kurve.</li>
    <li><b>Beobachte:</b> Je größer die zweite Zahl, desto näher liegt \(\cV{R_e}\) an \(\cR{R_m}\). Bei 10.9 und 12.9 sind es 90 % —
      zwischen „bleibt verbogen“ und „reißt“ ist dann nur noch wenig Platz.</li></ul>`,
  /* Festigkeitsklassen (Reihenfolge der Knöpfe) */
  KL: ["4.6", "4.8", "5.6", "5.8", "6.8", "8.8", "9.8", "10.9", "12.9"],
  /* ISO-Regelgewinde DIN 13 (mm, A_S in mm²); ASt = Schreibweise wie in der Tabelle */
  GW: {
    M4: { name: "M4", d: 4, P: 0.7, d2: 3.545, d3: 3.141, AS: 8.78, ASt: "8,78" },
    M5: { name: "M5", d: 5, P: 0.8, d2: 4.480, d3: 4.019, AS: 14.2, ASt: "14,2" },
    M6: { name: "M6", d: 6, P: 1, d2: 5.350, d3: 4.773, AS: 20.1, ASt: "20,1" },
    M8: { name: "M8", d: 8, P: 1.25, d2: 7.188, d3: 6.466, AS: 36.6, ASt: "36,6" },
    M10: { name: "M10", d: 10, P: 1.5, d2: 9.026, d3: 8.160, AS: 58.0, ASt: "58,0" },
    M12: { name: "M12", d: 12, P: 1.75, d2: 10.863, d3: 9.853, AS: 84.3, ASt: "84,3" },
    M16: { name: "M16", d: 16, P: 2, d2: 14.701, d3: 13.546, AS: 157, ASt: "157" },
    M20: { name: "M20", d: 20, P: 2.5, d2: 18.376, d3: 16.933, AS: 245, ASt: "245" },
    M24: { name: "M24", d: 24, P: 3, d2: 22.051, d3: 20.319, AS: 353, ASt: "353" }
  },
  /* Baustähle zum Vergleich (N/mm²) */
  STAHL: { S235: { Re: 235, Rm: 360 }, E295: { Re: 295, Rm: 490 }, S355: { Re: 355, Rm: 470 } },
  presets: [
    { id: "k88m10", label: "M10 · 8.8 mit F = 20 kN", v: { kl: "8.8", g: "M10", useF: true, F: 20, stahl: "" } },
    { id: "k109m12", label: "M12 · 10.9 mit F = 50 kN", v: { kl: "10.9", g: "M12", useF: true, F: 50, stahl: "" } },
    { id: "k46m8", label: "M8 · 4.6 (wie Baustahl S235)", v: { kl: "4.6", g: "M8", useF: false, F: 5, stahl: "S235" } },
    { id: "k129m16", label: "M16 · 12.9", v: { kl: "12.9", g: "M16", useF: false, F: 100, stahl: "" } }
  ],
  compute(v) {
    const T = TOOL.festigkeit;
    const kl = T.KL.includes(String(v.kl)) ? String(v.kl) : "8.8";
    const G = T.GW[v.g] || T.GW.M10;
    const [x, y] = kl.split(".").map(Number);
    const Rm = x * 100, Re = x * y * 10, ratio = y / 10;
    const AS = G.AS, Fe = Re * AS, Fm = Rm * AS;
    const r = { kl, g: G.name, x, y, Rm, Re, ratio, AS, Fe, Fm, FekN: Fe / 1000, FmkN: Fm / 1000, rp: x >= 8 };
    if (v.useF) {
      const F = Math.max(0, Math.round((+v.F || 0) * 100) / 100), FN = F * 1000;
      r.F = F; r.FN = FN; r.sigma = FN / AS;
      r.nu = r.sigma > 0 ? Re / r.sigma : Infinity;
      r.zustand = FN <= 0 ? "ohne" : r.sigma <= Re * (1 + 1e-9) ? "elastisch" : r.sigma < Rm * (1 - 1e-9) ? "plastisch" : "bruch";
    }
    return r;
  },
  tests: [
    { preset: "k88m10", expect: { x: 8, y: 8, Rm: 800, Re: 640, ratio: 0.8, AS: 58, Fe: 37120, Fm: 46400, FekN: 37.12, sigma: 344.8276, nu: 1.856, zustand: "elastisch" } },
    { preset: "k109m12", expect: { x: 10, y: 9, Rm: 1000, Re: 900, ratio: 0.9, AS: 84.3, Fe: 75870, Fm: 84300, sigma: 593.1198, nu: 1.5174, zustand: "elastisch" } },
    { preset: "k46m8", expect: { x: 4, y: 6, Rm: 400, Re: 240, ratio: 0.6, AS: 36.6, Fe: 8784, Fm: 14640 } },
    { preset: "k129m16", expect: { x: 12, y: 9, Rm: 1200, Re: 1080, ratio: 0.9, AS: 157, Fe: 169560, Fm: 188400, FmkN: 188.4 } },
    { preset: "k88m10", v: { F: 40 }, expect: { sigma: 689.6552, nu: 0.928, zustand: "plastisch" } },
    { preset: "k88m10", v: { F: 50 }, expect: { sigma: 862.069, zustand: "bruch" } },
    { preset: "k88m10", v: { F: 0 }, expect: { sigma: 0, zustand: "ohne" } }
  ],

  mount(ctx) {
    const T = this, v = ctx.v, KL = T.KL, GW = T.GW, ST = T.STAHL;
    const DEF = { kl: "8.8", g: "M10", useF: false, F: 10, stahl: "" };
    for (const [k, x] of Object.entries(DEF)) if (v[k] == null) v[k] = x;
    v.kl = String(v.kl);
    if (!KL.includes(v.kl)) v.kl = "8.8";
    if (!GW[v.g]) v.g = "M10";
    if (v.stahl && !ST[v.stahl]) v.stahl = "";
    if (!(v.F >= 0)) v.F = 10;

    const W = 640, Hh = 560;
    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Schraubenkopf mit Festigkeitsklasse, Spannungs-Dehnungs-Diagramm und Kräfte" }, ctx.viz);
    const hint = U.el("div", { class: "vhint" }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    /* bleibende Gruppe für den Zieh-Griff am roten Balken F (wird nie neu angelegt) */
    const hg = U.s("g", { class: "gF" }, svg);
    const hHit = U.s("circle", { r: 22, class: "hit" }, hg), hDot = U.s("circle", { r: 8, class: "handle" }, hg);

    /* ---------- Zahlen ---------- */
    const grp = (s, sep) => s.replace(/^-?\d+/, m => (m.replace("-", "").length > 4 ? m.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : m));
    const tn = (x, d = 2) => grp(U.ts(x, d), "\\,");                 /* TeX-Zahl, ab 10 000 mit Tausender-Abstand */
    const sn = (x, d = 2) => grp(U.fs(x, d), " ");              /* Text-Zahl für Bild und Kacheln */
    const ex = (x, d) => Math.abs(x - U.round(x, d)) < 1e-9 * Math.max(1, Math.abs(x));
    const eq = (x, d) => (ex(x, d) ? "=" : "\\approx");              /* „=“ wenn exakt, sonst „≈“ */
    const r1 = x => Math.round(x * 10) / 10;
    const P2 = pts => pts.map((p, i) => (i ? "L" : "M") + r1(p[0]) + "," + r1(p[1])).join(" ");
    const NM = String.raw`\,\tfrac{\text{N}}{\text{mm}^2}`;
    const niceUp = z => {                                            /* „schöne“ Obergrenze mit feineren Stufen */
      if (!(z > 0)) return 1;
      const e = Math.pow(10, Math.floor(Math.log10(z)));
      for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * e >= z - 1e-9) return +(m * e).toPrecision(6);
      return 10 * e;
    };

    /* ---------- Zeichenhilfen ---------- */
    function text(x, y, s, o = {}) {
      return U.s("text", { x: r1(x), y: r1(y), class: (o.cls || "tv") + " t" + (o.c || "K"), "text-anchor": o.anchor || "middle", "dominant-baseline": "middle", style: o.style || null, text: s }, g);
    }
    /* Text aus Teilen: "Text" oder [Text, Index, Farbe]; Index sauber tiefgestellt (dy in px, hin und zurück gleich) */
    function rich(x, y, parts, o = {}) {
      const fz = o.fs || (o.cls === "ts" ? 13 : 14);
      const t = U.s("text", { x: r1(x), y: r1(y), class: (o.cls || "tv") + " t" + (o.c || "K"), "text-anchor": o.anchor || "start", "dominant-baseline": "middle", style: "font-size:" + fz + "px" }, g);
      let low = false;
      parts.forEach(p => {
        const [s, sub, c] = typeof p === "string" ? [p] : p;
        const a = { class: c ? "t" + c : null };
        if (low) { a.dy = r1(-0.3 * fz); low = false; }
        U.s("tspan", a, t).textContent = s;
        if (sub) { U.s("tspan", { class: c ? "t" + c : null, dy: r1(0.3 * fz), "font-size": "74%" }, t).textContent = sub; low = true; }
      });
      return t;
    }
    function stroke(d, c, w, dash) {             /* farbige Linie ohne Pfeilspitze (Farbe über die Gruppe) */
      const gg = U.s("g", { class: "ar g" + c }, g);
      return U.s("path", { d, class: "arl", "stroke-width": w, "stroke-dasharray": dash || null, "stroke-linejoin": "round", "stroke-linecap": "round" }, gg);
    }
    function dot(x, y, c, rr = 4.5) {
      const gg = U.s("g", { class: "ar g" + c }, g);
      U.s("circle", { cx: r1(x), cy: r1(y), r: rr, class: "arh" }, gg);
    }

    /* ---------- Regler ---------- */
    let ctlF = null, topF = 1, stepF = 0.01;
    U.seg(ctx.ctl, { label: "Festigkeitsklasse (Prägung auf dem Kopf)", value: v.kl, options: KL.map(k => [k, k]), on: k => { v.kl = k; buildF(); } });
    U.seg(ctx.ctl, { label: "Gewinde (DIN 13)", value: v.g, options: Object.keys(GW).map(k => [k, GW[k].name]), on: k => { v.g = k; buildF(); } });
    U.check(ctx.ctl, { label: String.raw`Betriebskraft \(\cF{F}\) vergleichen`, value: v.useF, on: b => { v.useF = b; buildF(); } });
    const fbox = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(fbox);
    U.seg(ctx.ctl, { label: "Zum Vergleich: Baustahl", value: v.stahl, options: [["", "keiner"], ["S235", "S235"], ["E295", "E295"], ["S355", "S355"]], on: s => { v.stahl = s; upd(); } });

    /* Regler für F neu bauen: Obergrenze passt sich an Klasse und Gewinde an (mindestens 1,3 · F_m, damit man über F_m hinaus kommt) */
    function buildF() {
      U.clear(fbox); ctlF = null;
      const r = T.compute(v);
      topF = niceUp(Math.max(r.FmkN * 1.3, v.useF ? v.F * 1.05 : 0));
      stepF = topF > 100 ? 0.5 : topF > 20 ? 0.1 : 0.01;
      if (v.useF) {
        ctlF = U.slider(fbox, { label: String.raw`Betriebskraft \(\cF{F}\) (zieht an der Schraube)`, min: 0, max: topF, step: stepF, value: v.F, unit: "kN", d: 2, on: x => { v.F = x; upd(); } });
      }
      upd();
    }

    /* ---------- Zieh-Griff: oberes Ende des roten Balkens ---------- */
    const BAR = { x0: 398, base: 512, h: 205, xs: [440, 510, 580] };
    U.drag(svg, hg, (x, y) => {
      if (!v.useF || !ctlF) return;
      const F = Math.min(topF, Math.max(0, (BAR.base - y) / BAR.h * topF));
      ctlF.set(+(Math.round(F / stepF) * stepF).toFixed(2)); v.F = ctlF.get();
      upd();
    });

    /* ---------- Spannungs-Dehnungs-Kurve (schematisch) ----------
       Dehnung ε in „Bild-Einheiten“ 0 … 1 (nicht maßstäblich). Elastische Gerade für alle Stähle gleich steil (gleicher E-Modul).
       kind "plateau": deutliche Streckgrenze mit kurzem, zitterndem Fließbereich (4.6 … 6.8, Baustähle).
       kind "rp": ab 8.8 stetiger Übergang (ε = σ/E + δ·(σ/R_e)^n), Parallele um δ verschoben trifft die Kurve bei R_e. */
    const ES = 6500, DELTA = 0.03;
    function curve(Re, Rm, kind) {
      const yq = 10 * Re / Rm, xq = Rm / 100;
      const L1 = Math.max(0.12, 0.2 + 0.9 * (1 - yq / 10) - 0.1 * (xq - 4) / 8);
      const N = 0.1 + 0.1 * (1 - yq / 10);
      const pts = [[0, 0]];
      let eY, eM, n = 0;
      if (kind === "rp") {
        n = Math.log(L1 / DELTA) / Math.log(Rm / Re);
        for (let i = 1; i <= 60; i++) { const s = Rm * i / 60; pts.push([s / ES + DELTA * Math.pow(s / Re, n), s]); }
        eY = Re / ES + DELTA; eM = pts[pts.length - 1][0];
      } else {
        const e0 = Re / ES, pl = kind === "stahl" ? 0.08 : 0.05;
        pts.push([e0, Re]);
        for (let i = 1; i <= 6; i++) pts.push([e0 + pl * i / 6, Re - (i % 2 ? 14 : 0)]);    /* zitterndes Fließ-Stück */
        for (let i = 1; i <= 30; i++) { const t = i / 30; pts.push([e0 + pl + L1 * t, Re + (Rm - Re) * (1 - (1 - t) * (1 - t))]); }
        eY = e0; eM = e0 + pl + L1;
      }
      for (let i = 1; i <= 16; i++) { const t = i / 16; pts.push([eM + N * t, Rm * (1 - 0.15 * t * t)]); }
      /* ε für eine Spannung s auf dem ansteigenden Ast (Arbeitspunkt) */
      const at = s => {
        if (s <= Re) return kind === "rp" ? s / ES + DELTA * Math.pow(s / Re, n) : s / ES;
        if (s >= Rm) return eM;
        if (kind === "rp") return s / ES + DELTA * Math.pow(s / Re, n);
        const q = (s - Re) / (Rm - Re), t = 1 - Math.sqrt(Math.max(0, 1 - q));
        return eY + (kind === "stahl" ? 0.08 : 0.05) + L1 * t;
      };
      return { pts, eY, eM, eB: eM + N, at };
    }

    /* ---------- Zeichnen: Kopf mit Prägung ---------- */
    function drawHead(r) {
      const cx = 122, cy = 128, R = 98;
      const hex = []; for (let i = 0; i < 6; i++) hex.push([cx + R * Math.cos(U.rad(60 * i)), cy + R * Math.sin(U.rad(60 * i))]);
      U.s("path", { d: P2(hex) + " Z", class: "body" }, g);
      U.s("circle", { cx, cy, r: R * 0.866 - 5, class: "thin" }, g);              /* Fase (abgeschrägte Kante) */
      /* Prägung: x (blau) · Punkt · y (grün), Breite geschätzt (Ziffer ≈ 0,5 em, Punkt ≈ 0,3 em) */
      const fz = 48, cw = 0.5 * fz, dw = 0.3 * fz, sx = String(r.x), sy = String(r.y);
      const wx = cw * sx.length, wy = cw * sy.length, left = cx - (wx + dw + wy) / 2;
      const st = "font-size:" + fz + "px;font-weight:700";
      text(left + wx, cy, sx, { c: "R", anchor: "end", style: st });
      text(left + wx + dw / 2, cy, ".", { c: "K", anchor: "middle", style: st });
      text(left + wx + dw, cy, sy, { c: "V", anchor: "start", style: st });
      text(cx, 238, "Der Punkt ist kein Komma!", { cls: "ts", c: "G" });
      /* Pfeile von den Ziffern zu den Rechenregeln */
      U.arrow(g, left + wx / 2, cy - 27, 242, 67, { c: "R", w: 2.2 });
      U.arrow(g, left + wx + dw + wy / 2, cy + 27, 242, 185, { c: "V", w: 2.2 });
      /* Rechenregeln rechts */
      const x0 = 250;
      rich(x0, 44, [["erste Zahl ", 0, "G"], ["x = " + r.x, 0, "R"]], { cls: "ts" });
      rich(x0, 67, ["× 100  →  ", ["R", "m", "R"], [" = " + sn(r.Rm) + " N/mm²", 0, "R"]], { fs: 17 });
      rich(x0, 89, ["Zugfestigkeit: Bei dieser Spannung reißt die Schraube."], { cls: "ts", c: "G" });
      rich(x0, 127, ["Verhältnis ", ["R", "e", "V"], " : ", ["R", "m", "R"], " = y : 10 = " + U.fs(r.ratio, 1) + " = " + (r.y * 10) + " %"], { cls: "ts", c: "G" });
      rich(x0, 162, [["zweite Zahl ", 0, "G"], ["y = " + r.y, 0, "V"]], { cls: "ts" });
      rich(x0, 185, ["× 10 × ", [String(r.x), 0, "R"], "  →  ", ["R", "e", "V"], [" = " + sn(r.Re) + " N/mm²", 0, "V"]], { fs: 17 });
      rich(x0, 207, r.rp ? ["Streckgrenze (genau: ", ["R", "p0,2"], "): Bis hier federt sie zurück."] : ["Streckgrenze: Bis hierhin federt die Schraube zurück."], { cls: "ts", c: "G" });
      U.s("line", { x1: 12, y1: 252, x2: W - 12, y2: 252, class: "grid" }, g);
    }

    /* ---------- Zeichnen: Spannungs-Dehnungs-Diagramm ---------- */
    function drawSE(r) {
      const O = [92, 512], Wd = 233, Hd = 220, SM = 1300;
      const X = e => O[0] + e * Wd, Y = s => O[1] - Math.min(s, SM) * Hd / SM;
      text(172, 272, "Spannungs-Dehnungs-Diagramm (schematisch)", { cls: "ts", c: "G" });
      for (let s = 200; s <= 1200; s += 200) U.s("line", { x1: O[0], y1: r1(Y(s)), x2: O[0] + Wd, y2: r1(Y(s)), class: "grid" }, g);
      /* elastischer Bereich unter R_e */
      U.s("rect", { x: O[0], y: r1(Y(r.Re)), width: Wd, height: r1(O[1] - Y(r.Re)), class: "fillV" }, g);
      text(O[0] + Wd - 4, O[1] - 9, "hier federt die Schraube zurück", { cls: "ts", c: "V", anchor: "end" });
      /* Achsen */
      U.arrow(g, O[0], O[1], O[0] + Wd + 12, O[1], { c: "G", w: 1.3, head: 9 });
      U.arrow(g, O[0], O[1], O[0], Y(SM) - 8, { c: "G", w: 1.3, head: 9 });
      rich(O[0] + 8, Y(SM) - 4, ["σ in N/mm²"], { cls: "ts", c: "G" });
      rich(O[0] + Wd + 10, O[1] + 15, ["Dehnung ε"], { cls: "ts", c: "G", anchor: "end" });
      text(O[0] - 7, O[1] + 4, "0", { cls: "ts", c: "G", anchor: "end" });
      /* Vergleichsstahl (grau gestrichelt) */
      let stahlLab = null;
      if (v.stahl && ST[v.stahl]) {
        const s = ST[v.stahl], cs = curve(s.Re, s.Rm, "stahl");
        U.s("path", { d: P2(cs.pts.map(p => [X(p[0]), Y(p[1])])), class: "help", style: "stroke-width:1.8" }, g);
        const e = cs.pts[cs.pts.length - 1];
        stahlLab = [X(e[0]) + 6, Y(e[1]) + 12];
        text(stahlLab[0], stahlLab[1], v.stahl, { cls: "ts", c: "G", anchor: "start" });
      }
      const ysig = v.useF && r.sigma > 0 ? Y(r.sigma) : null;     /* Höhe der roten σ_vorh-Linie (oder null) */
      /* Kurve der Schraube */
      const C = curve(r.Re, r.Rm, r.rp ? "rp" : "plateau");
      if (r.rp) {                                  /* 0,2-%-Parallele (im Bild stark vergrößert) */
        U.s("line", { x1: r1(X(DELTA)), y1: O[1], x2: r1(X(DELTA + r.Re / ES)), y2: r1(Y(r.Re)), class: "help" }, g);
        text(X(DELTA) + 3, O[1] + 13, "0,2 %", { cls: "ts", c: "G", anchor: "start" });
      }
      U.s("path", { d: P2(C.pts.map(p => [X(p[0]), Y(p[1])])), class: "ln", style: "stroke-width:2.6;stroke-linejoin:round" }, g);
      const end = C.pts[C.pts.length - 1], ex0 = X(end[0]), ey0 = Y(end[1]);
      stroke(P2([[ex0 - 5, ey0 - 5], [ex0 + 5, ey0 + 5]]) + " " + P2([[ex0 - 5, ey0 + 5], [ex0 + 5, ey0 - 5]]), "K", 2);
      /* läuft die rote σ-Linie mitten durch das Wort „Bruch“, rutscht es unter das Kreuz */
      const by = ysig != null && Math.abs(ysig - ey0) < 8 ? ey0 + 14 : ey0;
      text(ex0 + 9, by, "Bruch", { cls: "ts", c: "G", anchor: "start" });
      /* R_e und R_m: gestrichelt zur σ-Achse, Punkt auf der Kurve, Beschriftung links der Achse */
      const yE = Y(r.Re), yM = Y(r.Rm), xE = X(C.eY), xM = X(C.eM);
      stroke(P2([[O[0], yE], [xE, yE]]), "V", 1.6, "5 4");
      stroke(P2([[O[0], yM], [xM, yM]]), "R", 1.6, "5 4");
      dot(xE, yE, "V"); dot(xM, yM, "R");
      let lE = yE, lM = yM;
      if (lE - lM < 16) { const k = (16 - (lE - lM)) / 2; lE += k; lM -= k; }
      rich(O[0] - 5, lM, [["R", "m", "R"], [" = " + sn(r.Rm), 0, "R"]], { anchor: "end" });
      rich(O[0] - 5, lE, r.rp ? [["R", "p0,2", "V"], [" = " + sn(r.Re), 0, "V"]] : [["R", "e", "V"], [" = " + sn(r.Re), 0, "V"]], { anchor: "end" });
      /* vorhandene Spannung */
      if (ysig != null) {
        const ys = ysig, up = r.sigma > SM;
        stroke(P2([[O[0], ys], [O[0] + Wd, ys]]), "F", 1.8, "7 5");
        if (r.zustand !== "bruch") dot(X(C.at(r.sigma)), ys, "F", 5.5);
        /* Beschriftung über ODER unter der Linie — dort, wo sie „Bruch“, den Stahlnamen, den R_m-Punkt und
           „hier federt …“ nicht verdeckt. Über dem Diagramm (Titel, σ-Achse) und unter der x-Achse ist kein Platz. */
        const val = " = " + sn(r.sigma) + (up ? " ↑" : ""), xr = O[0] + Wd, xl = xr - (30 + 7 * val.length);
        const obst = [[ex0 + 9, ex0 + 45, by], [xM - 7, xM + 7, yM], [xr - 200, xr, O[1] - 9]];
        if (stahlLab) obst.push([stahlLab[0], stahlLab[0] + 36, stahlLab[1]]);
        const free = yy => (yy < Y(SM) - 2 || yy > O[1] - 24) ? -1
          : Math.min(99, ...obst.filter(o => o[1] > xl && o[0] < xr).map(o => Math.abs(o[2] - yy)));
        const yA = Math.min(ys - 10, O[1] - 24), yB = ys + 13;
        rich(xr, free(yB) > free(yA) ? yB : yA, [["σ", "vorh", "F"], [val, 0, "F"]], { anchor: "end" });
        /* zu groß fürs Bild: Linie klebt am oberen Rand, Beschriftung steht dann immer darunter (yB) */
        if (up) text(xr, yB + 14, "(oben aus dem Bild)", { cls: "ts", c: "F", anchor: "end" });
      }
    }

    /* ---------- Zeichnen: Balken der Kräfte ---------- */
    function drawBars(r) {
      const { x0, base, h } = BAR, Y = f => base - Math.min(f, topF) / topF * h;
      text(512, 272, "Kräfte für " + r.g + " · Klasse " + r.kl, { cls: "ts", c: "G" });
      if (v.useF) {
        const st = {
          elastisch: [["F ≤ ", ["F", "e", "V"], ": Die Schraube hält."], "V"],
          plastisch: [[["F", 0, "F"], " > ", ["F", "e", "V"], ": bleibend gedehnt!"], "U"],
          bruch: [[["F", 0, "F"], " ≥ ", ["F", "m", "R"], ": Die Schraube reißt!"], "F"],
          ohne: [["F = 0: keine Last"], "G"] }[r.zustand];
        rich(512, 290, st[0], { c: st[1], anchor: "middle" });
      }
      for (const f of [0, topF / 2, topF]) {
        U.s("line", { x1: x0, y1: r1(Y(f)), x2: 625, y2: r1(Y(f)), class: "grid" }, g);
        text(x0 - 5, Y(f), sn(f) + " kN", { cls: "ts", c: "G", anchor: "end" });
      }
      U.s("line", { x1: x0, y1: base, x2: 625, y2: base, class: "axis" }, g);
      U.s("line", { x1: x0, y1: base, x2: x0, y2: r1(Y(topF)), class: "axis" }, g);
      const list = [["F_e", r.FekN, "V", "Grenze"], ["F_m", r.FmkN, "R", "Bruch"]];
      if (v.useF) list.push(["F", r.F, "F", "Last"]);
      const xs = v.useF ? BAR.xs : [455, 550];
      /* Vergleichslinie F zuerst zeichnen: die Wert-Beschriftungen der Balken liegen dann darüber und bleiben lesbar */
      if (v.useF) stroke(P2([[x0, Y(r.F)], [625, Y(r.F)]]), "F", 1.5, "6 5");
      list.forEach(([nm, f, c, cap], i) => {
        const xc = xs[i], yt = Y(f), bw = 50;
        const gg = U.s("g", { class: "ar g" + c }, g);
        if (base - yt > 0.5) {
          U.s("rect", { x: xc - bw / 2, y: r1(yt), width: bw, height: r1(base - yt), class: "arh", "fill-opacity": 0.28 }, gg);
          U.s("rect", { x: xc - bw / 2, y: r1(yt), width: bw, height: r1(base - yt), class: "arl", "stroke-width": 2 }, gg);
        }
        text(xc, yt - (c === "F" ? 22 : 10), sn(f, 2) + " kN", { c });    /* über dem roten Balken sitzt noch der Griff */
        U.label(g, xc, base + 15, nm, { c });
        text(xc, base + 33, cap, { cls: "ts", c: "G" });
      });
      if (v.useF) {
        const yF = Y(r.F);
        hg.style.display = "";
        hHit.setAttribute("cx", xs[2]); hHit.setAttribute("cy", r1(yF)); hDot.setAttribute("cx", xs[2]); hDot.setAttribute("cy", r1(yF));
        hint.textContent = "Tipp: Ziehe den roten Balken F hoch oder runter.";
      } else {
        hg.style.display = "none";
        hint.textContent = "Tipp: Schalte unten „Betriebskraft F vergleichen“ ein.";
      }
    }

    /* ---------- Rechnung, die mitläuft ---------- */
    function steps(r) {
      const G = GW[v.g], x = r.x, y = r.y, Re = r.Re, Rm = r.Rm, AS = r.AS;
      const ASt = G.ASt.replace(",", "{,}"), rt = U.ts(r.ratio, 1), klT = String.raw`\text{${r.kl}}`;
      const st = [];
      st.push({ h: "Was ist gegeben? Was ist gesucht?", m: String.raw`\text{Festigkeitsklasse } ${klT},\qquad \text{Gewinde ${G.name}}` + (v.useF ? String.raw`,\qquad \cF{F} = ${U.ts(r.F)}\,\text{kN}` : ""),
        t: String.raw`Auf dem Schraubenkopf steht <b>${r.kl}</b>. Gesucht sind die <b>Zugfestigkeit</b> \(\cR{R_m}\) (hier reißt der Werkstoff),
          die <b>Streckgrenze</b> \(\cV{R_e}\) (bis hier federt er zurück) und die Kräfte \(\cV{F_e}\) und \(\cR{F_m}\), die eine Schraube ${G.name} aushält.` });
      st.push({ h: "Zahlen ablesen — der Punkt ist kein Komma", m: String.raw`${klT}\quad\Longrightarrow\quad \cR{x} = ${x}\;\;(\text{erste Zahl}),\qquad \cV{y} = ${y}\;\;(\text{zweite Zahl})`,
        t: String.raw`„${r.kl}“ ist <b>keine</b> Kommazahl. Der Punkt <b>trennt</b> nur zwei Zahlen, die verschiedene Dinge bedeuten:
          Die <b>erste Zahl</b> \(\cR{x}\) gehört zur Zugfestigkeit, die <b>zweite Zahl</b> \(\cV{y}\) sagt, wie viele <b>Zehntel</b> davon die Streckgrenze ist
          (hier \(\cV{y} = ${y}\), also ${y} Zehntel \(= ${y * 10}\,\%\) — <b>nicht</b> ${y} %).` +
          (x >= 10 ? String.raw` Achtung: Hier ist die erste Zahl <b>zweistellig</b> (${x}) — alles vor dem Punkt gehört dazu.` : "") });
      st.push({ h: "Zugfestigkeit: erste Zahl mal 100", m: String.raw`\cR{R_m} = \cR{x}\cdot 100${NM} = ${x}\cdot 100${NM} = \underline{\underline{${tn(Rm)}${NM}}}`,
        t: String.raw`Die <b>Zugfestigkeit</b> \(\cR{R_m}\) ist die größte Spannung, die der Werkstoff aushält (der höchste Punkt der Kurve im Diagramm).
          Wird sie erreicht, reißt die Schraube. Die Einheit N/mm² heißt: So viele Newton trägt <b>jeder einzelne Quadratmillimeter</b> des Querschnitts —
          hier ${sn(Rm)} N, das ist etwa die Gewichtskraft von ${sn(Rm / 9.81, 0)} kg.` });
      st.push({ h: "Streckgrenze: erste Zahl mal zweite Zahl mal 10", m: [
          String.raw`\cV{R_e} = \cR{x}\cdot\cV{y}\cdot 10${NM} = ${x}\cdot ${y}\cdot 10${NM} = ${x * y}\cdot 10${NM} = \underline{\underline{${tn(Re)}${NM}}}`]
          .concat(r.rp ? [String.raw`\text{genau genommen heißt dieser Wert hier } R_{p0{,}2} = ${tn(Re)}${NM}`] : []),
        t: String.raw`Rechne von links nach rechts: erst \(${x}\cdot ${y} = ${x * y}\), dann mal 10.
          Die <b>Streckgrenze</b> \(\cV{R_e}\): Bis zu dieser Spannung dehnt sich die Schraube nur <b>elastisch</b> — nimmt man die Last weg,
          federt sie in ihre alte Länge zurück (wie ein Gummiband). Darüber wird sie <b>plastisch</b>, also <b>bleibend</b> länger:
          Sie ist dann kaputt, auch wenn sie noch nicht gerissen ist.` +
          (r.rp ? String.raw` Ab 8.8 hat die Kurve keinen deutlichen Knick. Als Grenze nimmt man darum die Spannung, bei der nach dem Entlasten
          0,2 % bleibende Dehnung übrig bleiben: die <b>0,2-%-Dehngrenze</b> \(R_{p0{,}2}\) (im Diagramm die gestrichelte Parallele).
          Gerechnet wird genau gleich (<a href="#/thema/festigkeit/fk-rp02">mehr dazu</a>).` : "") });
      st.push({ h: "Was die zweite Zahl bedeutet: das Verhältnis", m: [
          String.raw`\frac{\cV{R_e}}{\cR{R_m}} = \frac{${tn(Re)}${NM}}{${tn(Rm)}${NM}} = ${rt}\qquad\text{und}\qquad \frac{\cV{y}}{10} = \frac{${y}}{10} = ${rt}\;\checkmark`,
          String.raw`${rt} = ${y * 10}\,\%\qquad\Longrightarrow\qquad \cV{R_e} = ${rt}\cdot\cR{R_m} = ${rt}\cdot ${tn(Rm)}${NM} = ${tn(Re)}${NM}`],
        t: String.raw`Die zweite Zahl geteilt durch 10 ist der <b>Anteil</b> von \(\cV{R_e}\) an \(\cR{R_m}\): Schon bei ${y * 10} % der Zugfestigkeit
          beginnt die Schraube, sich bleibend zu dehnen. Darum kann man \(\cV{R_e}\) auch über dieses Verhältnis ausrechnen — es kommt dasselbe heraus.
          Im Bruch kürzen sich die Einheiten N/mm² weg; ein Verhältnis hat keine Einheit.` });
      const Avoll = Math.PI * G.d * G.d / 4;
      st.push({ h: String.raw`Spannungsquerschnitt \(A_S\) aus der Tabelle`, m: [
          String.raw`\text{${G.name}}:\qquad A_S = ${ASt}\,\text{mm}^2\qquad(\text{Gewindetabelle, DIN 13})`,
          String.raw`\text{zum Vergleich, voller Kreis: } A = \frac{\pi\cdot d^2}{4} = \frac{\pi\cdot (${G.d}\,\text{mm})^2}{4} \approx ${U.t(Avoll)}\,\text{mm}^2`],
        t: String.raw`Die Kraft verteilt sich auf die Querschnittsfläche der Schraube. Im Gewinde ist die Schraube aber dünner, weil die Gewinderillen
          hineingeschnitten sind — und genau dort reißt sie. Darum rechnet man <b>nicht</b> mit dem vollen Kreis (\(d = ${G.d}\) mm), sondern mit dem
          <b>Spannungsquerschnitt</b> \(A_S\) aus der Tabelle. Hier ist \(A_S\) nur etwa ${sn(AS / Avoll * 100, 0)} % des vollen Kreises
          (<a href="#/thema/festigkeit/fk-as">mehr dazu</a>).` });
      st.push({ h: String.raw`Kraft an der Streckgrenze \(F_e\)`, m: [
          String.raw`\sigma = \frac{F}{A}\qquad\Big|\cdot A`,
          String.raw`\sigma\cdot A = F\qquad\Big|\;\text{Seiten tauschen}`,
          String.raw`F = \sigma\cdot A`,
          String.raw`\cV{F_e} = \cV{R_e}\cdot A_S = ${tn(Re)}${NM}\cdot ${ASt}\,\text{mm}^2 = \underline{\underline{${tn(r.Fe)}\,\text{N}}}`],
        t: String.raw`Spannung = Kraft durch Fläche. Wir wollen die <b>Kraft</b>, also stellen wir um: beide Seiten mal \(A\) — rechts kürzt sich \(A\) weg
          (\(\frac{F}{A}\cdot A = F\)). Dann tauschen wir die Seiten, damit die gesuchte Kraft links steht.
          Für \(\sigma\) setzen wir die Grenzspannung \(\cV{R_e}\) ein, für \(A\) den Spannungsquerschnitt \(A_S\).
          Einheiten: \(\tfrac{\text{N}}{\text{mm}^2}\cdot\text{mm}^2 = \text{N}\), die mm² kürzen sich weg.
          \(\cV{F_e}\) ist die größte Kraft, bei der die Schraube noch zurückfedert.` });
      st.push({ h: String.raw`Kraft beim Reißen \(F_m\)`, m: String.raw`\cR{F_m} = \cR{R_m}\cdot A_S = ${tn(Rm)}${NM}\cdot ${ASt}\,\text{mm}^2 = \underline{\underline{${tn(r.Fm)}\,\text{N}}}`,
        t: String.raw`Gleiche Rechnung, nur mit der Zugfestigkeit \(\cR{R_m}\) statt \(\cV{R_e}\). Bei dieser Kraft reißt die Schraube.` });
      st.push({ h: "Umrechnen in Kilonewton", m: [
          String.raw`\cV{F_e} = ${tn(r.Fe)}\,\text{N} = \frac{${tn(r.Fe)}}{1000}\,\text{kN} = ${tn(r.FekN, 4)}\,\text{kN}`,
          String.raw`\cR{F_m} = ${tn(r.Fm)}\,\text{N} = \frac{${tn(r.Fm)}}{1000}\,\text{kN} = ${tn(r.FmkN, 4)}\,\text{kN}`],
        t: String.raw`\(1\,\text{kN}\) (Kilonewton) \(= 1000\,\text{N}\). Von N nach kN teilt man darum durch 1000 — das Komma rutscht drei Stellen nach links.` });

      if (v.useF) {
        if (!(r.F > 0)) {
          st.push({ h: "Ohne Last", k: "info", m: String.raw`\cF{F} = 0\quad\Longrightarrow\quad \cF{\sigma_{\text{vorh}}} = \frac{0\,\text{N}}{${ASt}\,\text{mm}^2} = 0${NM}`,
            t: String.raw`Es zieht nichts an der Schraube, also gibt es auch keine Spannung. Eine Sicherheitszahl \(\nu = \cV{R_e} : \cF{\sigma_{\text{vorh}}}\)
              kann man hier <b>nicht</b> ausrechnen — man müsste durch 0 teilen. Stell eine Kraft größer als 0 ein.` });
        } else {
          const s = r.sigma, nu = r.nu;
          st.push({ h: "Betriebskraft: Welche Spannung entsteht wirklich?", m: [
              String.raw`\cF{F} = ${U.ts(r.F)}\,\text{kN} = ${U.ts(r.F)}\cdot 1000\,\text{N} = ${tn(r.FN)}\,\text{N}`,
              String.raw`\cF{\sigma_{\text{vorh}}} = \frac{\cF{F}}{A_S} = \frac{${tn(r.FN)}\,\text{N}}{${ASt}\,\text{mm}^2} ${eq(s, 2)} ${tn(s)}${NM}`],
            t: String.raw`Zuerst kN in N umrechnen (mal 1000), weil \(A_S\) in mm² gegeben ist und wir eine Spannung in N/mm² haben wollen.
              \(\cF{\sigma_{\text{vorh}}}\) („vorhanden“) ist die Spannung, die die Last \(\cF{F}\) in der Schraube wirklich erzeugt.` });
          if (r.zustand === "elastisch") {
            st.push({ h: "Vergleich: Hält die Schraube?", m: [
                String.raw`\cF{\sigma_{\text{vorh}}} = ${tn(s)}${NM} \;\le\; \cV{R_e} = ${tn(Re)}${NM}`,
                String.raw`\text{genauso mit Kräften:}\quad \cF{F} = ${U.ts(r.F)}\,\text{kN} \;\le\; \cV{F_e} = ${tn(r.FekN, 4)}\,\text{kN}`],
              t: String.raw`Die Spannung bleibt unter der Streckgrenze: Die Schraube dehnt sich nur <b>elastisch</b> und federt nach dem Entlasten zurück. Sie hält. ✓` });
          } else if (r.zustand === "plastisch") {
            st.push({ h: "Vergleich: Hält die Schraube?", k: "warn", m: [
                String.raw`\cV{R_e} = ${tn(Re)}${NM} \; < \; \cF{\sigma_{\text{vorh}}} = ${tn(s)}${NM} \; < \; \cR{R_m} = ${tn(Rm)}${NM}`],
              t: String.raw`Die Spannung liegt <b>über der Streckgrenze</b>: Die Schraube wird <b>bleibend</b> länger. Sie reißt zwar noch nicht,
                ist danach aber unbrauchbar und muss ausgetauscht werden. Abhilfe: eine dickere Schraube (größeres \(A_S\)) oder eine höhere Festigkeitsklasse.` });
          } else {
            st.push({ h: "Vergleich: Hält die Schraube?", k: "warn", m: [
                String.raw`\cF{\sigma_{\text{vorh}}} = ${tn(s)}${NM} \;\ge\; \cR{R_m} = ${tn(Rm)}${NM}`],
              t: String.raw`Die Spannung erreicht die Zugfestigkeit: <b>Die Schraube reißt!</b> Die Last \(\cF{F} = ${U.ts(r.F)}\,\text{kN}\) ist mindestens so groß wie
                \(\cR{F_m} = ${tn(r.FmkN, 4)}\,\text{kN}\). Hier hilft nur eine deutlich dickere Schraube oder eine höhere Festigkeitsklasse.` });
          }
          st.push({ h: String.raw`Sicherheitszahl \(\nu\) (Hinweis)`, k: nu < 1 ? "warn" : undefined, m: [
              String.raw`\nu = \frac{\cV{R_e}}{\cF{\sigma_{\text{vorh}}}} = \frac{${tn(Re)}${NM}}{${tn(s)}${NM}} ${eq(nu, 2)} ${U.t(nu)}`,
              String.raw`\text{genauso:}\quad \nu = \frac{\cV{F_e}}{\cF{F}} = \frac{${tn(r.FekN, 4)}\,\text{kN}}{${U.ts(r.F)}\,\text{kN}} ${eq(nu, 2)} ${U.t(nu)}`],
            t: String.raw`Die <b>Sicherheitszahl</b> \(\nu\) (griechisch „nü“) sagt, wievielmal so groß die Spannung noch werden dürfte, bis die Schraube
              sich bleibend dehnt. Weil \(\cV{R_e}\) und \(\cF{\sigma_{\text{vorh}}}\) zur selben Fläche \(A_S\) gehören, kann man genauso gut
              \(\cV{F_e}\) durch \(\cF{F}\) teilen. Bei ruhender Last verlangt man oft etwa \(\nu = 1{,}5\) bis \(3\)
              (<a href="#/thema/sicherheit/si-definition">Thema 10: Sicherheitszahl</a>). ` +
              (nu < 1 ? String.raw`Hier ist \(\nu\) <b>kleiner als 1</b>: Die Schraube ist überlastet.`
                : nu < 1.5 ? String.raw`Hier ist \(\nu \approx ${U.t(nu)}\): Die Schraube hält, aber die Reserve ist <b>knapp</b>.`
                : String.raw`Hier ist \(\nu \approx ${U.t(nu)}\): Die Schraube hat genug Reserve.`) });
        }
      }

      st.push({ h: "Probe", k: "res", m: [
          String.raw`\frac{\cV{F_e}}{A_S} = \frac{${tn(r.Fe)}\,\text{N}}{${ASt}\,\text{mm}^2} = ${tn(r.Fe / AS)}${NM} = \cV{R_e}\;\checkmark`,
          String.raw`\frac{\cV{F_e}}{\cR{F_m}} = \frac{${tn(r.Fe)}\,\text{N}}{${tn(r.Fm)}\,\text{N}} = ${U.ts(r.Fe / r.Fm, 2)} = \frac{\cV{y}}{10}\;\checkmark`],
        t: String.raw`Rückwärts gerechnet (Kraft durch Fläche) kommt wieder \(\cV{R_e}\) heraus. Und \(\cV{F_e} : \cR{F_m}\) ist dasselbe Verhältnis
          wie \(\cV{R_e} : \cR{R_m}\), weil beide Kräfte mit derselben Fläche \(A_S\) gerechnet wurden.` });
      const mkg = r.Fe / 9.81;
      st.push({ h: "Was heißt das im Alltag?", k: "info", m: String.raw`m = \frac{\cV{F_e}}{g} = \frac{${tn(r.Fe)}\,\text{N}}{9{,}81\,\frac{\text{N}}{\text{kg}}} \approx ${tn(mkg, 0)}\,\text{kg}`,
        t: String.raw`\(\cV{F_e}\) ist so groß wie die Gewichtskraft einer Masse von etwa ` + (mkg >= 1000 ? sn(mkg / 1000, 1) + " t (1 t = 1000 kg)" : sn(mkg, 0) + " kg") +
          String.raw`. So viel könnte man an eine einzige Schraube ${G.name} · ${r.kl} hängen, bevor sie sich bleibend dehnt — ganz ohne Sicherheit gerechnet!` });
      if (v.stahl && ST[v.stahl]) {
        const s = ST[v.stahl], q = Re / s.Re;
        st.push({ h: "Vergleich mit Baustahl " + v.stahl, k: "info", m: [
            String.raw`\text{${v.stahl}}:\quad R_e = ${s.Re}${NM},\qquad R_m = ${s.Rm}${NM}`,
            String.raw`\frac{\cV{R_e}}{R_{e,\text{${v.stahl}}}} = \frac{${tn(Re)}${NM}}{${s.Re}${NM}} ${eq(q, 2)} ${U.t(q)}`],
          t: String.raw`Bei Baustählen steht die (Mindest-)Streckgrenze direkt im Namen: ${v.stahl} hat \(R_e = ${s.Re}\) N/mm² (graue, gestrichelte Kurve im Diagramm). ` +
            (Math.abs(q - 1) < 0.05 ? String.raw`Die Schraube ${r.kl} ist also <b>fast genau so fest</b> wie ${v.stahl}.`
              : q > 1 ? String.raw`Die Schraube ${r.kl} hält bis zur Streckgrenze also etwa <b>${U.fs(q, 2)}-mal</b> so viel wie ein gleich dicker Stab aus ${v.stahl}.`
              : String.raw`Die Schraube ${r.kl} hat also eine <b>kleinere</b> Streckgrenze als ${v.stahl} (nur das ${U.fs(q, 2)}-Fache).`) });
      }
      return st;
    }

    function upd() {
      const r = T.compute(v);
      svg.removeChild(g); g = U.s("g", {}); svg.insertBefore(g, hg);   /* Zeichnung immer UNTER den Griff */
      drawHead(r); drawSE(r); drawBars(r);
      const out = [
        { l: String.raw`Zugfestigkeit \(\cR{R_m}\)`, v: sn(r.Rm) + " N/mm²", c: "R" },
        { l: String.raw`Streckgrenze \(\cV{R_e}\)`, v: sn(r.Re) + " N/mm²", c: "V" },
        { l: String.raw`Querschnitt \(A_S\)`, v: GW[v.g].ASt + " mm²", c: "K" },
        { l: String.raw`Grenzkraft \(\cV{F_e}\)`, v: sn(r.FekN, 3) + " kN", c: "V" },
        { l: String.raw`Bruchkraft \(\cR{F_m}\)`, v: sn(r.FmkN, 3) + " kN", c: "R" }];
      if (v.useF) {
        out.push({ l: String.raw`Spannung \(\cF{\sigma_{\text{vorh}}}\)`, v: sn(r.sigma) + " N/mm²", c: "F" });
        out.push({ l: String.raw`Sicherheit \(\nu\)`, v: r.F > 0 ? U.f(r.nu) : "—", c: "K" });
      }
      ctx.showOut(out);
      U.steps(ctx.form, steps(r));
    }
    buildF();
  }
};
