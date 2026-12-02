/* =====================================================================
   WERKZEUG „Seilkräfte am Knoten“ (Thema 3) — zentrales Kräftesystem.
   Am Knoten greifen an: eine BEKANNTE Kraft (Betrag + Richtung) und zwei UNBEKANNTE Kräfte,
   deren Richtung man kennt (Seil, Stab …), deren Betrag aber nicht.
   Gleichungen: (I) Summe der waagerechten Anteile = 0, (II) Summe der senkrechten Anteile = 0
   → 2 Gleichungen, 2 Unbekannte (B 49, 50, 55, 57).
   Richtung φ: immer ab „nach rechts“ gegen den Uhrzeigersinn, gemeint ist die Kraft AUF den Knoten.
   Art (typ): "seil" (zieht; Seil liegt in Richtung φ), "zug" (Zugstab; Stab liegt in Richtung φ),
              "druck" (Druckstab; Stab liegt in Richtung φ + 180°), "kraft" (nur Kraft, keine Linie).
   Modus "mass": Richtungen aus Maßen — geo "spreize" (B 57: l1, l2, l3) oder "kran" (B 55: l1, l2, l3).
   compute(v) → { X1, X2 (Werte der Unbekannten, negativ = zeigt andersherum), det, ok, phi1, phi2, … }
   ===================================================================== */

/* ---------- kleine Helfer (nur in dieser Datei) ---------- */
function kNorm(a) { a = a % 360; if (a < 0) a += 360; if (a >= 360 - 1e-12) a = 0; return a; }
function kAcute(phi) { const p = kNorm(phi); return p <= 90 ? p : p <= 180 ? 180 - p : p <= 270 ? p - 180 : 360 - p; }
function kLine(typ, phi) { return kNorm(typ === "druck" ? phi + 180 : phi); }           /* Richtung der Linie vom Knoten weg */
function kSplit(n) { const i = String(n).indexOf("_"); return i < 0 ? [String(n), ""] : [n.slice(0, i), n.slice(i + 1)]; }
function kTex(n) { const [b, s] = kSplit(n); return s ? b + "_{" + s + "}" : b; }               /* "F_S1" → F_{S1} */
function kComp(n, c) { const [b, s] = kSplit(n); return b + "_{" + s + c + "}"; }               /* "F_1","H" → F_{1H} */
function kSvgComp(n, c) { const [b, s] = kSplit(n); return b + "_" + s + c; }                   /* für U.label */
function kHtml(n) { const [b, s] = kSplit(n); return s ? b + "<sub>" + s + "</sub>" : b; }
function kSub(n) { const [b, s] = kSplit(n); return s || b; }                                   /* Index für α, φ */
function kNice(x) {
  if (!(x > 0)) return 1;
  const e = Math.pow(10, Math.floor(Math.log10(x)));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * e >= x - 1e-12) return m * e;
  return 10 * e;
}
function kClamp(x, a, b) { return Math.min(b, Math.max(a, Math.round(x * 20) / 20)); }
function kFmt(x) { return U.f(x, 2).replace("-", "−"); }
function kEq(x, d) { return Math.abs(x - U.round(x, d)) < 1e-9 ? "=" : String.raw`\approx`; }
function kPar(x) { return x < 0 ? String.raw`\left(${U.ts(x, 4)}\right)` : U.ts(x, 4); }
function kTp(x) { return U.round(x, 4) < 0 ? String.raw`\left(${U.ts(x, 4)}\right)` : U.ts(x, 4); }
/* lineare Summe als TeX: terms = [{c: Zahl, x?: "TeX der Unbekannten", u?: "Einheit"}]; Null-Glieder fallen weg */
function kLin(terms, lead) {
  let s = "";
  for (const tm of terms) {
    if (!(Math.abs(tm.c) > 1e-9)) continue;
    const neg = tm.c < 0, a = Math.abs(tm.c);
    const body = tm.x ? (Math.abs(a - 1) < 1e-9 ? "" : U.ts(a, 4) + String.raw`\cdot `) + tm.x
      : U.ts(a, 4) + (tm.u ? String.raw`\,\text{${tm.u}}` : "");
    s += s === "" ? (neg ? "-" : lead ? "+" : "") + body : (neg ? " - " : " + ") + body;
  }
  return s || "0";
}
function kTail(terms) { return terms.some(t => Math.abs(t.c) > 1e-9) ? " " + kLin(terms, true) : ""; }
function kWords(phi) {
  const p = kNorm(phi), e = 0.05;
  if (p < e || p > 360 - e) return "waagerecht nach rechts";
  if (Math.abs(p - 90) < e) return "senkrecht nach oben";
  if (Math.abs(p - 180) < e) return "waagerecht nach links";
  if (Math.abs(p - 270) < e) return "senkrecht nach unten";
  return p < 90 ? "nach rechts oben" : p < 180 ? "nach links oben" : p < 270 ? "nach links unten" : "nach rechts unten";
}
/* spitzer Winkel α aus der Richtung φ (mit Rechenweg) */
function kAlphaTex(phi, sub) {
  const p = kNorm(phi), A = String.raw`\alpha_{${sub}}`, F = String.raw`\varphi_{${sub}}`, P = U.tdeg(p, 2);
  if (p <= 90) return String.raw`${A} = ${F} = ${P}`;
  if (p <= 180) return String.raw`${A} = 180^\circ - ${F} = 180^\circ - ${P} = ${U.tdeg(180 - p, 2)}`;
  if (p <= 270) return String.raw`${A} = ${F} - 180^\circ = ${P} - 180^\circ = ${U.tdeg(p - 180, 2)}`;
  return String.raw`${A} = 360^\circ - ${F} = 360^\circ - ${P} = ${U.tdeg(360 - p, 2)}`;
}
/* Richtung φ aus dem spitzen Winkel α (Modus „aus Maßen“) */
function kPhiTex(phi, sub, a) {
  const p = kNorm(phi), F = String.raw`\varphi_{${sub}}`, A = String.raw`\alpha_{${sub}}`, ad = U.tdeg(a, 2), pd = U.tdeg(p, 2);
  if (p <= 90) return String.raw`${F} = ${A} = ${ad}`;
  if (p <= 180) return String.raw`${F} = 180^\circ - ${A} = 180^\circ - ${ad} = ${pd}`;
  if (p <= 270) return String.raw`${F} = 180^\circ + ${A} = 180^\circ + ${ad} = ${pd}`;
  return String.raw`${F} = 360^\circ - ${A} = 360^\circ - ${ad} = ${pd}`;
}
/* Richtungen aus den Maßen (null im Modus "frei") */
function kGeo(v) {
  if (v.mode !== "mass" || !v.geo) return null;
  let a1, a2, line1, line2;
  if (v.geo === "spreize") {                         /* B 57: Haken oben, Ösen l1 links / l2 rechts, l3 tiefer */
    a1 = U.atan(v.l3 / v.l1); a2 = U.atan(v.l3 / v.l2);
    line1 = 180 + a1; line2 = 360 - a2;
  } else {                                           /* B 55: Fuß (0|0), oberes Lager (0|l1), A (l3|l1+l2) */
    a1 = U.atan(v.l2 / v.l3); a2 = U.atan((v.l1 + v.l2) / v.l3);
    line1 = 180 + a1; line2 = 180 + a2;
  }
  return { a1, a2, line1: kNorm(line1), line2: kNorm(line2),
    phi1: kNorm(line1 + (v.typ1 === "druck" ? 180 : 0)), phi2: kNorm(line2 + (v.typ2 === "druck" ? 180 : 0)) };
}
/* Gleichung und Unbekannte zum Umstellen wählen: großer Faktor (≥ halb so groß wie der größte),
   bevorzugt die Gleichung ohne bekannte Zahl (kürzer) */
function kPivot(A, B, F) {
  let m = 0; A.forEach(row => row.forEach(x => { m = Math.max(m, Math.abs(x)); }));
  let best = { e: 0, j: 0 }, bs = -1;
  for (let e = 0; e < 2; e++) for (let j = 0; j < 2; j++) {
    const a = Math.abs(A[e][j]);
    if (a < 0.5 * m - 1e-12) continue;
    const sc = a + (Math.abs(B[e]) < 1e-9 * Math.max(1, Math.abs(F)) ? 10 : 0);
    if (sc > bs + 1e-9) { bs = sc; best = { e, j }; }
  }
  return best;
}
function kTypText(typ) {
  return { seil: "<b>Seil</b>: es zieht den Knoten zum anderen Seilende hin (ein Seil kann nur ziehen)",
    zug: "<b>Zugstab</b>: angenommen, er zieht den Knoten zu sich hin",
    druck: "<b>Druckstab</b>: angenommen, er drückt den Knoten von sich weg",
    kraft: "Kraft mit bekannter Richtung" }[typ] || "";
}
function kDeut(typ, nh, X, phi, un, F) {
  const val = U.fs(Math.abs(X), 2) + " " + un;
  if (Math.abs(X) < 1e-9 * Math.max(1, Math.abs(F))) return `${nh} = 0: Diese Kraft wird gar nicht gebraucht — ` +
    (typ === "kraft" ? "sie fällt weg." : typ === "seil" ? "das Seil hängt ohne Spannung." : "der Stab ist unbelastet.");
  if (X > 0) return {
    kraft: `${nh} ist <b>positiv</b> → die Kraft zeigt wirklich ${kWords(phi)}, so wie angenommen. Betrag: ${val}.`,
    seil: `${nh} ist <b>positiv</b> → das Seil wird gezogen (${val}). So muss es bei einem Seil sein ✓`,
    zug: `${nh} ist <b>positiv</b> → der Stab wird wirklich <b>gezogen</b>: Zugstab mit ${val} ✓`,
    druck: `${nh} ist <b>positiv</b> → der Stab wird wirklich <b>gedrückt</b>: Druckstab mit ${val} ✓` }[typ];
  return {
    kraft: `${nh} ist <b>negativ</b> → die Kraft zeigt genau <b>andersherum</b> als angenommen, also ${kWords(phi + 180)}. Ihr Betrag ist ${val}.`,
    seil: `⚠️ ${nh} ist <b>negativ</b> → das Seil müsste <b>drücken</b>. Ein Seil kann aber nur ziehen (unter Druck knickt es einfach ein)! Mit einem Seil ist diese Anordnung <b>nicht</b> im Gleichgewicht — an diese Stelle gehört ein Stab.`,
    zug: `${nh} ist <b>negativ</b> → der Stab wird nicht gezogen, sondern <b>gedrückt</b>: In Wirklichkeit ist er ein Druckstab mit ${val}.`,
    druck: `${nh} ist <b>negativ</b> → der Stab wird nicht gedrückt, sondern <b>gezogen</b>: In Wirklichkeit ist er ein Zugstab mit ${val}.` }[typ];
}
const K_TYPES = [["seil", "Seil"], ["zug", "Zugstab"], ["druck", "Druckstab"], ["kraft", "nur Kraft"]];
const K_TN = { seil: "Seilkraft", zug: "Zugstab", druck: "Druckstab", kraft: "Kraft" };

