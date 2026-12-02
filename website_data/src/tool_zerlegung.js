/* =====================================================================
   WERKZEUG „Kraft zerlegen“ (Thema 1) — zugleich VORLAGE für alle Werkzeuge.
   Aufbau eines Werkzeugs:
     key, thema, title, teaser (Startseite), intro, howto (HTML, Formeln mit \( \)),
     presets  : [{id, label, v:{…Startwerte…}}]   → Knöpfe „Beispiele“, Link #/tool/<key>/<id>
     compute(v): REINE Rechnung ohne DOM → Ergebnisobjekt (wird im Selbsttest gegen tests geprüft)
     tests    : [{preset, expect:{name:zahl}, tol?}]
     mount(ctx): Grafik in ctx.viz, Regler in ctx.ctl, Kacheln über ctx.showOut([...]),
                 mitlaufende Rechnung über U.steps(ctx.form, [...]). Rückgabe optional: Aufräumfunktion.
   TeX in JS immer mit String.raw`…${zahl}…` schreiben; Zahlen mit U.t / U.ts / U.tp (Komma als {,}).
   Farben: \cF{} gegebene Kraft, \cH{} waagerecht, \cV{} senkrecht, \cR{} Resultierende, \cU{} gesucht, \cM{} Moment.
   ===================================================================== */
