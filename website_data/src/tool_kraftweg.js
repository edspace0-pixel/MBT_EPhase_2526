/* =====================================================================
   WERKZEUG „Kraft × Weg“ (Thema 7) — die goldene Regel der Mechanik: F₁·s₁ = F₂·s₂
   Modi:  hebel        Last F₂, Hebelarme l₁ (Hand) und l₂ (Last), Drehwinkel φ → Bögen s = l·φ_rad, F₁ = F₂·l₂/(η·l₁)
          ebene        Gewichtskraft F_G, Höhe h, Rampenlänge l → F = F_G·h/(η·l), Wege l und h
          flaschenzug  F_G, n tragende Stränge, Hubhöhe h → F = F_G/(η·n), Seilweg s = n·h
          schraube     Steigung P (mm), Hebelarm r (mm), Handkraft F_H, η → F_S = η·F_H·2π·r/P (pro Umdrehung: Hand 2π·r, Last P)
   Grafik: oben die Maschine (Griffe zum Ziehen), unten das Kraft-Weg-Diagramm mit zwei Rechtecken (Fläche = Arbeit):
           links die Hand (W_zu), rechts die Last (W_nutz = η·W_zu). Bei Reibung ist der obere Streifen des Hand-Rechtecks
           schraffiert = Verlust. Wird das Wegverhältnis größer als 8 : 1, wird das Bild gestaucht (Bruchzeichen + Hinweis).
   Farben: \cF{} gegebene Kraft (Last; bei der Schraube die Handkraft), \cU{} gesuchte Kraft.
   ===================================================================== */