TOOL.knoten = {
  key: "knoten", thema: "seilkraefte",
  title: "Seilkräfte am Knoten",
  teaser: "Eine bekannte Kraft, zwei unbekannte Seil- oder Stabkräfte: Freimachen, Summe waagerecht = 0, Summe senkrecht = 0, umstellen, einsetzen — mit Krafteck, zum Ziehen, mit B 49, 50, 55 und 57.",
  intro: String.raw`An einem <b>Knoten</b> (einem Punkt, an dem Seile oder Stäbe zusammenkommen) greifen drei Kräfte an:
    eine <b>bekannte</b> Kraft \(\cF{F}\) und zwei <b>unbekannte</b> Kräfte \(\cU{F_1}\), \(\cU{F_2}\). Von den unbekannten Kräften
    kennt man die <b>Richtung</b> (zum Beispiel, weil sie in einem Seil wirken), aber nicht den <b>Betrag</b> (wie groß sie sind).
    Ruht der Knoten, gilt \(\sumH F_H \soll 0\) und \(\sumV F_V \soll 0\) — das sind zwei Gleichungen für zwei Unbekannte.
    Rechts läuft die komplette Rechnung wie in der Schule mit: Freimachen, Winkel, Anteile, Gleichungen, Umstellen, Einsetzen, Probe.`,
  howto: String.raw`<ul>
    <li><b>Ziehen:</b> Der rote Kreis an der Pfeilspitze ändert Betrag und Richtung der bekannten Kraft. Die orangen Kreise an den
      Seil- bzw. Stabenden ändern die Richtung der unbekannten Kräfte. Im Modus „aus Maßen“ ziehst du die Ösen am Werkstück (B 57)
      bzw. die Stelle A (B 55) — die Winkel rechnen sich dann mit \(\tan\) aus den Maßen.</li>
    <li><b>Richtung \(\varphi\):</b> wird immer ab „nach rechts“ gegen den Uhrzeigersinn gemessen (0° = rechts, 90° = oben, 180° = links, 270° = unten).
      Gemeint ist die Richtung der Kraft <b>auf den Knoten</b>: Ein Seil zieht den Knoten zum Aufhängepunkt hin.</li>
    <li><b>Was ist es?</b> Seil (kann nur ziehen), Zugstab, Druckstab oder einfach eine Kraft. Kommt ein <b>negatives</b> Ergebnis heraus,
      zeigt die Kraft andersherum als angenommen — bei einem Seil ist das unmöglich, dann warnt die Rechnung.</li>
    <li><b>Krafteck:</b> Hängt man die drei Kräfte Spitze an Anfang aneinander, schließt sich das Dreieck. Das ist das Bild für Gleichgewicht.</li>
    <li><b>Ausprobieren:</b> Mach beim Beispiel „Lampe“ beide Seile immer flacher — die Seilkräfte werden riesig. Stellst du die beiden
      unbekannten Richtungen parallel, ist die Aufgabe nicht lösbar; die Rechnung erklärt, warum.</li></ul>`,
  presets: [
    { id: "a49", label: "B 49: F = 17 kN", v: { mode: "frei", scene: "none", unit: "kN", nF: "F", F: 17, phiF: 90, typF: "kraft",
      n1: "F_1", phi1: 210, typ1: "kraft", n2: "F_2", phi2: 300, typ2: "kraft", knot: "", poly: true, parts: false, scn: true,
      hint: String.raw`<b>Blatt B 49:</b> Auf dem Blatt heißen die Winkel zur Waagerechten \(\beta_1 = 30^\circ\) und \(\beta_2 = 60^\circ\) —
        hier heißen sie \(\alpha_1\) und \(\alpha_2\). \(F_1\) zeigt nach links unten, also \(\varphi_1 = 180^\circ + 30^\circ = 210^\circ\);
        \(F_2\) zeigt nach rechts unten, also \(\varphi_2 = 360^\circ - 60^\circ = 300^\circ\). Die Kraft \(F = 17\,\text{kN}\) zeigt nach oben: \(\varphi_F = 90^\circ\).` } },
    { id: "a50", label: "B 50: Knoten mit Rollen", v: { mode: "frei", scene: "rollen", unit: "N", nF: "G_1", F: 30, phiF: 270, typF: "seil",
      n1: "G_2", phi1: 155, typ1: "seil", n2: "G_3", phi2: 80, typ2: "seil", knot: "K", poly: true, parts: false, scn: true,
      hint: String.raw`<b>Blatt B 50:</b> Auf dem Blatt heißen die Richtungswinkel \(\alpha_2 = 155^\circ\) und \(\alpha_3 = 80^\circ\) — beide ab der
        Waagerechten nach rechts gemessen. Das sind hier \(\varphi_2\) und \(\varphi_3\). Weil die Seile reibungsfrei über Rollen laufen,
        ist die Kraft in Seil 2 genau die Gewichtskraft \(G_2\) und in Seil 3 genau \(G_3\). Körper 1 hängt direkt am Knoten: \(G_1 = 30\,\text{N}\) nach unten.` } },
    { id: "a55", label: "B 55: Drehkran, Stelle A", v: { mode: "mass", geo: "kran", l1: 3, l2: 1.5, l3: 4, scene: "kran", unit: "kN",
      nF: "F", F: 20, phiF: 270, typF: "seil", n1: "Z", phi1: 200.556, typ1: "zug", n2: "D", phi2: 48.366, typ2: "druck", knot: "A",
      poly: true, parts: false, scn: true,
      hint: String.raw`<b>Blatt B 55:</b> Das obere Lager sitzt in der Höhe \(l_1 = 3\,\text{m}\), die Stelle A in der Höhe \(l_1 + l_2 = 4{,}5\,\text{m}\)
        und im Abstand \(l_3 = 4\,\text{m}\) von der Säule. Der <b>Zugstab</b> Z geht vom oberen Lager zu A, der <b>Druckstab</b> D vom Fuß der Säule zu A.
        An A hängt die Last \(F = 20\,\text{kN}\).` } },
    { id: "a57", label: "B 57: Seilspreize am Kranhaken", v: { mode: "mass", geo: "spreize", l1: 1.2, l2: 2, l3: 0.95, scene: "spreize", unit: "kN",
      nF: "F", F: 50, phiF: 90, typF: "seil", n1: "F_S1", phi1: 218.367, typ1: "seil", n2: "F_S2", phi2: 334.592, typ2: "seil", knot: "",
      poly: true, parts: false, scn: true,
      hint: String.raw`<b>Blatt B 57:</b> Die Zugkraft im Kranhaken ist so groß wie die Gewichtskraft des Werkstücks: \(F = F_G = 50\,\text{kN}\).
        Sie zieht den Hakenpunkt nach <b>oben</b>. Die beiden Seilspreizen ziehen den Hakenpunkt schräg nach unten zu den Ösen am Werkstück.
        Maße wie auf dem Blatt: \(l_1 = 1{,}2\,\text{m}\), \(l_2 = 2\,\text{m}\), \(l_3 = 0{,}95\,\text{m}\) (Höhe).` } },
    { id: "lampe", label: "Lampe an zwei Seilen", v: { mode: "frei", scene: "lampe", unit: "N", nF: "G", F: 100, phiF: 270, typF: "seil",
      n1: "F_1", phi1: 150, typ1: "seil", n2: "F_2", phi2: 30, typ2: "seil", knot: "K", poly: true, parts: false, scn: true,
      hint: String.raw`<b>Übungsbeispiel:</b> Eine Lampe (\(G = 100\,\text{N}\)) hängt an zwei Seilen, die beide \(30^\circ\) gegen die Waagerechte
        geneigt sind. Weil alles symmetrisch ist, müssen beide Seilkräfte gleich groß sein — bei \(30^\circ\) sogar genau so groß wie das Gewicht.
        Probier danach: Was passiert, wenn du die Seile flacher machst?` } }
  ],

  compute(v) {
    const g = kGeo(v);
    const phiF = kNorm(v.phiF), phi1 = g ? g.phi1 : kNorm(v.phi1), phi2 = g ? g.phi2 : kNorm(v.phi2);
    const F = v.F;
    const c1 = U.cos(phi1), s1 = U.sin(phi1), c2 = U.cos(phi2), s2 = U.sin(phi2);
    const FH = F * U.cos(phiF), FV = F * U.sin(phiF);
    const det = c1 * s2 - s1 * c2;                       /* = sin(φ2 − φ1); 0 → Richtungen parallel */
    const ok = Math.abs(det) > 1e-6;
    let X1 = NaN, X2 = NaN;
    if (ok) {                                            /* (I) c1·X1 + c2·X2 + FH = 0 ; (II) s1·X1 + s2·X2 + FV = 0 */
      X1 = (-FH * s2 + FV * c2) / det;
      X2 = (-c1 * FV + s1 * FH) / det;
    }
    return { X1, X2, det, ok, phiF, phi1, phi2, FH, FV, c1, s1, c2, s2,
      aF: kAcute(phiF), a1: g ? g.a1 : kAcute(phi1), a2: g ? g.a2 : kAcute(phi2),
      sumH: FH + c1 * X1 + c2 * X2, sumV: FV + s1 * X1 + s2 * X2, geo: g };
  },
  tests: [
    { preset: "a49", expect: { X1: 8.5, X2: 14.7224, det: 1 } },
    { preset: "a50", expect: { X1: 5.3932, X2: 28.1484 } },
    { preset: "a55", expect: { X1: 28.4800, X2: 40.1386, phi1: 200.5560, phi2: 48.3665, ok: true } },
    { preset: "a55", v: { mode: "frei", phi1: 200.556, phi2: 48.366 }, expect: { X1: 28.4807, X2: 40.1392 } },
    { preset: "a57", expect: { X1: 50.3461, X2: 43.7005, phi1: 218.3675, phi2: 334.5923 } },
    { preset: "a57", v: { mode: "frei", phi1: 218.367, phi2: 334.592 }, expect: { X1: 50.3461, X2: 43.7009 } },
    { preset: "lampe", expect: { X1: 100, X2: 100 } },
    { preset: "lampe", v: { phi2: 210 }, expect: { X1: 100, X2: -100 } },
    { preset: "a49", v: { phi1: 120, phi2: 300 }, expect: { ok: false } }
  ],

  mount(ctx) {
    const T = this, v = ctx.v;
    const W = 640, H0 = 470, HP = 290, LMAX = 135;
    const D0 = { mode: "frei", geo: null, scene: "none", unit: "kN", nF: "F", F: 20, phiF: 270, typF: "kraft", n1: "F_1", phi1: 150, typ1: "seil",
      n2: "F_2", phi2: 30, typ2: "seil", knot: "", poly: true, parts: false, scn: true, l1: 1, l2: 1, l3: 1 };
    Object.keys(D0).forEach(k => { if (v[k] == null) v[k] = D0[k]; });
    const svg = U.s("svg", { viewBox: "0 0 " + W + " " + H0, role: "img", "aria-label": "Knoten mit der bekannten Kraft, den Seilen oder Stäben und den berechneten Kräften" }, ctx.viz);
    /* Hinweis UNTER der Zeichnung, damit er nichts verdeckt */
    const hint = U.el("div", { class: "vhint", style: { position: "static", padding: "0 10px 6px" } }); ctx.viz.appendChild(hint);
    const gD = U.s("g", {}, svg);              /* wird bei jeder Änderung neu gezeichnet */
    const gHd = U.s("g", {}, svg);             /* Griffe bleiben bestehen (sonst reißt das Ziehen ab) */
    let fr = null, range = 0, dragging = false, cur = null, ctl = {};
    const isMS = () => v.mode === "mass" && v.geo === "spreize", isMK = () => v.mode === "mass" && v.geo === "kran";
    const P = (x, y, ang, R) => [x + R * U.cos(ang), y - R * U.sin(ang)];
    const ln = (a, b, cls) => U.s("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: cls }, gD);

    /* ---------- Griffe ---------- */
    function mkHandle(cls, title, move) {
      const h = U.s("g", { class: cls }, gHd);
      const hit = U.s("circle", { r: 20, class: "hit" }, h), dot = U.s("circle", { r: 8, class: "handle" }, h);
      U.s("title", { text: title }, h);
      U.drag(svg, h, (x, y) => { if (!cur) return; dragging = true; move(x, y); }, () => { dragging = false; upd(); });
      return {
        place(q) { h.style.display = ""; [hit, dot].forEach(c => { c.setAttribute("cx", q[0]); c.setAttribute("cy", q[1]); }); },
        hide() { h.style.display = "none"; }
      };
    }
    const hF = mkHandle("gF", "bekannte Kraft: Betrag und Richtung ziehen", (x, y) => {
      const Fn = Math.min(200, Math.hypot(x - cur.kx, y - cur.ky) / cur.s);
      v.F = Math.round(Fn * 2) / 2;
      v.phiF = kNorm(Math.round(U.atan2(cur.ky - y, x - cur.kx)));
      if (ctl.F) ctl.F.set(v.F);
      if (ctl.phiF) ctl.phiF.set(v.phiF);
      upd();
    });
    const hU = [1, 2].map(i => mkHandle("gU", "Richtung der unbekannten Kraft ziehen", (x, y) => {
      if (isMS()) {
        const [wx, wy] = cur.inv(x, y);
        if (i === 1) v.l1 = kClamp(-wx, 0.1, 5); else v.l2 = kClamp(wx, 0.1, 5);
        v.l3 = kClamp(-wy, 0.1, 3);
        ["l1", "l2", "l3"].forEach(k => { if (ctl[k]) ctl[k].set(v[k]); });
      } else {
        const ldir = U.atan2(cur.ky - y, x - cur.kx);
        v["phi" + i] = kNorm(Math.round(v["typ" + i] === "druck" ? ldir + 180 : ldir));
        if (ctl["phi" + i]) ctl["phi" + i].set(v["phi" + i]);
      }
      upd();
    }));
    const hA = mkHandle("gK", "Stelle A ziehen (ändert l₂ und l₃)", (x, y) => {
      const [wx, wy] = cur.inv(x, y);
      v.l3 = kClamp(wx, 0.5, 8); v.l2 = kClamp(wy - v.l1, 0, 5);
      ["l2", "l3"].forEach(k => { if (ctl[k]) ctl[k].set(v[k]); });
      upd();
    });

    /* ---------- Regler ---------- */
    const box = U.el("div", { style: { display: "grid", gap: "9px" } }); ctx.ctl.appendChild(box);
    function setMode(m) {
      if (m === v.mode) return;
      if (m === "frei") { const r = T.compute(v); v.phi1 = U.round(r.phi1, 2); v.phi2 = U.round(r.phi2, 2); }
      v.mode = m; build();
    }
    function setTyp(i, x) {
      const old = v["typ" + i];
      /* Seil/Stab bleibt liegen, wo er ist — nur die angenommene Kraftrichtung dreht sich (Zug ↔ Druck) */
      if (v.mode !== "mass" && ((old === "druck") !== (x === "druck"))) {
        v["phi" + i] = kNorm(v["phi" + i] + 180);
        if (ctl["phi" + i]) ctl["phi" + i].set(v["phi" + i]);
      }
      v["typ" + i] = x; upd();
    }
    function build() {
      U.clear(box); ctl = {}; fr = null; range = 0;
      if (v.geo) ctl.mode = U.seg(box, { label: "Richtungen der unbekannten Kräfte", value: v.mode,
        options: [["frei", "Winkel einstellen"], ["mass", "aus Maßen (" + (v.geo === "kran" ? "B 55" : "B 57") + ")"]], on: setMode });
      U.group(box, String.raw`Bekannte Kraft \(\cF{${kTex(v.nF)}}\)`);
      ctl.F = U.slider(box, { label: String.raw`Betrag \(\cF{${kTex(v.nF)}}\)`, min: 0, max: 200, step: 0.5, value: v.F, unit: v.unit, d: 2, on: x => { v.F = x; upd(); } });
      ctl.phiF = U.slider(box, { label: String.raw`Richtung \(\varphi_{${kSub(v.nF)}}\)`, min: 0, max: 359, step: 1, value: v.phiF, unit: "°", d: 2, on: x => { v.phiF = x; upd(); } });
      [1, 2].forEach(i => {
        const n = v["n" + i];
        U.group(box, String.raw`Unbekannte Kraft \(\cU{${kTex(n)}}\)`);
        if (v.mode !== "mass") ctl["phi" + i] = U.slider(box, { label: String.raw`Richtung \(\varphi_{${kSub(n)}}\) (Kraft auf den Knoten)`, min: 0, max: 359, step: 1,
          value: v["phi" + i], unit: "°", d: 2, on: x => { v["phi" + i] = x; upd(); } });
        ctl["typ" + i] = U.seg(box, { label: "Was ist es?", value: v["typ" + i], options: K_TYPES, on: x => setTyp(i, x) });
      });
      if (v.mode === "mass") {
        U.group(box, "Maße");
        const G = v.geo === "kran"
          ? [["l1", String.raw`Höhe des oberen Lagers \(l_1\)`, 0.5, 6], ["l2", String.raw`A über dem Lager \(l_2\)`, 0, 5], ["l3", String.raw`Abstand Säule–A \(l_3\)`, 0.5, 8]]
          : [["l1", String.raw`links \(l_1\)`, 0.1, 5], ["l2", String.raw`rechts \(l_2\)`, 0.1, 5], ["l3", String.raw`Höhe \(l_3\)`, 0.1, 3]];
        G.forEach(([k, lab, mn, mx]) => { ctl[k] = U.slider(box, { label: lab, min: mn, max: mx, step: 0.05, value: v[k], unit: "m", d: 2, on: x => { v[k] = x; upd(); } }); });
      }
      U.group(box, "Anzeige");
      U.check(box, { label: "Krafteck zeigen (geschlossen = Gleichgewicht)", value: v.poly, on: x => { v.poly = x; upd(); } });
      U.check(box, { label: String.raw`Anteile zeigen (\(\cH{\text{waagerecht}}\) / \(\cV{\text{senkrecht}}\))`, value: v.parts, on: x => { v.parts = x; upd(); } });
      U.check(box, { label: "Umgebung zeigen (Seile, Stäbe, Rollen, Lager)", value: v.scn, on: x => { v.scn = x; upd(); } });
      U.seg(box, { label: "Einheit", value: v.unit, options: [["kN", "kN"], ["N", "N"]], on: x => { v.unit = x; build(); } });
      upd();
    }

    /* ---------- Rahmen: Lage des Knotens / Maßstab Welt → Bild (bleibt beim Ziehen ruhig) ---------- */
    function frame() {
      if (dragging && fr) return fr;
      if (isMS()) {
        const k = Math.min(440 / (v.l1 + v.l2), 160 / v.l3, 260);
        fr = { k, ox: 300 - k * (v.l2 - v.l1) / 2, oy: 205 };
      } else if (isMK()) {
        const k = Math.min(250 / v.l3, 285 / (v.l1 + v.l2), 95);
        fr = { k, ox: 425 - k * v.l3, oy: 140 + k * (v.l1 + v.l2) };
      } else {
        const sc = v.scene;
        fr = sc === "rollen" ? { kx: 360, ky: 268 } : sc === "lampe" ? { kx: 320, ky: 215 } : { kx: 320, ky: 240 };
        fr.k = 1; fr.ox = 0; fr.oy = 0;
      }
      return fr;
    }

    /* ---------- Zeichen-Bausteine ---------- */
    function anchor(E, ld) {                       /* Aufhängung: Decke, Boden oder Wand je nach Richtung */
      const sn = U.sin(ld), cs = U.cos(ld), [x, y] = E;
      if (Math.abs(sn) >= 0.5) U.ground(gD, x - 24, y, x + 24, y, { side: sn > 0 ? -1 : 1, depth: 9 });
      else U.ground(gD, x, y - 24, x, y + 24, { side: cs > 0 ? -1 : 1, depth: 9 });
      U.pin(gD, x, y, 4.5);
    }
    function drawBox(E, lab, w) {
      w = w || 34;
      U.s("rect", { x: E[0] - w / 2, y: E[1], width: w, height: 30, class: "body" }, gD);
      U.label(gD, E[0], E[1] + 15, lab, { v: true });
    }
    function lamp(E) {
      const [x, y] = E;
      U.s("path", { d: "M" + (x - 9) + "," + y + " L" + (x + 9) + "," + y + " L" + (x + 32) + "," + (y + 26) + " L" + (x - 32) + "," + (y + 26) + "z", class: "body" }, gD);
      U.s("path", { d: "M" + (x - 12) + "," + (y + 26) + " A12,12 0 0 0 " + (x + 12) + "," + (y + 26), class: "body" }, gD);
    }
    function roller(K, C, ld, lab) {                /* Rolle: Seil vom Knoten über die Rolle, dann senkrecht zum Körper */
      const rr = 15, [cx, cy] = C;
      ln([cx, cy], [cx, cy - 44], "ln");
      U.ground(gD, cx - 20, cy - 44, cx + 20, cy - 44, { side: -1, depth: 8 });
      U.s("circle", { cx, cy, r: rr, class: "body" }, gD);
      let aP = kNorm(ld + 90); if (U.sin(aP) < 0) aP = kNorm(ld - 90);      /* Seil berührt die Rolle oben */
      const Pp = [cx + rr * U.cos(aP), cy - rr * U.sin(aP)];
      const aD = U.cos(ld) >= 0 ? 0 : 180;                                 /* auf der Außenseite geht es hinunter */
      ln(K, Pp, "ln");
      U.arc(gD, cx, cy, rr, aP, aD, { cls: "ln" });
      const Dx = cx + rr * U.cos(aD), yb = Math.min(H0 - 46, Math.max(cy + 110, K[1] + 30));
      ln([Dx, cy], [Dx, yb], "ln");
      U.pin(gD, cx, cy, 3.5);
      drawBox([Dx, yb], lab);
    }
    function sceneKran(W2S, K) {
      const C = W2S(0, 0), B = W2S(0, v.l1), [kx, ky] = K;
      U.ground(gD, C[0] - 70, C[1], C[0] + 70, C[1], { side: 1, depth: 10 });
      const top = Math.min(B[1] - 30, C[1] - 20);
      U.s("rect", { x: C[0] - 8, y: top, width: 16, height: C[1] - top, class: "body" }, gD);
      /* Maße links und oben */
      const dx = C[0] - 46;
      ln([dx - 6, C[1]], [C[0] - 10, C[1]], "thin");
      ln([dx - 6, B[1]], [C[0] - 10, B[1]], "thin");
      ln([dx - 6, ky], [kx - 8, ky], "thin");
      U.dim(gD, dx, C[1], dx, B[1], "l_1 = " + U.fs(v.l1, 2) + " m", { off: -42 });
      if (v.l2 > 0.04) U.dim(gD, dx, B[1], dx, ky, "l_2 = " + U.fs(v.l2, 2) + " m", { off: -42 });
      const ty = ky - 50;
      ln([C[0], Math.min(top, ky) - 4], [C[0], ty - 6], "thin");
      ln([kx, ky - 10], [kx, ty - 6], "thin");
      U.dim(gD, C[0], ty, kx, ty, "l_3 = " + U.fs(v.l3, 2) + " m");
    }
    function sceneSpreize(K, E) {
      const [kx, ky] = K, L = E[1], R = E[2], yc = Math.max(L[1], R[1]);
      U.s("rect", { x: L[0] - 36, y: yc + 8, width: R[0] - L[0] + 72, height: 50, class: "body" }, gD);
      [L, R].forEach(q => ln(q, [q[0], yc + 8], "ln"));
      U.label(gD, (L[0] + R[0]) / 2, yc + 34, "Werkstück", { c: "G", v: true });
      const ty = 40;
      ln([L[0], L[1] - 10], [L[0], ty - 6], "thin");
      ln([R[0], R[1] - 10], [R[0], ty - 6], "thin");
      U.dim(gD, L[0], ty, kx, ty, "l_1 = " + U.fs(v.l1, 2) + " m");
      U.dim(gD, kx, ty, R[0], ty, "l_2 = " + U.fs(v.l2, 2) + " m");
      const dx = R[0] + 34;
      ln([kx + 12, ky], [dx + 6, ky], "thin");
      ln([R[0] + 10, R[1]], [dx + 6, R[1]], "thin");
      U.dim(gD, dx, ky, dx, R[1], "l_3 = " + U.fs(v.l3, 2) + " m", { off: -44 });
    }
    /* Seite für die Beschriftung eines Pfeils: dorthin, wo der Abstand zum nächsten Pfeil größer ist */
    function sideOf(ths, i) {
      let ccw = 360, cw = 360;
      ths.forEach((t, j) => {
        if (j === i || t == null) return;
        const d1 = kNorm(t - ths[i]), d2 = kNorm(ths[i] - t);
        if (d1 > 1e-6) ccw = Math.min(ccw, d1);
        if (d2 > 1e-6) cw = Math.min(cw, d2);
      });
      return ccw >= cw ? 1 : -1;
    }
    function placeLabel(x, y, txt, c, anchorX) {
      const w = String(txt).replace(/[_{}]/g, "").length * 7.4;
      let anc = anchorX;
      if (anc === "start" && x + w > W - 6) x = W - 6 - w;
      if (anc === "end" && x - w < 6) x = 6 + w;
      if (anc === "middle") x = Math.min(W - 6 - w / 2, Math.max(6 + w / 2, x));
      y = Math.min(H0 - 12, Math.max(14, y));
      return U.label(gD, x, y, txt, { c, anchor: anc });
    }

    /* ---------- Lageplan ---------- */
    function draw(r) {
      U.clear(gD);
      const f = frame(), MS = isMS(), MK = isMK(), SC = v.scn !== false, sc = v.scene;
      const W2S = (x, y) => [f.ox + f.k * x, f.oy - f.k * y];
      const NM = [v.nF, v.n1, v.n2], TY = [v.typF, v.typ1, v.typ2], PH = [r.phiF, r.phi1, r.phi2], AL = [r.aF, r.a1, r.a2];
      const LD = [0, 1, 2].map(i => kLine(TY[i], PH[i]));
      let K, E;
      if (MS) { K = W2S(0, 0); E = [null, W2S(-v.l1, -v.l3), W2S(v.l2, -v.l3)]; }
      else if (MK) { K = W2S(v.l3, v.l1 + v.l2); E = [null, W2S(0, v.l1), W2S(0, 0)]; }
      else { K = [f.kx, f.ky]; const R = sc === "rollen" ? 195 : sc === "lampe" ? 210 : 185; E = [null, P(K[0], K[1], LD[1], R), P(K[0], K[1], LD[2], R)]; }
      const [kx, ky] = K;
      let EF = null;
      if (TY[0] !== "kraft") {
        let RF = sc === "lampe" ? 118 : 150;
        if (MS && U.sin(PH[0]) > 0.5) RF = (ky - 16) / U.sin(PH[0]);
        EF = P(kx, ky, LD[0], RF);
      }
      /* Maßstab der Kraftpfeile (springt nur, wenn nötig; beim Ziehen fest) */
      const vals = [v.F, r.X1, r.X2];
      const mx = Math.max(1e-9, ...vals.filter(x => isFinite(x)).map(x => Math.abs(x)));
      if (!dragging || !range) { if (!range || mx > range * 0.98 || mx < range * 0.4) range = kNice(mx * 1.08); }
      const s = LMAX / range;
      cur = { kx, ky, s, inv: (sx, sy) => [(sx - f.ox) / f.k, (f.oy - sy) / f.k] };

      if (v.poly) U.label(gD, 14, 16, "Lageplan", { c: "G", v: true, anchor: "start" });
      /* Umgebung */
      if (SC) {
        if (MK) sceneKran(W2S, K);
        if (MS) sceneSpreize(K, E);
        [1, 2].forEach(i => {
          const cls = TY[i] === "seil" ? "ln" : TY[i] === "kraft" ? "help" : "ln3";
          if (!MS && !MK && sc === "rollen" && TY[i] === "seil" && U.sin(LD[i]) > 0.3) roller(K, E[i], LD[i], kSub(NM[i]));
          else {
            ln(K, E[i], cls);
            if (!MS && !MK && TY[i] !== "kraft") anchor(E[i], LD[i]);
          }
          if ((MS || MK) && TY[i] !== "kraft") U.pin(gD, E[i][0], E[i][1], 5);
          if (MK && (TY[i] === "zug" || TY[i] === "druck")) {     /* Stab beschriften, entlang des Stabs */
            const o = E[3 - i], mxp = (kx + E[i][0]) / 2, myp = (ky + E[i][1]) / 2;
            const dx = E[i][0] - kx, dy = E[i][1] - ky, L = Math.hypot(dx, dy) || 1;
            let nx = -dy / L, ny = dx / L;
            if ((o[0] - mxp) * nx + (o[1] - myp) * ny > 0) { nx = -nx; ny = -ny; }
            let ang = Math.atan2(dy, dx) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
            const tx = mxp + nx * 15, ty = myp + ny * 15;
            const t = U.label(gD, tx, ty, (TY[i] === "zug" ? "Zugstab " : "Druckstab ") + NM[i], { c: "G", v: true });
            t.setAttribute("transform", "rotate(" + ang.toFixed(1) + " " + tx.toFixed(1) + " " + ty.toFixed(1) + ")");
          }
        });
        if (EF) {
          ln(K, EF, "ln");
          if (sc === "rollen") drawBox(EF, kSub(v.nF));
          else if (sc === "lampe") lamp(EF);
          else if (sc === "kran") drawBox(EF, "Last", 46);
          else anchor(EF, LD[0]);
        }
      } else [1, 2].forEach(i => ln(K, E[i], "help"));
      U.s("line", { x1: kx - 95, y1: ky, x2: kx + 95, y2: ky, class: "help" }, gD);

      /* Kraftpfeile (tatsächliche Richtung: negatives Ergebnis → Pfeil andersherum) */
      const vecs = [0, 1, 2].map(i => {
        const val = vals[i];
        if (!isFinite(val)) return null;
        const th = kNorm(val >= 0 ? PH[i] : PH[i] + 180), L = Math.min(Math.abs(val) * s, 250);
        return { th, L, val, tip: P(kx, ky, th, L) };
      });
      /* Anteile */
      if (v.parts) vecs.forEach((q, i) => {
        if (!q || q.L < 4) return;
        const hx = q.tip[0];
        if (Math.abs(hx - kx) > 3) U.arrow(gD, kx, ky, hx, ky, { c: "H", w: 2.4, dash: true });
        if (Math.abs(q.tip[1] - ky) > 3) U.arrow(gD, hx, ky, hx, q.tip[1], { c: "V", w: 2.4, dash: true });
        if (Math.abs(hx - kx) > 28) U.label(gD, (kx + hx) / 2, ky + (q.tip[1] < ky ? 15 : -13), kSvgComp(NM[i], "H"), { c: "H" });
        if (Math.abs(q.tip[1] - ky) > 28) U.label(gD, hx + (hx >= kx ? 8 : -8), (ky + q.tip[1]) / 2, kSvgComp(NM[i], "V"), { c: "V", anchor: hx >= kx ? "start" : "end" });
      });
      /* Winkelbögen zur Waagerechten */
      const RA = [34, 50, 66];
      [0, 1, 2].forEach(i => {
        const a = AL[i];
        if (!(a > 0.5 && a < 89.5)) return;
        const base = U.cos(PH[i]) >= 0 ? 0 : 180, delta = ((PH[i] - base + 540) % 360) - 180;
        U.arc(gD, kx, ky, RA[i], base, base + delta, { label: "α_" + kSub(NM[i]) + " = " + U.fs(a, 1) + "°", v: true, lr: 18 });
      });
      vecs.forEach((q, i) => { if (q && q.L > 0.5) U.arrow(gD, kx, ky, q.tip[0], q.tip[1], { c: i === 0 ? "F" : "U", w: 4 }); });
      U.pin(gD, kx, ky, 6);
      /* Beschriftung der Pfeile */
      const ths = vecs.map(q => (q && q.L > 0.5 ? q.th : null));
      vecs.forEach((q, i) => {
        if (!q || q.L <= 0.5) return;
        const txt = NM[i] + " = " + (i === 0 ? U.fs(q.val, 2).replace("-", "−") : kFmt(q.val)) + " " + v.unit + (i > 0 && q.val < 0 ? (TY[i] === "seil" ? " ⚠" : " (andersherum)") : "");
        const sd = sideOf(ths, i), nA = q.th + 90 * sd, t = q.L > 70 ? 0.62 : 1;
        const x = kx + q.L * t * U.cos(q.th) + 20 * U.cos(nA), y = ky - q.L * t * U.sin(q.th) - 20 * U.sin(nA);
        const nx = U.cos(nA);
        placeLabel(x, y, txt, i === 0 ? "F" : "U", nx > 0.35 ? "start" : nx < -0.35 ? "end" : "middle");
      });
      /* Name des Knotens in die größte Lücke */
      if (v.knot) {
        const angs = [0, 180];
        ths.forEach(t => { if (t != null) angs.push(t); });
        [1, 2].forEach(i => angs.push(U.atan2(ky - E[i][1], E[i][0] - kx)));
        if (EF) angs.push(LD[0]);
        angs.sort((a, b) => a - b);
        let best = 45, bg = -1;
        angs.forEach((a0, n) => { const a1 = n + 1 < angs.length ? angs[n + 1] : angs[0] + 360; if (a1 - a0 > bg) { bg = a1 - a0; best = (a0 + a1) / 2; } });
        U.label(gD, kx + 22 * U.cos(best), ky - 22 * U.sin(best), v.knot, {});
      }
      /* Griffe */
      if (vecs[0]) hF.place(vecs[0].L > 0.5 ? vecs[0].tip : K); else hF.hide();
      if (MK) { hU.forEach(h => h.hide()); hA.place(K); }
      else { hA.hide(); hU.forEach((h, n) => h.place(E[n + 1])); }
      hint.textContent = MS ? "Tipp: Ziehe den roten Kreis (bekannte Kraft) oder die orangen Ösen am Werkstück — die Winkel kommen dann aus den Maßen."
        : MK ? "Tipp: Ziehe die Stelle A (schwarzer Kreis) — l₂ und l₃ ändern sich, die Winkel kommen aus den Maßen."
          : "Tipp: Ziehe den roten Kreis (bekannte Kraft) oder die orangen Kreise an den Seil- bzw. Stabenden (Richtungen).";
    }

    /* ---------- Krafteck (unter dem Lageplan) ---------- */
    function drawPoly(r) {
      const y0 = H0;
      ln([10, y0 + 4], [W - 10, y0 + 4], "grid");
      U.label(gD, 14, y0 + 24, "Krafteck (Spitze an Anfang)", { c: "G", v: true, anchor: "start" });
      if (!r.ok) { U.label(gD, W / 2, y0 + HP / 2, "nicht lösbar — kein geschlossenes Krafteck möglich", { c: "G", v: true }); return; }
      const nm = [v.nF, v.n1, v.n2], val = [v.F, r.X1, r.X2], ph = [r.phiF, r.phi1, r.phi2];
      const vec = val.map((m, i) => [m * U.cos(ph[i]), m * U.sin(ph[i])]);
      const Q = [[0, 0]]; vec.forEach((w, i) => Q.push([Q[i][0] + w[0], Q[i][1] + w[1]]));
      const xs = Q.map(q => q[0]), ys = Q.map(q => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), yA = Math.min(...ys), yB = Math.max(...ys);
      const bw = x1 - x0, bh = yB - yA, aw = W - 240, ah = HP - 84;
      const kp = Math.min(bw > 1e-9 ? aw / bw : Infinity, bh > 1e-9 ? ah / bh : Infinity);
      if (!isFinite(kp)) { U.label(gD, W / 2, y0 + HP / 2, "alle Kräfte sind 0", { c: "G", v: true }); return; }
      const ox = (W - kp * bw) / 2 - kp * x0, oy = y0 + 48 + (ah - kp * bh) / 2 + kp * yB;
      const S = q => [ox + kp * q[0], oy - kp * q[1]];
      const Ps = Q.map(S);
      const cxm = (Ps[0][0] + Ps[1][0] + Ps[2][0]) / 3, cym = (Ps[0][1] + Ps[1][1] + Ps[2][1]) / 3;
      U.s("path", { d: "M" + Ps[0] + " L" + Ps[1] + " L" + Ps[2] + "z", class: "fillR" }, gD);
      [0, 1, 2].forEach(i => {
        const A = Ps[i], B = Ps[i + 1];
        if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 1) return;
        U.arrow(gD, A[0], A[1], B[0], B[1], { c: i === 0 ? "F" : "U", w: 3.5 });
        const mxp = (A[0] + B[0]) / 2, myp = (A[1] + B[1]) / 2;
        let nx = mxp - cxm, ny = myp - cym; const nl = Math.hypot(nx, ny);
        if (nl < 1e-6) { nx = -(B[1] - A[1]); ny = B[0] - A[0]; }
        const nn = Math.hypot(nx, ny) || 1; nx /= nn; ny /= nn;
        const txt = nm[i] + " = " + (i ? U.f(Math.abs(val[i]), 2) : U.fs(val[i], 2)) + " " + v.unit;
        U.label(gD, mxp + nx * 22, myp + ny * 22, txt, { c: i === 0 ? "F" : "U", anchor: nx > 0.35 ? "start" : nx < -0.35 ? "end" : "middle" });
      });
      U.s("circle", { cx: Ps[0][0], cy: Ps[0][1], r: 4.5, class: "dot" }, gD);
      U.label(gD, W - 14, y0 + 24, "Anfang = Ende → geschlossen ✓", { c: "G", v: true, anchor: "end" });
    }

    /* ---------- Rechnung, die mitläuft ---------- */
    function steps(r) {
      const st = [], un = v.unit, uT = String.raw`\,\text{${un}}`, F = v.F;
      const NM = [v.nF, v.n1, v.n2], TX = NM.map(kTex), SB = NM.map(kSub), HT = NM.map(kHtml), TY = [v.typF, v.typ1, v.typ2];
      const PH = [r.phiF, r.phi1, r.phi2], AL = [r.aF, r.a1, r.a2];
      const CN = [String.raw`\cF{${TX[0]}}`, String.raw`\cU{${TX[1]}}`, String.raw`\cU{${TX[2]}}`];
      const CH = NM.map(n => String.raw`\cH{${kComp(n, "H")}}`), CV = NM.map(n => String.raw`\cV{${kComp(n, "V")}}`);
      const kn = v.knot === "A" ? "die Stelle A" : v.knot ? "den Knoten " + v.knot : "den Knoten";
      const zeroF = x => Math.abs(x) < 1e-9 * Math.max(1, Math.abs(F));

      if (v.hint) st.push({ h: "Zur Aufgabe", k: "info", t: v.hint });

      /* --- Winkel aus den Maßen --- */
      if (r.geo) {
        const g = r.geo, s1 = SB[1], s2 = SB[2];
        if (v.geo === "spreize") {
          const t1 = v.l3 / v.l1, t2 = v.l3 / v.l2;
          st.push({ h: String.raw`Winkel \(\alpha_{${s1}}\) des linken Seils aus den Maßen`, m: [
            String.raw`\tan\alpha_{${s1}} = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{l_3}{l_1} = \frac{${U.ts(v.l3)}\,\text{m}}{${U.ts(v.l1)}\,\text{m}} ${kEq(t1, 4)} ${U.ts(t1, 4)} \qquad \Big|\; \tan^{-1}`,
            String.raw`\alpha_{${s1}} = \tan^{-1}\left(${U.ts(t1, 4)}\right) \approx ${U.tdeg(g.a1, 2)}`],
            t: String.raw`Das <b>rechtwinklige Dreieck</b> (links im Bild): das linke Seil ist die schräge Seite, also die <b>Hypotenuse</b>.
              Die beiden anderen Seiten sind die waagerechte Strecke \(l_1\) von der Öse bis unter den Haken und die senkrechte Strecke \(l_3\) vom Haken nach unten.
              Vom Winkel \(\alpha_{${s1}}\) an der Öse aus gesehen liegt \(l_3\) <b>gegenüber</b> (Gegenkathete) und \(l_1\) <b>am Winkel an</b> (Ankathete).
              Die Seillänge (Hypotenuse) kennen wir nicht. Die Winkelfunktion, die nur die beiden Katheten braucht, ist der <b>tan</b>.
              Mit \(\tan^{-1}\) (Taschenrechner: SHIFT + tan) bekommt man aus dem tan-Wert den Winkel zurück.
              Oben am Haken liegt zwischen Seil und Waagerechter <b>derselbe</b> Winkel: Die beiden Waagerechten sind parallel, das Seil schneidet sie unter gleichen Winkeln (Wechselwinkel, Z-Form).` });
          st.push({ h: String.raw`Winkel \(\alpha_{${s2}}\) des rechten Seils aus den Maßen`, m: [
            String.raw`\tan\alpha_{${s2}} = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{l_3}{l_2} = \frac{${U.ts(v.l3)}\,\text{m}}{${U.ts(v.l2)}\,\text{m}} ${kEq(t2, 4)} ${U.ts(t2, 4)} \qquad \Big|\; \tan^{-1}`,
            String.raw`\alpha_{${s2}} = \tan^{-1}\left(${U.ts(t2, 4)}\right) \approx ${U.tdeg(g.a2, 2)}`],
            t: String.raw`Genauso auf der rechten Seite: Hypotenuse = rechtes Seil, Ankathete = waagerechte Strecke \(l_2\), Gegenkathete = Höhe \(l_3\).
              Wieder kennen wir nur die beiden Katheten → \(\tan\), dann \(\tan^{-1}\).` });
        } else {
          const t1 = v.l2 / v.l3, h2 = v.l1 + v.l2, t2 = h2 / v.l3;
          st.push({ h: String.raw`Winkel \(\alpha_{${s1}}\) des Stabs \(${TX[1]}\) aus den Maßen`, m: [
            String.raw`\tan\alpha_{${s1}} = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{l_2}{l_3} = \frac{${U.ts(v.l2)}\,\text{m}}{${U.ts(v.l3)}\,\text{m}} ${kEq(t1, 4)} ${U.ts(t1, 4)} \qquad \Big|\; \tan^{-1}`,
            String.raw`\alpha_{${s1}} = \tan^{-1}\left(${U.ts(t1, 4)}\right) \approx ${U.tdeg(g.a1, 2)}`],
            t: String.raw`Das <b>rechtwinklige Dreieck</b> am Stab ${HT[1]}: Der Stab vom oberen Lager zu A ist die schräge Seite (<b>Hypotenuse</b>).
              Waagerecht geht es vom Lager bis unter A: das ist der Abstand \(l_3\). Senkrecht geht es vom Lager hoch bis A: das ist \(l_2\).
              Vom Winkel \(\alpha_{${s1}}\) am Lager aus gesehen liegt \(l_2\) <b>gegenüber</b> (Gegenkathete) und \(l_3\) <b>am Winkel an</b> (Ankathete).
              Die Stablänge kennen wir nicht, nur die beiden Katheten → <b>tan</b>. Mit \(\tan^{-1}\) (SHIFT + tan) kommt der Winkel heraus.
              Bei A liegt zwischen Stab und Waagerechter derselbe Winkel (Wechselwinkel an parallelen Waagerechten).` });
          st.push({ h: String.raw`Winkel \(\alpha_{${s2}}\) des Stabs \(${TX[2]}\) aus den Maßen`, m: [
            String.raw`\tan\alpha_{${s2}} = \frac{\text{Gegenkathete}}{\text{Ankathete}} = \frac{l_1 + l_2}{l_3} = \frac{${U.ts(v.l1)}\,\text{m} + ${U.ts(v.l2)}\,\text{m}}{${U.ts(v.l3)}\,\text{m}} = \frac{${U.ts(h2)}\,\text{m}}{${U.ts(v.l3)}\,\text{m}} ${kEq(t2, 4)} ${U.ts(t2, 4)} \qquad \Big|\; \tan^{-1}`,
            String.raw`\alpha_{${s2}} = \tan^{-1}\left(${U.ts(t2, 4)}\right) \approx ${U.tdeg(g.a2, 2)}`],
            t: String.raw`Dreieck am Stab ${HT[2]}: Er geht vom <b>Fuß</b> der Säule bis A. Waagerecht ist es wieder \(l_3\),
              senkrecht aber die <b>ganze</b> Höhe von A über dem Fuß: \(l_1 + l_2\). Gegenkathete durch Ankathete → tan, dann \(\tan^{-1}\).` });
        }
        const verb = i => TY[i] === "druck" ? "drückt " + kn + " vom anderen Ende weg" : "zieht " + kn + " zum anderen Ende hin";
        st.push({ h: "Richtungen der unbekannten Kräfte", m: [kPhiTex(PH[1], s1, AL[1]), kPhiTex(PH[2], s2, AL[2])],
          t: `${HT[1]} ${verb(1)} → zeigt <b>${kWords(PH[1])}</b>. ${HT[2]} ${verb(2)} → zeigt <b>${kWords(PH[2])}</b>. ` +
            "Daraus folgt, wie man φ aus α bekommt: rechts oben φ = α, links oben φ = 180° − α, links unten φ = 180° + α, rechts unten φ = 360° − α." });
      }

      /* --- Freimachen --- */
      const items = [0, 1, 2].map(i => {
        const ph = String.raw`\(\varphi_{${SB[i]}} = ${U.tdeg(PH[i], 2)}\)`;
        if (i === 0) return String.raw`<li>\(${CN[0]} = ${U.ts(F, 2)}${uT}\) — <b>bekannt</b>, zeigt <b>${kWords(PH[0])}</b> (${ph})</li>`;
        return String.raw`<li>\(${CN[i]}\) — <b>unbekannt</b>; ${kTypText(TY[i])} → zeigt <b>${kWords(PH[i])}</b> (${ph})</li>`;
      }).join("");
      st.push({ h: "Freimachen: Welche Kräfte wirken?",
        t0: String.raw`Wir schneiden ${kn} gedanklich frei: Jedes Seil und jeder Stab wird durchgeschnitten und durch die <b>Kraft</b> ersetzt,
          die das Seil bzw. der Stab auf ${kn} ausübt. Die Richtung \(\varphi\) messen wir immer ab „nach rechts“ gegen den Uhrzeigersinn
          (0° = rechts, 90° = oben, 180° = links, 270° = unten).`,
        t: "<ul>" + items + "</ul>Zwei Beträge sind unbekannt. Dafür haben wir genau zwei Gleichungen: Summe der waagerechten Anteile = 0 und Summe der senkrechten Anteile = 0." });

      /* --- Winkel zur Waagerechten --- */
      st.push({ h: "Winkel zur Waagerechten", m: [0, 1, 2].map(i => (i > 0 && r.geo) ? String.raw`\alpha_{${SB[i]}} \approx ${U.tdeg(AL[i], 2)} \quad \text{(aus den Ma}\beta\text{en, siehe oben)}`.replace(String.raw`Ma}\beta\text{en`, "Massen") : kAlphaTex(PH[i], SB[i])),
        t: "Für sin und cos brauchen wir bei jeder Kraft den <b>spitzen</b> Winkel α zwischen Kraft und Waagerechter (zwischen 0° und 90°). " +
          "Man bekommt ihn aus φ: rechts oben ist α = φ, links oben α = 180° − φ, links unten α = φ − 180°, rechts unten α = 360° − φ. Im Bild sind die Winkel als Bögen eingezeichnet." });

      /* --- Warum cos / sin --- */
      st.push({ h: "Warum cos für waagerecht und sin für senkrecht?", m: [
        String.raw`\cos\alpha = \frac{\text{Ankathete}}{\text{Hypotenuse}} = \frac{|\cH{F_H}|}{F} \quad\Big|\cdot F \qquad\Longrightarrow\qquad |\cH{F_H}| = F\cdot\cos\alpha`,
        String.raw`\sin\alpha = \frac{\text{Gegenkathete}}{\text{Hypotenuse}} = \frac{|\cV{F_V}|}{F} \quad\Big|\cdot F \qquad\Longrightarrow\qquad |\cV{F_V}| = F\cdot\sin\alpha`],
        t: "Jede Kraft bildet mit ihrem waagerechten und ihrem senkrechten Anteil ein <b>rechtwinkliges Dreieck</b> (Schalter „Anteile zeigen“). " +
          "Die Kraft selbst liegt dem rechten Winkel gegenüber → <b>Hypotenuse</b>. Vom Winkel α (zur Waagerechten) aus gesehen liegt der waagerechte Anteil " +
          "<b>am Winkel an</b> → Ankathete → <b>cos</b>. Der senkrechte Anteil liegt dem Winkel <b>gegenüber</b> → Gegenkathete → <b>sin</b>. " +
          "Mal F auf beiden Seiten, damit der Anteil allein steht. Das Vorzeichen kommt danach aus der Richtung: nach rechts bzw. oben +, nach links bzw. unten −." });

      /* --- Anteile jeder Kraft --- */
      [0, 1, 2].forEach(i => {
        const ph = PH[i], a = AL[i], cs = U.cos(ph), sn = U.sin(ph), sH = U.sgn(cs, 1e-9), sV = U.sgn(sn, 1e-9);
        const line = (cmp, fn, sg, u1) => {
          if (sg === 0) return String.raw`${cmp} = ${CN[i]}\cdot ${fn} ${U.tdeg(a, 2)} = 0` + (i === 0 ? uT : "");
          const pre = sg < 0 ? "-" : "", head = String.raw`${cmp} = ${pre}${CN[i]}\cdot ${fn}\alpha_{${SB[i]}}`;
          if (i === 0) { const val = F * u1; return String.raw`${head} = ${pre}${U.ts(F, 2)}${uT}\cdot ${fn} ${U.tdeg(a, 2)} ${kEq(val, 4)} ${U.ts(val, 4)}${uT}`; }
          return String.raw`${head} = ${pre}${CN[i]}\cdot ${fn} ${U.tdeg(a, 2)} ${kEq(u1, 4)} ${kLin([{ c: u1, x: CN[i] }])}`;
        };
        const hT = sH > 0 ? "nach rechts → waagerechter Anteil <b>positiv</b>" : sH < 0 ? "nach links → waagerechter Anteil <b>negativ</b> (Minus davor)"
          : "genau senkrecht → <b>kein</b> waagerechter Anteil (cos 90° = 0)";
        const vT = sV > 0 ? "nach oben → senkrechter Anteil <b>positiv</b>" : sV < 0 ? "nach unten → senkrechter Anteil <b>negativ</b> (Minus davor)"
          : "genau waagerecht → <b>kein</b> senkrechter Anteil (sin 0° = 0)";
        st.push({ h: i === 0 ? String.raw`Anteile der bekannten Kraft \(${CN[0]}\)` : String.raw`Anteile der unbekannten Kraft \(${CN[i]}\)`,
          m: [line(CH[i], String.raw`\cos`, sH, cs), line(CV[i], String.raw`\sin`, sV, sn)],
          t: `${HT[i]} zeigt ${kWords(ph)}: ${hT}; ${vT}.` +
            (i > 0 ? ` Der Betrag ${HT[i]} ist noch unbekannt und bleibt als Buchstabe stehen — nur sin bzw. cos werden zu Zahlen.` : "") });
      });

      /* --- Gleichgewicht --- */
      const U1 = CN[1], U2 = CN[2];
      const eqU = e => e === 0 ? [{ c: r.c1, x: U1 }, { c: r.c2, x: U2 }, { c: r.FH, u: un }] : [{ c: r.s1, x: U1 }, { c: r.s2, x: U2 }, { c: r.FV, u: un }];
      const eqN = e => eqU(e).map(t => ({ c: t.c, x: t.x }));
      st.push({ h: String.raw`Gleichgewicht waagerecht: \(\sumH F_H \soll 0\)`, m: [
        String.raw`\text{(I)}\quad \sumH F_H = ${CH[1]} + ${CH[2]} + ${CH[0]} \soll 0`,
        String.raw`\text{(I)}\quad ${kLin(eqU(0))} \soll 0`],
        t: "Alles ruht. Darum heben sich alle waagerechten Anteile gegenseitig auf: Ihre Summe <b>muss</b> 0 sein (das ! über dem = heißt „soll gleich sein“). " +
          "Wir setzen die Anteile mit ihren Vorzeichen aus den Schritten davor ein." +
          (zeroF(r.FH) ? String.raw` Die bekannte Kraft hat keinen waagerechten Anteil (\(${CH[0]} = 0\)) — sie fällt hier weg.` : "") });
      st.push({ h: String.raw`Gleichgewicht senkrecht: \(\sumV F_V \soll 0\)`, m: [
        String.raw`\text{(II)}\quad \sumV F_V = ${CV[1]} + ${CV[2]} + ${CV[0]} \soll 0`,
        String.raw`\text{(II)}\quad ${kLin(eqU(1))} \soll 0`],
        t: "Genauso für die senkrechten Anteile: nach oben +, nach unten −, Summe muss 0 sein. Jetzt haben wir zwei Gleichungen (I) und (II) mit zwei Unbekannten." +
          (zeroF(r.FV) ? String.raw` Die bekannte Kraft hat keinen senkrechten Anteil (\(${CV[0]} = 0\)).` : "") });

      /* --- nicht lösbar --- */
      if (!r.ok) {
        const along = zeroF(U.cos(PH[1]) * r.FV - U.sin(PH[1]) * r.FH);
        st.push({ h: "Nicht lösbar: die beiden Richtungen sind parallel", k: "warn",
          m: String.raw`\varphi_{${SB[2]}} - \varphi_{${SB[1]}} = ${U.tdeg(PH[2], 2)} - ${U.tdeg(PH[1], 2)} = ${U.tdeg(PH[2] - PH[1], 2)}`,
          t: `Die Richtungen von ${HT[1]} und ${HT[2]} unterscheiden sich um 0° oder 180°: Beide Kräfte liegen auf <b>einer</b> Linie. ` +
            "Zusammen können sie nur Kräfte entlang dieser Linie ausgleichen. " +
            (along ? `Hier liegt auch ${HT[0]} auf dieser Linie. Dann gibt es <b>unendlich viele</b> Lösungen — man kann nicht sagen, wie sich die Kraft auf die beiden aufteilt.`
              : `${HT[0]} hat aber einen Anteil <b>quer</b> zu dieser Linie, den niemand ausgleicht → <b>kein Gleichgewicht</b> möglich.`) +
            " Rechnerisch merkt man das so: Setzt man die eine Gleichung in die andere ein, fällt die Unbekannte ganz heraus (0 · Unbekannte = Zahl). Durch 0 kann man nicht teilen. Dreh eine der beiden Richtungen ein Stück weiter." });
        return st;
      }

      /* --- umstellen --- */
      const A = [[r.c1, r.c2], [r.s1, r.s2]], B = [r.FH, r.FV], ER = ["I", "II"];
      const pv = kPivot(A, B, F), e = pv.e, j = pv.j, k = 1 - j, f = 1 - e;
      const a = A[e][j], b = A[e][k], rr = B[e], c = A[f][j], d = A[f][k], s = B[f];
      const Xj = CN[j + 1], Xk = CN[k + 1], Hj = HT[j + 1], Hk = HT[k + 1];
      const p = -rr / a, q = -b / a, K = c * q + d, L = c * p + s;
      const XjV = j === 0 ? r.X1 : r.X2, XkV = j === 0 ? r.X2 : r.X1;
      const one = x => Math.abs(x - 1) < 1e-9, nz = x => Math.abs(x) > 1e-9;
      const mv = [{ c: -b, x: Xk }, { c: -rr }];
      const divA = one(a) ? "" : String.raw` \qquad \Big|\; :${kPar(a)}`;
      const res6 = kLin([{ c: q, x: Xk }, { c: p }]);
      const m6 = [];
      if (nz(b) || nz(rr)) {
        m6.push(String.raw`\text{(${ER[e]})}\quad ${kLin(eqN(e))} \soll 0 \qquad \Big|\; ${kLin(mv, true)}`);
        m6.push(String.raw`${kLin([{ c: a, x: Xj }])} = ${kLin(mv)}${divA}`);
        if (!one(a)) m6.push(String.raw`${Xj} = \frac{${kLin(mv)}}{${U.ts(a, 4)}} ${Math.abs(p - U.round(p, 4)) < 1e-9 && Math.abs(q - U.round(q, 4)) < 1e-9 ? "=" : String.raw`\approx`} ${res6}`);
      } else {
        m6.push(String.raw`\text{(${ER[e]})}\quad ${kLin(eqN(e))} \soll 0${divA}`);
        m6.push(String.raw`${Xj} = 0`);
      }
      const noKnown = zeroF(rr) && !zeroF(B[f]);
      st.push({ h: String.raw`Gleichung (${ER[e]}) nach \(${Xj}\) umstellen`, m: m6,
        t: (noKnown ? `Gleichung (${ER[e]}) enthält keine bekannte Zahl — sie ist die kürzere, darum nehmen wir sie. ` : `Wir nehmen Gleichung (${ER[e]}). `) +
          `Wir stellen nach ${Hj} um, weil ${Hj} dort einen großen Faktor hat (${U.fs(Math.abs(a), 4)}): Durch eine große Zahl zu teilen ist sicherer als durch eine kleine. ` +
          `Erst kommt alles, was nicht ${Hj} ist, auf die rechte Seite: auf beiden Seiten dasselbe abziehen bzw. addieren (darum dreht sich beim Rüberbringen das Vorzeichen). ` +
          (one(a) ? "" : `Dann teilen wir beide Seiten durch die Zahl vor ${Hj}` + (a < 0 ? ". Weil diese Zahl negativ ist, dreht das Teilen alle Vorzeichen um." : ".")) });

      /* --- einsetzen --- */
      const sub = String.raw`\left(${res6}\right)`;
      const ord = (tj, tk) => (j === 0 ? tj.concat(tk) : tk.concat(tj));
      const m7 = [String.raw`\text{(${ER[f]})}\quad ${kLin(eqN(f))} \soll 0`];
      if (nz(c)) {
        m7.push(String.raw`${kLin(ord([{ c: c, x: sub }], [{ c: d, x: Xk }]).concat([{ c: s }]))} \soll 0`);
        m7.push(String.raw`${kLin(ord([{ c: c * q, x: Xk }, { c: c * p }], [{ c: d, x: Xk }]).concat([{ c: s }]))} \soll 0`);
        if (nz(c * q) && nz(d)) m7.push(String.raw`\left(${kLin([{ c: c * q }, { c: d }])}\right)\cdot ${Xk}${kTail([{ c: c * p }, { c: s }])} \soll 0`);
      }
      const opK = one(K) ? "" : String.raw` \qquad \Big|\; :${kPar(K)}`;
      if (nz(L)) {
        m7.push(String.raw`${kLin([{ c: K, x: Xk }, { c: L }])} \soll 0 \qquad \Big|\; ${kLin([{ c: -L }], true)}`);
        m7.push(String.raw`${kLin([{ c: K, x: Xk }])} = ${U.ts(-L, 4)}${opK}`);
      } else m7.push(String.raw`${kLin([{ c: K, x: Xk }])} \soll 0${opK}`);
      m7.push(String.raw`${Xk} = ` + (one(K) ? "" : String.raw`\frac{${U.ts(-L, 4)}}{${U.ts(K, 4)}} `) + String.raw`${kEq(XkV, 2)} \underline{\underline{${U.t(XkV, 2)}${uT}}}`);
      st.push({ h: String.raw`In Gleichung (${ER[f]}) einsetzen und \(${Xk}\) ausrechnen`, m: m7,
        t: nz(c)
          ? `Gleichung (${ER[f]}) enthält beide Unbekannten. Für ${Hj} setzen wir den Ausdruck aus dem letzten Schritt ein — in Klammern! Dann steht nur noch die Unbekannte ${Hk} da. ` +
            "Klammer auflösen: Die Zahl vor der Klammer wird mit jedem Glied in der Klammer malgenommen. " +
            `Dann die Glieder mit ${Hk} zusammenfassen (${Hk} ausklammern, so wie 2·x + 3·x = (2 + 3)·x = 5·x). ` +
            `Zum Schluss die Zahl auf die andere Seite bringen und durch den Faktor vor ${Hk} teilen.`
          : `Gleichung (${ER[f]}) enthält ${Hj} gar nicht — wir können sie direkt nach ${Hk} auflösen: Zahl rüberbringen, durch den Faktor teilen.` });

      /* --- zurück einsetzen --- */
      const qT = one(q) ? kTp(XkV) : String.raw`${U.ts(q, 4)}\cdot ${kTp(XkV)}`;
      st.push({ h: String.raw`\(${Xj}\) ausrechnen`,
        m: String.raw`${Xj} = ${res6} = ` + (nz(q) ? qT + kTail([{ c: p }]) : U.ts(p, 4)) + String.raw` ${kEq(XjV, 2)} \underline{\underline{${U.t(XjV, 2)}${uT}}}`,
        t: `Jetzt kennen wir ${Hk}. Diesen Wert setzen wir in die umgestellte Gleichung von oben ein und bekommen ${Hj}. Wir rechnen mit dem ungerundeten Wert weiter.` });

      /* --- Probe --- */
      const vH = [r.FH, r.c1 * r.X1, r.c2 * r.X2], vV = [r.FV, r.s1 * r.X1, r.s2 * r.X2];
      st.push({ h: "Probe: Sind beide Summen wirklich 0?", k: "res", m: [
        String.raw`\sumH F_H = ${CH[1]} + ${CH[2]} + ${CH[0]} = ${kTp(vH[1])} + ${kTp(vH[2])} + ${kTp(vH[0])} = ${U.t(r.sumH, 4)}${uT} \;\checkmark`,
        String.raw`\sumV F_V = ${CV[1]} + ${CV[2]} + ${CV[0]} = ${kTp(vV[1])} + ${kTp(vV[2])} + ${kTp(vV[0])} = ${U.t(r.sumV, 4)}${uT} \;\checkmark`],
        t: "Mit den Ergebnissen rechnen wir alle Anteile aus (Betrag mal cos bzw. sin, mit Vorzeichen) und addieren. " +
          "Kommt in beiden Richtungen 0 heraus, ist der Knoten im Gleichgewicht — die Rechnung stimmt. Im Krafteck sieht man das als <b>geschlossenes</b> Dreieck." });

      /* --- Deutung --- */
      const Xs = [null, r.X1, r.X2];
      const neg = i => Xs[i] < 0 && !zeroF(Xs[i]);
      const seilNeg = [1, 2].some(i => TY[i] === "seil" && neg(i)), anyNeg = [1, 2].some(neg);
      st.push({ h: "Was bedeutet das Ergebnis?", k: seilNeg ? "warn" : anyNeg ? "info" : "res",
        t: "<ul>" + [1, 2].map(i => "<li>" + kDeut(TY[i], HT[i], Xs[i], PH[i], un, F) + "</li>").join("") + "</ul>" +
          "Merke: Das <b>Vorzeichen</b> verrät, ob die angenommene Richtung stimmt. Eine falsch herum angenommene Kraft ist kein Rechenfehler — man liest es am Minus ab." });
      if (Math.abs(r.det) < 0.2) {
        const dd = kNorm(PH[2] - PH[1]), d2 = dd > 180 ? 360 - dd : dd, dev = Math.min(d2, 180 - d2);
        st.push({ h: "Fast parallel → riesige Kräfte", k: "info",
          t: `Die beiden unbekannten Richtungen weichen nur ${U.fs(dev, 1)}° von einer gemeinsamen Linie ab. Dann müssen die Kräfte sehr groß werden, ` +
            "um die bekannte Kraft quer dazu auszugleichen. Darum kann man eine Wäscheleine nie ganz gerade spannen — die Seilkraft würde unendlich groß." });
      }
      return st;
    }

    /* ---------- alles neu ---------- */
    function upd() {
      const r = T.compute(v);
      svg.setAttribute("viewBox", "0 0 " + W + " " + (H0 + (v.poly ? HP : 0)));
      draw(r);
      if (v.poly) drawPoly(r);
      const tile = i => {
        const X = i === 1 ? r.X1 : r.X2, typ = v["typ" + i];
        return { l: K_TN[typ] + String.raw` \(\cU{${kTex(v["n" + i])}}\)`, c: "U",
          v: r.ok ? kFmt(X) + " " + v.unit + (X < 0 && Math.abs(X) > 1e-9 ? (typ === "seil" ? " ⚠" : " ↺") : "") : "—" };
      };
      ctx.showOut([tile(1), tile(2), { l: "Gleichgewicht", v: r.ok ? "Probe ✓" : "nicht lösbar", c: "K" }]);
      U.steps(ctx.form, steps(r));
    }
    build();
  }
};
