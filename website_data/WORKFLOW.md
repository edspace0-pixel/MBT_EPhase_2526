# Lernseite Maschinenbautechnik (Klasse 11) — Workflow & Doku

> **Zuerst lesen (für Claude):** Abschnitt 0. Nichts doppelt prüfen, Quota sparen, kurze Antworten.
> Die Seite ist eine offline lauffähige `index.html` im Ordner `Jannick_MBT` (wird über GitLab mit dem Schüler geteilt).

## 0. Prüfstand & sparsamer Ablauf (verbindlich)

| Zeichen | Stufe | Bedeutung |
|---|---|---|
| ✓ | **verifiziert** | unabhängig geprüft, seitdem unverändert |
| ✓✓ | **generalgeprüft** | bei einer Generalprüfung geprüft und seitdem unverändert |
| ? | **ungeprüft** | neu **oder seit der letzten Prüfung geändert** |

- **Einheit = eine Datei** in `website_data/src/`: `thema_*.html`, `seite_*.html`, `aufgabe_*.html`, `tool_*.js`.
  `build.py` rechnet für jede Einheit einen Hash (`VUNITS`); `src/verif.json` speichert den Hash der letzten Prüfung.
  Ändert sich die Datei, fällt die Einheit **von selbst** auf „?“. Sichtbar als kleines ✓ / ? im Titel und in der Fußzeile.
- Engine (`_shell.html`), Daten (`daten.js`), Layout/CSS sind **keine** Inhaltseinheiten — Layout-Änderungen brauchen keine Inhaltsprüfung.
- Ablauf bei jeder Änderung: ändern → `py -I website_data/check.py <einheit>` → nur die Einheiten mit „?“ prüfen →
  `py -I website_data/build.py --stamp <einheit>[,…]` → `py -I website_data/build.py` (baut index.html).
- Generalprüfung nur auf Ansage des Nutzers: alles prüfen, dann `--stamp all --general`.
- Browser-Konsole: `verifReport()` listet die Einheiten nach Stufe.

### Token-Sparregeln
1. Nur diese Datei + gezielt die Einheit lesen, die geändert wird. Nie die gebaute `index.html` lesen.
2. Inhalt und Layout trennen: Inhalt in `src/*.html|js`, Layout in `src/_shell.html` (CSS-Block oben).
3. Prüfen mit **einem** Aufruf von `check.py` (Build-Prüfung + Browser-Selbsttest + Rechentests); Screenshot nur, wenn das Aussehen beurteilt werden muss.
4. Agenten nur für neue/geänderte Inhalts-Einheiten.

## 1. Aufbau

```
Jannick_MBT/
  index.html                ← GEBAUT (nicht von Hand bearbeiten)
  Aufgaben/*.pdf            ← Aufgabenblätter (vom Lehrer)
  Aufschriebe/*.pdf         ← Nachhilfe-Aufschriebe (Datum JJMMTT)
  website_data/
    build.py                ← baut index.html (und Vorschauen) + Prüfungen
    check.py                ← Prüfung einer Einheit im Headless-Chrome
    WORKFLOW.md             ← diese Datei
    MUSTER_fragment.html    ← Muster aller Inhalts-Bausteine (wird nicht gebaut)
    katex/                  ← KaTeX 0.16.11 lokal (offline)
    preview/                ← Vorschauen (Wegwerf-Dateien)
    src/
      _shell.html           ← Engine: CSS, Router, Seiten, Helfer U, Suche, Selbsttest
      daten.js              ← THEMEN, MATERIAL, AUFGABEN, DESIGN_NOTES
      verif.json            ← Prüfstand
      thema_<key>.html      ← Themen-Seiten (Fragmente)
      seite_formeln.html    ← Formelsammlung
      aufgabe_<id>.html     ← Lösungen der Aufgaben
      tool_<key>.js         ← interaktive Werkzeuge
```

**Routen:** `#/` Start · `#/thema/<key>[/<anker>]` · `#/tool/<key>[/<beispiel>]` · `#/aufgaben[/a-<id>]` · `#/formeln` · `#/material` · `#/notizen`

**Startseite (Nutzer-Vorgabe):** im Kern zwei Kategorien — 📚 Themen (Kacheln, farbcodiert) und 🛠 interaktive Werkzeuge
(zu jedem Thema eins; links Grafik + Regler, rechts läuft die Rechnung mit). Darunter Aufgaben, Formelsammlung, Material, Notizen.

**Themen (Schlüssel · Präfix für IDs · Farbe):**

