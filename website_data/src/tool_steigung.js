/* =====================================================================
   WERKZEUG „Steigung & Gewinde“ (Thema 6)
   Modi:  strasse  Höhe h + waagerechte Länge l  ODER  Steigung in % (+ l)
                   → Steigung = h/l, in %, Steigungswinkel α = tan⁻¹(h/l), schräge Länge s
                   Grafik: Steigungsdreieck (maßstäblich) mit Verkehrsschild „x %“, Auto, 45°-Hilfslinie.
                   Griff: obere Ecke der Straße ziehen (bleibende Gruppe hg).
          gewinde  M4 … M24 (DIN 13), Tr 24×5 oder eigene Werte d₂, P; Gangzahl n_G (1–3); Umdrehungen n
                   → Umfang π·d₂, P_h = n_G·P, tan φ = P_h/(π·d₂), Weg s = n·P_h
                   Grafik: links Gewinde-Seitenansicht (ein Gang farbig, P und P_h bemaßt),
                           rechts Abwicklung einer Umdrehung (senkrecht überhöht, maßstäbliche Linie gestrichelt).
   Farben (passend zur Grafik): \cH{} waagerecht (l, π·d₂), \cV{} senkrecht (h, P_h), \cR{} schräge Straße s.
   Schreibweise wie auf der Themenseite: n_G = Gangzahl (P_h = n_G·P), n = Anzahl der Umdrehungen (s = n·P_h).
   Intern heißen die Werte weiter v.n (Gangzahl) und v.z (Umdrehungen) — nur die Anzeige benutzt n_G / n.
   ===================================================================== */