TOOL.zerlegung = {
  key: "zerlegung", thema: "zerlegung",
  title: "Kraft zerlegen",
  teaser: "Ziehe an der Pfeilspitze: Waagerechter und senkrechter Anteil rechnen sich mit sin und cos sofort mit — auch an der schiefen Ebene.",
  intro: String.raw`Eine schräge Kraft \(\cF{F}\) wirkt gleichzeitig ein Stück <b>waagerecht</b> und ein Stück <b>senkrecht</b>.
    Hier siehst du, wie groß diese beiden Anteile \(\cH{F_H}\) und \(\cV{F_V}\) sind — und warum man dafür genau
    \(\cos\) oder \(\sin\) nimmt. Rechts läuft die komplette Rechnung mit deinen Zahlen mit.`,
  howto: String.raw`<ul>
    <li><b>Ziehen:</b> Fasse den Kreis an der roten Pfeilspitze und ziehe — Betrag und Richtung ändern sich.</li>
    <li><b>Winkel bezogen auf:</b> Stell um zwischen „Waagerechte“ und „Senkrechte“. Achte darauf, wie aus \(\cos\) ein \(\sin\) wird —
      das ist die häufigste Falle in Klassenarbeiten.</li>
    <li><b>Schiefe Ebene:</b> Das Gewicht eines Körpers auf einer Rampe wird in die Hangabtriebskraft (zieht den Hang hinunter)
      und die Normalkraft (drückt auf die Rampe) zerlegt.</li></ul>`,
  presets: [
    { id: "std", label: "20 kN unter 30°", v: { mode: "frei", F: 20, phi: 30, ref: "w" } },
    { id: "links", label: "nach links oben", v: { mode: "frei", F: 20, phi: 150, ref: "w" } },
    { id: "senkrecht", label: "Winkel zur Senkrechten", v: { mode: "frei", F: 12, phi: 60, ref: "s" } },
    { id: "a49F1", label: "B 49: Kraft F₁", v: { mode: "frei", F: 8.5, phi: 210, ref: "w" } },
    { id: "a49F2", label: "B 49: Kraft F₂", v: { mode: "frei", F: 14.72, phi: 300, ref: "w" } },
    { id: "ebene", label: "Schiefe Ebene", v: { mode: "ebene", G: 10, a: 30 } }
  ],
  compute(v) {
    if (v.mode === "ebene") {
      const FHA = v.G * U.sin(v.a), FN = v.G * U.cos(v.a);
      return { FHA, FN, check: Math.hypot(FHA, FN) };
    }
    const H = v.F * U.cos(v.phi), V = v.F * U.sin(v.phi);
    const alpha = U.atan2(Math.abs(V), Math.abs(H));          /* spitzer Winkel zur Waagerechten, 0…90° */
    return { H, V, alpha, gamma: 90 - alpha, check: Math.hypot(H, V) };
  },
  tests: [
    { preset: "std", expect: { H: 17.3205, V: 10, alpha: 30 } },
    { preset: "links", expect: { H: -17.3205, V: 10, alpha: 30 } },
    { preset: "senkrecht", expect: { H: 6, V: 10.3923, gamma: 30 } },
    { preset: "a49F1", expect: { H: -7.3612, V: -4.25 } },
    { preset: "ebene", expect: { FHA: 5, FN: 8.6603 } }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    const W = 640, Hh = 470;
    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Zeichnung der Kraft und ihrer Anteile" }, ctx.viz);
    const hint = U.el("div", { class: "vhint" }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    /* bleibende Gruppe für den Zieh-Griff (wird nie neu angelegt) */
    const hg = U.s("g", { class: "gF" }, svg);
    const hHit = U.s("circle", { r: 22, class: "hit" }, hg), hDot = U.s("circle", { r: 8, class: "handle" }, hg);
    let geo = { cx: 0, cy: 0, s: 1 };
    U.drag(svg, hg, (x, y) => {
      if (v.mode === "ebene") return;
      dragging = true;
      const F = Math.min(100, Math.hypot(x - geo.cx, y - geo.cy) / geo.s), phi = Math.round(U.atan2(geo.cy - y, x - geo.cx)) % 360;
      v.F = Math.round(F * 10) / 10; v.phi = phi;
      ctl.F.set(v.F); ctl.phi.set(v.phi); upd();
    }, () => { dragging = false; upd(); });

    /* ---------- Regler ---------- */
    const mode = U.seg(ctx.ctl, { label: "Art", value: v.mode, options: [["frei", "Kraft zerlegen"], ["ebene", "Schiefe Ebene"]], on: m => { v.mode = m; build(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);
    let ctl = {};
    let range = 0;                                  /* Maßstab (kN, die ~190 px entsprechen) */
    let dragging = false;

    function build() {
      U.clear(box); ctl = {};
      if (v.mode === "ebene") {
        if (v.G == null) v.G = 10; if (v.a == null) v.a = 30;
        ctl.G = U.slider(box, { label: String.raw`Gewichtskraft \(\cF{F_G}\)`, min: 0, max: 100, step: 0.5, value: v.G, unit: "kN", d: 1, on: x => { v.G = x; upd(); } });
        ctl.a = U.slider(box, { label: String.raw`Neigungswinkel \(\alpha\)`, min: 0, max: 80, step: 1, value: v.a, unit: "°", d: 0, on: x => { v.a = x; upd(); } });
      } else {
        if (v.F == null) v.F = 20; if (v.phi == null) v.phi = 30; if (!v.ref) v.ref = "w";
        ctl.F = U.slider(box, { label: String.raw`Betrag \(\cF{F}\)`, min: 0, max: 100, step: 0.1, value: v.F, unit: "kN", d: 2, on: x => { v.F = x; upd(); } });
        ctl.phi = U.slider(box, { label: String.raw`Richtung \(\varphi\) (ab „nach rechts“, gegen den Uhrzeiger)`, min: 0, max: 359, step: 1, value: v.phi, unit: "°", d: 0, on: x => { v.phi = x; upd(); } });
        ctl.ref = U.seg(box, { label: "Winkel bezogen auf", value: v.ref, options: [["w", "Waagerechte"], ["s", "Senkrechte"]], on: x => { v.ref = x; upd(); } });
      }
      range = 0;
      upd();
    }

    function rescale(val) {
      if (dragging && range) return;
      if (!range || val > range * 0.98 || val < range * 0.35) range = U.nice(Math.max(val, 1) * 1.12);
    }

    /* ---------- Zeichnen: frei ---------- */
    function drawFrei(r) {
      rescale(v.F);
      const cx = W / 2, cy = Hh / 2 + 10, s = 195 / range;
      /* Raster + Achsen */
      const step = range / 5;
      for (let k = -6; k <= 6; k++) {
        const x = cx + k * step * s, y = cy - k * step * s;
        if (x > 20 && x < W - 20) U.s("line", { x1: x, y1: 25, x2: x, y2: Hh - 25, class: "grid" }, g);
        if (y > 25 && y < Hh - 20) U.s("line", { x1: 20, y1: y, x2: W - 20, y2: y, class: "grid" }, g);
      }
      U.arrow(g, 22, cy, W - 18, cy, { c: "G", w: 1.3, head: 10 });
      U.arrow(g, cx, Hh - 22, cx, 18, { c: "G", w: 1.3, head: 10 });
      U.label(g, W - 24, cy + 16, "H (waagerecht) +", { c: "G", v: true, anchor: "end" });
      U.label(g, cx + 8, 26, "V (senkrecht) +", { c: "G", v: true, anchor: "start" });
      U.label(g, cx + step * s, cy + 14, U.fs(step, 2) + " kN", { c: "G", v: true });

      const tx = cx + r.H * s, ty = cy - r.V * s;
      /* Dreieck füllen, Hilfslinien */
      if (Math.abs(r.H) * s > 3 && Math.abs(r.V) * s > 3) {
        U.s("path", { d: "M" + cx + "," + cy + " L" + tx + "," + cy + " L" + tx + "," + ty + "z", class: "fillF" }, g);
        U.s("line", { x1: cx, y1: ty, x2: tx, y2: ty, class: "help" }, g);
        U.rightAngle(g, tx, cy, r.H > 0 ? (r.V > 0 ? 90 : 180) : (r.V > 0 ? 0 : 270), 13);   /* Schenkel: zurück zum Ursprung und hoch/runter zur Spitze */
      }
      /* Anteile */
      U.arrow(g, cx, cy, tx, cy, { c: "H", w: 3, dash: true });
      U.arrow(g, tx, cy, tx, ty, { c: "V", w: 3, dash: true });
      /* Kraft */
      U.arrow(g, cx, cy, tx, ty, { c: "F", w: 4 });
      /* Winkelbogen */
      const ra = 46;
      if (v.F > 0 && r.alpha > 0.5 && r.alpha < 89.5) {
        const base = v.ref === "w" ? (r.H >= 0 ? 0 : 180) : (r.V >= 0 ? 90 : 270);
        const delta = ((U.atan2(r.V, r.H) - base + 540) % 360) - 180;      /* kürzester Weg von der Achse zur Kraft */
        U.arc(g, cx, cy, ra, base, base + delta, { label: (v.ref === "w" ? "α = " + U.fs(r.alpha, 1) : "γ = " + U.fs(r.gamma, 1)) + "°", v: true, lr: 26 });
      }
      /* Beschriftungen */
      /* F-Beschriftung bei 70 % der Pfeillänge, auf der Seite, die vom Dreieck (und der H-Achse) weg zeigt */
      const L = Math.hypot(tx - cx, ty - cy) || 1;
      let nx = -(ty - cy) / L, ny = (tx - cx) / L;
      if ((r.V >= 0 && ny > 0) || (r.V < 0 && ny < 0)) { nx = -nx; ny = -ny; }
      U.label(g, cx + 0.7 * (tx - cx) + nx * 24, cy + 0.7 * (ty - cy) + ny * 24, "F = " + U.fs(v.F, 2) + " kN", { c: "F", anchor: nx > 0.3 ? "start" : nx < -0.3 ? "end" : "middle" });
      if (Math.abs(r.H) * s > 2) U.label(g, (cx + tx) / 2, cy + (r.V >= 0 ? 20 : -16), "F_H = " + U.fs(r.H, 2) + " kN", { c: "H" });
      if (Math.abs(r.V) * s > 2) U.label(g, tx + (r.H >= 0 ? 12 : -12), (cy + ty) / 2, "F_V = " + U.fs(r.V, 2) + " kN", { c: "V", anchor: r.H >= 0 ? "start" : "end" });
      /* Griff: liegt in der BLEIBENDEN Gruppe hg (sonst geht beim Neuzeichnen das Festhalten der Maus verloren) */
      hg.style.display = "";
      hHit.setAttribute("cx", tx); hHit.setAttribute("cy", ty); hDot.setAttribute("cx", tx); hDot.setAttribute("cy", ty);
      geo = { cx, cy, s };
      hint.textContent = "Tipp: Ziehe an der Pfeilspitze.";
    }

    /* ---------- Zeichnen: schiefe Ebene ---------- */
    function drawEbene(r) {
      const a = v.a, ar = U.rad(a);
      const Ax = 70, Ay = 420;
      const Lb = Math.min(470, a > 0 ? 300 / Math.tan(ar) : 470);
      const Bx = Ax + Lb, Cy = Ay - Lb * Math.tan(ar);
      U.s("path", { d: "M" + Ax + "," + Ay + " L" + Bx + "," + Ay + " L" + Bx + "," + Cy + "z", class: "body" }, g);
      U.ground(g, 40, Ay, W - 30, Ay, { side: -1, depth: 10 });
      if (a > 0.5) U.arc(g, Ax, Ay, 52, 0, a, { label: "α", lr: 14 });
      /* Klotz auf der Rampe */
      const t = 0.55, Px = Ax + t * Lb, Py = Ay - t * Lb * Math.tan(ar);
      const nX = -Math.sin(ar), nY = -Math.cos(ar);                /* Normale (Bild-Koordinaten) */
      const dX = Math.cos(ar), dY = -Math.sin(ar);                 /* hangaufwärts */
      const hb = 34, wb = 50;
      const c0 = [Px - dX * wb / 2, Py - dY * wb / 2], c1 = [Px + dX * wb / 2, Py + dY * wb / 2];
      const c2 = [c1[0] + nX * hb, c1[1] + nY * hb], c3 = [c0[0] + nX * hb, c0[1] + nY * hb];
      U.s("path", { d: "M" + c0 + " L" + c1 + " L" + c2 + " L" + c3 + "z", class: "body" }, g);
      const Qx = Px + nX * hb / 2, Qy = Py + nY * hb / 2;
      rescale(v.G);
      const s = 170 / range;
      const G = v.G * s, ha = r.FHA * s, fn = r.FN * s;
      const Gx = Qx, Gy = Qy + G;
      const hx = Qx - dX * ha, hy = Qy - dY * ha;                 /* hangabwärts */
      const nx2 = Qx - nX * fn, ny2 = Qy - nY * fn;                /* in die Rampe hinein */
      if (ha > 3 && fn > 3) {
        U.s("path", { d: "M" + Qx + "," + Qy + " L" + hx + "," + hy + " L" + Gx + "," + Gy + " L" + nx2 + "," + ny2 + "z", class: "fillF" }, g);
        U.s("line", { x1: hx, y1: hy, x2: Gx, y2: Gy, class: "help" }, g);
        U.s("line", { x1: nx2, y1: ny2, x2: Gx, y2: Gy, class: "help" }, g);
      }
      U.arrow(g, Qx, Qy, hx, hy, { c: "H", w: 3, dash: true });
      U.arrow(g, Qx, Qy, nx2, ny2, { c: "V", w: 3, dash: true });
      U.arrow(g, Qx, Qy, Gx, Gy, { c: "F", w: 4 });
      U.s("circle", { cx: Qx, cy: Qy, r: 3.5, class: "dot" }, g);
      if (a > 0.5 && fn > 30) U.arc(g, Qx, Qy, 30, 270, 270 + a, { label: "α", lr: 12 });
      U.label(g, Gx + 12, Gy - 8, "F_G = " + U.fs(v.G, 2) + " kN", { c: "F", anchor: "start" });
      if (ha > 3) U.label(g, hx - 10, hy - 14, "F_HA = " + U.fs(r.FHA, 2) + " kN", { c: "H", anchor: "end" });
      if (fn > 3) U.label(g, nx2 + 12, ny2 + 4, "F_N = " + U.fs(r.FN, 2) + " kN", { c: "V", anchor: "start" });
      hint.textContent = "Rot: Gewichtskraft · magenta: Hangabtriebskraft · grün: Normalkraft";
    }

    /* ---------- Rechnung, die mitläuft ---------- */
    function quadrant(phi) {
      if (phi <= 90) return { q: 1, wo: "rechts oben", tex: String.raw`\alpha = \varphi = ${U.tdeg(phi, 0)}` };
      if (phi <= 180) return { q: 2, wo: "links oben", tex: String.raw`\alpha = 180^\circ - \varphi = 180^\circ - ${U.tdeg(phi, 0)} = ${U.tdeg(180 - phi, 0)}` };
      if (phi <= 270) return { q: 3, wo: "links unten", tex: String.raw`\alpha = \varphi - 180^\circ = ${U.tdeg(phi, 0)} - 180^\circ = ${U.tdeg(phi - 180, 0)}` };
      return { q: 4, wo: "rechts unten", tex: String.raw`\alpha = 360^\circ - \varphi = 360^\circ - ${U.tdeg(phi, 0)} = ${U.tdeg(360 - phi, 0)}` };
    }
    function stepsFrei(r) {
      const F = v.F, a = r.alpha, gm = r.gamma, q = quadrant(v.phi);
      const ca = U.cos(a), sa = U.sin(a), aH = Math.abs(r.H), aV = Math.abs(r.V);
      const lr = r.H > 1e-9 ? "rechts" : r.H < -1e-9 ? "links" : null, ou = r.V > 1e-9 ? "oben" : r.V < -1e-9 ? "unten" : null;
      const st = [];
      st.push({ h: "Was ist gegeben?", m: String.raw`\cF{F} = ${U.ts(F)}\,\text{kN},\qquad \varphi = ${U.tdeg(v.phi, 0)}`,
        t: String.raw`Die Kraft zeigt nach <b>${q.wo}</b>. Für die Rechnung brauchen wir den <b>spitzen Winkel zur Waagerechten</b> (zwischen 0° und 90°):` });
      st.push({ h: "Winkel zur Waagerechten", m: q.tex,
        t: q.q === 1 ? "Die Kraft liegt im 1. Viertel (rechts oben): Der Winkel ab „nach rechts“ ist schon der Winkel zur Waagerechten."
          : "Der Winkel φ wird immer ab „nach rechts“ gemessen. Den Winkel bis zur nächstgelegenen waagerechten Richtung bekommt man, indem man 180° bzw. 360° abzieht oder φ von 180° abzieht." });
      if (v.ref === "s") st.push({ h: "Winkel zur Senkrechten", m: String.raw`\gamma = 90^\circ - \alpha = 90^\circ - ${U.tdeg(a)} = ${U.tdeg(gm)}`,
        t: "Waagerechte und Senkrechte stehen im rechten Winkel (90°) aufeinander. Darum ergänzen sich α und γ immer zu 90°." });
      st.push({ h: "Das rechtwinklige Dreieck", m: v.ref === "w"
          ? String.raw`\text{Hypotenuse} = \cF{F},\qquad \text{Ankathete von }\alpha = |\cH{F_H}|,\qquad \text{Gegenkathete von }\alpha = |\cV{F_V}|`
          : String.raw`\text{Hypotenuse} = \cF{F},\qquad \text{Ankathete von }\gamma = |\cV{F_V}|,\qquad \text{Gegenkathete von }\gamma = |\cH{F_H}|`,
        t: v.ref === "w"
          ? "Pfeil F und seine beiden Anteile bilden ein rechtwinkliges Dreieck (rotes Dreieck in der Zeichnung). F liegt gegenüber dem rechten Winkel → <b>Hypotenuse</b>. Vom Winkel α aus gesehen: |F<sub>H</sub>| <b>liegt am Winkel an</b> → Ankathete; |F<sub>V</sub>| <b>liegt gegenüber</b> → Gegenkathete."
          : "Jetzt liegt der Winkel γ an der <b>Senkrechten</b>. Vom Winkel γ aus gesehen: |F<sub>V</sub>| liegt am Winkel an → <b>Ankathete</b>; |F<sub>H</sub>| liegt gegenüber → <b>Gegenkathete</b>. Genau umgekehrt wie beim Winkel zur Waagerechten!" });
      if (v.ref === "w") {
        st.push({ h: "Waagerechter Anteil mit cos", m: [
          String.raw`\cos\alpha = \frac{\text{Ankathete}}{\text{Hypotenuse}} = \frac{|\cH{F_H}|}{\cF{F}} \qquad \Big|\cdot \cF{F}`,
          String.raw`|\cH{F_H}| = \cF{F}\cdot\cos\alpha = ${U.ts(F)}\,\text{kN}\cdot\cos ${U.tdeg(a)} = ${U.ts(F)}\,\text{kN}\cdot ${U.t(ca, 4)} = ${U.t(aH)}\,\text{kN}`],
          t: "Warum mal F? In der Formel steht |F<sub>H</sub>| unter einem Bruchstrich durch F. Um |F<sub>H</sub>| allein zu haben, multipliziert man beide Seiten mit F — dann kürzt sich F rechts weg." });
        st.push({ h: "Senkrechter Anteil mit sin", m: [
          String.raw`\sin\alpha = \frac{\text{Gegenkathete}}{\text{Hypotenuse}} = \frac{|\cV{F_V}|}{\cF{F}} \qquad \Big|\cdot \cF{F}`,
          String.raw`|\cV{F_V}| = \cF{F}\cdot\sin\alpha = ${U.ts(F)}\,\text{kN}\cdot\sin ${U.tdeg(a)} = ${U.ts(F)}\,\text{kN}\cdot ${U.t(sa, 4)} = ${U.t(aV)}\,\text{kN}`] });
      } else {
        const cg = U.cos(gm), sg = U.sin(gm);
        st.push({ h: "Senkrechter Anteil mit cos γ", m: [
          String.raw`\cos\gamma = \frac{\text{Ankathete}}{\text{Hypotenuse}} = \frac{|\cV{F_V}|}{\cF{F}} \qquad \Big|\cdot \cF{F}`,
          String.raw`|\cV{F_V}| = \cF{F}\cdot\cos\gamma = ${U.ts(F)}\,\text{kN}\cdot\cos ${U.tdeg(gm)} = ${U.ts(F)}\,\text{kN}\cdot ${U.t(cg, 4)} = ${U.t(aV)}\,\text{kN}`],
          t: "Achtung, Falle: Beim Winkel zur <b>Senkrechten</b> gehört der cos zum <b>senkrechten</b> Anteil!" });
        st.push({ h: "Waagerechter Anteil mit sin γ", m: [
          String.raw`\sin\gamma = \frac{\text{Gegenkathete}}{\text{Hypotenuse}} = \frac{|\cH{F_H}|}{\cF{F}} \qquad \Big|\cdot \cF{F}`,
          String.raw`|\cH{F_H}| = \cF{F}\cdot\sin\gamma = ${U.ts(F)}\,\text{kN}\cdot\sin ${U.tdeg(gm)} = ${U.ts(F)}\,\text{kN}\cdot ${U.t(sg, 4)} = ${U.t(aH)}\,\text{kN}`] });
      }
      st.push({ h: "Vorzeichen festlegen (→ + , ↑ +)", m: String.raw`\cH{F_H} = ${U.t(r.H)}\,\text{kN},\qquad \cV{F_V} = ${U.t(r.V)}\,\text{kN}`,
        t: (lr ? "F zeigt nach <b>" + lr + "</b> → F<sub>H</sub> ist " + (lr === "rechts" ? "positiv" : "negativ") + ". " : "Kein waagerechter Anteil (F<sub>H</sub> = 0). ") +
          (ou ? "F zeigt nach <b>" + ou + "</b> → F<sub>V</sub> ist " + (ou === "oben" ? "positiv" : "negativ") + "." : "Kein senkrechter Anteil (F<sub>V</sub> = 0).") +
          " Die Beträge aus sin/cos sind immer positiv — das Vorzeichen kommt aus der Zeichnung." });
      st.push({ h: "Probe mit Pythagoras", k: "res", m: String.raw`\sqrt{\cH{F_H}^2 + \cV{F_V}^2} = \sqrt{${U.tp(r.H)}^2 + ${U.tp(r.V)}^2}\,\text{kN} = \sqrt{${U.t(r.H * r.H)} + ${U.t(r.V * r.V)}}\,\text{kN} = ${U.t(r.check)}\,\text{kN} \;\checkmark`,
        t: "Die Katheten zum Quadrat ergeben zusammen das Quadrat der Hypotenuse. Kommt wieder F heraus, stimmt die Zerlegung (kleine Abweichungen kommen vom Runden)." });
      st.push({ h: "Abkürzung mit φ (für Profis)", k: "info", m: String.raw`\cH{F_H} = \cF{F}\cdot\cos\varphi = ${U.ts(F)}\cdot\cos ${U.tdeg(v.phi, 0)} = ${U.t(r.H)}\,\text{kN},\qquad \cV{F_V} = \cF{F}\cdot\sin\varphi = ${U.t(r.V)}\,\text{kN}`,
        t: "Nimmt man den vollen Winkel φ (ab „nach rechts“, gegen den Uhrzeigersinn), liefert der Taschenrechner das Vorzeichen gleich mit. Taschenrechner muss auf <b>DEG</b> (Grad) stehen!" });
      return st;
    }
    function stepsEbene(r) {
      const G = v.G, a = v.a;
      return [
        { h: "Was ist gegeben?", m: String.raw`\cF{F_G} = ${U.ts(G)}\,\text{kN},\qquad \alpha = ${U.tdeg(a, 0)}`,
          t: "Die Gewichtskraft zeigt immer senkrecht nach unten. Wir zerlegen sie in zwei Richtungen, die zur Rampe passen: <b>entlang der Rampe</b> (Hangabtriebskraft F<sub>HA</sub>) und <b>senkrecht zur Rampe</b> (Normalkraft F<sub>N</sub>)." },
        { h: "Warum taucht α noch einmal auf?", m: String.raw`\cF{F_G}\perp\text{Boden},\quad \cV{F_N}\perp\text{Rampe}\quad\Longrightarrow\quad \angle(\cF{F_G},\cV{F_N}) = \angle(\text{Boden},\text{Rampe}) = \alpha`,
          t: "F<sub>G</sub> steht senkrecht auf dem Boden, F<sub>N</sub> steht senkrecht auf der Rampe. Dreht man beide Linien um 90°, bleibt der Winkel zwischen ihnen gleich. Darum ist der Winkel zwischen F<sub>G</sub> und F<sub>N</sub> genau der Neigungswinkel α (kleiner Bogen am Klotz)." },
        { h: "Das Kräftedreieck", m: String.raw`\underbrace{\cF{F_G}}_{\text{Hypotenuse}},\qquad \underbrace{\cV{F_N}}_{\text{Ankathete von }\alpha},\qquad \underbrace{\cH{F_{HA}}}_{\text{Gegenkathete von }\alpha}`,
          t: "Vom Winkel α am Klotz aus: F<sub>N</sub> liegt am Winkel an, F<sub>HA</sub> liegt gegenüber, F<sub>G</sub> ist die längste Seite (gegenüber dem rechten Winkel)." },
        { h: "Hangabtriebskraft mit sin", m: [String.raw`\sin\alpha = \frac{\cH{F_{HA}}}{\cF{F_G}} \qquad\Big|\cdot\cF{F_G}`,
          String.raw`\cH{F_{HA}} = \cF{F_G}\cdot\sin\alpha = ${U.ts(G)}\,\text{kN}\cdot\sin ${U.tdeg(a, 0)} = ${U.ts(G)}\,\text{kN}\cdot ${U.t(U.sin(a), 4)} = ${U.t(r.FHA)}\,\text{kN}`] },
        { h: "Normalkraft mit cos", m: [String.raw`\cos\alpha = \frac{\cV{F_N}}{\cF{F_G}} \qquad\Big|\cdot\cF{F_G}`,
          String.raw`\cV{F_N} = \cF{F_G}\cdot\cos\alpha = ${U.ts(G)}\,\text{kN}\cdot\cos ${U.tdeg(a, 0)} = ${U.ts(G)}\,\text{kN}\cdot ${U.t(U.cos(a), 4)} = ${U.t(r.FN)}\,\text{kN}`] },
        { h: "Probe mit Pythagoras", k: "res", m: String.raw`\sqrt{\cH{F_{HA}}^2+\cV{F_N}^2} = \sqrt{${U.t(r.FHA)}^2+${U.t(r.FN)}^2}\,\text{kN} = ${U.t(r.check)}\,\text{kN}\;\checkmark` },
        { h: "Was sieht man?", k: "info", t: "Je steiler die Rampe (α größer), desto größer die Hangabtriebskraft und desto kleiner die Normalkraft. Bei α = 0° (flacher Boden) ist F<sub>HA</sub> = 0 und F<sub>N</sub> = F<sub>G</sub>; bei α = 90° (senkrechte Wand) ist es umgekehrt." }
      ];
    }

    function upd() {
      const r = T.compute(v);
      svg.removeChild(g); g = U.s("g", {}); svg.insertBefore(g, hg);   /* Zeichnung immer UNTER den Griff */
      if (v.mode === "ebene") {
        hg.style.display = "none";
        drawEbene(r);
        ctx.showOut([{ l: String.raw`Hangabtrieb \(\cH{F_{HA}}\)`, v: U.f(r.FHA) + " kN", c: "H" }, { l: String.raw`Normalkraft \(\cV{F_N}\)`, v: U.f(r.FN) + " kN", c: "V" }]);
        U.steps(ctx.form, stepsEbene(r));
      } else {
        drawFrei(r);
        ctx.showOut([{ l: String.raw`waagerecht \(\cH{F_H}\)`, v: U.f(r.H) + " kN", c: "H" }, { l: String.raw`senkrecht \(\cV{F_V}\)`, v: U.f(r.V) + " kN", c: "V" },
          { l: v.ref === "w" ? "Winkel zur Waagerechten α" : "Winkel zur Senkrechten γ", v: U.fs(v.ref === "w" ? r.alpha : r.gamma, 1) + "°", c: "K" }]);
        U.steps(ctx.form, stepsFrei(r));
      }
    }
    build();
  }
};