| Nr | key | ID-Präfix | Titel | Werkzeug |
|---|---|---|---|---|
| 0 | `grundlagen` | `g-` | Mathe-Werkzeugkasten | `dreieck` |
| 1 | `zerlegung` | `z-` | Kräfte zerlegen | `zerlegung` (Referenz/Vorlage) |
| 2 | `resultierende` | `r-` | Resultierende | `resultierende` |
| 3 | `seilkraefte` | `s-` | Seilkräfte & Gleichgewicht | `knoten` |
| 4 | `auflager` | `l-` | Momente & Auflagerkräfte | `auflager` |
| 5 | `wirkungsgrad` | `w-` | Wirkungsgrad | `wirkungsgrad` |
| 6 | `steigung` | `st-` | Steigung & Gewinde | `steigung` |
| 7 | `kraftweg` | `kw-` | Kraft × Weg (Arbeit, goldene Regel, Schraube) | `kraftweg` |
| 8 | `spannung` | `sp-` | Spannung | `spannung` |
| 9 | `festigkeit` | `fk-` | Schrauben-Festigkeitsklassen | `festigkeit` |
| 10 | `sicherheit` | `si-` | Sicherheitszahl | `sicherheit` |

Gruppen auf der Startseite: `statik` (0–4) und `arbeit` (5–10), siehe `TGRUPPEN` in `daten.js`. Die Nummern 0–5 sind fest (Texte verweisen darauf).

**Bildschirmfotos:** `check.py <einheit> --shot "thema/zerlegung/z-bsp3" <png>` — Route ohne `#` schreiben (Git-Bash verbiegt sonst den Pfad);
ein Anker wird automatisch als Einzelansicht (`?solo=<id>`) fotografiert. Standard hell, `--dark` für dunkel.
Hilfsskripte im Scratchpad immer in einem eigenen Unterordner `<einheit>/` ablegen (der Scratchpad wird geteilt).
| – | Formelsammlung | `f-` | `seite_formeln.html` | – |
| – | Aufgaben | `a<id>-` | `aufgabe_<id>.html` | Beispiel im Werkzeug |

## 2. Inhalts-Bausteine (Fragmente) — siehe `MUSTER_fragment.html`

Ein Fragment ist reines HTML **ohne** `<html>`, `<head>`, `<script>`, `<style>`, `<template>`, `<defs>`, `<marker>`.
Formeln mit KaTeX: inline `\( … \)`, abgesetzt `\[ … \]`.

- **Themen-Seite:** beginnt mit `<p class="kurz">` (ein Satz in Alltagssprache), dann Abschnitte
  `<section class="sec" id="<präfix>-…"><h2>n · Titel</h2> … <h3 id="…">…</h3> … </section>`.
  Jede `h2`/`h3` und jedes `.bsp` bekommt eine ID mit dem Präfix (Inhaltsverzeichnis und Suche entstehen daraus automatisch).
- **Kästen:** `<div class="box X"><div class="lbl">…</div>…</div>` mit X = `idee` 💡 · `merke` 🧠 · `falle` ⚠️ · `warum` ❓ ·
  `alltag` 🌍 · `tr` 🧮 (Taschenrechner) · `fazit` ✅ · `kern` 🎯. Wichtige Formeln im Rahmen: `<div class="formel">`.
- **Beispiel:** `<div class="bsp" id="…"><div class="bsp-h">Beispiel n · Titel</div><div class="bsp-b"> .gg (Gegeben/Gesucht) → Grafik → .calc → Ergebnis </div></div>`
- **Rechnung mit Begründung:** `.calc` aus Zeilen `<div class="r"><div class="e">\[Gleichung\]</div><div class="o">\(:4{,}5\)</div><div class="w">Was und warum</div></div>`.
  `.o` = nur der Rechenschritt (der senkrechte Strich wird automatisch gezeichnet, wie im Aufschrieb „| :4,5“). Ergebniszeile: `class="r res"`.
  Kurze Ketten ohne Begründung pro Zeile: `\begin{aligned} … &= … &&\big|\; :4{,}5 \\ … \end{aligned}`.