TOOL.steigung = {
  key: "steigung", thema: "steigung",
  title: "Steigung & Gewinde",
  teaser: "Steigung in Prozent und als Winkel — und das Gewinde als aufgewickelte Straße: P, P<sub>h</sub> und Steigungswinkel φ für M4 bis M24 und Trapezgewinde.",
  intro: String.raw`Wie steil ist eine Straße? Man gibt es in <b>Prozent</b> an (so steht es auf dem Verkehrsschild) oder als <b>Winkel</b>.
    Beides kommt aus demselben <b>Steigungsdreieck</b>: Höhe \(\cV{h}\) geteilt durch die waagerechte Länge \(\cH{l}\).
    Und ein <b>Gewinde</b> ist nichts anderes als eine Straße, die um einen Zylinder gewickelt ist: Wickelt man einen Gang ab,
    entsteht wieder ein Steigungsdreieck — mit dem Umfang \(\cH{\pi\cdot d_2}\) waagerecht und der Steigung \(\cV{P_h}\) senkrecht.
    Rechts läuft die ganze Rechnung mit deinen Zahlen mit.`,
  howto: String.raw`<ul>
    <li><b>Art:</b> „Straße / Rampe“ rechnet Steigung in Prozent und Steigungswinkel \(\alpha\). „Gewinde“ rechnet die Steigung pro Umdrehung \(P_h\),
      den Steigungswinkel \(\varphi\) und den Weg, den die Mutter bei \(n\) Umdrehungen zurücklegt.</li>
    <li><b>Ziehen (Straße):</b> Fasse den Punkt oben an der Straße und ziehe ihn — höher, tiefer, weiter nach rechts oder links.</li>
    <li><b>Gegeben ist (Straße):</b> entweder Höhe \(\cV{h}\) und waagerechte Länge \(\cH{l}\) (z. B. eine Rampe), oder die Prozentzahl vom Verkehrsschild.</li>
    <li><b>Gewinde:</b> Wähle M4 … M24 (Werte aus der Gewindetabelle DIN 13), Tr 24×5 (Trapezgewinde) oder eigene Werte.
      Mit der <b>Gangzahl</b> \(n_G\) machst du das Gewinde zwei- oder dreigängig: Der farbige Gang kommt dann nach einer Umdrehung
      2- bzw. 3-mal so weit.</li>
    <li><b>Beobachte:</b> 100 % sind 45°, nicht 90°. Und: Die Regelgewinde M4 … M24 haben Steigungswinkel unter 4° — sehr flache „Straßen“.
      Darum ist die Abwicklung rechts <b>senkrecht überhöht</b> gezeichnet (die echte, flache Linie ist gestrichelt).</li></ul>`,
  /* ISO-Regelgewinde DIN 13 (mm, A_S in mm²) und Trapezgewinde Tr 24×5 (d₂ = d − P/2) */
  GW: {
    M4: { name: "M4", d: 4, P: 0.7, d2: 3.545, d3: 3.141, AS: 8.78 },
    M5: { name: "M5", d: 5, P: 0.8, d2: 4.480, d3: 4.019, AS: 14.2 },
    M6: { name: "M6", d: 6, P: 1, d2: 5.350, d3: 4.773, AS: 20.1 },
    M8: { name: "M8", d: 8, P: 1.25, d2: 7.188, d3: 6.466, AS: 36.6 },
    M10: { name: "M10", d: 10, P: 1.5, d2: 9.026, d3: 8.160, AS: 58.0 },
    M12: { name: "M12", d: 12, P: 1.75, d2: 10.863, d3: 9.853, AS: 84.3 },
    M16: { name: "M16", d: 16, P: 2, d2: 14.701, d3: 13.546, AS: 157 },
    M20: { name: "M20", d: 20, P: 2.5, d2: 18.376, d3: 16.933, AS: 245 },
    M24: { name: "M24", d: 24, P: 3, d2: 22.051, d3: 20.319, AS: 353 },
    tr24: { name: "Tr 24×5", d: 24, P: 5, d2: 21.5, d3: 18.5, tr: true }
  },
  presets: [
    { id: "strasse10", label: "Straße mit 10 %", v: { mode: "strasse", art: "p", p: 10, l: 100, h: 10 } },
    { id: "rampe", label: "Rampe: 1 m hoch, 6 m lang", v: { mode: "strasse", art: "hl", h: 1, l: 6 } },
    { id: "m10", label: "Gewinde M10", v: { mode: "gewinde", g: "M10", n: 1, z: 10 } },
    { id: "m24", label: "Gewinde M24", v: { mode: "gewinde", g: "M24", n: 1, z: 10 } },
    { id: "tr24", label: "Tr 24×5, 10 Umdrehungen", v: { mode: "gewinde", g: "tr24", n: 1, z: 10 } },
    { id: "zweigaengig", label: "Tr 24×10 P5 (zweigängig)", v: { mode: "gewinde", g: "tr24", n: 2, z: 10 } }
  ],
  compute(v) {
    if (v.mode === "gewinde") {
      const G = TOOL.steigung.GW[v.g];
      const d2 = G ? G.d2 : +v.d2, P = G ? G.P : +v.P;
      const n = Math.max(1, Math.min(3, Math.round(+v.n || 1))), z = +v.z || 0;
      const ok = d2 > 0 && P > 0;
      const Ph = n * P, Uu = Math.PI * d2, tanphi = Uu > 0 ? Ph / Uu : NaN, phi = Uu > 0 ? U.atan(tanphi) : NaN;
      return { ok, d2, P, n, z, Ph, U: Uu, tanphi, phi, prozent: tanphi * 100, s: z * Ph, L: Math.hypot(Uu, Ph) };
    }
    /* Straße / Rampe */
    const l = +v.l || 0;
    let h, ratio;
    if (v.art === "p") { ratio = (+v.p || 0) / 100; h = ratio * l; }
    else { h = +v.h || 0; ratio = l > 0 ? h / l : NaN; }
    const ok = isFinite(ratio) && ratio >= 0;
    const alpha = ok ? U.atan(ratio) : (h > 0 ? 90 : NaN);
    return { ok, ratio, prozent: ratio * 100, alpha, h, l, s: Math.hypot(h, l) };
  },
  tests: [
    { preset: "strasse10", tol: 1e-6, expect: { prozent: 10, alpha: 5.710593, h: 10, s: 100.498756 } },
    { preset: "strasse10", v: { p: 100 }, tol: 1e-6, expect: { alpha: 45, h: 100 } },
    { preset: "rampe", tol: 1e-6, expect: { prozent: 16.666667, alpha: 9.462322, s: 6.082763 } },
    { preset: "m10", tol: 1e-6, expect: { Ph: 1.5, U: 28.356015, phi: 3.028057, tanphi: 0.0528988, s: 15 } },
    { preset: "m24", tol: 1e-6, expect: { Ph: 3, U: 69.27526, phi: 2.479673, s: 30 } },
    { preset: "tr24", tol: 1e-6, expect: { Ph: 5, U: 67.544242, phi: 4.23363, s: 50 } },
    { preset: "zweigaengig", tol: 1e-6, expect: { Ph: 10, phi: 8.421528, s: 100 } },
    { preset: "m10", v: { g: "eigen", d2: 9.026, P: 1.5, n: 2, z: 4 }, tol: 1e-6, expect: { Ph: 3, phi: 6.039293, s: 12 } },
    { preset: "rampe", v: { h: 3, l: 40 }, tol: 1e-6, expect: { prozent: 7.5, alpha: 4.289153, s: 40.112342 } },
    { preset: "strasse10", v: { p: 25, l: 80 }, tol: 1e-6, expect: { h: 20, alpha: 14.036243, s: 82.462113 } },
    { preset: "m10", v: { g: "M16", n: 3, z: 7 }, tol: 1e-6, expect: { Ph: 6, U: 46.184554, phi: 7.402042, s: 42 } }
  ],

  mount(ctx) {
    const T = this, v = ctx.v, GW = T.GW;
    const W = 640, Hh = 440;
    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Steigungsdreieck einer Straße bzw. Gewinde mit Abwicklung eines Gewindegangs" }, ctx.viz);
    const hint = U.el("div", { class: "vhint" }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    /* bleibende Gruppe für den Zieh-Griff (wird nie neu angelegt, sonst reißt das Ziehen ab) */
    const hg = U.s("g", { class: "gR" }, svg);
    const hHit = U.s("circle", { r: 22, class: "hit" }, hg), hDot = U.s("circle", { r: 8, class: "handle" }, hg);
    let geo = null, dragging = false, ctl = {}, kUeb = 1;          /* kUeb = Überhöhung der Abwicklung (für den Text in der Rechnung) */

    /* ---------- Startwerte, falls ein Modus ohne seine Werte gewählt wird ---------- */
    const DEF = { mode: "strasse", art: "p", p: 10, h: 10, l: 100, g: "M10", d2: 9.026, P: 1.5, n: 1, z: 10 };
    for (const [k, x] of Object.entries(DEF)) if (v[k] == null) v[k] = x;
    if (!GW[v.g] && v.g !== "eigen") v.g = "M10";

    /* ---------- Zahlen ---------- */
    const grp = (s, sep) => s.replace(/^-?\d+/, m => (m.replace("-", "").length > 4 ? m.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : m));
    const tn = (x, d = 2) => grp(U.ts(x, d), "\\,");                 /* TeX-Zahl, ab 10 000 mit Tausender-Abstand */
    const sn = (x, d = 2) => grp(U.fs(x, d), " ");                   /* Text-Zahl für Bild und Kacheln */
    const ex = (x, d) => Math.abs(x - U.round(x, d)) < 1e-9 * Math.max(1, Math.abs(x));
    const eq = (x, d) => (ex(x, d) ? "=" : "\\approx");              /* „=“ wenn exakt, sonst „≈“ */
    const r1 = x => Math.round(x * 10) / 10;
    const P2 = pts => pts.map((p, i) => (i ? "L" : "M") + r1(p[0]) + "," + r1(p[1])).join(" ");

    /* ---------- Zeichenhilfen ---------- */
    function stroke(d, c, w, dash) {             /* farbige Linie ohne Pfeilspitze (Farbe über die Gruppe) */
      const gg = U.s("g", { class: "ar g" + c }, g);
      return U.s("path", { d, class: "arl", "stroke-width": w, "stroke-dasharray": dash || null, "stroke-linejoin": "round", "stroke-linecap": "round" }, gg);
    }
    function text(x, y, s, o = {}) {
      return U.s("text", { x: r1(x), y: r1(y), class: (o.cls || "tv") + " t" + (o.c || "K"), "text-anchor": o.anchor || "middle", "dominant-baseline": "middle", style: o.style || null, text: s }, g);
    }
    const rot = (el, ang, x, y) => el.setAttribute("transform", "rotate(" + r1(ang) + " " + r1(x) + " " + r1(y) + ")");

    /* ---------- Griff: obere Ecke der Straße ---------- */
    U.drag(svg, hg, (x, y) => {
      if (v.mode !== "strasse" || !geo) return;
      dragging = true;
      const xx = Math.min(575, Math.max(geo.x0, x)), yy = Math.min(geo.y0, Math.max(40, y)), res = geo.res;
      let l = +(Math.round((xx - geo.x0) / geo.s / res) * res).toFixed(6);
      const h = +(Math.round((geo.y0 - yy) / geo.s / res) * res).toFixed(6);
      if (v.art === "p") {
        if (l < res) l = res;
        ctl.l.set(l); v.l = ctl.l.get();
        ctl.p.set(Math.round(h / v.l * 1000) / 10); v.p = ctl.p.get();
      } else {
        ctl.l.set(l); v.l = ctl.l.get();
        ctl.h.set(h); v.h = ctl.h.get();
      }
      upd();
    }, () => { dragging = false; upd(); });

    /* ---------- Regler ---------- */
    U.seg(ctx.ctl, { label: "Art", value: v.mode, options: [["strasse", "Straße / Rampe"], ["gewinde", "Gewinde"]], on: m => { v.mode = m; build(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);

    function switchArt(a) {
      if (a === v.art) return;
      const r = T.compute(v);
      if (a === "p") { v.p = r.ok ? Math.min(300, U.round(r.prozent, 2)) : 10; if (!(v.l > 0)) v.l = 100; }
      else v.h = U.round(r.h, 3);
      v.art = a;
    }
    function build() {
      U.clear(box); ctl = {};
      if (v.mode === "strasse") {
        U.seg(box, { label: "Gegeben ist", value: v.art, options: [["hl", "Höhe h und Länge l"], ["p", "Steigung in %"]], on: a => { switchArt(a); build(); } });
        if (v.art === "p") {
          ctl.p = U.slider(box, { label: "Steigung (Verkehrsschild)", min: 0, max: 300, step: 0.5, value: v.p, unit: "%", d: 2, on: x => { v.p = x; upd(); } });
          ctl.l = U.slider(box, { label: String.raw`waagerechte Länge \(\cH{l}\)`, min: 0.1, max: 1000, step: 0.1, value: v.l, unit: "m", d: 2, on: x => { v.l = x; upd(); } });
        } else {
          ctl.h = U.slider(box, { label: String.raw`Höhe \(\cV{h}\)`, min: 0, max: 500, step: 0.05, value: v.h, unit: "m", d: 3, on: x => { v.h = x; upd(); } });
          ctl.l = U.slider(box, { label: String.raw`waagerechte Länge \(\cH{l}\)`, min: 0, max: 1000, step: 0.1, value: v.l, unit: "m", d: 3, on: x => { v.l = x; upd(); } });
        }
      } else {
        U.seg(box, { label: "Gewinde", value: v.g, options: Object.keys(GW).map(k => [k, GW[k].name]).concat([["eigen", "Eigene Werte"]]),
          on: x => { if (x === "eigen" && GW[v.g]) { v.d2 = GW[v.g].d2; v.P = GW[v.g].P; } v.g = x; build(); } });
        if (v.g === "eigen") {
          ctl.d2 = U.slider(box, { label: String.raw`Flankendurchmesser \(d_2\)`, min: 0, max: 100, step: 0.01, value: v.d2, unit: "mm", d: 3, on: x => { v.d2 = x; upd(); } });
          ctl.P = U.slider(box, { label: String.raw`Teilung (Steigung) \(P\)`, min: 0, max: 20, step: 0.05, value: v.P, unit: "mm", d: 3, on: x => { v.P = x; upd(); } });
        }
        U.seg(box, { label: String.raw`Gangzahl \(n_G\)`, value: String(v.n), options: [["1", "1 · eingängig"], ["2", "2 · zweigängig"], ["3", "3 · dreigängig"]], on: x => { v.n = +x; upd(); } });
        ctl.z = U.slider(box, { label: String.raw`Umdrehungen \(n\)`, min: 0, max: 50, step: 0.5, value: v.z, unit: "", d: 1, on: x => { v.z = x; upd(); } });
      }
      upd();
    }

    /* ---------- Zeichnen: Straße / Rampe ---------- */
    function sign(cx, top, side, y0, txt) {     /* Warnschild „Steigung“ (Dreieck mit rotem Rand) auf einem Pfosten */
      const hgt = side * Math.sqrt(3) / 2, bot = top + hgt, gy = top + 2 * hgt / 3, rin = hgt / 3;
      const tri = ins => { const f = (rin - ins) / rin; return P2([[cx, gy + (top - gy) * f], [cx + side / 2 * f, gy + (bot - gy) * f], [cx - side / 2 * f, gy + (bot - gy) * f]]) + " Z"; };
      U.s("line", { x1: cx, y1: bot, x2: cx, y2: y0, class: "ln3" }, g);
      U.s("path", { d: tri(0), class: "pin" }, g);
      stroke(tri(8), "F", 9);
      U.s("path", { d: P2([[cx - 36, bot - 19], [cx + 36, bot - 19], [cx + 36, bot - 32]]) + " Z", class: "dot" }, g);
      const fsz = txt.length <= 4 ? 21 : txt.length <= 6 ? 16 : 12;
      text(cx, top + 0.6 * hgt, txt, { style: "font-size:" + fsz + "px;font-weight:700" });
    }
    function car(px, py, ang) {
      const cg = U.s("g", { transform: "translate(" + r1(px) + "," + r1(py) + ") rotate(" + r1(-ang) + ")" }, g);
      U.s("path", { d: "M-24,-8 L24,-8 L24,-18 L13,-19 L6,-28 L-12,-28 L-19,-19 L-24,-18 Z", class: "body" }, cg);
      U.s("circle", { cx: -13, cy: -6, r: 6, class: "pin" }, cg);
      U.s("circle", { cx: 13, cy: -6, r: 6, class: "pin" }, cg);
    }
    function drawStrasse(r) {
      const x0 = 185, y0 = 350, Wd = 520 - x0, Hd = y0 - 75;
      const l = r.l, h = r.h;
      let s;
      if (dragging && geo) s = geo.s;
      else s = l > 0 && h > 0 ? Math.min(Wd / l, Hd / h) : l > 0 ? Wd / l : h > 0 ? Hd / h : 1;
      const Bx = x0 + l * s, Cy = y0 - h * s, lp = l * s, hp = h * s, Lp = Math.hypot(lp, hp);
      const aD = Lp > 0 ? U.atan2(hp, lp) : 0;
      if (!dragging) geo = { x0, y0, s, res: Math.pow(10, Math.floor(Math.log10(Math.max(l, h, 0.01) / 50))) };
      /* Boden + 45°-Hilfslinie */
      U.ground(g, 15, y0, W - 15, y0, { side: 1, depth: 10 });
      const t45 = Math.min(y0 - 75, 560 - x0);
      U.s("line", { x1: x0, y1: y0, x2: x0 + t45, y2: y0 - t45, class: "help" }, g);
      U.label(g, x0 + t45 + 6, y0 - t45 - 2, "100 % = 45°", { c: "G", v: true, anchor: "start" });
      /* Steigungsdreieck */
      if (Lp > 1) U.s("path", { d: P2([[x0, y0], [Bx, y0], [Bx, Cy]]) + " Z", class: "body" }, g);
      U.s("line", { x1: 15, y1: y0, x2: x0, y2: y0, class: "ln3" }, g);               /* flaches Straßenstück */
      if (lp > 0.5) stroke(P2([[x0, y0], [Bx, y0]]), "H", 3.5);
      if (hp > 0.5) stroke(P2([[Bx, y0], [Bx, Cy]]), "V", 3.5);
      if (Lp > 0.5) stroke(P2([[x0, y0], [Bx, Cy]]), "R", 4.5);
      if (lp > 18 && hp > 18) U.rightAngle(g, Bx, y0, 90, 12);
      /* Winkel α */
      if (r.ok && r.alpha > 0.3 && lp > 20) {
        const rA = Math.min(80, Math.max(30, 0.42 * Lp));
        if (r.alpha >= 22) U.arc(g, x0, y0, rA, 0, r.alpha, { label: "α", lr: 14 });
        else {
          /* kleiner Winkel: Bogen weiter außen, damit „α“ IN den Spalt zwischen Boden und Straße passt */
          const ta = Math.tan(U.rad(r.alpha)), rB = Math.min(0.62 * lp, Math.max(rA, 26 / ta)), gap = (rB + 9) * ta;
          if (gap >= 18) {
            U.arc(g, x0, y0, rB, 0, r.alpha);
            U.label(g, x0 + rB + 9, y0 - gap / 2, "α", { anchor: "start" });
          } else {                                 /* sehr flach: kleiner Bogen, „α“ über der Straße (links von s), Hinweislinie zum Bogen */
            const xa = x0 + rA + 10, ya = y0 - (rA + 10) * ta - 16, am = U.rad(r.alpha / 2);
            U.arc(g, x0, y0, rA, 0, r.alpha);
            U.s("line", { x1: xa + 2, y1: ya + 7, x2: x0 + rA * Math.cos(am), y2: y0 - rA * Math.sin(am), class: "thin" }, g);
            U.label(g, xa, ya, "α", { anchor: "start" });
          }
        }
      }
      /* Maße */
      if (lp > 8) {
        U.s("line", { x1: x0, y1: y0 + 13, x2: x0, y2: y0 + 33, class: "thin" }, g);
        U.s("line", { x1: Bx, y1: y0 + 13, x2: Bx, y2: y0 + 33, class: "thin" }, g);
        U.dim(g, x0, y0 + 27, Bx, y0 + 27, null);
      }
      U.label(g, x0 + lp / 2, y0 + 45, "l = " + sn(l, 3) + " m", { c: "H" });
      if (hp > 8) {
        U.s("line", { x1: Bx + 5, y1: Cy, x2: Bx + 30, y2: Cy, class: "thin" }, g);
        U.dim(g, Bx + 24, y0, Bx + 24, Cy, null);
      }
      U.label(g, Bx + 32, hp > 8 ? (y0 + Cy) / 2 : y0 - 16, "h = " + sn(h, 3) + " m", { c: "V", anchor: "start" });
      /* schräge Länge s entlang der Straße */
      if (Lp > 90 && aD < 75) {
        const t = 0.55, px = x0 + t * lp, py = y0 - t * hp, nx = -Math.sin(U.rad(aD)), ny = -Math.cos(U.rad(aD));
        const lab = U.label(g, px + nx * 17, py + ny * 17, "s = " + sn(r.s, 2) + " m", { c: "R" });
        rot(lab, -aD, px + nx * 17, py + ny * 17);
      } else if (Lp > 0.5) U.label(g, x0 + lp / 2 - 12, y0 - hp / 2, "s = " + sn(r.s, 2) + " m", { c: "R", anchor: "end" });
      /* Auto auf der Straße */
      if (aD < 35 && Lp > 160) car(x0 + 0.82 * lp, y0 - 0.82 * hp, aD);
      /* Schild + Kopfzeile */
      sign(95, 52, 140, y0, r.ok ? sn(r.prozent, 1) + " %" : r.h > 0 ? "∞ %" : "– %");
      text(405, 24, r.ok ? "Steigung " + sn(r.prozent, 2) + " %  →  Steigungswinkel α " + (ex(r.alpha, 2) ? "= " : "≈ ") + sn(r.alpha, 2) + "°"
        : r.h > 0 ? "l = 0: senkrechte Wand, Steigung nicht ausrechenbar" : "h = 0 und l = 0: keine Strecke, nichts zu rechnen");
      text(405, 44, "Zeichnung maßstäblich (h und l im gleichen Maßstab)", { cls: "ts", c: "G" });
      /* Griff in der bleibenden Gruppe */
      hg.style.display = "";
      [hHit, hDot].forEach(c => { c.setAttribute("cx", r1(Bx)); c.setAttribute("cy", r1(Cy)); });
      hint.textContent = "Tipp: Ziehe den Punkt oben an der Straße.";
    }

    /* ---------- Zeichnen: Gewinde ---------- */
    function drawGewinde(r) {
      hg.style.display = "none";
      if (!r.ok) {
        text(W / 2, Hh / 2, "Bitte d₂ und P größer als 0 wählen — sonst gibt es kein Gewinde.", { c: "F" });
        hint.textContent = "";
        return;
      }
      const G = GW[v.g], P = r.P, d2 = r.d2, n = r.n, Ph = r.Ph;
      const d = G ? G.d : d2 + 0.6495 * P, d3 = G ? G.d3 : Math.max(0.1 * d2, d2 - 0.5774 * P);
      const tr = !!(G && G.tr), cfr = tr ? 0.366 : 0.125, wfr = tr ? 0.33 : 0.25;
      /* Maßstab: Durchmesser 170 px; Teilung zwischen 10 und 36 px (sonst nicht maßstäblich) */
      const kr = 170 / d, ka = Math.min(Math.max(kr, 10 / P), 36 / P), exact = Math.abs(ka - kr) < 1e-9 * kr;
      const xc = 165, yTop = 64, yBot = 326, Lz = (yBot - yTop) / ka;
      const Y = z => yBot - z * ka, Ro = d / 2, Ri = d3 / 2;
      const zs = (Lz - 1.5 * Ph) / 2;                         /* hier beginnt der farbige Gang (linke Kante) */
      const fr = [cfr / 2, 0.5 - wfr / 2, 0.5 + wfr / 2, 1 - cfr / 2];
      const rAt = (z, z0) => {                                 /* Radius in mm; Spitzenmitten bei z0 + k·P */
        let u = ((z - z0) / P) % 1; if (u < 0) u += 1;
        if (u <= fr[0] || u >= fr[3]) return Ro;
        if (u < fr[1]) return Ro - (Ro - Ri) * (u - fr[0]) / (fr[1] - fr[0]);
        if (u <= fr[2]) return Ri;
        return Ri + (Ro - Ri) * (u - fr[2]) / (fr[3] - fr[2]);
      };
      const edge = (z0, sg) => {                               /* Umriss einer Seite von unten nach oben */
        const zz = [0, Lz];
        for (let k = Math.floor(-z0 / P) - 1; k <= Math.ceil((Lz - z0) / P) + 1; k++) fr.forEach(f => { const z = z0 + (k + f) * P; if (z > 0 && z < Lz) zz.push(z); });
        zz.sort((a, b) => a - b);
        return zz.map(z => [xc + sg * rAt(z, z0) * kr, Y(z)]);
      };
      const L = edge(zs, -1), Rr = edge(zs + Ph / 2, 1).reverse();
      U.s("line", { x1: xc, y1: yTop - 16, x2: xc, y2: yBot + 12, class: "help" }, g);
      U.s("path", { d: P2(L.concat(Rr)) + " Z", class: "body" }, g);
      /* Schraubenlinien vorne: x = xc − r·cos θ, z = zA + P_h·θ/(2π) */
      const helix = (zA, rad, th0, th1) => {
        const pts = [];
        for (let i = 0; i <= 18; i++) { const th = th0 + (th1 - th0) * i / 18; pts.push([xc - rad * kr * Math.cos(th), Y(zA + Ph * th / (2 * Math.PI))]); }
        return P2(pts);
      };
      const part = zA => [Math.max(0, -zA * 2 * Math.PI / Ph), Math.min(Math.PI, (Lz - zA) * 2 * Math.PI / Ph)];   /* am Schnitt oben/unten abschneiden */
      for (let k = Math.floor(-zs / P) - Math.ceil(Ph / (2 * P)) - 1; zs + k * P <= Lz; k++) {
        const zk = zs + k * P, a = part(zk), b = part(zk + P / 2);
        if (a[1] - a[0] > 0.05) stroke(helix(zk, Ro, a[0], a[1]), "K", 1.3);
        if (b[1] - b[0] > 0.05) U.s("path", { d: helix(zk + P / 2, Ri, b[0], b[1]), class: "thin" }, g);
      }
      /* ein Gang farbig: vorne – hinten (gestrichelt) – vorne */
      stroke(helix(zs, Ro, 0, Math.PI), "U", 3.2);
      stroke(helix(zs, Ro, Math.PI, 2 * Math.PI), "U", 2.2, "6 5");
      stroke(helix(zs, Ro, 2 * Math.PI, 3 * Math.PI), "U", 3.2);
      const dg = U.s("g", { class: "ar gU" }, g);
      [zs, zs + Ph].forEach(z => U.s("circle", { cx: r1(xc - Ro * kr), cy: r1(Y(z)), r: 4.5, class: "arh" }, dg));
      /* P_h links (gleicher Gang nach 1 Umdrehung), P rechts (Spitze → nächste Spitze) */
      const xL = xc - Ro * kr, xR = xc + Ro * kr;
      [zs, zs + Ph].forEach(z => U.s("line", { x1: xL - 5, y1: Y(z), x2: xL - 30, y2: Y(z), class: "thin" }, g));
      U.dim(g, xL - 24, Y(zs), xL - 24, Y(zs + Ph), null);
      U.label(g, xL - 32, Y(zs + Ph / 2), "P_h", { c: "V", anchor: "end" });
      const zr0 = zs + Ph / 2;
      [zr0, zr0 + P].forEach(z => U.s("line", { x1: xR + 5, y1: Y(z), x2: xR + 30, y2: Y(z), class: "thin" }, g));
      U.dim(g, xR + 24, Y(zr0), xR + 24, Y(zr0 + P), null);
      U.label(g, xR + 32, Y(zr0 + P / 2), "P", { c: "V", anchor: "start" });
      /* Flankendurchmesser d₂ */
      const yd = yBot + 24, x2a = xc - d2 / 2 * kr, x2b = xc + d2 / 2 * kr;
      [x2a, x2b].forEach(x => U.s("line", { x1: x, y1: yBot + 3, x2: x, y2: yd + 6, class: "help" }, g));
      U.dim(g, x2a, yd, x2b, yd, null);
      text(xc, yd + 18, "d₂ = " + sn(d2, 3) + " mm (Flankendurchmesser)", { cls: "ts", c: "G" });
      /* Titel links */
      const nm = tr ? "Tr " + sn(d, 1) + "×" + sn(Ph, 2) + (n > 1 ? " P" + sn(P, 2) : "") : G ? G.name : "eigenes Gewinde";
      text(xc, 22, nm + " · " + ["", "eingängig", "zweigängig", "dreigängig"][n]);
      text(xc, 42, exact ? "Seitenansicht (Ausschnitt)" : "Seitenansicht, nicht maßstäblich", { cls: "ts", c: "G" });
      /* Text mit zwei Indizes (P_h und n_G) — U.label kann nur einen */
      const tl = U.s("text", { x: xc, y: 394, class: "tv tV", "text-anchor": "middle", "dominant-baseline": "middle" }, g);
      [["P = " + sn(P, 3) + " mm   ·   P"], ["h", 1], [" = n"], ["G", 1], ["·P = " + sn(Ph, 3) + " mm"]].forEach(([s, sub], i, a) =>
        U.s("tspan", { dy: sub ? 4 : i && a[i - 1][1] ? -4 : null, "font-size": sub ? "74%" : null, text: s }, tl));

      /* ---------- rechts: Abwicklung einer Umdrehung ---------- */
      const q = r.tanphi, xA = 350, yB = 290;
      let bpx = 175, k = 1;
      const kraw = 150 / (q * bpx);
      for (const x of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100]) if (x <= kraw) k = x;
      let hpx = q * bpx * k;
      if (hpx > 210) { bpx = 210 / q; hpx = 210; }
      const xB = xA + bpx, yC = yB - hpx, aD = U.atan2(hpx, bpx);
      kUeb = k;
      text(xA + bpx / 2, 22, "Abwicklung: 1 Umdrehung");
      text(xA + bpx / 2, 42, k > 1 ? "senkrecht " + k + "-fach überhöht gezeichnet" : "maßstäblich gezeichnet", { cls: "ts", c: "G" });
      U.s("path", { d: P2([[xA, yB], [xB, yB], [xB, yC]]) + " Z", class: "body" }, g);
      if (k > 1) {
        U.s("line", { x1: xA, y1: yB, x2: xB, y2: yB - hpx / k, class: "help" }, g);
        U.label(g, xB + 8, yB - hpx / k - 4, "maßstäblich", { c: "G", v: true, anchor: "start" });
      }
      stroke(P2([[xA, yB], [xB, yB]]), "H", 3.5);
      stroke(P2([[xB, yB], [xB, yC]]), "V", 3.5);
      stroke(P2([[xA, yB], [xB, yC]]), "U", 3.5);
      U.rightAngle(g, xB, yB, 90, 11);
      U.arc(g, xA, yB, 44, 0, aD, { label: "φ", lr: 12 });
      const mx = (xA + xB) / 2, my = (yB + yC) / 2, nx = -Math.sin(U.rad(aD)), ny = -Math.cos(U.rad(aD));
      rot(U.label(g, mx + nx * 15, my + ny * 15, "Gewindegang (abgewickelt)", { c: "U", v: true }), -aD, mx + nx * 15, my + ny * 15);
      U.dim(g, xA, yB + 22, xB, yB + 22, null);
      U.label(g, mx, yB + 40, "π · d₂ = " + sn(r.U, 3) + " mm", { c: "H" });
      /* P_h-Beschriftung mittig an der senkrechten Seite — aber mindestens 20 px über „maßstäblich“ */
      const yPh = k > 1 ? Math.min(yB - hpx / 2, yB - hpx / k - 24) : yB - hpx / 2;
      U.label(g, xB + 12, yPh, "P_h = " + sn(Ph, 3) + " mm", { c: "V", anchor: "start" });
      U.label(g, xA + 95, yB + 74, "tan φ = P_h : (π · d₂) ≈ " + sn(q, 4), { v: true });
      text(xA + 95, yB + 96, "φ ≈ " + sn(r.phi, 2) + "°  (wie eine Straße mit " + sn(r.prozent, 1) + " %)", { c: "U" });
      text(xA + 95, yB + 118, "n = " + sn(r.z, 1) + " Umdrehungen  →  s = " + sn(r.s, 3) + " mm");
      hint.textContent = "Farbig: ein Gewindegang — vorne durchgezogen, hinten gestrichelt.";
    }

    /* ---------- Rechnung, die mitläuft: Straße ---------- */
    function stepsStrasse(r) {
      const st = [], pA = v.art === "p";
      const hT = tn(r.h, 3), lT = tn(r.l, 3), sT = tn(r.s, 3);
      if (pA) {
        st.push({ h: "Was ist gegeben?", m: String.raw`\text{Steigung} = ${tn(v.p, 2)}\,\%,\qquad \cH{l} = ${lT}\,\text{m}`,
          t: "Auf dem Verkehrsschild steht die Steigung in <b>Prozent</b>. <b>l</b> ist die <b>waagerechte Länge</b> (magenta) — die Strecke, wie man sie auf einer Landkarte abmessen würde, nicht der schräge Weg auf der Straße. Gesucht: Wie hoch geht es, und wie groß ist der <b>Steigungswinkel α</b>?" });
        st.push({ h: "Prozent in eine Dezimalzahl umwandeln", m: String.raw`${tn(v.p, 2)}\,\% = \frac{${tn(v.p, 2)}}{100} ${eq(r.ratio, 4)} ${U.ts(r.ratio, 4)}`,
          t: "„Prozent“ heißt „von Hundert“: " + sn(v.p, 2) + " % sind " + sn(v.p, 2) + " Hundertstel. Darum teilst du die Prozentzahl durch 100." });
        st.push({ h: "Wie hoch geht es? (Höhe h)", m: [
          String.raw`\frac{\cV{h}}{\cH{l}} ${eq(r.ratio, 4)} ${U.ts(r.ratio, 4)} \qquad\Big|\cdot \cH{l}`,
          String.raw`\cV{h} = ${U.ts(r.ratio, 4)}\cdot \cH{l} = ${U.ts(r.ratio, 4)}\cdot ${lT}\,\text{m} ${eq(r.h, 3)} \underline{\underline{${hT}\,\text{m}}}`],
          t: "Steigung heißt immer: <b>Höhe durch waagerechte Länge</b>. Um h allein zu haben, multiplizierst du beide Seiten mit l — links kürzt sich l dann weg. Bedeutung: Auf " + sn(r.l, 3) + " m waagerecht geht es " + sn(r.h, 3) + " m nach oben." });
      } else {
        st.push({ h: "Was ist gegeben?", m: String.raw`\cV{h} = ${hT}\,\text{m},\qquad \cH{l} = ${lT}\,\text{m}`,
          t: "<b>h</b> ist die <b>Höhe</b>, die man gewinnt (senkrecht, grün). <b>l</b> ist die <b>waagerechte Länge</b> (magenta) — die Strecke, wie man sie auf einer Landkarte abmessen würde, nicht der schräge Weg auf der Rampe. Gesucht: Steigung in Prozent und <b>Steigungswinkel α</b>." });
        if (!r.ok) {
          st.push({ h: "Achtung: waagerechte Länge l = 0", k: "warn", m: String.raw`\text{Steigung} = \frac{\cV{h}}{\cH{l}} = \frac{${hT}\,\text{m}}{0\,\text{m}} \quad\Rightarrow\quad \text{durch 0 teilen geht nicht!}`,
            t: r.h > 0 ? "Ohne waagerechte Länge geht es <b>senkrecht</b> nach oben — das ist eine Wand. Der Winkel wäre 90°, die Steigung in Prozent „unendlich groß“. Stell l größer als 0 ein."
              : "Höhe und Länge sind beide 0 — dann gibt es gar keine Strecke. Stell l größer als 0 ein." });
          return st;
        }
        st.push({ h: "Steigung = Höhe durch waagerechte Länge", m: String.raw`\text{Steigung} = \frac{\cV{h}}{\cH{l}} = \frac{${hT}\,\text{m}}{${lT}\,\text{m}} ${eq(r.ratio, 4)} ${U.ts(r.ratio, 4)}`,
          t: "Die Steigung sagt: <b>Wie viele Meter geht es nach oben, wenn man 1 Meter waagerecht vorankommt?</b> Oben und unten im Bruch steht „m“ — die Einheit kürzt sich weg. Die Steigung ist deshalb eine <b>reine Zahl ohne Einheit</b>." });
        st.push({ h: "In Prozent umrechnen", m: String.raw`\text{Steigung} = ${U.ts(r.ratio, 4)}\cdot 100\,\% ${eq(r.prozent, 2)} \underline{\underline{${tn(r.prozent, 2)}\,\%}}`,
          t: "„Prozent“ heißt „von Hundert“, und 100 % ist dasselbe wie 1. Mal 100 % ändert den Wert also nicht — es schreibt ihn nur anders. Bedeutung: Auf <b>100 m</b> waagerecht geht es <b>" + sn(r.prozent, 2) + " m</b> nach oben." });
      }
      st.push({ h: "Das rechtwinklige Dreieck", m: [String.raw`\text{Hypotenuse} = \cR{s}\ \ (\text{schräge Straße})`,
        String.raw`\text{Ankathete von }\alpha = \cH{l}\ \ (\text{liegt am Winkel an})`, String.raw`\text{Gegenkathete von }\alpha = \cV{h}\ \ (\text{liegt gegenüber})`],
        t: "Höhe h und waagerechte Länge l stehen senkrecht aufeinander. Zusammen mit der schrägen Straße s bilden sie ein <b>rechtwinkliges Dreieck</b> (rechter Winkel unten rechts in der Zeichnung). Der Steigungswinkel α liegt unten links, zwischen Boden und Straße. Vom Winkel α aus gesehen: l <b>liegt am Winkel an</b> → Ankathete. h <b>liegt gegenüber</b> → Gegenkathete. Die Straße s liegt gegenüber dem rechten Winkel → <b>Hypotenuse</b>." });
      st.push({ h: "Welche Winkelfunktion? → tan", m: String.raw`\tan\alpha = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{\cV{h}}{\cH{l}}`,
        t: "Wir kennen h und l, also <b>Gegenkathete und Ankathete</b>. Die Winkelfunktion, in der genau diese beiden vorkommen, ist der <b>Tangens</b> (sin und cos bräuchten die Hypotenuse). Und h/l ist genau die Steigung von eben: <b>Die Steigung ist der Tangens des Steigungswinkels.</b>" });
      st.push({ h: "Winkel ausrechnen mit tan⁻¹", m: [
        String.raw`\tan\alpha ${pA ? eq(r.ratio, 4) : String.raw`= \frac{${hT}\,\text{m}}{${lT}\,\text{m}} ${eq(r.ratio, 4)}`} ${U.ts(r.ratio, 4)} \qquad\Big|\ \tan^{-1}`,
        String.raw`\alpha = \tan^{-1}(${U.ts(r.ratio, 4)}) ${eq(r.alpha, 2)} \underline{\underline{${U.tdeg(r.alpha, 2)}}}`],
        t: "<b>tan⁻¹</b> (gesprochen „Tangens hoch minus eins“ oder „Arkustangens“) macht den Tangens rückgängig: Er bekommt das Verhältnis und gibt den Winkel zurück. Taschenrechner: <b>SHIFT</b> und dann <b>tan</b> — der Rechner muss auf <b>DEG</b> (Grad) stehen." + (r.h === 0 ? " Ohne Höhe ist die Straße flach: 0 % und 0°." : "") });
      st.push({ h: "Länge der schrägen Strecke (Pythagoras)", m: [
        String.raw`\cR{s}^2 = \cH{l}^2 + \cV{h}^2 \qquad\Big|\ \sqrt{\phantom{x}}`,
        String.raw`\cR{s} = \sqrt{\cH{l}^2 + \cV{h}^2} = \sqrt{(${lT}\,\text{m})^2 + (${hT}\,\text{m})^2} = \sqrt{${tn(r.l * r.l, 4)}\,\text{m}^2 + ${tn(r.h * r.h, 4)}\,\text{m}^2} ${eq(r.s, 3)} ${sT}\,\text{m}`],
        t: "So lang ist die Straße selbst — diesen Weg fährt das Auto wirklich. Die Wurzel zieht man auf beiden Seiten, damit links s statt s² steht. " +
          (r.s - r.l < 0.02 * r.l ? "Bei einer flachen Straße ist s kaum länger als l." : "Bei einer steilen Strecke ist s deutlich länger als l.") });
      const sinv = r.s > 0 ? r.h / r.s : 0;
      st.push({ h: "Probe mit sin (andere Seiten, gleicher Winkel)", k: "res", m: [
        String.raw`\sin\alpha = \frac{\text{Gegenkathete}}{\text{Hypotenuse}} = \frac{\cV{h}}{\cR{s}} = \frac{${hT}\,\text{m}}{${sT}\,\text{m}} \approx ${U.ts(sinv, 4)}`,
        String.raw`\alpha = \sin^{-1}(${U.ts(sinv, 4)}) \approx ${U.tdeg(U.deg(Math.asin(sinv)), 2)}\;\checkmark`],
        t: "Mit Gegenkathete h und Hypotenuse s gehört der <b>Sinus</b> dazu. Kommt derselbe Winkel heraus, stimmt die Rechnung." });
      st.push({ h: "100 % sind 45° — nicht 90°!", k: "info", m: String.raw`\cV{h} = \cH{l}\;\Rightarrow\;\tan\alpha = 1\;\Rightarrow\;\alpha = \tan^{-1}(1) = 45^\circ \;\;\widehat{=}\;\; 100\,\%`,
        t: "Bei 100 % Steigung geht es genauso weit hoch wie nach vorne. Das ist ein 45°-Winkel (gestrichelte Hilfslinie in der Zeichnung). Prozent und Grad wachsen <b>nicht</b> im gleichen Takt: 200 % sind erst 63,4°, und eine senkrechte Wand (90°) hätte „unendlich viel Prozent“." });
      if (r.s > 0 && r.h > 0 && U.round(sinv * 100, 2) !== U.round(r.prozent, 2)) st.push({ h: "Typische Falle: durch s statt durch l teilen", k: "info",
        m: String.raw`\frac{\cV{h}}{\cR{s}}\cdot 100\,\% = \frac{${hT}\,\text{m}}{${sT}\,\text{m}}\cdot 100\,\% \approx ${tn(sinv * 100, 2)}\,\% \;\neq\; ${tn(r.prozent, 2)}\,\%`,
        t: "Wer durch die schräge Länge s teilt, rechnet den <b>Sinus</b> aus, nicht die Steigung. Bei flachen Straßen ist der Unterschied klein, bei steilen Rampen groß. Die Steigung gehört immer zur <b>waagerechten</b> Länge l." });
      st.push({ h: "Weiter zum Gewinde", k: "info", t: "Ein Gewinde ist eine Straße, die um eine Schraube gewickelt ist. Schalte oben auf „Gewinde“: Dort ist der Umfang π·d₂ die waagerechte Länge und die Steigung P<sub>h</sub> die Höhe." });
      return st;
    }

    /* ---------- Rechnung, die mitläuft: Gewinde ---------- */
    function stepsGewinde(r) {
      const G = GW[v.g], st = [], n = r.n, z = r.z;
      const PT = tn(r.P, 3), d2T = tn(r.d2, 3), PhT = tn(r.Ph, 3), umT = tn(r.U, 3);
      const nWort = ["", "eingängig", "zweigängig", "dreigängig"][n];
      let t0;
      if (G && G.tr) t0 = "<b>Tr 24×5</b> bedeutet: <b>Trapezgewinde</b> mit 24 mm Außendurchmesser und der Teilung P = 5 mm. Trapezgewinde nimmt man für <b>Bewegungsschrauben</b> (Schraubstock, Leitspindel der Drehmaschine, Wagenheber). Der Flankendurchmesser ist hier d₂ = d − P/2 = 24 mm − 2,5 mm = 21,5 mm." +
        (n > 1 ? " Mehrgängig schreibt man <b>Tr 24×" + sn(r.Ph, 2) + " P5</b>: Die erste Zahl nach dem × ist dann P<sub>h</sub>, hinter dem P steht die Teilung." : "");
      else if (G) t0 = "<b>" + G.name + "</b> bedeutet: <b>metrisches ISO-Gewinde</b> mit " + G.d + " mm Außendurchmesser. P und d₂ stehen in der Gewindetabelle (Tabellenbuch, DIN 13). Den Kerndurchmesser d₃ = " + sn(G.d3, 3) + " mm brauchst du erst beim Thema Spannung." +
        (n > 1 ? " (Metrische Befestigungsschrauben sind in Wirklichkeit eingängig — mehrgängig ist hier nur zum Ausprobieren.)" : "");
      else t0 = "Eigene Werte: Du gibst den Flankendurchmesser d₂ und die Teilung P selbst vor.";
      st.push({ h: "Was ist gegeben?", t0,
        m: [String.raw`P = ${PT}\,\text{mm},\qquad d_2 = ${d2T}\,\text{mm}`, String.raw`n_G = ${n}\ \ (\text{${nWort}}),\qquad n = ${tn(z, 1)}\ \text{Umdrehungen}`],
        t: "<b>P</b> ist die <b>Teilung</b> (bei eingängigen Gewinden auch einfach „Steigung“): der Abstand von einer Gewindespitze zur nächsten, entlang der Schraube gemessen. <b>d₂</b> ist der <b>Flankendurchmesser</b>: der Durchmesser in halber Höhe der Gewindeflanken — dort liegt die Mutter auf, darum rechnet man mit ihm. <b>n<sub>G</sub></b> ist die <b>Gangzahl</b> (wie viele Gewindegänge nebeneinander laufen), <b>n</b> die Zahl der <b>Umdrehungen</b>." });
      if (!r.ok) {
        st.push({ h: "Achtung: so gibt es kein Gewinde", k: "warn",
          m: !(r.d2 > 0) ? String.raw`\pi\cdot d_2 = \pi\cdot 0\,\text{mm} = 0\,\text{mm}\quad\Rightarrow\quad \tan\varphi = \frac{P_h}{0}\ \text{— durch 0 teilen geht nicht!}` : String.raw`P = 0\,\text{mm}\quad\Rightarrow\quad P_h = 0\,\text{mm}`,
          t: !(r.d2 > 0) ? "Ohne Durchmesser gibt es keinen Umfang — und durch 0 kann man nicht teilen. Stell d₂ größer als 0 ein." : "Ohne Teilung sind die Gewindegänge einfache Ringe: Die Mutter würde sich drehen, aber nicht vorankommen. Stell P größer als 0 ein." });
        return st;
      }
      if (!G && r.P > r.d2) st.push({ h: "Hinweis", k: "warn", t: "Die Teilung ist größer als der Flankendurchmesser — so ein Gewinde gibt es praktisch nicht. Rechnen kann man trotzdem." });
      st.push({ h: "Die Idee: Gewinde = aufgewickelte schiefe Ebene",
        m: String.raw`\text{1 Umdrehung abwickeln:}\qquad \underbrace{\cH{\pi\cdot d_2}}_{\text{waagerecht}}\quad\text{und}\quad \underbrace{\cV{P_h}}_{\text{senkrecht}}`,
        t: "Stell dir vor, du schneidest einen Gewindegang nach genau einer Umdrehung ab und rollst ihn flach aus — wie das Etikett einer Dose. Dann entsteht ein <b>rechtwinkliges Dreieck</b> (rechts in der Zeichnung): waagerecht der Weg einmal um die Schraube herum (der <b>Umfang</b>), senkrecht das Stück, um das der Gang dabei nach oben kommt (<b>P<sub>h</sub></b>). Der Gang selbst ist die schräge Seite — wie eine Straße, die einen Berg hinaufführt." });
      st.push({ h: "Umfang am Flankendurchmesser", m: String.raw`\cH{\pi\cdot d_2} = \pi\cdot ${d2T}\,\text{mm} \approx ${umT}\,\text{mm}`,
        t: "Der Umfang eines Kreises ist <b>π mal Durchmesser</b> (π ≈ 3,1416). Das ist die waagerechte Seite des Dreiecks." });
      st.push({ h: "Steigung pro Umdrehung P<sub>h</sub>", m: String.raw`\cV{P_h} = n_G\cdot P = ${n}\cdot ${PT}\,\text{mm} = ${PhT}\,\text{mm}`,
        t: (n === 1 ? "Eingängig (n<sub>G</sub> = 1): Es gibt nur einen Gewindegang. Nach einer Umdrehung ist er genau eine Teilung P weiter — darum ist hier P<sub>h</sub> = P."
          : nWort[0].toUpperCase() + nWort.slice(1) + " (n<sub>G</sub> = " + n + "): " + n + " Gewindegänge laufen nebeneinander die Schraube hinauf (wie die Streifen einer Zuckerstange). Zwischen zwei Spitzen <b>desselben</b> Gangs liegen deshalb " + n + " Teilungen. Pro Umdrehung kommt die Mutter n<sub>G</sub>·P weit — " + n + "-mal so weit wie eingängig.") +
          " (Im Tabellenbuch steht oft P<sub>h</sub> = n·P — dort ist n die Gangzahl. Hier heißt sie n<sub>G</sub>, weil n schon die Zahl der Umdrehungen ist.)" });
      st.push({ h: "Das rechtwinklige Dreieck", m: [String.raw`\text{Hypotenuse} = \text{abgewickelter Gang}`,
        String.raw`\text{Ankathete von }\varphi = \cH{\pi\cdot d_2}\ \ (\text{liegt am Winkel an})`, String.raw`\text{Gegenkathete von }\varphi = \cV{P_h}\ \ (\text{liegt gegenüber})`],
        t: "Der Steigungswinkel φ liegt unten links zwischen der Waagerechten (dem Umfang) und dem Gang. Vom Winkel φ aus gesehen liegt π·d₂ <b>am Winkel an</b> → Ankathete. P<sub>h</sub> liegt <b>gegenüber</b> → Gegenkathete. Beide sind bekannt, die Hypotenuse brauchen wir nicht → wir nehmen den <b>Tangens</b>." });
      st.push({ h: "Steigungswinkel mit tan", m: [
        String.raw`\tan\varphi = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{\cV{P_h}}{\cH{\pi\cdot d_2}} = \frac{${PhT}\,\text{mm}}{${umT}\,\text{mm}} \approx ${U.ts(r.tanphi, 4)} \qquad\Big|\ \tan^{-1}`,
        String.raw`\varphi = \tan^{-1}(${U.ts(r.tanphi, 4)}) \approx \underline{\underline{${U.tdeg(r.phi, 2)}}}`],
        t: "Oben und unten steht „mm“ — die Einheit kürzt sich weg. <b>tan⁻¹</b> (SHIFT und dann tan, Rechner auf <b>DEG</b>) macht aus dem Verhältnis den Winkel." });
      st.push({ h: "Weg nach n Umdrehungen", m: String.raw`s = n\cdot \cV{P_h} = ${tn(z, 1)}\cdot ${PhT}\,\text{mm} ${eq(r.s, 3)} \underline{\underline{${tn(r.s, 3)}\,\text{mm}}}`,
        t: z > 0 ? "Bei jeder vollen Umdrehung bewegt sich die Mutter (oder die Schraube) um P<sub>h</sub> entlang der Achse. Bei n Umdrehungen also n-mal so weit." : "Ohne Drehung bewegt sich nichts: s = 0." });
      st.push({ h: "Vergleich mit einer Straße", k: "info", m: String.raw`\tan\varphi\cdot 100\,\% \approx ${U.ts(r.tanphi, 4)}\cdot 100\,\% \approx ${tn(r.prozent, 2)}\,\%`,
        t: "Als Straße wäre dieser Gewindegang eine Steigung von etwa " + sn(r.prozent, 1) + " %" + (r.prozent < 10 ? " — so steil wie eine ganz normale Landstraße. So flach ist ein Gewinde!" : ".") +
          (kUeb > 1 ? " Darum ist die Zeichnung rechts senkrecht " + kUeb + "-fach überhöht; die gestrichelte Linie zeigt die echte Neigung." : " Die Zeichnung rechts ist maßstäblich.") });
      const phR = U.round(r.phi, 2);
      st.push({ h: "Probe", k: "res", m: String.raw`\cH{\pi\cdot d_2}\cdot\tan\varphi = ${umT}\,\text{mm}\cdot\tan ${U.tdeg(phR, 2)} \approx ${tn(r.U * U.tan(phR), 2)}\,\text{mm} \approx \cV{P_h}\;\checkmark`,
        t: "Rückwärts: Ankathete mal tan φ ergibt die Gegenkathete. Kommt wieder P<sub>h</sub> heraus, stimmt der Winkel (kleine Abweichungen kommen vom Runden)." });
      st.push({ h: "Warum sind Befestigungsgewinde so flach?", k: "info",
        t: "Die Regelgewinde M4 … M24 haben Steigungswinkel von nur etwa 2,5° bis 3,6°. Auf so einer flachen „Rampe“ hält die Reibung die Mutter fest: Sie dreht sich unter Last nicht von selbst los (<b>selbsthemmend</b>). Mehrgängige Gewinde haben einen größeren Winkel — man kommt pro Umdrehung weiter, aber die Selbsthemmung kann verloren gehen." });
      return st;
    }

    function upd() {
      const r = T.compute(v);
      svg.removeChild(g); g = U.s("g", {}); svg.insertBefore(g, hg);   /* Zeichnung immer UNTER den Griff */
      if (v.mode === "gewinde") {
        geo = null;
        drawGewinde(r);
        ctx.showOut(r.ok ? [{ l: "Steigungswinkel φ", v: U.fs(r.phi, 2) + "°", c: "U" }, { l: String.raw`\(P_h\) pro Umdrehung`, v: sn(r.Ph, 3) + " mm", c: "V" },
          { l: String.raw`Umfang \(\pi\cdot d_2\)`, v: sn(r.U, 2) + " mm", c: "H" }, { l: "Weg s bei n = " + U.fs(r.z, 1), v: sn(r.s, 3) + " mm", c: "K" }]
          : [{ l: "Steigungswinkel φ", v: "—", c: "U" }]);
        U.steps(ctx.form, stepsGewinde(r));
      } else {
        drawStrasse(r);
        ctx.showOut([{ l: "Steigung", v: r.ok ? sn(r.prozent, 2) + " %" : "—", c: "U" }, { l: "Steigungswinkel α", v: isFinite(r.alpha) ? U.fs(r.alpha, 2) + "°" : "—", c: "U" },
          v.art === "p" ? { l: String.raw`Höhe \(\cV{h}\)`, v: sn(r.h, 3) + " m", c: "V" } : { l: String.raw`schräge Länge \(\cR{s}\)`, v: sn(r.s, 3) + " m", c: "R" }]);
        U.steps(ctx.form, stepsStrasse(r));
      }
    }
    build();
  }
};
