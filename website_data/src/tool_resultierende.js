/* =====================================================================
   WERKZEUG „Resultierende“ (Thema 2): bis zu vier Kräfte an EINEM Punkt
   (zentrales Kräftesystem) zu einer Ersatzkraft F_R zusammensetzen.
   Rechenweg wie im Unterricht: jede Kraft zerlegen → Anteile mit Vorzeichen
   addieren → Betrag mit Pythagoras → spitzer Winkel mit tan⁻¹ → Viertel aus
   den Vorzeichen → Richtungswinkel φ_R → Probe.
   Daten: v = { unit:"kN"|"N", poly:bool, parts:bool, k:[{on, F, p}, … 4×] }
          p = Richtungswinkel φ in Grad, ab „nach rechts“ gegen den Uhrzeigersinn.
   ===================================================================== */
TOOL.resultierende = {
  key: "resultierende", thema: "resultierende",
  title: "Resultierende mehrerer Kräfte",
  teaser: "Bis zu vier Kräfte an einem Punkt: zerlegen, Anteile addieren, mit Pythagoras und tan zusammensetzen — mit Krafteck und Pfeilen zum Ziehen.",
  intro: String.raw`Greifen mehrere Kräfte an <b>einem</b> Punkt an (<b>zentrales Kräftesystem</b>), kann man sie durch eine einzige
    Ersatzkraft ersetzen: die <b>Resultierende</b> \(\cR{F_R}\). Sie bewirkt genau dasselbe wie alle Kräfte zusammen.
    Hier stellst du bis zu vier Kräfte ein. Rechts läuft die komplette Rechnung mit deinen Zahlen mit:
    jede Kraft <b>zerlegen</b>, die Anteile <b>addieren</b>, das Ergebnis wieder <b>zusammensetzen</b>.`,
  howto: String.raw`<ul>
    <li><b>Ziehen:</b> Fasse den Kreis an einer roten Pfeilspitze und ziehe — Betrag und Richtung dieser Kraft ändern sich, die Rechnung rechnet sofort mit.</li>
    <li><b>Regler:</b> Für jede Kraft gibt es „wirkt“ (an/aus), den Betrag und den Richtungswinkel \(\varphi\).
      \(\varphi\) wird immer ab „nach rechts“ <b>gegen den Uhrzeigersinn</b> gemessen: 0° = rechts, 90° = oben, 180° = links, 270° = unten.
      In die Zahlenfelder kannst du auch genaue Werte tippen (Komma oder Punkt).</li>
    <li><b>Krafteck zeigen:</b> Die Kräfte werden (gestrichelt) aneinandergehängt — Spitze an Anfang. Der Pfeil vom Anfang bis zur letzten Spitze ist genau \(\cR{F_R}\).
      So löst man die Aufgabe <b>zeichnerisch</b>. Landet die letzte Spitze wieder im Anfangspunkt, ist das Krafteck „geschlossen“: Gleichgewicht.</li>
    <li><b>Anteile zeigen:</b> zeichnet \(\cH{F_{RH}}\) (magenta, waagerecht) und \(\cV{F_{RV}}\) (grün, senkrecht) — das rechtwinklige Dreieck für Pythagoras und tan.</li>
    <li><b>Beispiel „Gleichgewicht“:</b> Das sind die Kräfte aus B 49. Ihre Resultierende ist 0 — genau das nutzt man in Thema 3, um unbekannte Seilkräfte auszurechnen.</li></ul>`,
  presets: [
    { id: "zwei", label: "Zwei Kräfte: 3 kN und 4 kN", v: { unit: "kN", poly: true, parts: true,
      k: [{ on: true, F: 3, p: 0 }, { on: true, F: 4, p: 90 }, { on: false, F: 3, p: 220 }, { on: false, F: 3, p: 310 }] } },
    { id: "drei", label: "Drei Kräfte", v: { unit: "kN", poly: true, parts: false,
      k: [{ on: true, F: 10, p: 20 }, { on: true, F: 6, p: 110 }, { on: true, F: 8, p: 250 }, { on: false, F: 4, p: 320 }] } },
    { id: "vier", label: "Vier Kräfte", v: { unit: "kN", poly: true, parts: false,
      k: [{ on: true, F: 5, p: 0 }, { on: true, F: 7, p: 60 }, { on: true, F: 4, p: 150 }, { on: true, F: 6, p: 300 }] } },
    { id: "linie", label: "Tauziehen (auf einer Linie)", v: { unit: "N", poly: true, parts: false,
      k: [{ on: true, F: 300, p: 0 }, { on: true, F: 250, p: 180 }, { on: true, F: 120, p: 0 }, { on: false, F: 100, p: 180 }] } },
    { id: "gleichgewicht", label: "B 49: Gleichgewicht", v: { unit: "kN", poly: true, parts: false,
      k: [{ on: true, F: 17, p: 90 }, { on: true, F: 8.5, p: 210 }, { on: true, F: 14.7224, p: 300 }, { on: false, F: 5, p: 0 }] } }
  ],

  /* Reine Rechnung. Anteile unter 0,005 (zeigt als 0) gelten für die Richtung als 0. */
  compute(v) {
    const EPS = 0.005, list = [];
    let RH = 0, RV = 0, sumF = 0;
    (v.k || []).forEach((k, i) => {
      if (!k || !k.on) return;
      const F = Math.max(0, +k.F || 0), p = (((+k.p || 0) % 360) + 360) % 360;
      const H = F * U.cos(p), V = F * U.sin(p);
      RH += H; RV += V; sumF += F;
      list.push({ i: i + 1, F, p, H, V });
    });
    const R = Math.hypot(RH, RV);
    const zH = Math.abs(RH) < EPS, zV = Math.abs(RV) < EPS, eq = list.length > 0 && zH && zV;
    const h = zH ? 0 : RH, w = zV ? 0 : RV;
    const alphaR = eq || !list.length ? NaN : (h === 0 ? 90 : U.atan(Math.abs(w) / Math.abs(h)));
    const phiR = eq || !list.length ? NaN : U.atan2(w, h);
    return { RH, RV, R, phiR, alphaR, eq, zH, zV, n: list.length, list, sumF };
  },
  tests: [
    { preset: "zwei", expect: { RH: 3, RV: 4, R: 5, phiR: 53.1301, alphaR: 53.1301 } },
    { preset: "drei", expect: { RH: 4.608644, RV: 1.540816, R: 4.859395, phiR: 18.486419 } },
    { preset: "vier", expect: { RH: 8.035898, RV: 2.866025, R: 8.531692, phiR: 19.628917 } },
    { preset: "linie", expect: { RH: 170, RV: 0, R: 170, phiR: 0 } },
    { preset: "gleichgewicht", expect: { RH: 0, RV: 0, R: 0, eq: true }, tol: 1e-3 },
    /* zusätzliche Fälle für alle Viertel und die Sonderfälle (F_RH = 0, nur eine Kraft) */
    { preset: "zwei", v: { k: [{ on: true, F: 3, p: 180 }, { on: true, F: 4, p: 90 }] }, expect: { R: 5, phiR: 126.869898, alphaR: 53.130102 } },
    { preset: "zwei", v: { k: [{ on: true, F: 3, p: 180 }, { on: true, F: 4, p: 270 }] }, expect: { R: 5, phiR: 233.130102 } },
    { preset: "zwei", v: { k: [{ on: true, F: 3, p: 0 }, { on: true, F: 4, p: 270 }] }, expect: { R: 5, phiR: 306.869898 } },
    { preset: "zwei", v: { k: [{ on: true, F: 5, p: 90 }, { on: true, F: 5, p: 270 }, { on: true, F: 2, p: 90 }] }, expect: { RH: 0, RV: 2, R: 2, phiR: 90, alphaR: 90 } },
    { preset: "zwei", v: { k: [{ on: true, F: 7, p: 135 }] }, expect: { RH: -4.949747, RV: 4.949747, R: 7, phiR: 135 } },
    /* Prüfer: freie Werte (4. Viertel, vier schräge Kräfte), mit Python nachgerechnet */
    { preset: "zwei", v: { k: [{ on: true, F: 21.2, p: 289 }, { on: true, F: 6.2, p: 114 }, { on: true, F: 31.5, p: 298 }, { on: true, F: 47.4, p: 295 }] },
      expect: { RH: 39.200738, RV: -85.15285, R: 93.742764, phiR: 294.719325, alphaR: 65.280675 } }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    /* ---------- Startwerte absichern ---------- */
    if (v.unit !== "N") v.unit = "kN";
    if (v.poly == null) v.poly = true;
    if (v.parts == null) v.parts = false;
    const DEF = [{ on: true, F: 5, p: 30 }, { on: true, F: 4, p: 120 }, { on: false, F: 3, p: 220 }, { on: false, F: 3, p: 310 }];
    v.k = [0, 1, 2, 3].map(i => Object.assign({}, DEF[i], (v.k || [])[i] || {}));

    /* ---------- Zeichenfläche ---------- */
    const W = 640, Hh = 520, MX = 62, MY = 50;      /* Rand für Beschriftungen */
    let cx = W / 2, cy = Hh / 2;                     /* Ursprung (Angriffspunkt) in Bild-Koordinaten */
    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Kräfte an einem Punkt, ihre Resultierende und das Krafteck" }, ctx.viz);
    /* Hinweis UNTER der Zeichnung (nicht darübergelegt), damit er keine Beschriftung am unteren Rand verdeckt */
    const hint = U.el("div", { class: "vhint", style: { position: "static", padding: "0 10px 6px" } }); ctx.viz.appendChild(hint);
    const gD = U.s("g", {}, svg);              /* wird bei jeder Änderung neu gezeichnet */
    const gHd = U.s("g", {}, svg);             /* Griffe bleiben bestehen (damit das Ziehen nicht abreißt) */
    let view = null, gst = 1, sc = 1, dragging = false, occ = [];

    const isN = () => v.unit === "N";
    const fmt = (x, d = 2) => U.fs(x, d).replace("-", "−");
    const estW = txt => String(txt).replace(/[_{}]/g, "").length * 7.6 + 4;

    /* ---------- Griffe (einmal angelegt, nur verschoben) ---------- */
    let ctl = [];
    const hdl = [0, 1, 2, 3].map(i => {
      const g = U.s("g", { class: "gF" }, gHd);
      const hit = U.s("circle", { r: 20, class: "hit" }, g), dot = U.s("circle", { r: 8, class: "handle" }, g);
      U.s("title", { text: "F" + (i + 1) + " ziehen" }, g);
      U.drag(svg, g, (x, y) => {
        dragging = true;
        const k = v.k[i], max = isN() ? 500 : 50;
        const F = Math.min(max, Math.hypot(x - cx, y - cy) / sc);
        k.F = isN() ? Math.round(F) : Math.round(F * 10) / 10;
        k.p = (Math.round(U.atan2(cy - y, x - cx)) % 360 + 360) % 360;
        if (ctl[i]) { ctl[i].F.set(k.F); ctl[i].p.set(k.p); }
        upd();
      }, () => { dragging = false; upd(); });
      return { g, hit, dot };
    });

    /* ---------- Regler ---------- */
    U.group(ctx.ctl, "Anzeige");
    U.check(ctx.ctl, { label: "Krafteck zeigen (Pfeile aneinandergehängt, gestrichelt)", value: v.poly, on: x => { v.poly = x; upd(); } });
    U.check(ctx.ctl, { label: String.raw`Anteile \(\cH{F_{RH}}\) und \(\cV{F_{RV}}\) der Resultierenden zeigen`, value: v.parts, on: x => { v.parts = x; upd(); } });
    U.seg(ctx.ctl, { label: "Einheit", value: v.unit, options: [["kN", "kN"], ["N", "N"]], on: x => { v.unit = x; buildForces(); } });
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);

    function dim(i) {
      const o = v.k[i].on ? "1" : "0.45";
      ctl[i].F.el.style.opacity = o; ctl[i].p.el.style.opacity = o;
    }
    function buildForces() {
      U.clear(box); ctl = [];
      const max = isN() ? 500 : 50, step = isN() ? 1 : 0.1, d = isN() ? 2 : 4;
      v.k.forEach((k, i) => {
        k.F = Math.min(max, Math.max(0, +k.F || 0));
        const n = i + 1;
        U.group(box, String.raw`Kraft \(\cF{F_${n}}\)`);
        const on = U.check(box, { label: String.raw`\(\cF{F_${n}}\) wirkt (an/aus)`, value: k.on, on: x => { k.on = x; dim(i); upd(); } });
        const F = U.slider(box, { label: String.raw`Betrag \(\cF{F_${n}}\)`, min: 0, max, step, value: k.F, unit: v.unit, d, on: x => { k.F = x; upd(); } });
        const p = U.slider(box, { label: String.raw`Richtung \(\varphi_${n}\)`, min: 0, max: 359, step: 1, value: k.p, unit: "°", d: 1, on: x => { k.p = x; upd(); } });
        ctl[i] = { on, F, p };
        dim(i);
      });
      view = null;
      upd();
    }

    /* ---------- Ausschnitt und Maßstab ----------
       Alle Punkte (Ursprung, Pfeilspitzen, Krafteck) sollen gut sichtbar sein. Neu eingepasst wird nur,
       wenn etwas aus dem Bild läuft oder die Zeichnung sehr klein geworden ist — und nie während des Ziehens. */
    function fit(pts) {
      let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
      pts.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
      const aw = W - 2 * MX, ah = Hh - 2 * MY;
      if (view) {
        if (dragging) return;
        const inside = pts.every(([x, y]) => { const sx = view.ox + x * view.s, sy = view.oy - y * view.s; return sx >= MX - 30 && sx <= W - MX + 30 && sy >= MY - 24 && sy <= Hh - MY + 24; });
        const small = (x1 - x0) * view.s < 0.4 * aw && (y1 - y0) * view.s < 0.4 * ah;
        if (inside && !small) return;
      }
      const dx = x1 - x0, dy = y1 - y0;
      let s = Math.min(dx > 1e-9 ? aw / dx : Infinity, dy > 1e-9 ? ah / dy : Infinity);
      if (!isFinite(s)) s = 200 / (isN() ? 100 : 10);
      view = { s, ox: W / 2 - s * (x0 + x1) / 2, oy: Hh / 2 + s * (y0 + y1) / 2, gst: U.nice(46 / s) };
    }

    /* ---------- Beschriftungen ohne Überlappung ---------- */
    function occSeg(x1, y1, x2, y2) {
      const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 8));
      for (let j = 0; j <= n; j++) occ.push([x1 + (x2 - x1) * j / n, y1 + (y2 - y1) * j / n]);
    }
    function place(cands, txt, o) {
      const w = estW(txt), h = 18;
      let best = null, bs = -1e9;
      cands.forEach((c, j) => {
        let s = 1e9;
        for (const p of occ) {
          const d = Math.max(Math.abs(p[0] - c[0]) / (w / 2 + 3), Math.abs(p[1] - c[1]) / (h / 2 + 2));
          if (d < s) s = d;
        }
        if (c[0] - w / 2 < 4 || c[0] + w / 2 > W - 4 || c[1] - h / 2 < 4 || c[1] + h / 2 > Hh - 4) s -= 3;
        s = Math.min(s, 1.8) - j * 0.02;
        if (s > bs) { bs = s; best = c; }
      });
      if (!best || (o.opt && bs < 1)) return null;
      U.label(gD, best[0], best[1], txt, { c: o.c, v: o.v });
      /* belegte Fläche dicht (alle ~8 px) merken, damit auch kurze Beschriftungen (α_R, F_2) nicht in eine lange hineinrutschen */
      const da = Math.min(0.5, 16 / w);
      for (let a = -1; a <= 1.0001; a += da) for (const b of [-1, 0, 1]) occ.push([best[0] + a * w / 2, best[1] + b * h / 2]);
      return best;
    }
    function candsArrow(x1, y1, x2, y2, txt, tip) {
      const w = estW(txt), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
      const ext = 13 + Math.abs(ux) * w / 2 + Math.abs(uy) * 10, side = 9 + Math.abs(nx) * w / 2 + Math.abs(ny) * 10;
      const c = [];
      if (tip) c.push([x2 + ux * ext, y2 + uy * ext]);
      for (const t of [0.62, 0.8, 0.45, 0.3]) for (const sg of [1, -1]) c.push([x1 + (x2 - x1) * t + nx * side * sg, y1 + (y2 - y1) * t + ny * side * sg]);
      if (tip) for (const sg of [1, -1]) c.push([x2 + ux * 6 + nx * side * sg, y2 + uy * 6 + ny * side * sg]);
      return c;
    }
    function candsArc(r0, a0, a1, txt) {
      const w = estW(txt), c = [];
      for (const t of [0.5, 0.3, 0.7]) for (const dr of [12, 26, 40]) {
        const a = U.rad(a0 + (a1 - a0) * t), rr = r0 + dr + Math.abs(Math.cos(a)) * w / 2;
        c.push([cx + rr * Math.cos(a), cy - rr * Math.sin(a)]);
      }
      return c;
    }

    /* ---------- Zeichnen ---------- */
    function draw(r) {
      U.clear(gD); occ = [];
      /* Maßstab aus allen Punkten, die gezeichnet werden */
      const pts = [[0, 0], [r.RH, r.RV]];
      r.list.forEach(f => pts.push([f.H, f.V]));
      if (v.poly) { let x = 0, y = 0; r.list.forEach(f => { x += f.H; y += f.V; pts.push([x, y]); }); }
      fit(pts);
      sc = view.s; cx = view.ox; cy = view.oy; gst = view.gst;
      const X = x => cx + x * sc, Y = y => cy - y * sc;

      /* Raster (durch den Ursprung) + Achsen */
      const gp = gst * sc;
      for (let k = Math.floor((14 - cx) / gp); k <= Math.ceil((W - 14 - cx) / gp); k++) {
        const x = cx + k * gp;
        if (x > 14 && x < W - 14) U.s("line", { x1: x, y1: 14, x2: x, y2: Hh - 14, class: "grid" }, gD);
      }
      for (let k = Math.floor((cy - Hh + 14) / gp); k <= Math.ceil((cy - 14) / gp); k++) {
        const y = cy - k * gp;
        if (y > 14 && y < Hh - 14) U.s("line", { x1: 14, y1: y, x2: W - 14, y2: y, class: "grid" }, gD);
      }
      U.arrow(gD, 16, cy, W - 12, cy, { c: "G", w: 1.3, head: 10 });
      U.arrow(gD, cx, Hh - 12, cx, 12, { c: "G", w: 1.3, head: 10 });
      occSeg(16, cy, W - 12, cy); occSeg(cx, Hh - 12, cx, 12);
      const kTxt = "1 Kästchen = " + fmt(gst) + " " + v.unit, kW = estW(kTxt);
      U.label(gD, 18, 22, kTxt, { c: "G", v: true, anchor: "start" });
      for (let x = 18; x <= 18 + kW; x += 8) occ.push([x, 16], [x, 28]);

      const phiD = r.R > 1e-9 ? U.atan2(r.RV, r.RH) : 0;
      const showR = !r.eq && r.R * sc > 1.5;

      /* Anteile der Resultierenden (unten liegend) */
      let partsInfo = null;
      if (v.parts && showR) {
        const tx = X(r.RH), ty = Y(r.RV);
        if (!r.zH && !r.zV) {
          U.s("path", { d: "M" + cx + "," + cy + " L" + tx + "," + cy + " L" + tx + "," + ty + "z", class: "fillR" }, gD);
          U.rightAngle(gD, tx, cy, r.RH > 0 ? (r.RV > 0 ? 90 : 180) : (r.RV > 0 ? 0 : 270), 11);
        }
        partsInfo = { tx, ty };                    /* Pfeile der Anteile kommen nach dem Krafteck (liegen oben) */
      }

      /* gleich gerichtete Pfeile am Ursprung leicht nebeneinander zeichnen */
      const items = [];
      r.list.forEach(f => { if (f.F * sc > 1.5) items.push({ kind: "F", f, x: f.H, y: f.V, ang: U.atan2(f.V, f.H) }); });
      if (showR) items.push({ kind: "R", x: r.RH, y: r.RV, ang: phiD });
      const groups = [];
      items.forEach(it => {
        const g = groups.find(gr => { const d = Math.abs(((it.ang - gr[0].ang + 540) % 360) - 180); return d < 2.5; });
        if (g) g.push(it); else groups.push([it]);
      });
      let shifted = false;
      groups.forEach(gr => gr.forEach((it, j) => {
        const off = (j - (gr.length - 1) / 2) * 11, a = U.rad(it.ang);
        it.ox = -Math.sin(a) * off; it.oy = -Math.cos(a) * off;     /* senkrecht zur Pfeilrichtung (Bild-Koordinaten) */
        if (off) shifted = true;
      }));

      /* Krafteck: Pfeile aneinandergehängt */
      const polyArrows = [];
      if (v.poly && r.list.length) {
        const nz = r.list.filter(f => f.F > 1e-9);
        let d0 = nz.length ? [nz[0].H / nz[0].F, nz[0].V / nz[0].F] : [1, 0];
        const col = nz.length > 1 && nz.every(f => Math.abs(f.H * d0[1] - f.V * d0[0]) < 1e-6 * Math.max(1, f.F));
        const nrm = [d0[1], d0[0]];                                     /* Bild-Normale zur gemeinsamen Linie */
        let x = 0, y = 0, px = cx, py = cy;
        r.list.forEach((f, j) => {
          const x2 = x + f.H, y2 = y + f.V;
          const o = col ? (j + 2) * 15 : 0, ox = nrm[0] * o, oy = nrm[1] * o;
          const a1 = X(x) + ox, b1 = Y(y) + oy, a2 = X(x2) + ox, b2 = Y(y2) + oy;
          if (col && j > 0) U.s("line", { x1: px, y1: py, x2: a1, y2: b1, class: "help" }, gD);
          if (f.F * sc > 1.5) {
            U.arrow(gD, a1, b1, a2, b2, { c: "F", w: 2.2, dash: true }); occSeg(a1, b1, a2, b2);
            if (col || j > 0) polyArrows.push({ f, a1, b1, a2, b2 });      /* der erste Pfeil liegt auf der Kraft selbst: keine zweite Beschriftung */
          }
          px = a2; py = b2; x = x2; y = y2;
        });
        if (col) U.s("line", { x1: px, y1: py, x2: X(r.RH), y2: Y(r.RV), class: "help" }, gD);
      }
      if (partsInfo) {
        const { tx, ty } = partsInfo;
        if (!r.zH) { U.arrow(gD, cx, cy, tx, cy, { c: "H", w: 3, dash: true }); occSeg(cx, cy, tx, cy); }
        if (!r.zV) { U.arrow(gD, tx, cy, tx, ty, { c: "V", w: 3, dash: true }); occSeg(tx, cy, tx, ty); }
      }

      /* Kräfte vom Ursprung, dann die Resultierende obendrauf */
      items.filter(it => it.kind === "F").forEach(it => {
        const x1 = cx + it.ox, y1 = cy + it.oy, x2 = X(it.x) + it.ox, y2 = Y(it.y) + it.oy;
        U.arrow(gD, x1, y1, x2, y2, { c: "F", w: 3.4 }); occSeg(x1, y1, x2, y2);
        it.sx1 = x1; it.sy1 = y1; it.sx2 = x2; it.sy2 = y2;
      });
      const itR = items.find(it => it.kind === "R");
      if (itR) {
        const x1 = cx + itR.ox, y1 = cy + itR.oy, x2 = X(itR.x) + itR.ox, y2 = Y(itR.y) + itR.oy;
        U.arrow(gD, x1, y1, x2, y2, { c: "R", w: 5.2 }); occSeg(x1, y1, x2, y2);
        itR.sx1 = x1; itR.sy1 = y1; itR.sx2 = x2; itR.sy2 = y2;
      }

      /* Winkelbögen */
      let arcs = [];
      if (showR && r.R * sc > 34 && phiD > 1 && phiD < 359) {
        const ra = 32;
        U.arc(gD, cx, cy, ra, 0, phiD);
        for (let t = 0; t <= 1.0001; t += 0.1) occ.push([cx + ra * U.cos(phiD * t), cy - ra * U.sin(phiD * t)]);
        arcs.push([ra, 0, phiD, "φ_R"]);
        if (v.parts && !r.zH && !r.zV && !(r.RH > 0 && r.RV > 0)) {
          const base = r.RH >= 0 ? 0 : 180, delta = ((phiD - base + 540) % 360) - 180, rb = 58;
          U.arc(gD, cx, cy, rb, base, base + delta);
          for (let t = 0; t <= 1.0001; t += 0.2) occ.push([cx + rb * U.cos(base + delta * t), cy - rb * U.sin(base + delta * t)]);
          arcs.push([rb, base, base + delta, "α_R"]);
        }
      }
      U.s("circle", { cx, cy, r: 4.2, class: "dot" }, gD);
      occ.push([cx, cy]);

      /* Beschriftungen: Achsen, dann die wichtigsten zuerst */
      const wW = estW("waagerecht +") / 2, sW = estW("senkrecht +") / 2;
      place([[W - 16 - wW, cy + 17], [W - 16 - wW, cy - 15]], "waagerecht +", { c: "G", v: true });
      place([[cx + 10 + sW, 24], [cx - 10 - sW, 24], [cx + 10 + sW, 46]], "senkrecht +", { c: "G", v: true });
      if (itR) place(candsArrow(itR.sx1, itR.sy1, itR.sx2, itR.sy2, "F_R = " + fmt(r.R) + " " + v.unit, true), "F_R = " + fmt(r.R) + " " + v.unit, { c: "R" });
      items.filter(it => it.kind === "F").forEach(it => place(candsArrow(it.sx1, it.sy1, it.sx2, it.sy2, "F_" + it.f.i, true), "F_" + it.f.i, { c: "F" }));
      /* Winkel-Beschriftungen vor F_RH/F_RV setzen: Ein Winkel hat nur wenige gute Plätze (im Bogen),
         die langen Anteil-Beschriftungen können auf die andere Seite ihres Pfeils ausweichen */
      arcs.forEach(([ra, a0, a1, txt]) => place(candsArc(ra, a0, a1, txt), txt, { c: "K" }));
      if (partsInfo) {
        const lh = "F_{RH} = " + fmt(r.RH) + " " + v.unit, lv = "F_{RV} = " + fmt(r.RV) + " " + v.unit;
        if (!r.zH) place(candsArrow(cx, cy, partsInfo.tx, cy, lh, false), lh, { c: "H", v: true });
        if (!r.zV) place(candsArrow(partsInfo.tx, cy, partsInfo.tx, partsInfo.ty, lv, false), lv, { c: "V", v: true });
      }
      polyArrows.forEach(pa => place(candsArrow(pa.a1, pa.b1, pa.a2, pa.b2, "F_" + pa.f.i, false), "F_" + pa.f.i, { c: "F", v: true, opt: true }));
      if (r.eq) U.label(gD, cx + 12, cy - 22, "F_R ≈ 0: Gleichgewicht", { c: "R", anchor: "start" });

      /* Griffe an die Pfeilspitzen */
      hdl.forEach((h, i) => {
        const k = v.k[i];
        if (!k.on) { h.g.setAttribute("display", "none"); return; }
        h.g.removeAttribute("display");
        const it = items.find(q => q.kind === "F" && q.f.i === i + 1);
        const f = r.list.find(q => q.i === i + 1);
        const x = it ? it.sx2 : X(f ? f.H : 0), y = it ? it.sy2 : Y(f ? f.V : 0);
        [h.hit, h.dot].forEach(c => { c.setAttribute("cx", x); c.setAttribute("cy", y); });
      });
      hint.textContent = !r.n ? "Keine Kraft eingeschaltet." : shifted ? "Tipp: Pfeilspitzen ziehen. Gleich gerichtete Pfeile sind leicht versetzt gezeichnet." : "Tipp: Ziehe an den Kreisen an den roten Pfeilspitzen.";
    }

    /* ---------- Rechnung, die mitläuft ---------- */
    const dg = (x, d = 1) => U.tdeg(x, d);
    const sgnT = x => (x > 0 ? String.raw`\gt 0` : String.raw`\lt 0`);
    const signed = x => { const s = U.ts(x); return s === "0" ? "0" : (x > 0 ? "+" + s : s); };
    /* Lage einer Kraft aus ihrem Richtungswinkel p (0 … 360°) */
    function lage(p, i) {
      const A = String.raw`\alpha_{${i}}`, P = String.raw`\varphi_{${i}}`, e = 1e-9, Fi = "F<sub>" + i + "</sub>";
      if (p < e || p > 360 - e) return { ax: true, kurz: "genau nach rechts",
        why: `φ<sub>${i}</sub> = 0°: ${Fi} zeigt <b>genau nach rechts</b>. Sie liegt ganz auf der Waagerechten — es gibt kein schräges Dreieck. Der waagerechte Anteil ist die ganze Kraft (Plus, weil nach rechts), der senkrechte Anteil ist 0. Der Taschenrechner bestätigt das: cos 0° = 1 und sin 0° = 0.` };
      if (Math.abs(p - 90) < e) return { ax: true, kurz: "genau nach oben",
        why: `φ<sub>${i}</sub> = 90°: ${Fi} zeigt <b>genau nach oben</b>. Sie liegt ganz auf der Senkrechten. Der senkrechte Anteil ist die ganze Kraft (Plus, weil nach oben), der waagerechte Anteil ist 0. Zur Kontrolle: cos 90° = 0 und sin 90° = 1.` };
      if (Math.abs(p - 180) < e) return { ax: true, kurz: "genau nach links",
        why: `φ<sub>${i}</sub> = 180°: ${Fi} zeigt <b>genau nach links</b>. Sie liegt ganz auf der Waagerechten. Der waagerechte Anteil ist die ganze Kraft — mit <b>Minus</b>, weil sie nach links zeigt. Der senkrechte Anteil ist 0. Zur Kontrolle: cos 180° = −1 und sin 180° = 0.` };
      if (Math.abs(p - 270) < e) return { ax: true, kurz: "genau nach unten",
        why: `φ<sub>${i}</sub> = 270°: ${Fi} zeigt <b>genau nach unten</b>. Sie liegt ganz auf der Senkrechten. Der senkrechte Anteil ist die ganze Kraft — mit <b>Minus</b>, weil sie nach unten zeigt. Der waagerechte Anteil ist 0. Zur Kontrolle: cos 270° = 0 und sin 270° = −1.` };
      if (p < 90) return { q: 1, a: p, sH: "+", sV: "+", lr: "rechts", ou: "oben", kurz: "nach rechts oben", wo: "rechts oben (1. Viertel)",
        tex: String.raw`${A} = ${P} = ${dg(p)}`,
        why: `φ<sub>${i}</sub> liegt zwischen 0° und 90° → ${Fi} zeigt nach <b>rechts oben</b> (1. Viertel). Hier ist φ<sub>${i}</sub> schon der spitze Winkel zur Waagerechten: α<sub>${i}</sub> = φ<sub>${i}</sub>.` };
      if (p < 180) return { q: 2, a: 180 - p, sH: "-", sV: "+", lr: "links", ou: "oben", kurz: "nach links oben", wo: "links oben (2. Viertel)",
        tex: String.raw`${A} = 180^\circ - ${P} = 180^\circ - ${dg(p)} = ${dg(180 - p)}`,
        why: `φ<sub>${i}</sub> liegt zwischen 90° und 180° → ${Fi} zeigt nach <b>links oben</b> (2. Viertel). Die Waagerechte nach links liegt bei 180°. Der spitze Winkel zwischen ${Fi} und dieser Waagerechten ist das Stück, das von φ<sub>${i}</sub> bis 180° fehlt: α<sub>${i}</sub> = 180° − φ<sub>${i}</sub>.` };
      if (p < 270) return { q: 3, a: p - 180, sH: "-", sV: "-", lr: "links", ou: "unten", kurz: "nach links unten", wo: "links unten (3. Viertel)",
        tex: String.raw`${A} = ${P} - 180^\circ = ${dg(p)} - 180^\circ = ${dg(p - 180)}`,
        why: `φ<sub>${i}</sub> liegt zwischen 180° und 270° → ${Fi} zeigt nach <b>links unten</b> (3. Viertel). Bei 180° zeigt man genau nach links. ${Fi} ist um das Stück α<sub>${i}</sub> über diese Waagerechte hinaus gedreht: α<sub>${i}</sub> = φ<sub>${i}</sub> − 180°.` };
      return { q: 4, a: 360 - p, sH: "+", sV: "-", lr: "rechts", ou: "unten", kurz: "nach rechts unten", wo: "rechts unten (4. Viertel)",
        tex: String.raw`${A} = 360^\circ - ${P} = 360^\circ - ${dg(p)} = ${dg(360 - p)}`,
        why: `φ<sub>${i}</sub> liegt zwischen 270° und 360° → ${Fi} zeigt nach <b>rechts unten</b> (4. Viertel). Nach einer ganzen Umdrehung (360°) zeigt man wieder genau nach rechts. Bis dahin fehlt noch das Stück α<sub>${i}</sub> = 360° − φ<sub>${i}</sub>.` };
    }

    function stepKraft(f, first, un) {
      const i = f.i, L = lage(f.p, i), h = String.raw`Kraft \(\cF{F_{${i}}}\) zerlegen`;
      const Fi = String.raw`\cF{F_{${i}}}`, FH = String.raw`\cH{F_{${i}H}}`, FV = String.raw`\cV{F_{${i}V}}`, Fn = U.ts(f.F, 4) + un;
      const Fs = "F<sub>" + i + "</sub>", FHs = "F<sub>" + i + "H</sub>", FVs = "F<sub>" + i + "V</sub>";
      if (f.F < 1e-9) return { gen: false, h, m: String.raw`${Fi} = 0 \;\Longrightarrow\; ${FH} = 0,\qquad ${FV} = 0`,
        t: `${Fs} hat den Betrag 0. Eine Kraft, die gar nicht zieht, hat auch keine Anteile — sie ändert an der Resultierenden nichts.` };
      if (L.ax) {
        const c = Math.round(U.cos(f.p)), s = Math.round(U.sin(f.p));
        return { gen: false, h, t0: L.why, m: [
          String.raw`${FH} = ${Fi}\cdot\cos ${dg(f.p)} = ${Fn}\cdot ${U.tps(c)} = ${U.ts(f.H)}${un}`,
          String.raw`${FV} = ${Fi}\cdot\sin ${dg(f.p)} = ${Fn}\cdot ${U.tps(s)} = ${U.ts(f.V)}${un}`] };
      }
      const a = L.a, ca = U.cos(a), sa = U.sin(a), A = String.raw`\alpha_{${i}}`;
      const m = [String.raw`\varphi_{${i}} = ${dg(f.p)}\;\Longrightarrow\;\text{${L.wo}}:\qquad ${L.tex}`];
      if (first) m.push(
        String.raw`\cos ${A} = \frac{\text{Ankathete}}{\text{Hypotenuse}} = \frac{|${FH}|}{${Fi}} \qquad \Big|\cdot ${Fi}`,
        String.raw`|${FH}| = ${Fi}\cdot\cos ${A}`,
        String.raw`\sin ${A} = \frac{\text{Gegenkathete}}{\text{Hypotenuse}} = \frac{|${FV}|}{${Fi}} \qquad \Big|\cdot ${Fi}`,
        String.raw`|${FV}| = ${Fi}\cdot\sin ${A}`);
      m.push(
        String.raw`${FH} = ${L.sH}\,${Fi}\cdot\cos ${A} = ${L.sH}\,${Fn}\cdot\cos ${dg(a)} = ${L.sH}\,${Fn}\cdot ${U.t(ca, 4)} = ${U.ts(f.H)}${un}`,
        String.raw`${FV} = ${L.sV}\,${Fi}\cdot\sin ${A} = ${L.sV}\,${Fn}\cdot\sin ${dg(a)} = ${L.sV}\,${Fn}\cdot ${U.t(sa, 4)} = ${U.ts(f.V)}${un}`,
        String.raw`\text{Kontrolle mit }\varphi_{${i}}:\quad ${U.ts(f.F, 4)}\cdot\cos ${dg(f.p)} = ${U.ts(f.H)},\qquad ${U.ts(f.F, 4)}\cdot\sin ${dg(f.p)} = ${U.ts(f.V)}\;\checkmark`);
      const sTxt = `Vorzeichen (→ +, ↑ +): ${Fs} zeigt nach <b>${L.lr}</b> → ${FHs} bekommt ein <b>${L.sH === "+" ? "Plus" : "Minus"}</b>; ${Fs} zeigt nach <b>${L.ou}</b> → ${FVs} bekommt ein <b>${L.sV === "+" ? "Plus" : "Minus"}</b>.`;
      const t = first
        ? `Warum cos und sin? ${Fs} und ihre beiden Anteile bilden ein <b>rechtwinkliges Dreieck</b>. ${Fs} liegt gegenüber dem rechten Winkel → <b>Hypotenuse</b>. ` +
          `Vom spitzen Winkel α<sub>${i}</sub> an der Waagerechten aus gesehen liegt der waagerechte Anteil <b>direkt am Winkel</b> → <b>Ankathete</b> → cos. ` +
          `Der senkrechte Anteil liegt dem Winkel <b>gegenüber</b> → <b>Gegenkathete</b> → sin. „| · ${Fs}“ heißt: beide Seiten mal ${Fs} nehmen — rechts kürzt sich ${Fs} weg und der Anteil steht allein. ` +
          `sin und cos des spitzen Winkels liefern nur die <b>Länge</b> (immer positiv). ${sTxt} ` +
          `Die Kontrolle: Mit dem vollen Winkel φ<sub>${i}</sub> liefert der Taschenrechner (Modus <b>DEG</b>!) das Vorzeichen automatisch mit.`
        : `Gleiches Dreieck wie oben: ${Fs} ist die Hypotenuse, der waagerechte Anteil ist die Ankathete von α<sub>${i}</sub> (→ cos), der senkrechte die Gegenkathete (→ sin). ${sTxt}`;
      return { gen: true, h, t0: L.why, m, t };
    }

    function steps(r) {
      const u = v.unit, un = String.raw`\,\text{${u}}`, n = r.n;
      if (!n) return [{ h: "Keine Kraft eingeschaltet", k: "warn", t: "Setze unten bei mindestens einer Kraft das Häkchen „wirkt“. Ohne Kraft gibt es auch keine Resultierende." }];
      const st = [];
      const giv = r.list.map(f => String.raw`\cF{F_{${f.i}}} = ${U.ts(f.F, 4)}${un}, & \varphi_{${f.i}} = ${dg(f.p)}, & \text{${lage(f.p, f.i).kurz}}`).join(String.raw` \\ `);
      st.push({ h: "Was ist gegeben?", m: String.raw`\begin{array}{lll} ${giv} \end{array}`,
        t: (n > 1 ? `${n === 2 ? "Beide" : "Alle " + n} Kräfte greifen am <b>selben Punkt</b> an — das nennt man ein <b>zentrales Kräftesystem</b>. ` : "Es wirkt nur eine Kraft. Die Resultierende ist dann diese Kraft selbst — die Rechnung zeigt trotzdem jeden Schritt. ") +
          `Der Winkel φ wird immer ab „nach rechts“ <b>gegen den Uhrzeigersinn</b> gemessen (0° = rechts, 90° = oben, 180° = links, 270° = unten). ` +
          String.raw`Gesucht ist die <b>Resultierende</b> \(\cR{F_R}\): die <b>eine</b> Kraft, die alle zusammen ersetzt — ihr Betrag und ihre Richtung \(\varphi_R\).` });
      st.push({ h: "Der Plan in drei Schritten", k: "info",
        t: String.raw`Schräge Kräfte darf man <b>nicht</b> direkt zusammenzählen, weil sie in verschiedene Richtungen zeigen. Was man addieren darf: Kräfte, die auf <b>einer Linie</b> liegen.
          Alle waagerechten Anteile liegen auf einer Linie, alle senkrechten auch. Darum:<br>
          ① jede Kraft in einen waagerechten und einen senkrechten Anteil <b>zerlegen</b> (wie in <a href="#/thema/zerlegung">Thema 1</a>),<br>
          ② alle waagerechten Anteile <b>addieren</b> → \(\cH{F_{RH}}\), alle senkrechten → \(\cV{F_{RV}}\),<br>
          ③ aus \(\cH{F_{RH}}\) und \(\cV{F_{RV}}\) mit Pythagoras und tan die Resultierende <b>zusammensetzen</b>.<br>
          Vorzeichen wie im Unterricht: nach rechts +, nach oben +.` });

      /* 1: jede Kraft zerlegen */
      let first = true;
      r.list.forEach(f => { const s = stepKraft(f, first, un); if (s.gen) first = false; delete s.gen; st.push(s); });

      /* 2: Tabelle */
      if (n > 1) {
        const rows = r.list.map(f => String.raw`\cF{F_{${f.i}}} & ${dg(f.p)} & ${signed(f.H)} & ${signed(f.V)}`).join(String.raw` \\ `);
        st.push({ h: "Alle Anteile in einer Tabelle",
          m: String.raw`\begin{array}{c|c|r|r} \text{Kraft} & \varphi & \cH{F_{iH}}\text{ in ${u}} & \cV{F_{iV}}\text{ in ${u}} \\ \hline ${rows} \\ \hline \Sigma & & \cH{${signed(r.RH)}} & \cV{${signed(r.RV)}} \end{array}`,
          t: "Jede Zeile ist eine Kraft, mit Vorzeichen. Die letzte Zeile (Σ heißt „Summe“) ist die ganze Spalte zusammengezählt — das kommt im nächsten Schritt ausführlich. So eine Tabelle lohnt sich auch auf dem Papier: Man verliert kein Vorzeichen." });
      }

      /* 3: Summen */
      const sum = (key, cls, R) => {
        const C = "\\" + cls;                                   /* \cH bzw. \cV */
        const xs = r.list.map(f => f[key]), sym = r.list.map(f => String.raw`${C}{F_{${f.i}${key}}}`).join(" + ");
        const a = xs.map((x, j) => (j ? " + " : "") + U.tps(x)).join("");
        const anyNeg = xs.some((x, j) => j > 0 && U.round(x, 2) < 0);
        const b = xs.map((x, j) => { const neg = U.round(x, 2) < 0, s = U.ts(Math.abs(x)); return j ? (neg ? " - " : " + ") + s : (neg ? "-" : "") + s; }).join("");
        const lines = [String.raw`${C}{F_{R${key}}} &= \sum${key} ${C}{F_{i${key}}} = ${sym}`];
        if (n > 1) {
          lines.push(String.raw`&= \big(${a}\big)${un}`);
          if (anyNeg) lines.push(String.raw`&= \big(${b}\big)${un}`);
        }
        lines.push(String.raw`&= ${U.ts(R)}${un}`);
        return String.raw`\begin{aligned} ${lines.join(String.raw` \\ `)} \end{aligned}`;
      };
      const negAny = r.list.some(f => U.round(f.H, 2) < 0 || U.round(f.V, 2) < 0);
      const anyH = r.list.some(f => Math.abs(f.H) >= 0.005), anyV = r.list.some(f => Math.abs(f.V) >= 0.005);
      st.push({ h: "Anteile addieren (mit Vorzeichen)", m: [sum("H", "cH", r.RH), sum("V", "cV", r.RV)],
        t: "Alle waagerechten Anteile liegen auf derselben Linie — darum darf man sie direkt addieren, aber <b>mit Vorzeichen</b>. Für die senkrechten gilt dasselbe. " +
          (negAny ? "„Plus eine negative Zahl“ ist dasselbe wie „minus“: + (−2) = − 2. So ziehen Anteile, die nach links oder unten zeigen, die anderen ab. " : "") +
          (r.zH && !r.eq ? (anyH ? "Hier heben sich die waagerechten Anteile genau auf: F<sub>RH</sub> = 0. " : "Keine der Kräfte hat einen waagerechten Anteil, darum ist F<sub>RH</sub> = 0. ") : "") +
          (r.zV && !r.eq ? (anyV ? "Hier heben sich die senkrechten Anteile genau auf: F<sub>RV</sub> = 0. " : "Keine der Kräfte hat einen senkrechten Anteil, darum ist F<sub>RV</sub> = 0. ") : "") +
          "Gerechnet wird mit den ungerundeten Werten — darum kann die letzte Stelle um 1 von der Summe der gerundeten Zahlen abweichen." });

      /* Sonderfall Gleichgewicht */
      if (r.eq) {
        st.push({ h: "Resultierende ist null", k: "res", m: [
          String.raw`\cR{F_R} = \sqrt{\cH{F_{RH}}^2 + \cV{F_{RV}}^2} = \sqrt{0^2 + 0^2}${un} = \underline{\underline{0${un}}}`],
          t: "Beide Summen sind 0. Dann ist auch die Resultierende 0. Eine Kraft mit dem Betrag 0 zeigt nirgendwohin — darum gibt es hier <b>keinen Winkel φ<sub>R</sub></b> (tan⁻¹ von 0 : 0 kann man nicht ausrechnen)." +
            (r.R > 1e-9 ? ` Der winzige Rest (genau: ${fmt(r.R, 5)} ${u}) kommt nur vom Runden der eingegebenen Werte.` : "") });
        st.push({ h: "Deutung: Gleichgewicht", k: "res",
          m: String.raw`\sumH \cH{F_{iH}} \soll 0 \qquad\text{und}\qquad \sumV \cV{F_{iV}} \soll 0`,
          t: (r.sumF < 1e-9 ? `Hier haben alle eingeschalteten Kräfte den Betrag 0 — es zieht also gar nichts. Stell bei einer Kraft einen Betrag größer als 0 ein, dann gibt es etwas zu rechnen. Allgemein gilt: ` : "") +
            `Die Kräfte heben sich gegenseitig vollständig auf. Ein Punkt (ein Knoten, ein Ring, ein Körper), an dem diese Kräfte ziehen, bleibt in Ruhe — er ist im <b>Gleichgewicht</b>. ` +
            `Im Krafteck sieht man das so: Die letzte Pfeilspitze landet wieder genau im Anfangspunkt — das Krafteck ist <b>geschlossen</b>. ` +
            `In <a href="#/thema/seilkraefte">Thema 3</a> drehst du das um: Du <b>weißt</b>, dass Gleichgewicht herrscht, setzt beide Summen gleich 0 und rechnest damit unbekannte Seil- oder Stabkräfte aus (zum Beispiel B 49).` });
        return st;
      }

      /* 4: Betrag mit Pythagoras */
      st.push({ h: "Betrag mit Pythagoras", m: [
        String.raw`\cR{F_R}^2 = \cH{F_{RH}}^2 + \cV{F_{RV}}^2 \qquad \Big|\;\sqrt{\phantom{x}}`,
        String.raw`\cR{F_R} = \sqrt{\cH{F_{RH}}^2 + \cV{F_{RV}}^2} = \sqrt{${U.tps(r.RH)}^2 + ${U.tps(r.RV)}^2}${un} = \sqrt{${U.ts(r.RH * r.RH)} + ${U.ts(r.RV * r.RV)}}${un} = \underline{\underline{${U.ts(r.R)}${un}}}`],
        t: "F<sub>RH</sub> (waagerecht) und F<sub>RV</sub> (senkrecht) stehen im rechten Winkel zueinander. Zusammen mit F<sub>R</sub> bilden sie ein <b>rechtwinkliges Dreieck</b> (Schalter „Anteile zeigen“). " +
          "F<sub>R</sub> liegt gegenüber dem rechten Winkel → <b>Hypotenuse</b>. Satz des Pythagoras: Kathete² + Kathete² = Hypotenuse². " +
          "Um F<sub>R</sub> allein zu bekommen, zieht man auf beiden Seiten die Wurzel. Eine negative Zahl zum Quadrat wird positiv, (−2)² = (−2)·(−2) = +4 — beim Betrag spielt das Vorzeichen also keine Rolle." +
          (r.zH || r.zV ? " Hier ist ein Anteil 0 — dann ist F<sub>R</sub> genau so groß wie der andere Anteil (ohne Vorzeichen)." : "") });

      /* 5: spitzer Winkel */
      const aR = r.alphaR, aH = Math.abs(r.RH), aV = Math.abs(r.RV);
      if (r.zH) {
        st.push({ h: "Spitzer Winkel: Sonderfall", k: "warn",
          m: String.raw`\tan\alpha_R = \frac{|\cV{F_{RV}}|}{|\cH{F_{RH}}|} = \frac{${U.ts(aV)}${un}}{0} \quad\text{geht nicht!}\qquad\Longrightarrow\qquad \alpha_R = 90^\circ`,
          t: "F<sub>RH</sub> = 0: Durch 0 darf man nicht teilen — der tan hilft hier nicht. Wir brauchen ihn aber auch nicht: Ohne waagerechten Anteil zeigt F<sub>R</sub> genau senkrecht. Der Winkel zur Waagerechten ist dann 90°." });
      } else if (r.zV) {
        st.push({ h: "Spitzer Winkel: Sonderfall", k: "info",
          m: String.raw`\tan\alpha_R = \frac{|\cV{F_{RV}}|}{|\cH{F_{RH}}|} = \frac{0}{${U.ts(aH)}${un}} = 0 \qquad\Longrightarrow\qquad \alpha_R = \tan^{-1}(0) = 0^\circ`,
          t: "F<sub>RV</sub> = 0: Es gibt keinen senkrechten Anteil. F<sub>R</sub> liegt genau auf der Waagerechten, der Winkel zur Waagerechten ist 0°." });
      } else {
        st.push({ h: "Spitzer Winkel mit tan", m: [
          String.raw`\tan\alpha_R = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{|\cV{F_{RV}}|}{|\cH{F_{RH}}|} \qquad \Big|\;\tan^{-1}`,
          String.raw`\alpha_R = \tan^{-1}\!\left(\frac{|\cV{F_{RV}}|}{|\cH{F_{RH}}|}\right) = \tan^{-1}\!\left(\frac{${U.ts(aV)}${un}}{${U.ts(aH)}${un}}\right) = \tan^{-1}\!\left(${U.t(aV / aH, 4)}\right) = ${dg(aR, 2)}`],
          t: "Wieder das rechtwinklige Dreieck aus F<sub>RH</sub>, F<sub>RV</sub> und F<sub>R</sub>. α<sub>R</sub> ist der Winkel zwischen F<sub>R</sub> und der Waagerechten (am Ursprung). " +
            "Von α<sub>R</sub> aus gesehen liegt |F<sub>RH</sub>| <b>am Winkel an</b> → Ankathete; |F<sub>RV</sub>| liegt <b>gegenüber</b> → Gegenkathete. Beide Katheten kennen wir → <b>tan</b> = Gegenkathete : Ankathete. " +
            "Um α<sub>R</sub> allein zu bekommen, wendet man auf beide Seiten die Umkehrfunktion tan⁻¹ an (Taschenrechner meist: SHIFT, dann tan; Modus DEG). " +
            "Wir nehmen die Beträge (ohne Minus), damit sicher ein spitzer Winkel zwischen 0° und 90° herauskommt. Wohin F<sub>R</sub> wirklich zeigt, klärt der nächste Schritt." });
      }

      /* 6: Viertel → Richtungswinkel */
      const phi = r.phiR;
      if (r.zH || r.zV) {
        const wo = r.zH ? (r.RV > 0 ? "genau nach oben" : "genau nach unten") : (r.RH > 0 ? "genau nach rechts" : "genau nach links");
        st.push({ h: "Richtung aus den Vorzeichen", m: [
          r.zH ? String.raw`\cH{F_{RH}} = 0,\qquad \cV{F_{RV}} = ${U.ts(r.RV)}${un} ${sgnT(r.RV)}` : String.raw`\cH{F_{RH}} = ${U.ts(r.RH)}${un} ${sgnT(r.RH)},\qquad \cV{F_{RV}} = 0`,
          String.raw`\Longrightarrow\ \text{${wo}}:\qquad \cR{\varphi_R} = \underline{\underline{${dg(phi, 2)}}}`],
          t: `F<sub>R</sub> liegt genau auf einer Achse und zeigt ${wo}. Den Winkel liest man direkt ab: rechts = 0°, oben = 90°, links = 180°, unten = 270° (immer ab „nach rechts“ gegen den Uhrzeigersinn).` });
      } else {
        const q = r.RH > 0 ? (r.RV > 0 ? 1 : 4) : (r.RV > 0 ? 2 : 3);
        const mk = k => (k === q ? String.raw`\Leftarrow\ \textbf{hier}` : "");
        const tab = String.raw`\begin{array}{c|c|l|l|l} \cH{F_{RH}} & \cV{F_{RV}} & \text{zeigt nach} & \cR{\varphi_R} & \\ \hline
          + & + & \text{rechts oben (1. Viertel)} & \alpha_R & ${mk(1)} \\
          - & + & \text{links oben (2. Viertel)} & 180^\circ - \alpha_R & ${mk(2)} \\
          - & - & \text{links unten (3. Viertel)} & 180^\circ + \alpha_R & ${mk(3)} \\
          + & - & \text{rechts unten (4. Viertel)} & 360^\circ - \alpha_R & ${mk(4)} \end{array}`;
        const wo = ["", "rechts oben (1. Viertel)", "links oben (2. Viertel)", "links unten (3. Viertel)", "rechts unten (4. Viertel)"][q];
        const f = ["", String.raw`\alpha_R`,
          String.raw`180^\circ - \alpha_R = 180^\circ - ${dg(aR, 2)}`, String.raw`180^\circ + \alpha_R = 180^\circ + ${dg(aR, 2)}`,
          String.raw`360^\circ - \alpha_R = 360^\circ - ${dg(aR, 2)}`][q];
        const why = ["",
          "Beide Anteile positiv → F<sub>R</sub> zeigt nach rechts oben. Im 1. Viertel ist der spitze Winkel schon der Richtungswinkel: φ<sub>R</sub> = α<sub>R</sub>.",
          "F<sub>RH</sub> negativ (nach links), F<sub>RV</sub> positiv (nach oben) → links oben. Von „nach rechts“ (0°) bis „nach links“ (180°) ist eine halbe Drehung. F<sub>R</sub> liegt um α<sub>R</sub> <b>vor</b> der 180°-Linie, also φ<sub>R</sub> = 180° − α<sub>R</sub>.",
          "Beide Anteile negativ → links unten. F<sub>R</sub> ist um α<sub>R</sub> <b>über</b> die 180°-Linie (nach links) hinaus gedreht, also φ<sub>R</sub> = 180° + α<sub>R</sub>.",
          "F<sub>RH</sub> positiv (nach rechts), F<sub>RV</sub> negativ (nach unten) → rechts unten. Bis zur vollen Umdrehung (360° = wieder nach rechts) fehlt F<sub>R</sub> genau α<sub>R</sub>, also φ<sub>R</sub> = 360° − α<sub>R</sub>."][q];
        /* Was der Taschenrechner zeigt, wenn man MIT Vorzeichen tippt: tan⁻¹(F_RV : F_RH) liegt immer zwischen −90° und +90° */
        const aTxt = fmt(aR) + "°";
        const falle = ["", "",
          ` ⚠️ Falle: Tippt man tan⁻¹(F<sub>RV</sub> : F<sub>RH</sub>) <b>mit</b> Vorzeichen ein, zeigt der Taschenrechner −${aTxt}. Das wäre „rechts unten“ — falsch! Grund: (+) : (−) ergibt dasselbe Minus wie (−) : (+). Der Taschenrechner kann „links oben“ und „rechts unten“ nicht unterscheiden. Darum: Beträge nehmen und das Viertel aus den Vorzeichen bestimmen.`,
          ` ⚠️ Falle: Tippt man tan⁻¹(F<sub>RV</sub> : F<sub>RH</sub>) <b>mit</b> Vorzeichen ein, zeigt der Taschenrechner +${aTxt}. Das wäre „rechts oben“ — falsch! Grund: (−) : (−) = (+), genau wie (+) : (+). Der Taschenrechner kann „links unten“ und „rechts oben“ nicht unterscheiden. Darum: Beträge nehmen und das Viertel aus den Vorzeichen bestimmen.`,
          ` Tippt man tan⁻¹(F<sub>RV</sub> : F<sub>RH</sub>) <b>mit</b> Vorzeichen ein, zeigt der Taschenrechner −${aTxt}. Das ist dieselbe Richtung, nur <b>im</b> Uhrzeigersinn gemessen. Für den Winkel ab „nach rechts“ gegen den Uhrzeigersinn rechnet man 360° dazu: −${aTxt} + 360° = ${fmt(phi)}°.`][q];
        st.push({ h: "Richtung aus den Vorzeichen", m: [tab,
          String.raw`\cH{F_{RH}} = ${U.ts(r.RH)}${un} ${sgnT(r.RH)},\qquad \cV{F_{RV}} = ${U.ts(r.RV)}${un} ${sgnT(r.RV)}`,
          String.raw`\Longrightarrow\ \text{${wo}}:\qquad \cR{\varphi_R} = ${f} = \underline{\underline{${dg(phi, 2)}}}`],
          t: "Der Taschenrechner kennt nur den spitzen Winkel α<sub>R</sub>. Wohin F<sub>R</sub> wirklich zeigt, verraten die <b>Vorzeichen</b> der beiden Summen. " + why + falle });
      }

      /* 7: Probe und Deutung */
      const cP = U.cos(phi), sP = U.sin(phi);
      const showSum = r.sumF - r.R > 0.005 && n > 1;
      const sumTex = r.list.map(f => String.raw`\cF{F_{${f.i}}}`).join(" + ");
      const mm = [
        String.raw`\cR{F_R}\cdot\cos\cR{\varphi_R} = ${U.ts(r.R)}${un}\cdot\cos ${dg(phi, 2)} = ${U.ts(r.R * cP)}${un} = \cH{F_{RH}}\;\checkmark`,
        String.raw`\cR{F_R}\cdot\sin\cR{\varphi_R} = ${U.ts(r.R)}${un}\cdot\sin ${dg(phi, 2)} = ${U.ts(r.R * sP)}${un} = \cV{F_{RV}}\;\checkmark`];
      if (showSum) mm.push(String.raw`\text{Vergleich: } ${sumTex} = ${U.ts(r.sumF, 4)}${un} \;\ne\; \cR{F_R} = ${U.ts(r.R)}${un}`);
      /* Liegen alle Kräfte auf EINER Linie (z. B. Tauziehen), geht es auch ohne Zerlegen: mit Vorzeichen entlang der Linie addieren */
      const nz = r.list.filter(f => f.F > 1e-9);
      const col = nz.length > 1 && nz.every(f => Math.abs(f.H * nz[0].V - f.V * nz[0].H) < 1e-6 * Math.max(1, f.F * nz[0].F));
      let colTxt = "";
      if (col) {
        /* Plus-Richtung: waagerechte Linie → nach rechts, senkrechte → nach oben (wie immer), schräge Linie → Richtung von F_1 */
        const u0 = [nz[0].H / nz[0].F, nz[0].V / nz[0].F];
        const hor = Math.abs(u0[1]) < 1e-9, ver = Math.abs(u0[0]) < 1e-9;
        const d0 = hor ? [1, 0] : ver ? [0, 1] : u0;
        const plus = hor ? "nach rechts" : ver ? "nach oben" : `in Richtung von F<sub>${nz[0].i}</sub>`;
        const minus = hor ? "nach links" : ver ? "nach unten" : "in die Gegenrichtung";
        const sg = nz.map(f => (f.H * d0[0] + f.V * d0[1] > 0 ? 1 : -1));
        const lin = nz.map((f, j) => (j ? (sg[j] > 0 ? " + " : " - ") : (sg[j] > 0 ? "" : "-")) + U.ts(f.F, 4)).join("");
        const s = nz.reduce((a, f, j) => a + sg[j] * f.F, 0);
        mm.push(String.raw`\text{auf einer Linie:}\quad ${lin} = ${U.ts(s, 4)}${un}`);
        colTxt = `Hier liegen alle Kräfte auf <b>einer Linie</b> (wie beim Tauziehen). Dann geht es auch ohne Zerlegen: Kräfte ${plus} zählen mit Plus, Kräfte ${minus} mit Minus — und man addiert mit Vorzeichen (letzte Zeile). ` +
          `Das Ergebnis ist ${s > 0 ? "positiv" : "negativ"} → F<sub>R</sub> zeigt ${s > 0 ? plus : minus}. `;
      }
      st.push({ h: "Probe und Deutung", k: "res", m: mm,
        t: "Zerlegt man F<sub>R</sub> wieder (wie in Thema 1), kommen genau die beiden Summen heraus — die Rechnung stimmt. " +
          "Im Bild (Schalter „Krafteck zeigen“): Hängt man alle Kräfte Spitze an Anfang aneinander, endet die letzte genau an der Spitze von F<sub>R</sub>. So kann man die Resultierende auch <b>zeichnerisch</b> finden. " +
          (showSum ? "Der Vergleich zeigt: Die Beträge direkt zusammenzählen wäre <b>falsch</b>. F<sub>R</sub> ist kleiner, weil die Kräfte in verschiedene Richtungen zeigen und sich teilweise aufheben. " : "") +
          colTxt +
          `F<sub>R</sub> = ${fmt(r.R)} ${u} unter φ<sub>R</sub> = ${fmt(phi)}° ersetzt ${n === 2 ? "beide Kräfte" : n > 1 ? "alle " + n + " Kräfte" : "die Kraft"}: Ein Punkt, an dem nur F<sub>R</sub> zieht, spürt genau dasselbe.` });
      return st;
    }

    /* ---------- Aktualisieren ---------- */
    function upd() {
      const r = T.compute(v), u = v.unit;
      draw(r);
      ctx.showOut([
        { l: String.raw`waagerecht \(\cH{F_{RH}}\)`, v: r.n ? U.f(r.RH) + " " + u : "—", c: "H" },
        { l: String.raw`senkrecht \(\cV{F_{RV}}\)`, v: r.n ? U.f(r.RV) + " " + u : "—", c: "V" },
        { l: String.raw`Resultierende \(\cR{F_R}\)`, v: r.n ? U.f(r.eq ? 0 : r.R) + " " + u : "—", c: "R" },
        { l: String.raw`Richtung \(\varphi_R\)`, v: r.eq ? "Gleichgewicht" : (r.n ? U.f(r.phiR) + "°" : "—"), c: "K" }]);
      U.steps(ctx.form, steps(r));
    }
    buildForces();
  }
};