- **Selbst probieren:** `<details class="probe"><summary>Probier selbst: …</summary><div class="pb">Lösung</div></details>`
- **Grafiken:** inline-`<svg viewBox="…" width="…">` in `<figure class="fig">` mit `<figcaption>`. Mehrere nebeneinander: `<div class="figs">`.
  Nur Klassen, **keine festen Farben**, keine `id`, kein `<defs>` (Dunkelmodus!). Klassen:
  Linien `ln ln3 thin help axis grid dash`, Flächen `body fillF fillH fillV fillR gnd` (Schraffur), `pin` (Gelenk), `dot`, Bögen `arc arcM`, Maßlinie `dim`;
  Pfeile = `<line>`/`<path>` mit `aF aH aV aR aU aM aK` (Spitze kommt automatisch als Marker; Linienende = Pfeilspitze);
  Text `tx` (kursiv, Formelzeichen) / `tv` (Werte) / `ts` (klein, grau) + Farbe `tF tH tV tR tU tM tG`. Index: `F<tspan dy="4" font-size="74%">1H</tspan>`.
- **Aufgaben-Fragment:** `.auftext` (Wortlaut) → `.gg` → `.figs` (Skizze, Freikörperbild) → je Teilaufgabe `.loes` mit `💡 Idee`,
  `<ol class="steps"><li class="st"><div class="sh">Stichwort</div><div class="sb rv">…</div></li></ol>`, `✅ Fazit`, `🧠 Merke`
  → `🎯 Kernidee` → `📌 Ergebnis auf einen Blick` (`.erg`) → `⚠️ Typische Fallen`. Klasse `rv` = im Abfrage-Modus verdeckt.

### Schreib-Regeln (Zielgruppe!)
- Leser: 11. Klasse, kommt von der Hauptschule, hat sich hochgearbeitet. **Nichts ist „offensichtlich“.** Du-Form, kurze Sätze,
  jedes Fachwort beim ersten Mal fett + erklärt. Keine Wörter wie „trivial“, „offensichtlich“, „einfach“.
- **Jede Umformung zeigen:** jede Zeile mit Rechenschritt (`.o`) und Begründung (`.w`): was wird gemacht, warum.
- **Trigonometrie immer begründen:** welches rechtwinklige Dreieck, welcher Winkel, welche Seite ist Hypotenuse / Ankathete /
  Gegenkathete (vom Winkel aus gesehen) → deshalb sin / cos / tan → dann umstellen.
- **Vorzeichen wie im Aufschrieb:** waagerecht nach rechts +, senkrecht nach oben +, Momente im Uhrzeigersinn +.
  Makros: `\sumH` (→+ Σ), `\sumV` (↑+ Σ), `\sumM` (↻+ Σ), `\soll` (= mit „!“). Ergebnisse doppelt unterstreichen: `\underline{\underline{…}}`.
- **Bezeichnungen:** Anteile mit H/V wie im Aufschrieb: `F_{1H}`, `F_{1V}`; Lager `A_H`, `A_V`, `B`; Winkel zur Waagerechten `\alpha`/`\beta`.
- **Farben in Formeln** (passen zu den Grafiken): `\cF{}` gegebene Kraft/Last · `\cH{}` waagerecht (magenta) · `\cV{}` senkrecht (grün) ·
  `\cR{}` Resultierende · `\cU{}` gesuchte Kraft · `\cM{}` Moment.
- **Zahlen:** Dezimalkomma in Formeln als `{,}` (`8{,}5`), Einheit mit `\,\text{kN}`, Grad `30^\circ`. Mit ungerundeten Werten weiterrechnen, gerundet mit `\approx`.
- **HTML-Fallen:** in Formeln nach `<` immer ein Leerzeichen (`a < b`) oder `\lt`; keine „deutschen Anführungszeichen“ in Formeln;
  in SVG-Text kein KaTeX (Unicode: α β γ ° · ≈ √).
- **Echte Umlaute** ä ö ü ß — nie ae/oe/ue/ss als Ersatz (`build.py` warnt bei Verdacht).

## 3. Werkzeuge (`tool_<key>.js`) — Vorlage: `tool_zerlegung.js`

```js
TOOL.<key> = {
  key, thema, title, teaser, intro, howto,       // Texte (HTML, Formeln mit \( \))
  presets: [{ id, label, v:{…} }],               // Beispiel-Knöpfe; Aufgaben verlinken #/tool/<key>/<id>
  compute(v) { return {…} },                     // reine Rechnung ohne DOM → Selbsttest
  tests: [{ preset, expect:{…}, tol? }],         // Sollwerte (unabhängig nachgerechnet!)
  mount(ctx) { … }                               // ctx.viz (Grafik), ctx.ctl (Regler), ctx.form (Rechnung), ctx.showOut([...]), ctx.v (Startwerte)
};
```
Helfer `U` (in `_shell.html`): Zahlen `U.f/U.fs` (Text, Komma) · `U.t/U.ts/U.tp/U.tdeg` (TeX) · Winkel `U.sin/cos/tan/atan/atan2` (Grad) ·
DOM `U.el`, SVG `U.s` · Regler `U.slider/U.seg/U.check/U.group/U.note` · Zeichnen `U.view, U.arrow(c:"F|H|V|R|U|M|K|G"), U.label("F_1H"), U.arc, U.rightAngle, U.dim, U.ground, U.pin, U.festlager, U.loslager, U.drag, U.nice` ·
Rechnung `U.steps(ctx.form, [{h, t0?, m, t?, k?:"res"|"warn"|"info"}])`, Formeln `U.kx`, Text mit Formeln `U.md`.
TeX in JS immer als `String.raw\`…${U.t(x)}…\``.