TOOL.kraftweg = {
  key: "kraftweg", thema: "kraftweg",
  title: "Kraft × Weg",
  teaser: "Die goldene Regel zum Anfassen: Hebel, schiefe Ebene, Flaschenzug und Schraube — zwei Rechtecke mit gleicher Fläche zeigen, was du an Kraft sparst und an Weg bezahlst.",
  intro: String.raw`Mit einer Maschine kannst du <b>Kraft sparen</b> — aber nie <b>Arbeit</b>. Was du an Kraft weniger brauchst,
    musst du an Weg mehr gehen. Das ist die <b>goldene Regel der Mechanik</b>: \(F_1\cdot s_1 = F_2\cdot s_2\).
    Oben siehst du die Maschine, unten das <b>Kraft-Weg-Diagramm</b>: Jedes Rechteck ist Kraft mal Weg, seine <b>Fläche</b> ist die Arbeit.
    Mit Reibung (\(\eta < 1\)) kommt an der Last nur der Anteil \(\eta\) an — der Rest (schraffiert) wird zu Wärme.
    Rechts läuft die ganze Rechnung mit deinen Zahlen mit, mit jeder Umformung und allen Einheiten.`,
  howto: String.raw`<ul>
    <li><b>Maschine:</b> Wähle Hebel, schiefe Ebene, Flaschenzug oder Schraube. Die Beispiel-Knöpfe oben laden fertige Aufgaben.</li>
    <li><b>Ziehen:</b> Beim Hebel kannst du das gedrehte Hebelende (Drehwinkel \(\varphi\)) und den Drehpunkt verschieben,
      bei der schiefen Ebene die Spitze der Rampe, bei der Schraube den Griff der Kurbel (Hebelarm \(r\)).</li>
    <li><b>Wirkungsgrad \(\eta\):</b> Steht der Regler auf 1, gibt es keine Reibung. Schieb ihn nach links: Im Diagramm wird ein
      Streifen schraffiert — das ist die Arbeit, die als Wärme verloren geht (Thema 5).</li>
    <li><b>Beobachte:</b> Die Rechtecke werden flach und lang oder hoch und schmal — ihre <b>Fläche</b> bleibt (ohne Reibung) gleich groß.
      Kraft gespart heißt immer: Weg bezahlt.</li></ul>`,
  presets: [
    { id: "hebel", label: "Hebel (Last 600 N)", v: { mode: "hebel", F2: 600, l1: 1.5, l2: 0.3, phi: 20, eta: 1 } },
    { id: "ebene", label: "Schiefe Ebene", v: { mode: "ebene", FG: 1000, h: 1, l: 4, eta: 1 } },
    { id: "flaschenzug", label: "Flaschenzug (4 Stränge)", v: { mode: "flaschenzug", FGz: 1200, n: 4, hz: 2, eta: 1 } },
    { id: "winde", label: "Schraubenwinde Tr 24×5", v: { mode: "schraube", P: 5, r: 300, FH: 100, eta: 0.3 } },
    { id: "schraube", label: "Schraube M12 anziehen", v: { mode: "schraube", P: 1.75, r: 150, FH: 100, eta: 0.15 } }
  ],
  compute(v) {
    const eta = v.eta == null ? 1 : v.eta;
    if (v.mode === "ebene") {
      const ok = v.l > 0 && v.h > 0 && v.h <= v.l + 1e-9;
      const s1 = v.l, s2 = v.h, W2 = v.FG * v.h;
      const F1id = ok ? v.FG * v.h / v.l : NaN, F1 = F1id / eta, W1 = F1 * s1;
      return { ok, eta, s1, s2, F1id, F1, F: F1, F2: v.FG, W1, W2, W: W1, WV: W1 - W2, k: s1 / s2,
        alpha: ok ? U.deg(Math.asin(Math.min(1, v.h / v.l))) : NaN };
    }
    if (v.mode === "flaschenzug") {
      const n = Math.max(1, Math.round(v.n)), s2 = v.hz, s1 = n * v.hz, W2 = v.FGz * v.hz;
      const F1id = v.FGz / n, F1 = F1id / eta, W1 = F1 * s1;
      return { ok: v.hz > 0, eta, n, s1, s2, s: s1, F1id, F1, F: F1, F2: v.FGz, W1, W2, W: W1, WV: W1 - W2, k: n };
    }
    if (v.mode === "schraube") {
      const s1mm = 2 * Math.PI * v.r, s2mm = v.P, s1 = s1mm / 1000, s2 = s2mm / 1000;
      const W1 = v.FH * s1, FSideal = v.FH * s1mm / s2mm, FS = eta * FSideal, W2 = FS * s2;
      return { ok: v.P > 0 && v.r > 0, eta, s1mm, s2mm, s1, s2, F1: v.FH, F2: FS, FS, FSideal, W1, W2, W: W1, WV: W1 - W2, k: s1mm / s2mm };
    }
    /* Hebel: beide Kräfte wirken quer zum Hebel, die Enden laufen auf Bögen s = l·φ (φ im Bogenmaß) */
    const ph = U.rad(v.phi), s1 = v.l1 * ph, s2 = v.l2 * ph, W2 = v.F2 * s2;
    const F1id = v.F2 * v.l2 / v.l1, F1 = F1id / eta, W1 = F1 * s1;
    return { ok: v.l1 > 0 && v.l2 > 0 && v.phi > 0, eta, ph, s1, s2, F1id, F1, F2: v.F2, W1, W2, W: W1, WV: W1 - W2, k: v.l1 / v.l2 };
  },
  /* Sollwerte unabhängig mit Python nachgerechnet */
  tests: [
    { preset: "hebel", expect: { F1: 120, s1: 0.5235988, s2: 0.1047198, W1: 62.8318531, W2: 62.8318531, WV: 0 }, tol: 1e-6 },
    { preset: "hebel", v: { eta: 0.8 }, expect: { F1: 150, W1: 78.5398163, WV: 15.7079633 }, tol: 1e-6 },
    { preset: "ebene", expect: { F: 250, W: 1000, W2: 1000, alpha: 14.4775122 }, tol: 1e-6 },
    { preset: "flaschenzug", expect: { F: 300, s: 8, W: 2400, W2: 2400 }, tol: 1e-6 },
    { preset: "flaschenzug", v: { eta: 0.8 }, expect: { F: 375, W: 3000, WV: 600 }, tol: 1e-6 },
    { preset: "winde", expect: { FSideal: 37699.1118431, FS: 11309.7335529, W: 188.4955592, W2: 56.5486678, WV: 131.9468915 }, tol: 1e-6 },
    { preset: "schraube", expect: { FSideal: 53855.8740615, FS: 8078.3811092, W: 94.2477796, W2: 14.1371669, WV: 80.1106127 }, tol: 1e-6 },
    /* eigene Werte des Prüfers (Python: F₁ = F₂·l₂/(η·l₁), s = l·φ_rad; F = F_G·h/(η·l); F = F_G/(η·n); F_S = η·F_H·2πr/P) */
    { preset: "hebel", v: { F2: 850, l1: 0.8, l2: 1.2, phi: 35, eta: 0.9 }, expect: { F1: 1416.6666667, s1: 0.4886922, s2: 0.7330383, W1: 692.3139366, W2: 623.0825430, WV: 69.2313937 }, tol: 1e-6 },
    { preset: "ebene", v: { FG: 2300, h: 1.5, l: 6.2, eta: 0.7 }, expect: { F: 794.9308756, W: 4928.5714286, W2: 3450, WV: 1478.5714286, alpha: 14.0008024 }, tol: 1e-6 },
    { preset: "flaschenzug", v: { FGz: 900, n: 3, hz: 1.5, eta: 0.25 }, expect: { F: 1200, s: 4.5, W: 5400, W2: 1350, WV: 4050 }, tol: 1e-6 },
    { preset: "schraube", v: { P: 3, r: 200, FH: 150, eta: 0.4 }, expect: { FSideal: 62831.8530718, FS: 25132.7412287, W: 188.4955592, W2: 75.3982237, WV: 113.0973355 }, tol: 1e-6 }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    const W = 640, Hh = 654, YD = 322;                 /* YD = Trennlinie: oben Maschine, unten Diagramm; unten Platz für die Hinweiszeile */
    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Skizze der Maschine mit Kräften und Wegen, darunter das Kraft-Weg-Diagramm mit den Arbeits-Rechtecken" }, ctx.viz);
    const hint = U.el("div", { class: "vhint" }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    /* bleibende Gruppe für die Zieh-Griffe (wird nie neu angelegt, sonst reißt das Ziehen beim Neuzeichnen ab) */
    const hg = U.s("g", {}, svg);
    function mkGrip() {
      const grp = U.s("g", { class: "gK" }, hg);
      const hit = U.s("circle", { r: 22, class: "hit" }, grp), dot = U.s("circle", { r: 8, class: "handle" }, grp);
      grp.style.display = "none";
      return {
        grp,
        show(x, y, c) { grp.setAttribute("class", "g" + c); [hit, dot].forEach(e => { e.setAttribute("cx", x); e.setAttribute("cy", y); }); grp.style.display = ""; },
        hide() { grp.style.display = "none"; }
      };
    }
    const G1 = mkGrip(), G2 = mkGrip();
    let geo = {}, pivotDrag = false, ctl = {};

    /* ---------- Zahlen: automatisch sinnvolle Stellen, Tausender mit kleinem Abstand ---------- */
    const dA = x => { const a = Math.abs(x); if (!(a > 0) || !isFinite(a)) return 0; if (a >= 1000) return 1; if (a >= 10) return 2; if (a >= 1) return 3; return Math.min(8, Math.max(4, Math.ceil(-Math.log10(a)) + 3)); };
    const grp3 = (s, sep, dec) => {
      const neg = s[0] === "-", t = neg ? s.slice(1) : s, k = t.indexOf(","), ip = k < 0 ? t : t.slice(0, k), fp = k < 0 ? null : t.slice(k + 1);
      return (neg ? "-" : "") + (ip.length > 3 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : ip) + (fp != null ? dec + fp : "");
    };
    const nx = (x, d) => (isFinite(x) ? grp3(U.fs(x, d == null ? dA(x) : d), " ", ",") : "—");     /* Text / SVG */
    const nt = (x, d) => (isFinite(x) ? grp3(U.fs(x, d == null ? dA(x) : d), "\\,", "{,}") : "\\text{—}"); /* TeX */

    /* Beschriftung, die nicht aus dem Bild ragt (Breite grob geschätzt) */
    function tl(x, y, txt, c, anchor, val) {
      const wpx = String(txt).replace(/_/g, "").length * (val === false ? 8 : 7.2);
      let a = anchor || "middle";
      const x0 = a === "start" ? x : a === "end" ? x - wpx : x - wpx / 2;
      if (x0 < 6) { a = "start"; x = 6; } else if (x0 + wpx > W - 6) { a = "end"; x = W - 6; }
      return U.label(g, x, y, txt, { c, v: val !== false, anchor: a });
    }
    /* Kreisbogen-Pfeil (Bildschirm-Winkel: 0° = rechts, im Uhrzeigersinn wachsend) */
    function arcArrow(cx, cy, R, a0, a1, c) {
      const P = a => [cx + R * Math.cos(U.rad(a)), cy + R * Math.sin(U.rad(a))];
      const [x0, y0] = P(a0), [x1, y1] = P(a1), d = a1 - a0;
      const grp = U.s("g", { class: "ar g" + c + " dash" }, g);
      const len = Math.abs(U.rad(d)) * R;
      if (len < 3) return grp;
      U.s("path", { d: "M" + x0 + "," + y0 + " A" + R + "," + R + " 0 " + (Math.abs(d) > 180 ? 1 : 0) + " " + (d > 0 ? 1 : 0) + " " + x1 + "," + y1, class: "arl", "stroke-width": 2.2 }, grp);
      const t = U.rad(a1), sg = d > 0 ? 1 : -1, tx = -Math.sin(t) * sg, ty = Math.cos(t) * sg, hl = Math.min(11, len * 0.6), hw = hl * 0.45;
      const bx = x1 - tx * hl, by = y1 - ty * hl;
      U.s("polygon", { points: x1 + "," + y1 + " " + (bx - ty * hw) + "," + (by + tx * hw) + " " + (bx + ty * hw) + "," + (by - tx * hw), class: "arh" }, grp);
      return grp;
    }

    /* ---------- Zieh-Griffe ---------- */
    const RPX0 = 36, RPX1 = 118;                      /* Kurbelradius im Bild (nicht maßstäblich, Wurzel-Skala) */
    const pxFromR = r => RPX0 + (RPX1 - RPX0) * Math.sqrt(Math.max(0, (r - 10) / 990));
    const rFromPx = p => 10 + 990 * Math.pow((p - RPX0) / (RPX1 - RPX0), 2);
    U.drag(svg, G1.grp, (x, y) => {
      if (v.mode === "hebel" && geo.hebel) {
        const q = geo.hebel, a = Math.atan2(y - q.py, x - q.px) * 180 / Math.PI;
        v.phi = Math.round(Math.min(45, Math.max(1, a))); ctl.phi.set(v.phi);
      } else if (v.mode === "ebene" && geo.ebene) {
        const q = geo.ebene, a = Math.min(Math.PI / 2, Math.max(0.002, Math.atan2(q.Ay - y, x - q.Ax)));
        v.h = Math.min(v.l, 10, Math.max(0.1, Math.round(v.l * Math.sin(a) * 20) / 20)); ctl.h.set(v.h);   /* 10 m = Reglergrenze */
      } else if (v.mode === "schraube" && geo.schraube) {
        const q = geo.schraube, rp = Math.min(RPX1, Math.max(RPX0, Math.hypot(x - q.cx, y - q.cy)));
        v.r = Math.min(1000, Math.max(10, Math.round(rFromPx(rp) / 5) * 5)); ctl.r.set(v.r);
      } else return;
      upd();
    });
    U.drag(svg, G2.grp, x => {
      if (v.mode !== "hebel" || !geo.hebel) return;
      pivotDrag = true;
      const q = geo.hebel, L = Math.round((v.l1 + v.l2) * 100) / 100;
      const lo = Math.max(0.05, L - 3), hi = Math.min(3, L - 0.05);
      const l2 = Math.min(hi, Math.max(lo, Math.round((x - q.xL) / q.sc * 20) / 20));
      v.l2 = Math.round(l2 * 100) / 100; v.l1 = Math.round((L - v.l2) * 100) / 100;
      ctl.l1.set(v.l1); ctl.l2.set(v.l2); upd();
    }, () => { pivotDrag = false; upd(); });

    /* ---------- Regler ---------- */
    const DEF = {
      hebel: { F2: 600, l1: 1.5, l2: 0.3, phi: 20, eta: 1 }, ebene: { FG: 1000, h: 1, l: 4, eta: 1 },
      flaschenzug: { FGz: 1200, n: 4, hz: 2, eta: 1 }, schraube: { P: 5, r: 300, FH: 100, eta: 0.3 }
    };
    if (!DEF[v.mode]) v.mode = "hebel";
    const etaMem = {};                                /* jeder Modus merkt sich seinen eigenen Wirkungsgrad */
    U.seg(ctx.ctl, { label: "Maschine", value: v.mode, options: [["hebel", "Hebel"], ["ebene", "Schiefe Ebene"], ["flaschenzug", "Flaschenzug"], ["schraube", "Schraube"]],
      on: m => { etaMem[v.mode] = v.eta; v.mode = m; v.eta = etaMem[m] != null ? etaMem[m] : DEF[m].eta; build(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);
    function sl(key, label, min, max, step, unit, d, round) {
      ctl[key] = U.slider(box, { label, min, max, step, value: v[key], unit, d, on: x => { v[key] = round ? Math.round(x) : x; upd(); } });
    }
    function build() {
      U.clear(box); ctl = {}; geo = {};
      const d = DEF[v.mode];
      for (const k in d) if (k !== "eta" && v[k] == null) v[k] = d[k];
      if (v.eta == null) v.eta = d.eta;
      if (v.mode === "hebel") {
        sl("F2", String.raw`Last \(\cF{F_2}\)`, 0, 5000, 10, "N", 0);
        sl("l1", String.raw`Hebelarm der Hand \(l_1\)`, 0.05, 3, 0.05, "m", 2);
        sl("l2", String.raw`Hebelarm der Last \(l_2\)`, 0.05, 3, 0.05, "m", 2);
        sl("phi", String.raw`Drehwinkel \(\varphi\)`, 1, 45, 1, "°", 0);
      } else if (v.mode === "ebene") {
        sl("FG", String.raw`Gewichtskraft \(\cF{F_G}\)`, 0, 5000, 10, "N", 0);
        sl("h", String.raw`Höhe \(h\)`, 0.1, 10, 0.05, "m", 2);
        sl("l", String.raw`Länge der Rampe \(l\)`, 0.1, 20, 0.1, "m", 2);
      } else if (v.mode === "flaschenzug") {
        sl("FGz", String.raw`Gewichtskraft \(\cF{F_G}\)`, 0, 5000, 10, "N", 0);
        sl("n", String.raw`tragende Stränge \(n\)`, 1, 8, 1, "", 0, true);
        sl("hz", String.raw`Hubhöhe \(h\)`, 0.1, 10, 0.1, "m", 2);
      } else {
        sl("P", String.raw`Steigung \(P\)`, 0.25, 12, 0.05, "mm", 2);
        sl("r", String.raw`Hebelarm (Kurbelradius) \(r\)`, 10, 1000, 5, "mm", 0);
        sl("FH", String.raw`Handkraft \(\cF{F_H}\)`, 0, 500, 5, "N", 0);
      }
      sl("eta", String.raw`Wirkungsgrad \(\eta\) (1 = ohne Reibung)`, 0.05, 1, 0.01, "", 2);
      U.note(box, {
        hebel: "Annahme: Hand und Last wirken immer quer zum Hebel — also genau entlang der Kreisbögen, auf denen sich die Hebelenden bewegen.",
        ebene: "Die Zugkraft F wirkt parallel zur Rampe. Die Reibung zwischen Körper und Rampe steckt im Wirkungsgrad η.",
        flaschenzug: "Tragende Stränge = Seilstücke, an denen die untere (lose) Flasche hängt. Das freie Ende, an dem du ziehst, zählt nicht mit.",
        schraube: "Gerechnet wird für eine Umdrehung. Typisch: Trapezgewinde η ≈ 0,3 bis 0,4; Befestigungsgewinde (ISO, mit Kopfreibung) η ≈ 0,1 bis 0,2."
      }[v.mode]);
      upd();
    }

    /* ---------- Zeichnen: Hebel ---------- */
    function drawHebel(r) {
      const ph = U.rad(v.phi), sp = Math.sin(ph), cp = Math.cos(ph), L = v.l1 + v.l2;
      const XL = 130, XR = 560, py = 168;
      const sc = pivotDrag && geo.hebel ? geo.hebel.sc : Math.min((XR - XL) / L, 116 / (v.l1 * sp), 88 / (v.l2 * sp));
      const l1c = Math.max(46, v.l1 * sc), l2c = Math.max(46, v.l2 * sc), tot = l1c + l2c;
      const xL = pivotDrag && geo.hebel ? geo.hebel.xL : XL + Math.max(0, (XR - XL - tot) / 2);
      const px = xL + l2c, xR = px + l1c;
      geo.hebel = { sc, xL, px, py };
      /* Drehlager */
      U.s("path", { d: "M" + px + "," + (py + 5) + " L" + (px - 14) + "," + (py + 34) + " L" + (px + 14) + "," + (py + 34) + " Z", class: "body" }, g);
      U.ground(g, px - 28, py + 34, px + 28, py + 34, { side: 1, depth: 8 });
      /* gedrehte Lage (gestrichelt) */
      const gx1 = px + l1c * cp, gy1 = py + l1c * sp, gx2 = px - l2c * cp, gy2 = py - l2c * sp;
      U.s("line", { x1: gx2, y1: gy2, x2: gx1, y2: gy1, class: "help" }, g);
      /* Maße oben */
      const yd = py - 112;
      U.s("line", { x1: xL, y1: yd - 6, x2: xL, y2: Math.min(py - 10, gy2 - 12), class: "thin" }, g);
      U.s("line", { x1: px, y1: yd - 6, x2: px, y2: py - 10, class: "thin" }, g);
      U.s("line", { x1: xR, y1: yd - 6, x2: xR, y2: py - 94, class: "thin" }, g);
      U.dim(g, xL, yd, px, yd, null); U.dim(g, px, yd, xR, yd, null);
      tl((xL + px) / 2, yd - 13, "l_2 = " + nx(v.l2) + " m", "G", "middle");
      tl((px + xR) / 2, yd - 13, "l_1 = " + nx(v.l1) + " m", "G", "middle");
      /* Hebel in Ausgangslage */
      U.s("rect", { x: xL - 5, y: py - 5, width: tot + 10, height: 10, class: "body" }, g);
      U.pin(g, px, py, 5);
      /* Wege der Hebelenden (Bögen) */
      arcArrow(px, py, l1c, 0, v.phi, "U");
      arcArrow(px, py, l2c, 180, 180 + v.phi, "F");
      tl(gx1 - 16, gy1 + 14, "s_1 = " + nx(r.s1) + " m", "U", "end");
      tl(gx2 - 14, gy2 - 4, "s_2 = " + nx(r.s2) + " m", "F", "end");
      /* Drehwinkel */
      U.arc(g, px, py, 40, 0, -v.phi, {});
      const RLb = Math.min(170, Math.max(64, 10 / Math.sin(ph / 2)));
      tl(px + RLb * Math.cos(ph / 2) + 14, py + RLb * Math.sin(ph / 2), "φ = " + v.phi + "°", "K", "start");
      /* Last (hängt links) */
      U.s("line", { x1: xL, y1: py + 5, x2: xL, y2: py + 40, class: "ln" }, g);
      U.s("rect", { x: xL - 16, y: py + 40, width: 32, height: 28, class: "body" }, g);
      U.arrow(g, xL, py + 54, xL, py + 118, { c: "F", w: 3.5 });
      tl(xL + 12, py + 104, "F_2 = " + nx(v.F2) + " N", "F", "start", false);
      /* Hand (drückt rechts) */
      U.arrow(g, xR, py - 88, xR, py - 7, { c: "U", w: 3.5 });
      tl(xR - 10, py - 66, "F_1 = " + nx(r.F1) + " N", "U", "end", false);
      G1.show(gx1, gy1, "U"); G2.show(px, py, "K");
      hint.textContent = "Tipp: Ziehe am gedrehten Hebelende (Winkel φ) oder am Drehpunkt.";
    }

    /* ---------- Zeichnen: schiefe Ebene ---------- */
    function drawEbene(r) {
      const Ax = 70, Ay = 272;
      geo.ebene = { Ax, Ay };
      if (!r.ok) {
        U.ground(g, 30, Ay, 560, Ay, { side: 1, depth: 9 });
        tl(W / 2, 150, "h ist größer als l — so eine Rampe gibt es nicht.", "F", "middle");
        tl(W / 2, 176, "(Die Rampe ist die Hypotenuse und damit die längste Seite.)", "G", "middle");
        G1.hide(); hint.textContent = "Mach l größer oder h kleiner.";
        return;
      }
      const b = Math.sqrt(Math.max(0, v.l * v.l - v.h * v.h));
      const sc = Math.min(400 / Math.max(b, 1e-9), 206 / v.h);
      const Bx = Ax + b * sc, Cy = Ay - v.h * sc;
      U.s("path", { d: "M" + Ax + "," + Ay + " L" + Bx + "," + Ay + " L" + Bx + "," + Cy + " Z", class: "body" }, g);
      U.ground(g, 30, Ay, Math.max(Bx + 60, 560), Ay, { side: 1, depth: 9 });
      if (Bx - Ax > 16 && Ay - Cy > 16) U.rightAngle(g, Bx, Ay, 90, 11);
      const a = r.alpha, ar = U.rad(a);
      if (a > 1.5) {
        U.arc(g, Ax, Ay, 48, 0, Math.min(a, 89), {});
        tl(Ax + 80 * Math.cos(ar / 2) + 4, Ay - 80 * Math.sin(ar / 2) - 2, "α = " + U.fs(a, 1) + "°", "K", "middle");
      }
      /* Körper auf der Rampe */
      const dX = Math.cos(ar), dY = -Math.sin(ar), nX = -Math.sin(ar), nY = -Math.cos(ar);   /* hangaufwärts / Normale nach außen */
      const Lr = v.l * sc, t = 0.5, Px = Ax + dX * Lr * t, Py = Ay + dY * Lr * t;
      const hb = 30, wb = 46;
      const c0 = [Px - dX * wb / 2, Py - dY * wb / 2], c1 = [Px + dX * wb / 2, Py + dY * wb / 2];
      const c2 = [c1[0] + nX * hb, c1[1] + nY * hb], c3 = [c0[0] + nX * hb, c0[1] + nY * hb];
      U.s("path", { d: "M" + c0 + " L" + c1 + " L" + c2 + " L" + c3 + "z", class: "body" }, g);
      const Qx = Px + nX * hb / 2, Qy = Py + nY * hb / 2;
      /* Zugkraft (parallel zur Rampe) und Gewichtskraft */
      const fl = Math.min(80, Math.max(34, Lr * (1 - t) - 40));
      const fx0 = Qx + dX * wb / 2, fy0 = Qy + dY * wb / 2, fx1 = fx0 + dX * fl, fy1 = fy0 + dY * fl;
      U.arrow(g, fx0, fy0, fx1, fy1, { c: "U", w: 3.5 });
      tl((fx0 + fx1) / 2 + nX * 20, (fy0 + fy1) / 2 + nY * 20, "F = " + nx(r.F1) + " N", "U", "middle", false);
      const gl = Math.min(62, Math.max(30, Ay - Qy - 6));  /* Gewichtskraft-Pfeil endet über dem Boden */
      U.arrow(g, Qx, Qy, Qx, Qy + gl, { c: "F", w: 3.5 });
      U.s("circle", { cx: Qx, cy: Qy, r: 3.2, class: "dot" }, g);
      /* sehr flache Rampe: der Pfeil reicht bis unter den Boden → Beschriftung unter die Schraffur */
      tl(Qx + 10, Qy + gl > Ay - 2 ? Ay + 24 : Qy + Math.min(32, gl * 0.62), "F_G = " + nx(v.FG) + " N", "F", "start", false);
      /* Wege */
      const o = 58;
      U.arrow(g, Ax + nX * o, Ay + nY * o, Bx + nX * o, Cy + nY * o, { c: "U", w: 2, dash: true });
      tl((Ax + Bx) / 2 + nX * (o + 16), (Ay + Cy) / 2 + nY * (o + 16), "s_1 = l = " + nx(v.l) + " m", "U", "middle");
      if (Ay - Cy > 6) U.arrow(g, Bx + 22, Ay, Bx + 22, Cy, { c: "F", w: 2, dash: true });
      tl(Bx + 32, Math.min((Ay + Cy) / 2, Ay - 14), "s_2 = h = " + nx(v.h) + " m", "F", "start");
      G1.show(Bx, Cy, "K");
      hint.textContent = "Tipp: Ziehe an der Spitze der Rampe — steiler oder flacher.";
    }

    /* ---------- Zeichnen: Flaschenzug ---------- */
    function drawFZ(r) {
      const n = r.n, cx = 330, yC = 22, yU = 36, yUb = 66, yL0 = 150, yH0 = 96;
      const hpx = Math.min(70, 150 / n), yL = yL0 - hpx, yH = yH0 + n * hpx;
      const xs = []; for (let i = 0; i < n; i++) xs.push(cx - (n - 1) * 8 + 16 * i);
      const xl = xs[0] - 14, xr = xs[n - 1] + 14, cxL = (xs[0] + xs[n - 1]) / 2;
      const xF = Math.max(xs[n - 1] + 24, cxL + 60);       /* freies Seilende rechts neben der Last (mit Abstand zur losen Flasche) */
      /* Decke + feste Flasche */
      U.ground(g, xl - 30, yC, xF + 30, yC, { side: -1, depth: 8 });
      U.s("line", { x1: (xl + xF + 14) / 2, y1: yC, x2: (xl + xF + 14) / 2, y2: yU, class: "ln" }, g);
      U.s("rect", { x: xl, y: yU, width: xF + 14 - xl, height: yUb - yU, class: "body" }, g);
      tl(xl - 10, (yU + yUb) / 2, "feste Flasche", "G", "end");
      /* Startlage der Last (gestrichelt) */
      U.s("rect", { x: cxL - 28, y: yL0 + 34, width: 56, height: 32, class: "help" }, g);
      /* tragende Stränge */
      xs.forEach(x => U.s("line", { x1: x, y1: yUb, x2: x, y2: yL, class: "ln" }, g));
      /* lose Flasche + Last */
      U.s("rect", { x: xl, y: yL, width: xr - xl, height: 24, class: "body" }, g);
      tl(xl - 10, yL + 12, "lose Flasche", "G", "end");
      U.s("line", { x1: cxL, y1: yL + 24, x2: cxL, y2: yL + 34, class: "ln" }, g);
      U.s("rect", { x: cxL - 28, y: yL + 34, width: 56, height: 32, class: "body" }, g);
      xs.forEach((x, i) => U.s("text", { x, y: (yUb + yL) / 2, class: "ts", "text-anchor": "middle", "dominant-baseline": "middle", text: String(i + 1) }, g));
      if (r.eta > 0.9995) tl(xl - 10, (yUb + yL) / 2 - 2, "jeder Strang: F_G : n = " + nx(r.F1id) + " N", "G", "end");
      /* Gewichtskraft */
      const yG = Math.max(yL + 100, yL0 + 62);              /* Pfeil + Beschriftung unter die gestrichelte Startlage */
      U.arrow(g, cxL, yL + 50, cxL, yG, { c: "F", w: 3.5 });
      tl(cxL, yG + 16, "F_G = " + nx(v.FGz) + " N", "F", "middle", false);
      /* Weg der Last */
      if (hpx > 4) U.arrow(g, cxL - 42, yL0 + 66, cxL - 42, yL + 66, { c: "F", w: 2, dash: true });
      tl(cxL - 50, yL0 + 66 - hpx / 2, "s_2 = h = " + nx(v.hz) + " m", "F", "end");
      /* freies Seilende (Hand) */
      const fe = U.s("g", { class: "ar gU" }, g);
      U.s("line", { x1: xF, y1: yUb, x2: xF, y2: yH, class: "arl", "stroke-width": 2.6 }, fe);
      U.s("line", { x1: xF - 8, y1: yH0, x2: xF + 48, y2: yH0, class: "help" }, g);
      U.arrow(g, xF, yH, xF, yH + 44, { c: "U", w: 3.5 });
      tl(xF + 10, yH + 28, "F = " + nx(r.F1) + " N", "U", "start", false);
      U.arrow(g, xF + 36, yH0, xF + 36, yH, { c: "U", w: 2, dash: true });
      tl(xF + 46, (yH0 + yH) / 2, "s_1 = n·h = " + nx(r.s1) + " m", "U", "start");
      hint.textContent = "Gestrichelt: Startlage. Ziehst du das Seil um s₁ herunter, steigt die Last um h.";
    }

    /* ---------- Zeichnen: Schraube / Spindel (links von oben, rechts von der Seite) ---------- */
    function drawSchraube(r) {
      /* links: Draufsicht — die Hand läuft auf einem Kreis mit Radius r */
      const C = [150, 150], R = pxFromR(v.r), thD = -30, th = U.rad(thD);
      geo.schraube = { cx: C[0], cy: C[1] };
      U.s("text", { x: 16, y: 20, class: "ts", text: "von oben gesehen:" }, g);
      const ring = U.s("g", { class: "ar gF dash" }, g);
      U.s("circle", { cx: C[0], cy: C[1], r: R, class: "arl", "stroke-width": 1.8 }, ring);
      {                                                  /* Drehrichtung auf der Bahn (gegen den Uhrzeiger) */
        const t = U.rad(150), ax = C[0] + R * Math.cos(t), ay = C[1] + R * Math.sin(t), ux = Math.sin(t), uy = -Math.cos(t);
        U.arrow(g, ax - ux * 12, ay - uy * 12, ax + ux * 3, ay + uy * 3, { c: "F", w: 1.8, head: 11 });
      }
      U.s("circle", { cx: C[0], cy: C[1], r: 13, class: "body" }, g);
      const hx = C[0] + R * Math.cos(th), hy = C[1] + R * Math.sin(th);
      U.s("line", { x1: C[0], y1: C[1], x2: hx, y2: hy, class: "ln3" }, g);
      U.pin(g, C[0], C[1], 4);
      tl((C[0] + hx) / 2 + 8, (C[1] + hy) / 2 + 14, "r = " + nx(v.r) + " mm", "K", "start");
      const ux = Math.sin(th), uy = -Math.cos(th);       /* Tangente in Drehrichtung */
      U.arrow(g, hx, hy, hx + ux * 58, hy + uy * 58, { c: "F", w: 3.5 });
      tl(hx + ux * 58 - 6, hy + uy * 58 - 14, "F_H = " + nx(v.FH) + " N", "F", "end", false);
      tl(C[0], C[1] + R + 20, "s_1 = 2π·r ≈ " + nx(r.s1mm, 0) + " mm", "F", "middle");

      /* rechts: Seitenansicht — Mutter, Spindel mit Gewinde, Last */
      const cx = 455, pp = Math.min(40, 10 + 2.5 * v.P);   /* gezeichnete Steigung (stark vergrößert) */
      U.ground(g, cx - 100, 292, cx + 100, 292, { side: 1, depth: 9 });
      U.s("path", { d: "M" + (cx - 36) + ",224 L" + (cx + 36) + ",224 L" + (cx + 60) + ",292 L" + (cx - 60) + ",292 Z", class: "body" }, g);
      U.s("text", { x: cx, y: 268, class: "ts", "text-anchor": "middle", text: "Mutter" }, g);
      U.s("rect", { x: cx - 15, y: 110, width: 30, height: 114, class: "body" }, g);
      const ths = [];
      for (let y = 118; y <= 220; y += pp) { ths.push(y); U.s("line", { x1: cx - 15, y1: y + 5, x2: cx + 15, y2: y - 5, class: "thin" }, g); }
      U.s("rect", { x: cx - 30, y: 94, width: 60, height: 16, class: "body" }, g);
      U.s("line", { x1: cx + 30, y1: 102, x2: cx + 92, y2: 102, class: "ln3" }, g);   /* Kurbel (von der Seite) */
      U.pin(g, cx + 92, 102, 4);
      U.s("rect", { x: cx - 56, y: 50, width: 112, height: 44, class: "body" }, g);
      U.s("text", { x: cx, y: 76, class: "ts", "text-anchor": "middle", text: "Last" }, g);
      /* Steigung P am Gewinde */
      let ia = ths.findIndex((y, i) => y >= 140 && i + 1 < ths.length);
      if (ia < 0) ia = Math.max(0, ths.length - 2);
      if (ths.length >= 2) {
        const ya = ths[ia] - 5, yb = ths[ia + 1] - 5;
        U.s("line", { x1: cx + 15, y1: ya, x2: cx + 32, y2: ya, class: "thin" }, g);
        U.s("line", { x1: cx + 15, y1: yb, x2: cx + 32, y2: yb, class: "thin" }, g);
        U.dim(g, cx + 27, ya, cx + 27, yb, null);
        tl(cx + 36, (ya + yb) / 2, "P = " + nx(v.P) + " mm", "K", "start");
      }
      /* Kraft der Spindel auf die Last */
      U.arrow(g, cx - 40, 196, cx - 40, 96, { c: "U", w: 3.5 });
      tl(cx - 50, 176, "F_S = " + nx(r.FS) + " N", "U", "end", false);
      /* Weg der Last pro Umdrehung */
      const sp = Math.min(pp, 30);
      U.arrow(g, cx + 30, 46, cx + 30, 46 - sp, { c: "U", w: 2, dash: true });
      tl(cx + 40, 46 - sp / 2, "s_2 = P = " + nx(v.P) + " mm", "U", "start");
      U.s("text", { x: cx, y: 315, class: "ts", "text-anchor": "middle", text: "von der Seite (Gewinde stark vergrößert)" }, g);
      G1.show(hx, hy, "F");
      hint.textContent = "Tipp: Ziehe am Griff der Kurbel (links) — längerer Hebelarm r, längerer Weg der Hand.";
    }

    /* ---------- Zeichnen: Kraft-Weg-Diagramm ---------- */
    const SY = {
      hebel: { hc: "U", lc: "F", hF: "F_1 =", lF: "F_2 =" }, ebene: { hc: "U", lc: "F", hF: "F =", lF: "F_G =" },
      flaschenzug: { hc: "U", lc: "F", hF: "F =", lF: "F_G =" }, schraube: { hc: "F", lc: "U", hF: "F_H =", lF: "F_S =" }
    };
    function drawDiagram(r) {
      const S = SY[v.mode];
      U.s("line", { x1: 12, y1: YD, x2: W - 12, y2: YD, class: "grid" }, g);
      U.label(g, 16, YD + 20, "Kraft-Weg-Diagramm:  Fläche = Kraft · Weg = Arbeit", { c: "G", v: true, anchor: "start" });
      const y0 = 592, HM = 164, xA = 96, xE = 600, gap = 104;
      if (!r.ok || !(r.W1 > 1e-9) || !(r.s1 > 0) || !(r.s2 > 0)) {
        U.label(g, W / 2, 470, r.ok ? "Keine Kraft → keine Arbeit → kein Rechteck." : "Diese Eingaben sind unmöglich (siehe Rechnung).", { c: "G", v: true });
        return;
      }
      const rr = r.s1 / r.s2, KM = 8, rho = Math.min(KM, Math.max(1 / KM, rr)), comp = Math.abs(rho - rr) > 1e-9 * rr;
      const e = r.eta, lossy = e < 0.9995, ghost = v.mode === "schraube" && lossy;
      const Wa = xE - xA - gap, w2 = Wa / (1 + rho), w1 = rho * w2;
      /* Höhen so, dass die Flächen stimmen: Last = η · Hand (im Bild) */
      const h1 = HM / Math.max(1, rho * e, ghost ? rho : 0), hN = e * h1, h2 = rho * e * h1, hI = rho * h1;
      const xB = xA + w1 + gap;
      [[xA, w1], [xB, w2]].forEach(([ox, w]) => {
        U.arrow(g, ox, y0, ox, y0 - HM - 36, { c: "G", w: 1.2, head: 8 });
        U.arrow(g, ox, y0, ox + w + 24, y0, { c: "G", w: 1.2, head: 8 });
        U.label(g, ox - 8, y0 - HM - 32, "F", { c: "G", anchor: "end" });
        U.label(g, ox + w + 30, y0, "s", { c: "G", anchor: "start" });
      });
      /* Hand-Rechteck: unten Nutzanteil, oben (schraffiert) Verlust */
      U.s("rect", { x: xA, y: y0 - hN, width: w1, height: hN, class: "flow" + S.hc }, g);
      if (lossy) {
        U.s("rect", { x: xA, y: y0 - h1, width: w1, height: h1 - hN, class: "gnd" }, g);
        U.s("line", { x1: xA, y1: y0 - hN, x2: xA + w1, y2: y0 - hN, class: "help" }, g);
      }
      U.s("rect", { x: xA, y: y0 - h1, width: w1, height: h1, fill: "none", stroke: "currentColor", "stroke-width": 2 }, U.s("g", { class: "g" + S.hc }, g));
      /* Last-Rechteck (bei der Schraube zusätzlich gestrichelt: ohne Reibung) */
      if (ghost) U.s("rect", { x: xB, y: y0 - hI, width: w2, height: hI, fill: "none", stroke: "currentColor", "stroke-width": 1.4, "stroke-dasharray": "6 4" }, U.s("g", { class: "g" + S.lc }, g));
      U.s("rect", { x: xB, y: y0 - h2, width: w2, height: h2, class: "flow" + S.lc }, g);
      U.s("rect", { x: xB, y: y0 - h2, width: w2, height: h2, fill: "none", stroke: "currentColor", "stroke-width": 2 }, U.s("g", { class: "g" + S.lc }, g));
      /* Kräfte links an der F-Achse (zwei Zeilen, ab der Oberkante nach unten), Wege unter dem Rechteck */
      const fLab = (ox, h, a, b, c) => { const y = Math.min(y0 - h + 9, y0 - 26); U.s("line", { x1: ox - 4, y1: y0 - h, x2: ox, y2: y0 - h, class: "axis" }, g); tl(ox - 7, y, a, c, "end"); tl(ox - 7, y + 16, b, c, "end"); };
      fLab(xA, h1, S.hF, nx(r.F1) + " N", S.hc);
      fLab(xB, h2, S.lF, nx(r.F2) + " N", S.lc);
      if (ghost && hI - h2 > 56) fLab(xB, hI, "ohne Reibung:", nx(r.FSideal) + " N", "G");   /* > 56: sonst stößt es an „W_nutz“ über dem Rechteck */
      tl(xA + w1 / 2, y0 + 18, "s_1 = " + nx(r.s1) + " m", "G", "middle");
      tl(xB + w2 / 2, y0 + 18, "s_2 = " + nx(r.s2) + " m", "G", "middle");
      /* Arbeiten (Flächen) */
      const tH = "W_zu = " + nx(r.W1) + " J", tL = "W_nutz = " + nx(r.W2) + " J";
      const fits = (w, h, txt) => w >= txt.length * 7.4 + 12 && h >= 24;
      if (!lossy && fits(w1, h1, tH)) tl(xA + w1 / 2, y0 - h1 / 2, tH, S.hc, "middle");
      else tl(xA + (w1 >= 160 ? w1 / 2 : 6), y0 - h1 - 14, tH, S.hc, w1 >= 160 ? "middle" : "start");
      if (lossy) {
        const tV = "Verlust W_V = " + nx(r.WV) + " J", tN = "Nutzanteil " + nx(r.W2) + " J";
        if (fits(w1, h1 - hN, tV)) tl(xA + w1 / 2, y0 - (h1 + hN) / 2, tV, "K", "middle");
        else if (w1 < 160 && h1 > HM - 14) tl(xA + w1 + 8, y0 - (h1 + hN) / 2, tV, "G", "start");   /* oben steht schon das „F“ der Achse → rechts neben den Streifen */
        else tl(xA + (w1 >= 160 ? w1 / 2 : 6), y0 - h1 - 32, tV, "G", w1 >= 160 ? "middle" : "start");
        if (fits(w1, hN, tN)) tl(xA + w1 / 2, y0 - hN / 2, tN, S.hc, "middle");
      }
      if (fits(w2, h2, tL)) tl(xB + w2 / 2, y0 - h2 / 2, tL, S.lc, "middle");
      else tl(xB + w2, Math.min(y0 - h2 - 14, Math.min(y0 - h2 + 9, y0 - 26) - 20), tL, S.lc, "end");   /* über der Kraft-Beschriftung */
      /* gestauchtes Bild: Bruchzeichen + Hinweis */
      if (comp) {
        const zz = (x, y, vert) => [-4, 4].forEach(d => U.s("line", vert
          ? { x1: x - 7, y1: y + d + 3, x2: x + 7, y2: y + d - 3, class: "axis" }
          : { x1: x + d - 3, y1: y + 7, x2: x + d + 3, y2: y - 7, class: "axis" }, g));
        /* waagerecht: unter dem längeren Weg; senkrecht: über dem flacheren Rechteck (dort ist die Achse frei) */
        if (rr > 1) { zz(xA + w1 * 0.5, y0, false); zz(xA, y0 - h1 - 22, true); }
        else { zz(xB + w2 * 0.5, y0, false); zz(xB, y0 - h2 - 22, true); }
        tl(W - 14, YD + 42, "nicht maßstäblich: in echt ist " + (rr > 1 ? "s₁ " + nx(rr, 1) + "-mal so lang wie s₂" : "s₂ " + nx(1 / rr, 1) + "-mal so lang wie s₁"), "G", "end");
      }
    }

    /* ---------- Rechnung: gemeinsame Bausteine (Hand-Kraft gesucht) ---------- */
    const ID = r => r.eta > 0.9995;
    function goldHand(o, r) {
      if (ID(r)) return [
        { h: "Goldene Regel: beide Arbeiten sind gleich",
          m: [String.raw`W_{\text{zu}} = W_{\text{nutz}}`, String.raw`${o.F}\cdot ${o.s} = ${o.L}\cdot ${o.sL}`],
          t: String.raw`Das ist die <b>goldene Regel der Mechanik</b>: Eine Maschine kann keine Arbeit „herzaubern“. Ohne Reibung kommt an der Last
            genau die Arbeit an, die du hineinsteckst. Darum dürfen wir die beiden Arbeiten gleichsetzen.` },
        { h: String.raw`Nach \(${o.F}\) umstellen`,
          m: [String.raw`${o.F}\cdot ${o.s} = ${o.L}\cdot ${o.sL} \qquad\Big|\; :${o.s}`, String.raw`${o.F} = \frac{${o.L}\cdot ${o.sL}}{${o.s}}`],
          t: String.raw`Gesucht ist \(${o.F}\). Es ist mit \(${o.s}\) <b>malgenommen</b>. Das Gegenteil von „mal“ ist „geteilt“: Wir teilen
            <b>beide Seiten</b> durch \(${o.s}\) — nur dann bleibt die Gleichung richtig. Links kürzt sich \(${o.s}\) weg, \(${o.F}\) steht allein.` }
      ];
      return [
        { h: String.raw`Mit Reibung: Wirkungsgrad \(\eta\)`,
          m: [String.raw`W_{\text{nutz}} = \eta\cdot W_{\text{zu}}`, String.raw`${o.L}\cdot ${o.sL} = \eta\cdot ${o.F}\cdot ${o.s}`],
          t: String.raw`Mit Reibung wird ein Teil der Arbeit zu Wärme. Der <b>Wirkungsgrad</b> \(\eta = ${nt(r.eta, 2)}\) sagt, welcher Anteil
            an der Last ankommt (<a href="#/thema/wirkungsgrad">Thema 5</a>). Die goldene Regel ist der Sonderfall \(\eta = 1\).` },
        { h: String.raw`Nach \(${o.F}\) umstellen`,
          m: [String.raw`\eta\cdot ${o.F}\cdot ${o.s} = ${o.L}\cdot ${o.sL} \qquad\Big|\; :(\eta\cdot ${o.s})`, String.raw`${o.F} = \frac{${o.L}\cdot ${o.sL}}{\eta\cdot ${o.s}}`],
          t: String.raw`Zuerst tauschen wir die beiden Seiten (links ↔ rechts) — das darf man immer; jetzt steht das Gesuchte links.
            \(${o.F}\) ist mit \(\eta\) <b>und</b> mit \(${o.s}\) malgenommen. Darum teilen wir beide Seiten durch \((\eta\cdot ${o.s})\).
            Links kürzen sich \(\eta\) und \(${o.s}\) weg.` }
      ];
    }
    function verlustHand(o, r, sv) {
      return { h: "Arbeit der Hand und Verlust",
        m: [String.raw`W_{\text{zu}} = ${o.F}\cdot ${o.s} = ${nt(r.F1)}\,\text{N}\cdot ${nt(sv)}\,\text{m} = ${nt(r.W1)}\,\text{J}`,
          String.raw`W_{\text{V}} = W_{\text{zu}} - W_{\text{nutz}} = ${nt(r.W1)}\,\text{J} - ${nt(r.W2)}\,\text{J} = ${nt(r.WV)}\,\text{J}`],
        t: String.raw`Ohne Reibung bräuchtest du nur \(${nt(r.F1id)}\,\text{N}\). Mit Reibung ist es \(\tfrac{1}{\eta} = ${nt(1 / r.eta, 3)}\)-mal so viel.
          Die zusätzliche Arbeit \(W_{\text{V}}\) ist der <b>Verlust</b>: Sie wird durch Reibung zu Wärme. Im Kraft-Weg-Diagramm ist das der
          schraffierte Streifen oben im Rechteck der Hand.` };
    }
    function probeHand(o, r, sv) {
      const id = ID(r);
      return { h: "Probe: Arbeiten vergleichen", k: "res",
        m: id ? String.raw`W_{\text{zu}} = ${o.F}\cdot ${o.s} = ${nt(r.F1)}\,\text{N}\cdot ${nt(sv)}\,\text{m} = ${nt(r.W1)}\,\text{J} = W_{\text{nutz}}\;\checkmark`
          : [String.raw`\eta\cdot W_{\text{zu}} = ${nt(r.eta, 2)}\cdot ${nt(r.W1)}\,\text{J} = ${nt(r.eta * r.W1)}\,\text{J}`,
            String.raw`W_{\text{nutz}} = ${nt(r.W2)}\,\text{J}\;\checkmark`],
        t: id ? "Die Hand steckt genau so viel Arbeit hinein, wie an der Last ankommt. Im Kraft-Weg-Diagramm haben beide Rechtecke die gleiche Fläche."
          : "Von der Arbeit der Hand kommt genau der Anteil η an der Last an. Im Kraft-Weg-Diagramm ist das Rechteck der Last so groß wie der nicht schraffierte Teil des Hand-Rechtecks." };
    }
    const etaTex = r => (ID(r) ? "" : String.raw`,\quad \eta = ${nt(r.eta, 2)}`);
    const etaMul = r => (ID(r) ? "" : nt(r.eta, 2) + "\\cdot ");

    /* ---------- Rechnung: Hebel ---------- */
    function stepsHebel(r) {
      const st = [], q = v.l1 / v.l2, o = { F: String.raw`\cU{F_1}`, s: "s_1", L: String.raw`\cF{F_2}`, sL: "s_2" };
      if (!(v.F2 > 0)) st.push({ h: "Hinweis", k: "warn", t: "Die Last ist 0 N. Ohne Last braucht man keine Kraft, und es wird keine Arbeit verrichtet. Stell eine Last ein." });
      st.push({ h: "Was ist gegeben, was ist gesucht?",
        m: String.raw`\cF{F_2} = ${nt(v.F2)}\,\text{N},\quad l_1 = ${nt(v.l1)}\,\text{m},\quad l_2 = ${nt(v.l2)}\,\text{m},\quad \varphi = ${U.tdeg(v.phi, 0)}${etaTex(r)}`,
        t: String.raw`Der Hebel dreht sich um den <b>Drehpunkt</b>. Links hängt die <b>Last</b> \(\cF{F_2}\) am Hebelarm \(l_2\), rechts drückt deine
          <b>Hand</b> am Hebelarm \(l_1\). Gesucht ist die <b>Handkraft</b> \(\cU{F_1}\). Wir nehmen an: Beide Kräfte wirken immer quer zum Hebel,
          also genau entlang der Kreisbögen, auf denen sich die Hebelenden bewegen.` });
      st.push({ h: "Drehwinkel ins Bogenmaß umrechnen",
        m: String.raw`\varphi_{\text{rad}} = \varphi\cdot\frac{\pi}{180^\circ} = ${U.tdeg(v.phi, 0)}\cdot\frac{\pi}{180^\circ} \approx ${nt(r.ph, 4)}`,
        t: String.raw`Jedes Hebelende läuft auf einem <b>Kreisbogen</b>. Für die Länge eines Bogens gilt \(s = \text{Radius}\cdot\varphi\) — aber nur, wenn der
          Winkel im <b>Bogenmaß</b> steht. Ein ganzer Kreis hat \(360^\circ\), im Bogenmaß \(2\pi\). Darum: Grad mal \(\pi\) durch \(180^\circ\).
          Taschenrechner: ${v.phi} × π ÷ 180.` });
      const tw = q > 1.0001 ? `Die Hand greift ${nx(q, 2)}-mal so weit vom Drehpunkt entfernt an wie die Last — darum ist auch ihr Bogen ${nx(q, 2)}-mal so lang.`
        : q < 0.9999 ? `Die Hand greift näher am Drehpunkt an als die Last — darum ist ihr Bogen kürzer (nur das ${nx(q, 2)}-Fache).`
          : "Beide Hebelarme sind gleich lang — darum sind auch beide Bögen gleich lang.";
      st.push({ h: "Wege der beiden Hebelenden",
        m: [String.raw`s_1 = l_1\cdot\varphi_{\text{rad}} = ${nt(v.l1)}\,\text{m}\cdot ${nt(r.ph, 4)} \approx ${nt(r.s1)}\,\text{m}`,
          String.raw`s_2 = l_2\cdot\varphi_{\text{rad}} = ${nt(v.l2)}\,\text{m}\cdot ${nt(r.ph, 4)} \approx ${nt(r.s2)}\,\text{m}`],
        t: "Der Radius des Bogens ist der Hebelarm. " + tw + " (≈, weil gerundet; weitergerechnet wird mit den ungerundeten Werten.)" });
      st.push({ h: "Arbeit an der Last (Nutzarbeit)",
        m: String.raw`W_{\text{nutz}} = \cF{F_2}\cdot s_2 = ${nt(v.F2)}\,\text{N}\cdot ${nt(r.s2)}\,\text{m} \approx ${nt(r.W2)}\,\text{J}`,
        t: String.raw`<b>Arbeit</b> ist Kraft mal Weg: \(W = F\cdot s\) (Kraft und Weg auf derselben Linie). Einheit:
          \(1\,\text{N}\cdot 1\,\text{m} = 1\,\text{Nm} = 1\,\text{J}\) (Joule). Das ist die Arbeit, die an der Last ankommt — die <b>Nutzarbeit</b>.` });
      st.push({ h: "Arbeit der Hand (zugeführte Arbeit)",
        m: String.raw`W_{\text{zu}} = \cU{F_1}\cdot s_1 = \cU{F_1}\cdot ${nt(r.s1)}\,\text{m}`,
        t: String.raw`\(\cU{F_1}\) kennen wir noch nicht. Darum bleibt es als Buchstabe stehen.` });
      st.push(...goldHand(o, r));
      st.push({ h: "Zahlen einsetzen",
        m: String.raw`\cU{F_1} = \frac{${nt(v.F2)}\,\text{N}\cdot ${nt(r.s2)}\,\text{m}}{${etaMul(r)}${nt(r.s1)}\,\text{m}} \approx \underline{\underline{${nt(r.F1)}\,\text{N}}}`,
        t: "Die Einheit m steht oben und unten — sie kürzt sich weg. Übrig bleibt N, also eine Kraft. Das passt, denn wir suchen eine Kraft. (Tippst du die gerundeten Wege ein, kommt fast genau dasselbe heraus — darum ≈.)" });
      if (!ID(r)) st.push(verlustHand(o, r, r.s1));
      st.push(probeHand(o, r, r.s1));
      st.push({ h: "Abkürzung: das Hebelgesetz", k: "info",
        m: [String.raw`\cU{F_1}\cdot l_1\cdot\varphi_{\text{rad}} = \cF{F_2}\cdot l_2\cdot\varphi_{\text{rad}} \qquad\Big|\; :\varphi_{\text{rad}}`,
          String.raw`\cU{F_1}\cdot l_1 = \cF{F_2}\cdot l_2 \quad\Rightarrow\quad \cU{F_1} = \frac{\cF{F_2}\cdot l_2}{l_1} = \frac{${nt(v.F2)}\,\text{N}\cdot ${nt(v.l2)}\,\text{m}}{${nt(v.l1)}\,\text{m}} = ${nt(r.F1id)}\,\text{N}`],
        t: String.raw`Setzt man \(s = l\cdot\varphi_{\text{rad}}\) in die goldene Regel (ohne Reibung) ein, steht der Winkel auf beiden Seiten — er kürzt sich weg.
          Darum ist die Handkraft gleich groß, egal wie weit du drehst. Übrig bleibt das <b>Hebelgesetz</b> „Kraft mal Hebelarm links = Kraft mal
          Hebelarm rechts“, das du von den Momenten kennst (<a href="#/thema/auflager">Thema 4</a>).` + (ID(r) ? "" : String.raw` Mit Reibung teilst du das Ergebnis noch durch \(\eta\).`) });
      st.push({ h: "Kraft gespart — Weg bezahlt", k: "info",
        t: q > 1.0001 ? `Ohne Reibung ist die Last ${nx(q, 2)}-mal so groß wie die Handkraft — dafür muss die Hand den ${nx(q, 2)}-fachen Weg gehen. Das Produkt Kraft · Weg bleibt gleich — im Diagramm: flaches, langes Rechteck links, hohes, schmales rechts.`
          : q < 0.9999 ? "Hier ist der Arm der Hand kürzer als der Arm der Last: Du brauchst mehr Kraft, als die Last wiegt. Dafür legt die Last den längeren Weg zurück (Weg-Übersetzung)."
            : "Beide Arme sind gleich lang: keine Kraftersparnis, aber auch kein Umweg — wie bei einer Balkenwaage." });
      return st;
    }

    /* ---------- Rechnung: schiefe Ebene ---------- */
    function stepsEbene(r) {
      const st = [], o = { F: String.raw`\cU{F}`, s: "l", L: String.raw`\cF{F_G}`, sL: "h" };
      st.push({ h: "Was ist gegeben, was ist gesucht?",
        m: String.raw`\cF{F_G} = ${nt(v.FG)}\,\text{N},\quad h = ${nt(v.h)}\,\text{m},\quad l = ${nt(v.l)}\,\text{m}${etaTex(r)}`,
        t: String.raw`Ein Körper mit der Gewichtskraft \(\cF{F_G}\) soll um die Höhe \(h\) angehoben werden. Statt ihn senkrecht hochzuheben, ziehst du
          ihn eine <b>Rampe</b> (schiefe Ebene) der Länge \(l\) hinauf. Gesucht ist die <b>Zugkraft</b> \(\cU{F}\) parallel zur Rampe.` });
      if (!r.ok) {
        st.push({ h: "Das geht nicht!", k: "warn",
          m: String.raw`h = ${nt(v.h)}\,\text{m} \;>\; l = ${nt(v.l)}\,\text{m}`,
          t: "Rampe, Boden und Höhe bilden ein <b>rechtwinkliges Dreieck</b>. Die Rampe liegt gegenüber dem rechten Winkel — sie ist die <b>Hypotenuse</b>, und die ist immer die längste Seite. Eine Rampe kann also nie kürzer sein als die Höhe, die sie überwindet. Mach l größer oder h kleiner." });
        return st;
      }
      if (!(v.FG > 0)) st.push({ h: "Hinweis", k: "warn", t: "Die Gewichtskraft ist 0 N. Dann braucht man keine Kraft und es wird keine Arbeit verrichtet." });
      st.push({ h: "Wege von Hand und Last",
        m: [String.raw`s_1 = l = ${nt(v.l)}\,\text{m}\qquad(\text{Weg der Hand, entlang der Rampe})`, String.raw`s_2 = h = ${nt(v.h)}\,\text{m}\qquad(\text{Weg der Last nach oben})`],
        t: String.raw`Deine Hand zieht den Körper die ganze Rampe entlang: Sie legt den Weg \(l\) zurück. Gehoben wird der Körper aber nur um \(h\).
          Für die Arbeit gegen die Gewichtskraft zählt nur der Weg <b>nach oben</b>, denn \(\cF{F_G}\) zeigt senkrecht nach unten.` });
      st.push({ h: "Arbeit an der Last (Hubarbeit)",
        m: String.raw`W_{\text{nutz}} = \cF{F_G}\cdot h = ${nt(v.FG)}\,\text{N}\cdot ${nt(v.h)}\,\text{m} = ${nt(r.W2)}\,\text{J}`,
        t: String.raw`Das ist die <b>Hubarbeit</b> (Einheit \(1\,\text{N}\cdot\text{m} = 1\,\text{J}\)). Genau so viel Arbeit kostet es auch, den Körper
          senkrecht hochzuheben — nur bräuchtest du dann die volle Kraft \(\cF{F_G}\).` });
      st.push({ h: "Arbeit der Hand",
        m: String.raw`W_{\text{zu}} = \cU{F}\cdot l = \cU{F}\cdot ${nt(v.l)}\,\text{m}`,
        t: String.raw`Die Zugkraft zeigt die Rampe hinauf — genau in Richtung des Weges \(l\). \(\cU{F}\) kennen wir noch nicht.` });
      st.push(...goldHand(o, r));
      st.push({ h: "Zahlen einsetzen",
        m: String.raw`\cU{F} = \frac{${nt(v.FG)}\,\text{N}\cdot ${nt(v.h)}\,\text{m}}{${etaMul(r)}${nt(v.l)}\,\text{m}} = \underline{\underline{${nt(r.F1)}\,\text{N}}}`,
        t: "Die Meter kürzen sich weg, übrig bleibt N — eine Kraft." });
      if (!ID(r)) st.push(verlustHand(o, r, v.l));
      st.push(probeHand(o, r, v.l));
      st.push({ h: "Zwei Wege, ein Ergebnis: der Sinus", k: "info",
        m: [String.raw`\sin\alpha = \frac{\text{Gegenkathete}}{\text{Hypotenuse}} = \frac{h}{l} = \frac{${nt(v.h)}\,\text{m}}{${nt(v.l)}\,\text{m}} = ${nt(v.h / v.l, 4)}\quad\Rightarrow\quad \alpha = \arcsin ${nt(v.h / v.l, 4)} \approx ${U.tdeg(r.alpha, 2)}`,
          String.raw`\cU{F_{\text{ideal}}} = \cF{F_G}\cdot\frac{h}{l} = \cF{F_G}\cdot\sin\alpha = \cH{F_{HA}}`],
        t: String.raw`Die Rampe bildet ein <b>rechtwinkliges Dreieck</b> (rechter Winkel unten rechts, zwischen Boden und Höhe). Vom Neigungswinkel \(\alpha\)
          (unten links) aus gesehen: \(l\) liegt gegenüber dem rechten Winkel → <b>Hypotenuse</b>; \(h\) liegt gegenüber von \(\alpha\) → <b>Gegenkathete</b>.
          Gegenkathete durch Hypotenuse ist der <b>Sinus</b>. Also ist die Zugkraft ohne Reibung genau die <b>Hangabtriebskraft</b> \(\cH{F_{HA}}\) aus
          Thema 1 (Taschenrechner für \(\alpha\): SHIFT sin). <a href="#/tool/zerlegung/ebene">→ Werkzeug „Kräfte zerlegen“: schiefe Ebene</a>` });
      st.push({ h: "Was sieht man?", k: "info",
        t: "Je länger (flacher) die Rampe, desto kleiner die Zugkraft — aber desto länger der Weg. Die Arbeit F · l bleibt (ohne Reibung) immer F<sub>G</sub> · h." });
      return st;
    }

    /* ---------- Rechnung: Flaschenzug ---------- */
    function stepsFZ(r) {
      const st = [], n = r.n, id = ID(r), o = { F: String.raw`\cU{F}`, s: "s", L: String.raw`\cF{F_G}`, sL: "h" };
      if (!(v.FGz > 0)) st.push({ h: "Hinweis", k: "warn", t: "Die Gewichtskraft ist 0 N. Dann braucht man keine Kraft und es wird keine Arbeit verrichtet." });
      st.push({ h: "Was ist gegeben, was ist gesucht?",
        m: String.raw`\cF{F_G} = ${nt(v.FGz)}\,\text{N},\quad n = ${n},\quad h = ${nt(v.hz)}\,\text{m}${etaTex(r)}`,
        t: String.raw`Ein <b>Flaschenzug</b> hat oben eine feste „Flasche“ (Rollenblock an der Decke) und unten eine lose Flasche, an der die Last hängt.
          Die Last hängt an \(n = ${n}\) Seilstücken, den <b>tragenden Strängen</b> (im Bild nummeriert). Das freie Seilende, an dem du ziehst,
          zählt nicht mit. Gesucht: die <b>Zugkraft</b> \(\cU{F}\) und der <b>Seilweg</b> \(s\).` });
      st.push({ h: "Seilweg der Hand",
        m: String.raw`s = n\cdot h = ${n}\cdot ${nt(v.hz)}\,\text{m} = ${nt(r.s1)}\,\text{m}`,
        t: String.raw`Hebt sich die Last um \(h\), wird <b>jeder</b> der ${n} tragenden Stränge um \(h\) kürzer. Diese ganze Seillänge, also
          \(${n}\cdot h\), musst du am freien Ende herausziehen.` });
      st.push({ h: "Arbeit an der Last (Hubarbeit)",
        m: String.raw`W_{\text{nutz}} = \cF{F_G}\cdot h = ${nt(v.FGz)}\,\text{N}\cdot ${nt(v.hz)}\,\text{m} = ${nt(r.W2)}\,\text{J}`,
        t: String.raw`Arbeit = Kraft mal Weg. Die Last wird um \(h\) gehoben (Einheit \(1\,\text{N}\cdot\text{m} = 1\,\text{J}\)).` });
      st.push({ h: "Arbeit der Hand",
        m: String.raw`W_{\text{zu}} = \cU{F}\cdot s = \cU{F}\cdot ${nt(r.s1)}\,\text{m}`,
        t: String.raw`Du ziehst mit \(\cU{F}\) über den ganzen Seilweg \(s\). \(\cU{F}\) kennen wir noch nicht.` });
      st.push(...goldHand(o, r));
      st.push({ h: String.raw`Seilweg einsetzen — \(h\) kürzt sich weg`,
        m: String.raw`\cU{F} = \frac{\cF{F_G}\cdot h}{${id ? "" : "\\eta\\cdot "}n\cdot h} = \frac{\cF{F_G}}{${id ? "" : "\\eta\\cdot "}n}`,
        t: String.raw`Wir ersetzen \(s\) durch \(n\cdot h\). Jetzt steht \(h\) oben und unten — es kürzt sich weg. Die Zugkraft hängt also nicht davon ab,
          wie hoch du hebst.` + (id ? " Ohne Reibung trägt jeder Strang den gleichen Teil der Last: F<sub>G</sub> / n." : "") });
      st.push({ h: "Zahlen einsetzen",
        m: String.raw`\cU{F} = \frac{${nt(v.FGz)}\,\text{N}}{${etaMul(r)}${n}} = \underline{\underline{${nt(r.F1)}\,\text{N}}},\qquad s = \underline{\underline{${nt(r.s1)}\,\text{m}}}`,
        t: n === 1 ? "Mit nur einem tragenden Strang sparst du keine Kraft — dafür ist der Seilweg auch nicht länger als die Hubhöhe."
          : (id ? `Du ziehst nur mit ${["", "", "der Hälfte", "einem Drittel", "einem Viertel", "einem Fünftel", "einem Sechstel", "einem Siebtel", "einem Achtel"][n] || "dem " + n + ". Teil"} der Last`
            : "Du ziehst mit dieser Kraft") + ` — dafür aber ${n}-mal so weit, wie die Last steigt.` });
      if (!id) st.push(verlustHand(o, r, r.s1));
      if (r.F1 > v.FGz + 1e-9) st.push({ h: "Achtung: zu viel Reibung", k: "warn",
        t: String.raw`Hier ist \(\eta\cdot n = ${nt(r.eta * n, 2)} < 1\). Dann brauchst du am Seil mehr Kraft, als die Last wiegt — direktes Heben wäre leichter.` });
      st.push(probeHand(o, r, r.s1));
      st.push({ h: "Mehr zum Flaschenzug mit Reibung", k: "info",
        t: String.raw`Wie die Verluste beim Flaschenzug genau entstehen und wie man mit dem Wirkungsgrad rechnet, zeigt das
          <a href="#/tool/wirkungsgrad/flaschenzug">Werkzeug „Wirkungsgrad“ → Flaschenzug</a>.` });
      return st;
    }

    /* ---------- Rechnung: Schraube / Spindel ---------- */
    function stepsSchraube(r) {
      const st = [], e = r.eta, id = ID(r);
      if (!(v.FH > 0)) st.push({ h: "Hinweis", k: "warn", t: "Die Handkraft ist 0 N. Dann dreht sich nichts, und es wird keine Arbeit verrichtet." });
      st.push({ h: "Was ist gegeben, was ist gesucht?",
        m: String.raw`P = ${nt(v.P)}\,\text{mm},\quad r = ${nt(v.r)}\,\text{mm},\quad \cF{F_H} = ${nt(v.FH)}\,\text{N},\quad \eta = ${nt(e, 2)}`,
        t: String.raw`Du drehst die Spindel mit einer Kurbel (Hebelarm \(r\)) und drückst am Griff mit der <b>Handkraft</b> \(\cF{F_H}\) — immer quer zur Kurbel,
          also entlang des Kreises. Die Spindel schraubt sich dabei durch die Mutter und drückt mit der Kraft \(\cU{F_S}\) gegen die Last.
          Gesucht ist \(\cU{F_S}\). Wir rechnen für <b>eine Umdrehung</b>.
          Ziehst du eine Schraube mit dem <b>Schraubenschlüssel</b> an, ist es genauso: \(r\) ist dann die Länge des Schlüssels, und \(\cU{F_S}\) ist
          die Kraft, mit der die Schraube die Bauteile zusammenpresst (<b>Vorspannkraft</b>).` });
      st.push({ h: "Millimeter in Meter umrechnen",
        m: [String.raw`P = ${nt(v.P)}\,\text{mm} = \frac{${nt(v.P)}}{1000}\,\text{m} = ${nt(r.s2)}\,\text{m}`,
          String.raw`r = ${nt(v.r)}\,\text{mm} = \frac{${nt(v.r)}}{1000}\,\text{m} = ${nt(v.r / 1000)}\,\text{m}`],
        t: "Arbeit rechnet man in N · m = J (Joule). Darum brauchen wir die Wege in Meter. 1 m = 1000 mm, also teilen wir durch 1000 — das Komma rückt drei Stellen nach links." });
      st.push({ h: "Weg der Hand bei einer Umdrehung",
        m: String.raw`s_1 = 2\pi\cdot r = 2\cdot\pi\cdot ${nt(v.r / 1000)}\,\text{m} = ${nt(r.s1)}\,\text{m}`,
        t: String.raw`Bei einer Umdrehung läuft der Griff einmal ganz im Kreis herum. Der Weg ist der <b>Umfang</b> des Kreises: \(U = 2\cdot\pi\cdot r\) (\(\pi\approx 3{,}1416\)).` });
      st.push({ h: "Weg der Last bei einer Umdrehung",
        m: String.raw`s_2 = P = ${nt(r.s2)}\,\text{m}`,
        t: String.raw`Die <b>Steigung</b> \(P\) ist genau der Weg, um den sich die Schraube bei einer ganzen Umdrehung in Längsrichtung weiterbewegt
          (<a href="#/thema/steigung">Thema 6</a>). Ein Gewinde ist eine um die Spindel gewickelte schiefe Ebene.` });
      st.push({ h: "Arbeit der Hand pro Umdrehung",
        m: String.raw`W_{\text{zu}} = \cF{F_H}\cdot s_1 = ${nt(v.FH)}\,\text{N}\cdot ${nt(r.s1)}\,\text{m} = ${nt(r.W1)}\,\text{J}`,
        t: "Arbeit = Kraft mal Weg. Handkraft und Weg zeigen in dieselbe Richtung (entlang des Kreises)." });
      st.push({ h: "Arbeit an der Last pro Umdrehung",
        m: String.raw`W_{\text{nutz}} = \cU{F_S}\cdot s_2 = \cU{F_S}\cdot ${nt(r.s2)}\,\text{m}`,
        t: String.raw`\(\cU{F_S}\) kennen wir noch nicht — es bleibt als Buchstabe stehen.` });
      st.push({ h: id ? "Goldene Regel: beide Arbeiten sind gleich" : String.raw`Mit Reibung: Wirkungsgrad \(\eta\)`,
        m: id ? [String.raw`W_{\text{nutz}} = W_{\text{zu}}`, String.raw`\cU{F_S}\cdot s_2 = \cF{F_H}\cdot s_1`]
          : [String.raw`W_{\text{nutz}} = \eta\cdot W_{\text{zu}}`, String.raw`\cU{F_S}\cdot s_2 = \eta\cdot\cF{F_H}\cdot s_1`],
        t: id ? "Ohne Reibung kommt die ganze Arbeit der Hand an der Last an (goldene Regel der Mechanik)."
          : "Im Gewinde reiben die Flanken von Spindel und Mutter stark aufeinander. Darum kommt nur der Anteil η an der Last an, der Rest wird zu Wärme. Die goldene Regel ist der Sonderfall η = 1." });
      const em = id ? "" : "\\eta\\cdot ";
      st.push({ h: String.raw`Nach \(\cU{F_S}\) umstellen`,
        m: [String.raw`\cU{F_S}\cdot s_2 = ${em}\cF{F_H}\cdot s_1 \qquad\Big|\; :s_2`,
          String.raw`\cU{F_S} = \frac{${em}\cF{F_H}\cdot s_1}{s_2} = \frac{${em}\cF{F_H}\cdot 2\pi\cdot r}{P}`],
        t: String.raw`\(\cU{F_S}\) ist mit \(s_2\) malgenommen. Wir teilen beide Seiten durch \(s_2\) — dann steht \(\cU{F_S}\) allein.
          Rechts sieht man noch einmal: \(s_1 = 2\pi\cdot r\) und \(s_2 = P\).` });
      if (!id) st.push({ h: "Zuerst ohne Reibung (ideal)",
        m: String.raw`\cU{F_{S,\text{ideal}}} = \frac{\cF{F_H}\cdot s_1}{s_2} = \frac{${nt(v.FH)}\,\text{N}\cdot ${nt(r.s1)}\,\text{m}}{${nt(r.s2)}\,\text{m}} \approx ${nt(r.FSideal)}\,\text{N}`,
        t: `Der Weg der Hand ist ${nx(r.k, 1)}-mal so lang wie der Weg der Last. Ohne Reibung wäre die Kraft an der Last darum ${nx(r.k, 1)}-mal so groß wie deine Handkraft.
          (≈, weil \(s_1\) gerundet ist; mit dem ungerundeten Wert kommen ${nx(r.FSideal)} N heraus.)` });
      st.push({ h: "Zahlen einsetzen",
        m: id ? String.raw`\cU{F_S} = \frac{${nt(v.FH)}\,\text{N}\cdot ${nt(r.s1)}\,\text{m}}{${nt(r.s2)}\,\text{m}} \approx \underline{\underline{${nt(r.FS)}\,\text{N}}} \approx ${nt(r.FS / 1000, 2)}\,\text{kN}`
          : String.raw`\cU{F_S} = \eta\cdot\cU{F_{S,\text{ideal}}} = ${nt(e, 2)}\cdot ${nt(r.FSideal)}\,\text{N} = \underline{\underline{${nt(r.FS)}\,\text{N}}} \approx ${nt(r.FS / 1000, 2)}\,\text{kN}`,
        t: id ? "m steht oben und unten und kürzt sich weg; übrig bleibt N. Mit einer kleinen Handkraft erzeugt die Schraube eine riesige Kraft."
          : "Von der idealen Kraft bleibt nur der Anteil η übrig. Trotzdem: Mit einer kleinen Handkraft erzeugt die Schraube eine riesige Kraft — das ist ihr großer Vorteil." });
      if (!id) st.push({ h: "Verlust pro Umdrehung",
        m: [String.raw`W_{\text{nutz}} = \eta\cdot W_{\text{zu}} = ${nt(e, 2)}\cdot ${nt(r.W1)}\,\text{J} = ${nt(r.W2)}\,\text{J}`,
          String.raw`W_{\text{V}} = W_{\text{zu}} - W_{\text{nutz}} = ${nt(r.W1)}\,\text{J} - ${nt(r.W2)}\,\text{J} = ${nt(r.WV)}\,\text{J}`],
        t: `${nx((1 - e) * 100, 0)} % deiner Arbeit werden durch Reibung zu Wärme (im Gewinde, bei einer Schraube auch unter dem Kopf). Im Kraft-Weg-Diagramm ist das der schraffierte Streifen im Rechteck der Hand.` });
      st.push({ h: "Probe: Arbeiten vergleichen", k: "res",
        m: [String.raw`W_{\text{nutz}} = \cU{F_S}\cdot s_2 = ${nt(r.FS)}\,\text{N}\cdot ${nt(r.s2)}\,\text{m} = ${nt(r.W2)}\,\text{J}`,
          id ? String.raw`W_{\text{zu}} = ${nt(r.W1)}\,\text{J} = W_{\text{nutz}}\;\checkmark`
            : String.raw`\eta\cdot W_{\text{zu}} = ${etaMul(r)}${nt(r.W1)}\,\text{J} = ${nt(e * r.W1)}\,\text{J}\;\checkmark`],
        t: id ? "Beide Arbeiten sind gleich groß — im Diagramm haben beide Rechtecke die gleiche Fläche."
          : "An der Last kommt genau der Anteil η der Arbeit der Hand an. Im Diagramm: Das Last-Rechteck ist so groß wie der nicht schraffierte Teil des Hand-Rechtecks." });
      st.push({ h: "Abkürzung direkt mit Millimetern", k: "info",
        m: String.raw`\cU{F_S} = \frac{${em}\cF{F_H}\cdot 2\pi\cdot r}{P} = \frac{${etaMul(r)}${nt(v.FH)}\,\text{N}\cdot 2\pi\cdot ${nt(v.r)}\,\text{mm}}{${nt(v.P)}\,\text{mm}} = ${nt(r.FS)}\,\text{N}`,
        t: "r und P stehen beide in mm — die Einheit kürzt sich im Bruch weg. Für die Kraft darfst du also direkt mit mm rechnen. Nur wenn du die Arbeit in J brauchst, musst du in Meter umrechnen." });
      st.push({ h: "Warum ist η bei Schrauben so klein?", k: "info",
        t: "Die Flanken im Gewinde (und bei Schrauben der Kopf auf der Unterlage) reiben stark. Das ist sogar erwünscht: Eine Schraube soll von selbst halten und sich nicht durch die Last zurückdrehen (<b>Selbsthemmung</b>). Ein Gewinde, das von selbst hält, hat immer einen Wirkungsgrad unter 50 %." });
      return st;
    }

    /* ---------- Ergebnis-Kacheln ---------- */
    function tiles(r) {
      const out = [];
      if (!r.ok) return [{ l: "Eingabe", v: "unmöglich", c: "G" }];
      if (v.mode === "schraube") {
        out.push({ l: String.raw`Kraft der Spindel \(\cU{F_S}\)`, v: nx(r.FS) + " N", c: "U" });
        if (!ID(r)) out.push({ l: String.raw`ohne Reibung \(F_{S,\text{ideal}}\)`, v: nx(r.FSideal) + " N", c: "G" });
        out.push({ l: String.raw`Arbeit pro Umdrehung \(W_{\text{zu}}\)`, v: nx(r.W1) + " J", c: "K" });
      } else {
        out.push({ l: v.mode === "hebel" ? String.raw`Handkraft \(\cU{F_1}\)` : String.raw`Zugkraft \(\cU{F}\)`, v: nx(r.F1) + " N", c: "U" });
        out.push({ l: v.mode === "flaschenzug" ? String.raw`Seilweg \(s\)` : String.raw`Weg der Hand \(s_1\)`, v: nx(r.s1) + " m", c: "K" });
        out.push({ l: String.raw`Arbeit der Hand \(W_{\text{zu}}\)`, v: nx(r.W1) + " J", c: "K" });
      }
      if (!ID(r)) out.push({ l: String.raw`Verlust \(W_{\text{V}}\)`, v: nx(r.WV) + " J", c: "G" });
      return out;
    }

    function upd() {
      const r = T.compute(v);
      svg.removeChild(g); g = U.s("g", {}); svg.insertBefore(g, hg);   /* Zeichnung immer UNTER die Griffe */
      if (v.mode !== "hebel") G2.hide();
      if (v.mode === "flaschenzug") G1.hide();
      if (v.mode === "hebel") drawHebel(r);
      else if (v.mode === "ebene") drawEbene(r);
      else if (v.mode === "flaschenzug") drawFZ(r);
      else drawSchraube(r);
      drawDiagram(r);
      ctx.showOut(tiles(r));
      U.steps(ctx.form, (v.mode === "hebel" ? stepsHebel : v.mode === "ebene" ? stepsEbene : v.mode === "flaschenzug" ? stepsFZ : stepsSchraube)(r));
    }
    build();
  }
};
