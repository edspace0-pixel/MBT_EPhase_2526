/* =====================================================================
   WERKZEUG „Rechtwinkliges Dreieck“ (Thema 0: Mathe-Werkzeugkasten)
   Bild: Ecke A unten links (Winkel α), C unten rechts (rechter Winkel), B oben rechts (Winkel β).
   Seiten: b waagerecht (H, magenta), a senkrecht (V, grün), c Hypotenuse (F, rot).
   Modi v.mode: "ac" α + Hypotenuse c · "kk" zwei Katheten a, b · "ab" α + Ankathete b.
   v.blick: "a" (von α aus) | "b" (von β aus) — tauscht die Namen Ankathete / Gegenkathete.
   v.sq: Quadrate über den Seiten (Pythagoras) · v.u: "m" | "kN"
   ===================================================================== */
TOOL.dreieck = {
  key: "dreieck", thema: "grundlagen",
  title: "Rechtwinkliges Dreieck",
  teaser: "Hypotenuse, Ankathete, Gegenkathete auf einen Blick: Schalte den Blickwinkel um und sieh zu, wie sin, cos, tan, Pythagoras und tan⁻¹ mitrechnen.",
  intro: String.raw`Fast jede Mechanik-Aufgabe führt irgendwann auf ein <b>rechtwinkliges Dreieck</b>: eine schräge Kraft mit ihren
    beiden Anteilen, ein schräges Seil mit Höhe und Abstand, ein Zugstab am Kran. Hier lernst du, welche Seite <b>Hypotenuse</b>,
    <b>Ankathete</b> und <b>Gegenkathete</b> heißt — und warum das davon abhängt, von welchem Winkel aus du schaust.
    Dazu kommen \(\sin\), \(\cos\), \(\tan\), der <b>Satz des Pythagoras</b> und die Umkehrfunktionen \(\sin^{-1}\), \(\cos^{-1}\), \(\tan^{-1}\).
    Rechts läuft die komplette Rechnung mit deinen Zahlen mit — jede Umformung mit Begründung.`,
  howto: String.raw`<ul>
    <li><b>Gegeben sind:</b> Wähle, welche zwei Größen du kennst — einen Winkel und die Hypotenuse, die beiden Katheten
      oder einen Winkel und die Ankathete. Die Rechnung rechts zeigt, welche Funktion passt und warum.</li>
    <li><b>Blick vom Winkel:</b> Schalte zwischen \(\alpha\) und \(\beta\) um und achte auf die Beschriftung im Bild:
      Ankathete und Gegenkathete <b>tauschen die Plätze</b>, die Hypotenuse bleibt dieselbe. Das ist der wichtigste Punkt der ganzen Trigonometrie.</li>
    <li><b>Ziehen:</b> Fasse den Kreis an der oberen Ecke B und ziehe. Dabei ändern sich die gegebenen Größen
      (bei „zwei Katheten“ a und b, bei „α + Hypotenuse“ α und c, bei „α + Ankathete“ nur α).</li>
    <li><b>Quadrate zeigen:</b> Über jede Seite wird ein Quadrat gezeichnet. Die zwei kleinen Quadrate haben zusammen genau so viel
      Fläche wie das große — das ist der Satz des Pythagoras. Beim Beispiel 3-4-5 kannst du die Kästchen zählen: 9 + 16 = 25.</li>
    <li><b>Eselsbrücke:</b> GAGA – HüHnerHof – AG: \(\sin = \frac{G}{H}\), \(\cos = \frac{A}{H}\), \(\tan = \frac{G}{A}\)
      (G = Gegenkathete, A = Ankathete, H = Hypotenuse).</li></ul>`,
  presets: [
    { id: "std", label: "α = 30°, c = 10 m", v: { mode: "ac", al: 30, c: 10, blick: "a", u: "m" } },
    { id: "steil", label: "steil: α = 60°", v: { mode: "ac", al: 60, c: 10, blick: "a", u: "m" } },
    { id: "pythagoras", label: "3-4-5 (Pythagoras)", v: { mode: "kk", a: 3, b: 4, blick: "a", u: "m", sq: true } },
    { id: "a57", label: "B 57: Seilspreize", v: { mode: "kk", a: 0.95, b: 1.2, blick: "a", u: "m" } },
    { id: "a55", label: "B 55: Zugstab", v: { mode: "kk", a: 1.5, b: 4, blick: "a", u: "m" } },
    { id: "ankathete", label: "α + Ankathete", v: { mode: "ab", al: 25, b: 2, blick: "a", u: "m" } }
  ],
  compute(v) {
    let a, b, c, alpha;
    if (v.mode === "kk") { a = v.a; b = v.b; c = Math.hypot(a, b); alpha = b > 0 ? U.atan(a / b) : 90; }
    else if (v.mode === "ab") { alpha = v.al; b = v.b; a = b * U.tan(alpha); c = b / U.cos(alpha); }
    else { alpha = v.al; c = v.c; a = c * U.sin(alpha); b = c * U.cos(alpha); }
    const beta = 90 - alpha;
    return { a, b, c, alpha, beta, sum: alpha + beta + 90, check: Math.hypot(a, b), sinA: a / c, cosA: b / c, tanA: a / b };
  },
  tests: [
    { preset: "std", expect: { a: 5, b: 8.660254, c: 10, alpha: 30, beta: 60, sum: 180, check: 10 }, tol: 1e-5 },
    { preset: "steil", expect: { a: 8.660254, b: 5, c: 10, beta: 30 }, tol: 1e-5 },
    { preset: "pythagoras", expect: { c: 5, alpha: 36.869898, beta: 53.130102, check: 5 }, tol: 1e-5 },
    { preset: "a57", expect: { c: 1.530523, alpha: 38.367485, beta: 51.632515 }, tol: 1e-5 },
    { preset: "a55", expect: { c: 4.272002, alpha: 20.556045, beta: 69.443955 }, tol: 1e-5 },
    { preset: "ankathete", expect: { a: 0.932615, c: 2.206756, beta: 65, check: 2.206756 }, tol: 1e-5 }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    const W = 640, Hh = 480, RAD = Math.PI / 180;
    if (!v.mode) v.mode = "ac";
    if (v.al == null) v.al = 30; if (v.c == null) v.c = 10; if (v.a == null) v.a = 3; if (v.b == null) v.b = 4;
    if (!v.blick) v.blick = "a"; if (!v.u) v.u = "m"; v.sq = !!v.sq;
    const LIM = { al: [1, 89], c: [0.1, 20], a: [0.05, 20], b: [0.05, 20] };
    const cl = (x, k) => Math.min(LIM[k][1], Math.max(LIM[k][0], x));

    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Rechtwinkliges Dreieck mit Hypotenuse, Ankathete und Gegenkathete" }, ctx.viz);
    const hint = U.el("div", { class: "vhint" }); ctx.viz.appendChild(hint);
    let g = U.s("g", {}, svg);
    /* Griff an Ecke B: bleibt bestehen (wird beim Neuzeichnen nur verschoben), damit das Ziehen nicht abreißt */
    const hdl = U.s("g", { class: "gK" }, svg);
    const hHit = U.s("circle", { r: 20, class: "hit" }, hdl), hDot = U.s("circle", { r: 8, class: "handle" }, hdl);

    /* ---------- Regler ---------- */
    let ctl = {};
    U.seg(ctx.ctl, { label: "Gegeben sind", value: v.mode,
      options: [["ac", "α + Hypotenuse c"], ["kk", "Katheten a und b"], ["ab", "α + Ankathete b"]], on: x => switchMode(x) });
    U.seg(ctx.ctl, { label: "Blick vom Winkel", value: v.blick, options: [["a", "α (unten links)"], ["b", "β (oben)"]], on: x => { v.blick = x; upd(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);
    U.check(ctx.ctl, { label: "Quadrate über den Seiten zeigen (Pythagoras)", value: v.sq, on: x => { v.sq = x; upd(); } });
    U.seg(ctx.ctl, { label: "Die Seiten sind", value: v.u, options: [["m", "Längen in m"], ["kN", "Kräfte in kN"]], on: x => { v.u = x; build(); } });

    let sN = 0, TF = null, dragging = false;          /* TF = Abbildung Welt → Bild: X = ox + s·x, Y = oy − s·y (A liegt im Ursprung) */
    const X = x => TF.ox + TF.s * x, Y = y => TF.oy - TF.s * y;

    function build() {
      U.clear(box); ctl = {};
      if (v.mode !== "kk") ctl.al = U.slider(box, { label: String.raw`Winkel \(\alpha\)`, min: 1, max: 89, step: 0.5, value: v.al, unit: "°", d: 1, on: x => { v.al = x; upd(); } });
      if (v.mode === "ac") ctl.c = U.slider(box, { label: String.raw`Hypotenuse \(\cF{c}\)`, min: 0.1, max: 20, step: 0.05, value: v.c, unit: v.u, d: 2, on: x => { v.c = x; upd(); } });
      if (v.mode === "kk") ctl.a = U.slider(box, { label: String.raw`senkrechte Kathete \(\cV{a}\)`, min: 0.05, max: 20, step: 0.05, value: v.a, unit: v.u, d: 2, on: x => { v.a = x; upd(); } });
      if (v.mode !== "ac") ctl.b = U.slider(box, { label: String.raw`waagerechte Kathete \(\cH{b}\)`, min: 0.05, max: 20, step: 0.05, value: v.b, unit: v.u, d: 2, on: x => { v.b = x; upd(); } });
      sN = 0;
      upd();
    }
    /* Beim Wechsel der Art bleibt das Dreieck gleich: die neuen Startwerte kommen aus dem alten Dreieck */
    function switchMode(m) {
      const r = T.compute(v);
      if (m === "kk") { v.a = cl(U.round(r.a, 2), "a"); v.b = cl(U.round(r.b, 2), "b"); }
      else if (m === "ac") { v.al = cl(U.round(r.alpha, 1), "al"); v.c = cl(U.round(r.c, 2), "c"); }
      else { v.al = cl(U.round(r.alpha, 1), "al"); v.b = cl(U.round(r.b, 2), "b"); }
      v.mode = m; build();
    }

    /* ---------- Zeichenhilfen ---------- */
    function side(x1, y1, x2, y2, c) {
      const gg = U.s("g", { class: "ar g" + c }, g);
      U.s("line", { x1, y1, x2, y2, "stroke-width": 4, "stroke-linecap": "round", class: "arl" }, gg);
    }
    function txt(x, y, s, cls, anchor) {
      return U.s("text", { x, y, class: cls, "text-anchor": anchor || "middle", "dominant-baseline": "middle", text: s }, g);
    }
    function poly(pts, cls) {
      return U.s("path", { d: "M" + pts.map(p => X(p[0]) + "," + Y(p[1])).join(" L") + "z", class: cls }, g);
    }
    /* Winkelbogen; der gewählte Winkel („Blick“) bekommt eine Fläche und einen Doppelbogen.
       Beschriftung innen, wenn sie in den Winkel passt — sonst außen an der Stelle out = {x, y, anchor}. */
    function angleMark(cx, cy, r, a0, a1, chosen, label, small, maxR, out) {
      const p = (a, rr) => [cx + rr * Math.cos(a * RAD), cy - rr * Math.sin(a * RAD)];
      if (chosen) {
        const [x0, y0] = p(a0, r), [x1, y1] = p(a1, r);
        const wd = "M" + cx + "," + cy + " L" + x0 + "," + y0 + " A" + r + "," + r + " 0 0 0 " + x1 + "," + y1 + "z";
        U.s("path", { d: wd, class: "fillR" }, g); U.s("path", { d: wd, class: "fillR" }, g);   /* doppelt = kräftiger */
        if (r > 14) U.arc(g, cx, cy, r - 5, a0, a1);
      }
      U.arc(g, cx, cy, r, a0, a1);
      const span = a1 - a0, hw = small ? 7 : 27, am = (a0 + a1) / 2;
      const need = (hw * Math.sin(span * RAD) + 8 * Math.cos(span * RAD)) / Math.sin(Math.max(span, 1) / 2 * RAD) + 4;
      const lr = Math.max(r + 4 + hw * Math.abs(Math.cos(am * RAD)) + 8 * Math.abs(Math.sin(am * RAD)), need);   /* Text darf den Bogen nicht berühren */
      if (span >= 20 && lr <= maxR) {
        const [lx, ly] = p(am, lr);
        U.label(g, lx, ly, label, { c: chosen ? "R" : "K", v: !small });
      } else {
        U.label(g, out.x, out.y, label, { c: chosen ? "R" : "K", v: !small, anchor: out.anchor });
      }
    }
    function roles() {
      return v.blick === "b" ? { a: "Ankathete von β", b: "Gegenkathete von β", c: "Hypotenuse" }
        : { a: "Gegenkathete von α", b: "Ankathete von α", c: "Hypotenuse" };
    }
    function given() { return v.mode === "ac" ? { al: 1, c: 1 } : v.mode === "kk" ? { a: 1, b: 1 } : { al: 1, b: 1 }; }

    /* ---------- Maßstab und Lage ---------- */
    function layout(r) {
      if (dragging && TF && TF.sq === v.sq) return;          /* beim Ziehen bleibt das Bild ruhig */
      if (v.sq) {
        const vw = U.view({ x0: -r.a, x1: r.a + r.b, y0: -r.b, y1: r.a + r.b }, W, Hh - 22, 30);
        TF = { sq: true, s: vw.s, ox: vw.X(0), oy: vw.Y(0) };
      } else {
        const sNew = Math.min(390 / r.b, 296 / r.a);
        if (!sN || sN > sNew * 1.0001 || sN < sNew * 0.55) sN = sNew;
        const bp = r.b * sN, ap = r.a * sN, Lh = Math.hypot(bp, ap) || 1;
        const px = bp / 2 - ap / Lh * 34;                      /* Lage der Hypotenusen-Beschriftung (rechtsbündig) */
        const left = Math.min(-36, px - 128, bp / 2 - 78), right = bp + 168;
        TF = { sq: false, s: sN, ox: (W - (right - left)) / 2 - left, oy: 372 - Math.max(0, 296 - ap) / 2 };   /* flache Dreiecke senkrecht mittig */
      }
    }

    /* ---------- Zeichnen: Dreieck mit Beschriftung ---------- */
    function drawNormal(r) {
      const s = TF.s, Ax = TF.ox, Ay = TF.oy, Cx = X(r.b), Bx = Cx, By = Y(r.a), bp = r.b * s, ap = r.a * s;
      /* Kästchen-Raster */
      const gs = U.nice(34 / s), gp = gs * s;
      for (let k = Math.ceil((14 - Ax) / gp); Ax + k * gp <= W - 14; k++) U.s("line", { x1: Ax + k * gp, y1: 28, x2: Ax + k * gp, y2: Hh - 30, class: "grid" }, g);
      for (let j = Math.ceil((Ay - (Hh - 30)) / gp); Ay - j * gp >= 28; j++) U.s("line", { x1: 14, y1: Ay - j * gp, x2: W - 14, y2: Ay - j * gp, class: "grid" }, g);
      txt(W - 14, 16, "1 Kästchen = " + U.fs(gs, 2) + " " + v.u, "ts", "end");
      /* Fläche, Winkel, Seiten */
      U.s("path", { d: "M" + Ax + "," + Ay + " L" + Cx + "," + Ay + " L" + Bx + "," + By + "z", class: "body" }, g);
      const vb = v.blick === "b";
      const rA = Math.max(16, Math.min(50, 0.42 * bp)), rB = Math.max(16, Math.min(50, 0.42 * ap));
      angleMark(Ax, Ay, rA, 0, r.alpha, !vb, "α = " + U.fs(r.alpha, 2) + "°", false, 0.8 * bp,
        { x: Ax + (rA + 18) * Math.cos((r.alpha + 13) * RAD), y: Ay - (rA + 18) * Math.sin((r.alpha + 13) * RAD), anchor: r.alpha > 45 ? "end" : "middle" });   /* steil: Text links neben die Hypotenuse */
      angleMark(Bx, By, rB, 180 + r.alpha, 270, vb, "β = " + U.fs(r.beta, 2) + "°", false, 0.8 * ap,
        ap < 90 ? { x: Bx - 16, y: By - 18, anchor: "end" } : { x: Bx + 12, y: By + 38, anchor: "start" });
      U.rightAngle(g, Cx, Ay, 90, 15);
      side(Ax, Ay, Cx, Ay, "H"); side(Cx, Ay, Bx, By, "V"); side(Ax, Ay, Bx, By, "F");
      /* Ecken */
      txt(Ax - 15, Ay + 3, "A", "tx tK"); txt(Cx + 14, Ay + 5, "C", "tx tK"); txt(Bx, By - 20, "B", "tx tK");
      /* Seiten: Name + Wert, Rolle (wechselt mit dem Blick), gegeben/berechnet */
      const rl = roles(), gv = given(), st3 = k => (gv[k] ? "gegeben" : "berechnet");
      const bxm = (Ax + Cx) / 2;
      U.label(g, bxm, Ay + 23, "b = " + U.fs(r.b, 4) + " " + v.u, { c: "H" });
      txt(bxm, Ay + 41, rl.b, "tv tH");
      txt(bxm, Ay + 57, st3("b"), "ts");
      const aym = Math.min((Ay + By) / 2, Ay - 30);
      U.label(g, Cx + 14, aym - 18, "a = " + U.fs(r.a, 4) + " " + v.u, { c: "V", anchor: "start" });
      txt(Cx + 14, aym, rl.a, "tv tV", "start");
      txt(Cx + 14, aym + 16, st3("a"), "ts", "start");
      const Lh = Math.hypot(bp, ap) || 1, nx = -ap / Lh, ny = -bp / Lh;
      const Px = (Ax + Bx) / 2 + nx * 34, Py = (Ay + By) / 2 + ny * 34;
      U.label(g, Px, Py - 17, "c = " + U.fs(r.c, 4) + " " + v.u, { c: "F", anchor: "end" });
      txt(Px, Py, rl.c, "tv tF", "end");
      txt(Px, Py + 16, st3("c"), "ts", "end");
      hint.textContent = "Tipp: Ziehe an der Ecke B (oben rechts).";
      return [Bx, By];
    }

    /* ---------- Zeichnen: Quadrate über den Seiten (Pythagoras) ---------- */
    function gridSq(P0, e1, e2, L, gs) {
      if (L / gs > 40) return;
      for (let k = 1; k * gs < L - 1e-6; k++) {
        const t = k * gs;
        U.s("line", { x1: X(P0[0] + t * e1[0]), y1: Y(P0[1] + t * e1[1]), x2: X(P0[0] + t * e1[0] + L * e2[0]), y2: Y(P0[1] + t * e1[1] + L * e2[1]), class: "thin", "stroke-opacity": 0.55 }, g);
        U.s("line", { x1: X(P0[0] + t * e2[0]), y1: Y(P0[1] + t * e2[1]), x2: X(P0[0] + t * e2[0] + L * e1[0]), y2: Y(P0[1] + t * e2[1] + L * e1[1]), class: "thin", "stroke-opacity": 0.55 }, g);
      }
    }
    function drawSquares(r) {
      const a = r.a, b = r.b, c = r.c, s = TF.s, u2 = " " + v.u + "²";
      const sqA = [[b, 0], [b + a, 0], [b + a, a], [b, a]], sqB = [[0, 0], [0, -b], [b, -b], [b, 0]], sqC = [[0, 0], [b, a], [b - a, a + b], [-a, b]];
      poly(sqA, "fillV"); poly(sqB, "fillH"); poly(sqC, "fillF");
      const gs = U.nice(Math.max(c / 8, 10 / s));
      gridSq([b, 0], [1, 0], [0, 1], a, gs); gridSq([0, 0], [1, 0], [0, -1], b, gs); gridSq([0, 0], [b / c, a / c], [-a / c, b / c], c, gs);
      [sqA, sqB, sqC].forEach(q => poly(q, "thin"));
      txt(14, 16, "1 Kästchen = " + U.fs(gs, 2) + " " + v.u + " × " + U.fs(gs, 2) + " " + v.u, "ts", "start");
      /* Dreieck */
      poly([[0, 0], [b, 0], [b, a]], "body");
      const bp = b * s, ap = a * s, vb = v.blick === "b";
      const rA = Math.max(12, Math.min(30, 0.32 * Math.min(bp, ap))), rB = rA;
      angleMark(X(0), Y(0), rA, 0, r.alpha, !vb, "α", true, 0.7 * Math.min(bp, c * s),
        { x: X(0) + (rA + 10) * Math.cos((r.alpha + 14) * RAD), y: Y(0) - (rA + 10) * Math.sin((r.alpha + 14) * RAD), anchor: "middle" });
      angleMark(X(b), Y(a), rB, 180 + r.alpha, 270, vb, "β", true, 0.7 * Math.min(ap, c * s),
        { x: X(b) - 10, y: Y(a) + rB + 8, anchor: "end" });
      U.rightAngle(g, X(b), Y(0), 90, Math.min(13, 0.25 * Math.min(bp, ap)));
      side(X(0), Y(0), X(b), Y(0), "H"); side(X(b), Y(0), X(b), Y(a), "V"); side(X(0), Y(0), X(b), Y(a), "F");
      /* Ecken (dort, wo kein Quadrat liegt) — die Rechnung spricht von A, B, C */
      txt(X(0) - 13, Y(0) + 5, "A", "tx tK"); txt(X(b) + 11, Y(0) + 13, "C", "tx tK"); txt(X(b) + 14, Y(a) - 15, "B", "tx tK");
      /* Flächen in den Quadraten (die Seitennamen stehen dort mit drin) */
      const rl = roles();
      const lab = (cx, cy, t1, t2, col) => { U.label(g, cx, cy - 9, t1, { c: col }); txt(cx, cy + 10, t2, "ts"); };
      lab(X(b + a / 2), Y(a / 2), "a² = " + U.fs(a * a, 4) + u2, rl.a, "V");
      lab(X(b / 2), Y(-b / 2), "b² = " + U.fs(b * b, 4) + u2, rl.b, "H");
      lab(X((b - a) / 2), Y((a + b) / 2), "c² = " + U.fs(c * c, 4) + u2, "Hypotenuse", "F");
      /* Gleichung oben rechts */
      txt(W - 14, 20, "a² + b² = c²", "tx tK", "end");
      txt(W - 14, 40, U.fs(a * a, 4) + " + " + U.fs(b * b, 4) + " = " + U.fs(c * c, 4), "tv tK", "end");
      hint.textContent = "Die zwei kleinen Quadrate haben zusammen so viel Fläche wie das große.";
      return [X(b), Y(a)];
    }

    /* ---------- Ziehen an Ecke B ---------- */
    U.drag(svg, hdl, (sx, sy) => {
      if (!TF) return;
      dragging = true;
      sx = Math.min(W - 6, Math.max(6, sx)); sy = Math.min(Hh - 6, Math.max(6, sy));
      const x = (sx - TF.ox) / TF.s, y = (TF.oy - sy) / TF.s;
      if (v.mode === "kk") {
        v.b = cl(Math.round(x * 20) / 20, "b"); v.a = cl(Math.round(y * 20) / 20, "a");
        ctl.a.set(v.a); ctl.b.set(v.b);
      } else if (v.mode === "ac") {
        v.al = cl(Math.round(U.atan2(Math.max(y, 0), Math.max(x, 1e-6)) * 2) / 2, "al");
        v.c = cl(Math.round(Math.hypot(x, y) * 20) / 20, "c");
        ctl.al.set(v.al); ctl.c.set(v.c);
      } else {
        v.al = cl(Math.round(U.atan2(Math.max(y, 0), v.b) * 2) / 2, "al");
        ctl.al.set(v.al);
      }
      upd();
    }, () => { dragging = false; upd(); });

    /* ---------- Rechnung, die mitläuft ---------- */
    const fl = x => U.ts(x, 4), fd = x => U.tdeg(x, 2), f4 = x => U.t(x, 4);
    const eq = (x, d) => (Math.abs(x - U.round(x, d)) < 1e-9 ? "=" : "\\approx");
    const FN = { sin: ["Sinus", "Gegenkathete", "Hypotenuse"], cos: ["Kosinus", "Ankathete", "Hypotenuse"], tan: ["Tangens", "Gegenkathete", "Ankathete"] };

    function steps(r) {
      const st = [], m = v.mode, vb = v.blick === "b", wn = vb ? "β" : "α";
      const tu = String.raw`\,\text{${v.u}}`, tu2 = String.raw`\,\text{${v.u}}^2`;
      const A = String.raw`\cV{a}`, B = String.raw`\cH{b}`, C = String.raw`\cF{c}`;
      const al = r.alpha, be = r.beta;
      const res = x => String.raw`\underline{\underline{${fl(x)}${tu}}}`;
      const resD = x => String.raw`\underline{\underline{${fd(x)}}}`;
      const near = (x, y) => Math.abs(x - y) < 1e-9;

      /* Bausteine */
      const why = (xn, xr, kn, kr, f) => "Gesucht: <b>" + xn + "</b> — vom Winkel " + wn + " aus die <b>" + xr + "</b>. Bekannt: <b>" + kn + "</b> — die <b>" + kr + "</b>. " +
        xr + " und " + kr + " stehen zusammen nur im <b>" + FN[f][0] + "</b>: " + f + " = " + FN[f][1] + " durch " + FN[f][2] + ". Deshalb nehmen wir " + f + ".";
      const tTop = (x, k) => String.raw`Warum mal \(${k}\)? Rechts steht \(${x}\) geteilt durch \(${k}\). Multiplizierst du beide Seiten mit \(${k}\),
        hebt sich das Teilen auf: \(\frac{${x}}{${k}}\cdot ${k} = ${x}\). Danach nur noch die Seiten tauschen, damit das Gesuchte links steht.`;
      const tBot = (x, fx) => String.raw`Hier steht das Gesuchte \(${x}\) <b>unter</b> dem Bruchstrich. Darum zwei Schritte: Erst mal \(${x}\) —
        so kommt \(${x}\) aus dem Nenner heraus. Dann durch \(${fx}\) teilen — so steht \(${x}\) allein.`;
      /* f = "sin"|"cos"|"tan", w = TeX des Winkels, wv = sein Wert, top/bot = Zähler/Nenner (TeX), unk = wo das Gesuchte steht,
         kv = Wert der bekannten Seite, xv = Ergebnis */
      function trig(h, t0, f, w, wv, top, bot, unk, kv, xv, t) {
        const fv = f === "sin" ? U.sin(wv) : f === "cos" ? U.cos(wv) : U.tan(wv), fT = "\\" + f, nm = FN[f];
        const defn = String.raw`${fT}${w} = \frac{\text{${nm[1]}}}{\text{${nm[2]}}} = \frac{${top}}{${bot}} \qquad \Big|\cdot ${bot}`;
        const mm = unk === "top" ? [defn,
          String.raw`${bot}\cdot ${fT}${w} = ${top} \qquad \Big|\;\text{Seiten tauschen}`,
          String.raw`${top} = ${bot}\cdot ${fT}${w} = ${fl(kv)}${tu}\cdot ${fT} ${fd(wv)} = ${fl(kv)}${tu}\cdot ${f4(fv)} ${eq(xv, 4)} ${res(xv)}`]
          : [defn,
            String.raw`${bot}\cdot ${fT}${w} = ${top} \qquad \Big|\; :${fT}${w}`,
            String.raw`${bot} = \frac{${top}}{${fT}${w}} = \frac{${fl(kv)}${tu}}{${fT} ${fd(wv)}} = \frac{${fl(kv)}${tu}}{${f4(fv)}} ${eq(xv, 4)} ${res(xv)}`];
        return { h, t0, m: mm, t };
      }
      /* den anderen spitzen Winkel über die Winkelsumme */
      function sumStep(h, fromB) {
        const kT = fromB ? String.raw`\beta` : String.raw`\alpha`, oT = fromB ? String.raw`\alpha` : String.raw`\beta`;
        const kv = fromB ? be : al, ov = fromB ? al : be;
        return { h, m: [String.raw`\alpha + \beta + 90^\circ = 180^\circ \qquad \Big|\; -90^\circ`,
          String.raw`\alpha + \beta = 90^\circ \qquad \Big|\; -${kT}`,
          String.raw`${oT} = 90^\circ - ${kT} = 90^\circ - ${fd(kv)} ${eq(ov, 2)} ${resD(ov)}`],
          t: "In jedem Dreieck ergeben die drei Winkel zusammen 180°. Der rechte Winkel verbraucht davon schon 90°, für α und β bleiben also zusammen genau 90°. " +
            "Erst ziehst du auf beiden Seiten 90° ab, dann " + (fromB ? "β" : "α") + " — dann steht " + (fromB ? "α" : "β") + " allein." };
      }
      /* Winkel aus zwei Katheten mit tan⁻¹ */
      function tanStep(isB) {
        const q = isB ? v.b / v.a : v.a / v.b, ang = isB ? be : al, w = isB ? String.raw`\beta` : String.raw`\alpha`;
        const G = isB ? B : A, An = isB ? A : B, gv = isB ? v.b : v.a, av = isB ? v.a : v.b;
        return { h: "Winkel " + wn + " mit dem Tangens und tan⁻¹",
          t0: "Gesucht ist der Winkel " + wn + ". Von " + wn + " aus ist " + (isB ? "b" : "a") + " die <b>Gegenkathete</b> und " + (isB ? "a" : "b") +
            " die <b>Ankathete</b> — beide sind gegeben. Die Funktion mit Gegenkathete <b>und</b> Ankathete ist der <b>Tangens</b>: tan = Gegenkathete durch Ankathete.",
          m: [String.raw`\tan${w} = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{${G}}{${An}} = \frac{${fl(gv)}${tu}}{${fl(av)}${tu}} ${eq(q, 4)} ${f4(q)} \qquad \Big|\;\tan^{-1}`,
            String.raw`${w} = \tan^{-1}\!\left(${f4(q)}\right) ${eq(ang, 2)} ${resD(ang)}`],
          t: String.raw`Der Tangens macht aus einem Winkel ein Seitenverhältnis. Hier ist es umgekehrt: Das Verhältnis kennst du, der Winkel fehlt.
            Das erledigt die <b>Umkehrfunktion</b> \(\tan^{-1}\) (sprich „tan hoch minus eins“, auch arctan): Verhältnis rein, Winkel raus.
            Taschenrechner: <b>SHIFT</b> + <b>tan</b>. Die Einheit kürzt sich weg, weil oben und unten ${v.u} steht.
            Mit \(\sin\) ginge es auch — aber dafür bräuchtest du c, und das hast du selbst (gerundet) ausgerechnet. Mit dem Tangens nimmst du nur die gegebenen Zahlen.` };
      }

      /* 1 · Gegeben / gesucht */
      let geg, ges, ctxt = "";
      if (m === "ac") { geg = String.raw`\alpha = ${fd(al)},\quad ${C} = ${fl(v.c)}${tu}`; ges = String.raw`${A},\ ${B},\ \beta`; }
      else if (m === "kk") { geg = String.raw`${A} = ${fl(v.a)}${tu},\quad ${B} = ${fl(v.b)}${tu}`; ges = String.raw`${C},\ \alpha,\ \beta`; }
      else { geg = String.raw`\alpha = ${fd(al)},\quad ${B} = ${fl(v.b)}${tu}`; ges = String.raw`${A},\ ${C},\ \beta`; }
      if (m === "kk" && near(v.a, 0.95) && near(v.b, 1.2)) ctxt = " <b>Zu B 57:</b> Die linke Seilspreize geht vom Kranhaken schräg nach unten zur Öse am Maschinenteil. " +
        "Waagerecht sind das l₁ = 1,2 m (= b), senkrecht l₃ = 0,95 m (= a). Das Seil selbst ist die Hypotenuse, α ist sein Winkel zur Waagerechten an der Öse. " +
        "Im Bild ist die Öse die Ecke A (unten links) und der Kranhaken die Ecke B (oben). Diesen Winkel brauchst du in B 57 zum Zerlegen der Seilkraft.";
      if (m === "kk" && near(v.a, 1.5) && near(v.b, 4)) ctxt = " <b>Zu B 55:</b> Der Zugstab Z geht vom oberen Lager (Höhe 3 m) zur Stelle A (Höhe 4,5 m) im waagerechten Abstand 4 m. " +
        "Höhenunterschied: 4,5 m − 3 m = 1,5 m (= a), waagerechter Abstand 4 m (= b). Der Zugstab ist die Hypotenuse, α sein Winkel zur Waagerechten. " +
        "<b>Achtung, Buchstaben:</b> Auf dem Blatt heißt das obere Ende des Stabs „Stelle A“ und das Lager „B“. Hier im Bild ist es genau andersherum: " +
        "Ecke A (unten links) ist das Lager, Ecke B (oben) ist die Stelle A des Krans. Der Winkel zur Waagerechten ist an beiden Enden des Stabs gleich groß " +
        "(Wechselwinkel an zwei waagerechten Linien) — darum darfst du ihn unten bei A ausrechnen, auch wenn er in der Lösung zu B 55 oben eingezeichnet ist.";
      st.push({ h: "Was ist gegeben, was ist gesucht?", m: [String.raw`\text{gegeben: }\ ${geg}`, String.raw`\text{gesucht: }\ ${ges}`],
        t: "Ein rechtwinkliges Dreieck ist durch <b>zwei</b> Angaben festgelegt — eine dritte Angabe hast du nämlich immer schon: den rechten Winkel (90°). Mindestens eine der beiden Angaben muss eine Seite sein, sonst kennt man nur die Form, aber nicht die Größe." + ctxt });

      /* 2 · Hypotenuse */
      st.push({ h: "Die Hypotenuse finden", m: String.raw`\text{Hypotenuse} = ${C}\qquad(\text{liegt dem rechten Winkel gegenüber})`,
        t: "Such zuerst den rechten Winkel (Kästchen mit Punkt, unten rechts bei C). Die Seite, die ihm <b>gegenüberliegt</b>, ist die <b>Hypotenuse</b> — hier c. " +
          "Sie ist immer die längste Seite. Die beiden anderen Seiten heißen <b>Katheten</b>; sie bilden zusammen den rechten Winkel. " +
          "Zu den Namen: Die Seite gegenüber der Ecke A heißt a, gegenüber von B heißt b, gegenüber von C heißt c. Der Winkel an A heißt α, der an B heißt β." });

      /* 3 · Blick vom Winkel */
      st.push({ h: "Blick von " + wn + ": Ankathete und Gegenkathete",
        m: vb ? String.raw`\text{Ankathete von }\beta = ${A},\qquad \text{Gegenkathete von }\beta = ${B}`
          : String.raw`\text{Ankathete von }\alpha = ${B},\qquad \text{Gegenkathete von }\alpha = ${A}`,
        t: vb ? "Jetzt stellst du dich in Gedanken in die obere Ecke B, an den Winkel β (blau markiert). Von dort <b>berührt</b> die senkrechte Seite a den Winkel β — sie ist einer seiner beiden <b>Schenkel</b> " +
            "(so heißen die zwei Linien, die einen Winkel einschließen; der andere Schenkel ist die Hypotenuse). " +
            "Darum ist a die <b>An</b>kathete: Sie liegt am Winkel <b>an</b>. Die waagerechte Seite b berührt β nicht, sie liegt ihm <b>gegenüber</b> → <b>Gegen</b>kathete. " +
            "Genau umgekehrt wie bei α! Nur die Hypotenuse bleibt immer dieselbe."
          : "Stell dich in Gedanken in die Ecke A unten links, an den Winkel α (blau markiert). Die waagerechte Seite b <b>berührt</b> den Winkel α — sie ist einer seiner beiden <b>Schenkel</b> " +
            "(so heißen die zwei Linien, die einen Winkel einschließen; der andere Schenkel ist die Hypotenuse). " +
            "Darum ist b die <b>An</b>kathete: Sie liegt am Winkel <b>an</b>. Die senkrechte Seite a berührt α nicht, sie liegt ihm <b>gegenüber</b> → <b>Gegen</b>kathete. " +
            "Schalte bei „Blick vom Winkel“ auf „β (oben)“: Dann tauschen die beiden Katheten ihre Namen." });

      /* 4 · eigentliche Rechnung je nach Art und Blick */
      const aT = String.raw`\alpha`, bT = String.raw`\beta`;
      if (m === "ac") {
        if (!vb) {
          st.push(trig("Gegenkathete a mit dem Sinus", why("a", "Gegenkathete", "c", "Hypotenuse", "sin"), "sin", aT, al, A, C, "top", v.c, r.a, tTop("a", "c")));
          st.push(trig("Ankathete b mit dem Kosinus", why("b", "Ankathete", "c", "Hypotenuse", "cos"), "cos", aT, al, B, C, "top", v.c, r.b, tTop("b", "c")));
          st.push(sumStep("Winkel β über die Winkelsumme", false));
        } else {
          st.push(sumStep("Zuerst β ausrechnen (Winkelsumme)", false));
          st.push(trig("Ankathete a mit dem Kosinus", why("a", "Ankathete", "c", "Hypotenuse", "cos"), "cos", bT, be, A, C, "top", v.c, r.a,
            tTop("a", "c") + " Vergleiche mit dem Blick von α: Dort kam a mit sin α heraus, hier mit cos β — es ist dieselbe Zahl."));
          st.push(trig("Gegenkathete b mit dem Sinus", why("b", "Gegenkathete", "c", "Hypotenuse", "sin"), "sin", bT, be, B, C, "top", v.c, r.b, tTop("b", "c")));
        }
      } else if (m === "kk") {
        st.push({ h: "Hypotenuse c mit dem Satz des Pythagoras",
          t0: "Beide Katheten sind bekannt, aber noch kein Winkel. Ohne Winkel hilft der <b>Satz des Pythagoras</b>: Die Quadrate der beiden Katheten ergeben zusammen das Quadrat der Hypotenuse.",
          m: [String.raw`${A}^2 + ${B}^2 = ${C}^2 \qquad \Big|\;\sqrt{\phantom{x}}\ \text{und Seiten tauschen}`,
            String.raw`${C} = \sqrt{${A}^2 + ${B}^2}`,
            String.raw`${C} = \sqrt{\left(${fl(v.a)}${tu}\right)^2 + \left(${fl(v.b)}${tu}\right)^2} = \sqrt{${fl(v.a * v.a)}${tu2} + ${fl(v.b * v.b)}${tu2}} = \sqrt{${fl(v.a * v.a + v.b * v.b)}${tu2}} ${eq(r.c, 4)} ${res(r.c)}`],
          t: String.raw`Warum die Wurzel? Links steht \(c^2\), wir wollen aber \(c\). Die Wurzel macht das Quadrieren rückgängig: \(\sqrt{c^2} = c\).
            Eine Länge ist nie negativ, darum zählt nur die positive Wurzel. Achtung, Falle: \(\sqrt{a^2+b^2}\) ist <b>nicht</b> \(a+b\)!
            Erst jede Seite quadrieren, dann addieren, dann aus der Summe die Wurzel ziehen.` });
        st.push(tanStep(vb));
        st.push(sumStep(vb ? "Winkel α über die Winkelsumme" : "Winkel β über die Winkelsumme", vb));
      } else {
        const falle = f => String.raw` <b>Falle:</b> \(c = b\cdot${f}\) wäre falsch. Die Hypotenuse ist die längste Seite, und \(${f}\) ist kleiner als 1 —
          mal \(${f}\) würde b kleiner machen statt größer.`;
        if (!vb) {
          st.push(trig("Gegenkathete a mit dem Tangens", why("a", "Gegenkathete", "b", "Ankathete", "tan"), "tan", aT, al, A, B, "top", v.b, r.a, tTop("a", "b")));
          st.push(trig("Hypotenuse c mit dem Kosinus", why("c", "Hypotenuse", "b", "Ankathete", "cos"), "cos", aT, al, B, C, "bot", v.b, r.c,
            tBot("c", String.raw`\cos\alpha`) + falle(String.raw`\cos\alpha`)));
          st.push(sumStep("Winkel β über die Winkelsumme", false));
        } else {
          st.push(sumStep("Zuerst β ausrechnen (Winkelsumme)", false));
          st.push(trig("Ankathete a mit dem Tangens", why("a", "Ankathete", "b", "Gegenkathete", "tan"), "tan", bT, be, B, A, "bot", v.b, r.a,
            tBot("a", String.raw`\tan\beta`) + String.raw` Weil \(\beta = 90^\circ - \alpha\) ist, gilt \(\tan\beta = \frac{1}{\tan\alpha}\) — darum kommt dasselbe heraus wie beim Blick von α mit \(a = b\cdot\tan\alpha\).`));
          st.push(trig("Hypotenuse c mit dem Sinus", why("c", "Hypotenuse", "b", "Gegenkathete", "sin"), "sin", bT, be, B, C, "bot", v.b, r.c,
            tBot("c", String.raw`\sin\beta`) + falle(String.raw`\sin\beta`)));
        }
      }

      /* 5 · Proben — „=“ nur, wenn keine der eingesetzten (angezeigten) Zahlen gerundet ist, sonst „≈“ */
      const ap = (...p) => (p.some(q => eq(q[0], q[1]) !== "=") ? "\\approx" : "=");
      if (m !== "kk") st.push({ h: "Probe mit Pythagoras", k: "res",
        m: String.raw`\sqrt{${A}^2 + ${B}^2} = \sqrt{\left(${fl(r.a)}${tu}\right)^2 + \left(${fl(r.b)}${tu}\right)^2} ${ap([r.a, 4], [r.b, 4], [r.check, 4])} ${fl(r.check)}${tu} = ${C}\;\checkmark`,
        t: "Die Quadrate der beiden Katheten ergeben zusammen das Quadrat der Hypotenuse. Kommt wieder c heraus, stimmen a und b (Abweichungen in der letzten Stelle kommen vom Runden)." });
      else st.push({ h: "Probe mit dem Sinus", k: "res",
        m: String.raw`${C}\cdot\sin\alpha = ${fl(r.c)}${tu}\cdot\sin ${fd(al)} ${ap([r.c, 4], [al, 2], [r.c * U.sin(al), 4])} ${fl(r.c * U.sin(al))}${tu} = ${A}\;\checkmark`,
        t: "Mit dem ausgerechneten c und α muss über sin α = a : c wieder die gegebene Kathete a herauskommen." });
      st.push({ h: "Probe Winkelsumme", k: "res",
        m: String.raw`\alpha + \beta + 90^\circ = ${fd(al)} + ${fd(be)} + 90^\circ = ${fd(r.sum)}\;\checkmark`,
        t: "Alle drei Winkel eines Dreiecks zusammen ergeben 180°." });

      /* 6 · Zusatzwissen und Sonderfälle */
      st.push({ h: "Entdeckung: sin α = cos β", k: "info",
        m: String.raw`\sin\alpha = \frac{${A}}{${C}} ${eq(r.sinA, 4)} ${f4(r.sinA)} = \cos\beta,\qquad \cos\alpha = \frac{${B}}{${C}} ${eq(r.cosA, 4)} ${f4(r.cosA)} = \sin\beta`,
        t: "Die Gegenkathete von α ist die Ankathete von β — es ist dieselbe Seite a. Darum ist sin α immer gleich cos β (und cos α gleich sin β). " +
          "Schalte bei „Blick vom Winkel“ um und vergleiche: Die Ergebnisse bleiben gleich, nur die Funktion wechselt." });
      if (Math.abs(al - 45) < 1e-9) st.push({ h: "Sonderfall: gleich lange Katheten", k: "info",
        m: String.raw`\alpha = \beta = 45^\circ,\qquad \tan 45^\circ = 1,\qquad ${A} = ${B}`,
        t: "Sind beide Katheten gleich lang, ist das Dreieck <b>gleichschenklig</b>: Beide spitzen Winkel sind 45° groß." });
      if (al < 5 || al > 85) st.push({ h: al < 5 ? "Achtung: sehr flaches Dreieck" : "Achtung: sehr steiles Dreieck", k: "warn",
        m: al < 5 ? String.raw`\alpha = 0^\circ:\quad ${A} = ${C}\cdot\sin 0^\circ = ${C}\cdot 0 = 0\quad\text{— keine senkrechte Seite mehr}`
          : String.raw`\tan 90^\circ = \frac{\sin 90^\circ}{\cos 90^\circ} = \frac{1}{0}\quad\text{— nicht erlaubt}`,
        t: "Bei α nahe 0° wird die Gegenkathete a fast 0, bei α nahe 90° wird b fast 0. Genau bei 0° oder 90° gibt es gar kein Dreieck mehr " +
          "(bei 0° liegt alles auf einer Linie, bei 90° hätte es zwei rechte Winkel). Rechnerisch sieht man das an sin und tan: Bei 0° wird a = c · sin 0° = 0, " +
          "bei 90° müsste man beim Tangens durch cos 90° = 0 teilen. Darum lässt das Werkzeug bei gegebenem Winkel nur 1° bis 89° zu." });
      if (v.u === "kN") st.push({ h: "Kräfte statt Längen", k: "info",
        m: String.raw`${C}\ \widehat{=}\ \cF{F},\qquad ${B}\ \widehat{=}\ \cH{F_H},\qquad ${A}\ \widehat{=}\ \cV{F_V}`,
        t: String.raw`Mit Kräften ist es genau dasselbe Dreieck: Die schräge Kraft F ist die Hypotenuse, ihr waagerechter Anteil F<sub>H</sub> und ihr senkrechter Anteil F<sub>V</sub> sind die Katheten.
          Mehr dazu im Werkzeug <a href="#/tool/zerlegung">Kraft zerlegen</a>.` });
      st.push({ h: "Taschenrechner und Eselsbrücke", k: "info",
        m: String.raw`\sin = \frac{\text{G}}{\text{H}},\qquad \cos = \frac{\text{A}}{\text{H}},\qquad \tan = \frac{\text{G}}{\text{A}}`,
        t: String.raw`Eselsbrücke <b>GAGA – HüHnerHof – AG</b>: obere Buchstaben G A G (Zähler), untere H H A (Nenner), der Reihe nach für sin, cos, tan
          (das letzte Paar A über G gehört zum Kotangens, den brauchst du hier nicht).
          Den Taschenrechner immer auf <b>DEG</b> (Grad) stellen — steht im Display R oder RAD, kommen falsche Werte heraus.
          Die Umkehrfunktionen \(\sin^{-1}\), \(\cos^{-1}\), \(\tan^{-1}\) liegen auf <b>SHIFT</b> + sin / cos / tan.
          \(\tan^{-1}\) heißt „Umkehrfunktion“, <b>nicht</b> „1 geteilt durch tan“. Rechne mit den ungerundeten Zahlen im Taschenrechner weiter; gerundet wird nur beim Aufschreiben.` });
      /* Überschriften werden in Großbuchstaben gesetzt: einzelne Formelzeichen (a, b, c, α, β) davor schützen,
         sonst wird aus der Seite a eine Ecke „A“ und aus α ein „Α“ */
      st.forEach(s => { s.h = s.h.replace(/(^|[\s(:])([αβabc])(?=$|[\s):,])/g, (_, p, x) => p + '<i style="text-transform:none; font-family:var(--serif); font-size:13.5px; letter-spacing:0">' + x + "</i>"); });
      return st;
    }

    /* ---------- Neu zeichnen ---------- */
    function upd() {
      const r = T.compute(v);
      layout(r);
      const ng = U.s("g", {}); svg.insertBefore(ng, hdl); svg.removeChild(g); g = ng;
      const [bx, by] = v.sq ? drawSquares(r) : drawNormal(r);
      [hHit, hDot].forEach(e => { e.setAttribute("cx", bx); e.setAttribute("cy", by); });
      const rl = roles(), vb = v.blick === "b";
      ctx.showOut([
        { l: rl.a + String.raw` \(\cV{a}\)`, v: U.fs(r.a, 4) + " " + v.u, c: "V" },
        { l: rl.b + String.raw` \(\cH{b}\)`, v: U.fs(r.b, 4) + " " + v.u, c: "H" },
        { l: String.raw`Hypotenuse \(\cF{c}\)`, v: U.fs(r.c, 4) + " " + v.u, c: "F" },
        { l: "Winkel α | β", v: U.fs(r.alpha, 2) + "° | " + U.fs(r.beta, 2) + "°", c: "R" }]);
      U.steps(ctx.form, steps(r));
    }
    build();
  }
};