## 4. Daten (`src/daten.js`)
`THEMEN` (Reihenfolge, Farbe, Werkzeuge) · `MATERIAL` (PDFs; neue PDFs hier eintragen) · `AUFGABEN` (id, Blatt, Thema, Werkzeug-Beispiel, Kurz-Ergebnis) ·
`DESIGN_NOTES` (Seite `#/notizen`; neue Wünsche mit `s:"offen"` anhängen, erst auf Ansage umsetzen, danach `s:"umgesetzt"` + `e`).

## 5. Fachliche Festlegungen
- **B 55 (Drehkran):** Laut Blatt sitzt das obere Lager (Halslager/Loslager) in Höhe \(l_1 = 3\) m, der Zugstab Z geht von dort zur Stelle A
  (Höhe \(l_1+l_2 = 4{,}5\) m, Abstand \(l_3 = 4\) m), der Druckstab D vom Fußpunkt zu A.
  Im **Aufschrieb vom 01.12.** wurde der Kran vereinfacht mit dem oberen Lager B in 4,5 m Höhe gezeichnet (\(B_H = -\tfrac{160}{9}\) kN).
  Beide Varianten sind auf der Seite: Aufschrieb-Variante als `aufgabe_m1201`, Blatt-Variante in `aufgabe_55` (Zusatz Lagerkräfte).
- **B 49 im Aufschrieb:** Beim Einsetzen ging einmal das Minus vor \(F_{2V}\) verloren (\(0=-F_{1V}+17+F_{2V}\)) → falsches, negatives Ergebnis.
  Richtig: \(F_{1H} = \tfrac{17}{\tan 30^\circ+\tan 60^\circ} = \tfrac{17\sqrt3}{4} \approx 7{,}36\) kN, \(F_1 = 8{,}5\) kN, \(F_2 \approx 14{,}72\) kN.
  Auf der Seite als „Typische Falle“ bei B 49 erklärt.

- **Schrauben-Daten (verbindlich für alle Einheiten):** ISO-Regelgewinde (DIN 13), Maße in mm, A_S in mm²:
  M4 P 0,7 d₂ 3,545 d₃ 3,141 A_S 8,78 · M5 0,8 4,480 4,019 14,2 · M6 1 5,350 4,773 20,1 · M8 1,25 7,188 6,466 36,6 ·
  M10 1,5 9,026 8,160 58,0 · M12 1,75 10,863 9,853 84,3 · M16 2 14,701 13,546 157 · M20 2,5 18,376 16,933 245 · M24 3 22,051 20,319 353.
  Festigkeitsklasse x.y: \(R_m = x\cdot 100\) N/mm², \(R_e = x\cdot y\cdot 10\) N/mm² (Nennwerte; Schulregel). Klassen 4.6, 4.8, 5.6, 5.8, 6.8, 8.8, 9.8, 10.9, 12.9.
  Steigungswinkel \(\tan\varphi = P/(\pi d_2)\); mehrgängig \(P_h = n\cdot P\). Sicherheitszahl \(\nu = R_e/\sigma_{vorh}\), \(\sigma_{zul} = R_e/\nu\).
  Stähle (Beispiele): S235 R_e 235 / R_m 360 · E295 295 / 490 · S355 355 / 470 N/mm².

## 6. Verifikation (Stand)
siehe Änderungsprotokoll.

## 7. Änderungsprotokoll
- **2026-12-01 — Phase 1 (Gerüst):** Engine nach den Design-Notizen der Analysis-1-Seite (eckig, Serifenschrift, volle Breite,
  dezente Feldfarben, Hell/Dunkel, Suche, Hinweiszeile, Notizen-Seite), Build-System mit Prüfungen, Headless-Selbsttest,
  Referenz-Werkzeug „Kraft zerlegen“.
