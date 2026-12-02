/* =====================================================================
   DATEN der Lernseite — Inhalt steckt in thema_*.html / aufgabe_*.html / tool_*.js,
   hier nur Verzeichnisse (Themen, Aufgaben, Material, Design-Notizen).
   Formeln in Strings: String.raw`…` benutzen (dann braucht ein Backslash kein Escape).
   ===================================================================== */

/* Gruppen der Startseite (Überschriften über den Kacheln) */
const TGRUPPEN = [
  { key: "statik", t: "STATIK — KRÄFTE IM GLEICHGEWICHT" },
  { key: "arbeit", t: "ARBEIT, GEWINDE & FESTIGKEIT" }
];

/* Themen in Lernreihenfolge. c = feste Kachel-/Akzentfarbe (weiße Schrift muss lesbar sein). g = Gruppe.
   Die Nummern 0–5 bleiben fest (Texte verweisen darauf); neue Themen bekommen die nächste freie Nummer. */
const THEMEN = [
  { key: "grundlagen", nr: 0, g: "statik", t: "Mathe-Werkzeugkasten", c: "#475569", tools: ["dreieck"],
    u: "Rechtwinkliges Dreieck, sin / cos / tan, Pythagoras, Gleichungen umformen, Einheiten — alles, was du für die Mechanik brauchst." },
  { key: "zerlegung", nr: 1, g: "statik", t: "Kräfte zerlegen", c: "#0e7490", tools: ["zerlegung"],
    u: "Eine schräge Kraft in einen waagerechten und einen senkrechten Anteil aufteilen — mit sin und cos." },
  { key: "resultierende", nr: 2, g: "statik", t: "Resultierende", c: "#1d4ed8", tools: ["resultierende"],
    u: "Mehrere Kräfte durch eine einzige Ersatzkraft ersetzen — zeichnerisch und rechnerisch." },
  { key: "seilkraefte", nr: 3, g: "statik", t: "Seilkräfte & Gleichgewicht", c: "#15803d", tools: ["knoten"],
    u: "Unbekannte Kräfte am Knotenpunkt berechnen: Seile, Rollen, Zug- und Druckstäbe." },
  { key: "auflager", nr: 4, g: "statik", t: "Momente & Auflagerkräfte", c: "#b45309", tools: ["auflager"],
    u: "Drehmoment, Hebelgesetz, Lagerarten — und wie man die Kräfte in den Lagern ausrechnet." },
  { key: "wirkungsgrad", nr: 5, g: "arbeit", t: "Wirkungsgrad", c: "#9f1239", tools: ["wirkungsgrad"],
    u: "Arbeit, Leistung, Verluste: Wie viel von der hineingesteckten Energie kommt hinten an?" },
  { key: "steigung", nr: 6, g: "arbeit", t: "Steigung & Gewinde", c: "#a21caf", tools: ["steigung"],
    u: "Steigung in Prozent und als Winkel, Gewindesteigung P, Steigungswinkel — das Gewinde als aufgewickelte schiefe Ebene." },
  { key: "kraftweg", nr: 7, g: "arbeit", t: "Kraft × Weg", c: "#6d28d9", tools: ["kraftweg"],
    u: "Mechanische Arbeit und die goldene Regel: Was man an Kraft spart, muss man an Weg zulegen — Hebel, Flaschenzug, Schraube." },
  { key: "spannung", nr: 8, g: "arbeit", t: "Spannung", c: "#0f766e", tools: ["spannung"],
    u: "Wie stark wird ein Bauteil innen belastet? σ = F / A — Zug, Druck, Querschnittsflächen, Spannungsquerschnitt der Schraube." },
  { key: "festigkeit", nr: 9, g: "arbeit", t: "Schrauben-Festigkeitsklassen", c: "#4338ca", tools: ["festigkeit"],
    u: "Was bedeutet „8.8“ auf dem Schraubenkopf? Zugfestigkeit R_m und Streckgrenze R_e ablesen und ausrechnen." },
  { key: "sicherheit", nr: 10, g: "arbeit", t: "Sicherheitszahl", c: "#7c2d12", tools: ["sicherheit"],
    u: "Wie viel Reserve hat ein Bauteil? ν = R_e / σ — Festigkeitsnachweis und Auslegung von Schrauben und Stäben." }
];

/* Material (PDFs im Ordner). key wird von AUFGABEN.mat benutzt. Pfade relativ zum Ordner Jannick_MBT. */
const MATERIAL = [
  { key: "b21", typ: "Aufgabenblatt", nr: "Blatt 21 — B 49, 50, 57", t: "Zentrales Kräftesystem: Rechnerische Ermittlung unbekannter Kräfte",
    pdf: "Aufgaben/21_Übungen B_49; 50; 57.pdf", aufgaben: ["49", "50", "57"] },
  { key: "b22", typ: "Aufgabenblatt", nr: "Blatt 22 — B 55 (angepasst)", t: "Zentrales Kräftesystem: Rechnerische Ermittlung unbekannter Kräfte",
    pdf: "Aufgaben/22_B_55-angepasst.pdf", aufgaben: ["55"] },
  { key: "s261201", typ: "Aufschrieb", d: "01.12.2026", nr: "Aufschrieb vom 01.12.2026", t: "Nachhilfe: Drehmoment, Lagerkräfte am Drehkran, Ansatz zu B 49",
    pdf: "Aufschriebe/261201.pdf", aufgaben: ["m1201"] }
];

/* Aufgaben. thema = Hauptthema (Farbe), auch = weitere Themen, tool = "werkzeug/beispiel" zum Nachrechnen. */
const AUFGABEN = [
  { id: "49", mat: "b21", nr: "B 49", thema: "seilkraefte", auch: ["zerlegung"], tool: "knoten/a49",
    t: "Zwei schräge Kräfte halten eine senkrechte Kraft im Gleichgewicht",
    kurz: String.raw`\(F_1 = 8{,}5\,\text{kN}\), \(F_2 \approx 14{,}72\,\text{kN}\)` },
  { id: "50", mat: "b21", nr: "B 50", thema: "seilkraefte", tool: "knoten/a50",
    t: "Knotenpunkt K: drei Körper an Seilen, zwei Rollen",
    kurz: String.raw`\(G_2 \approx 5{,}39\,\text{N}\), \(G_3 \approx 28{,}15\,\text{N}\)` },
  { id: "57", mat: "b21", nr: "B 57", thema: "seilkraefte", tool: "knoten/a57",
    t: "Maschinenteil am Kranhaken — Kräfte in den beiden Seilspreizen",
    kurz: String.raw`\(F_{S1} \approx 50{,}35\,\text{kN}\), \(F_{S2} \approx 43{,}70\,\text{kN}\)` },
  { id: "55", mat: "b22", nr: "B 55", thema: "seilkraefte", auch: ["auflager"], tool: "knoten/a55",
    t: "Drehkran: Stelle A freimachen, Kräfte im Zugstab und im Druckstab",
    kurz: String.raw`\(Z \approx 28{,}48\,\text{kN}\) (Zug), \(D \approx 40{,}14\,\text{kN}\) (Druck)` },
  { id: "m1201", mat: "s261201", nr: "Aufschrieb 01.12.", thema: "auflager", tool: "auflager/kran45",
    t: "Drehmoment und Lagerkräfte am Drehkran (aus der Nachhilfe)",
    kurz: String.raw`\(B_H \approx -17{,}78\,\text{kN}\), \(C_H \approx 17{,}78\,\text{kN}\), \(C_V = 20\,\text{kN}\)` }
];

/* Design-Notizen (Seite #/notizen). s: "offen" | "umgesetzt" | "behalten". Neue Wünsche mit s:"offen" anhängen,
   erst auf Ansage umsetzen, danach s:"umgesetzt" + e (Datum). q = woher die Notiz stammt. */
const DESIGN_NOTES = [
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Leitbild: penibel aufgeräumt",
    x: "Alles soll extrem aufgeräumt und übersichtlich wirken, als hätte es jemand penibel sortiert. Gilt als Maßstab für alle Layout-Punkte." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Ruhig: dezentes Farbschema, alles eckig",
    x: "Felder klar, aber dezent farbcodieren (linke Kante + Hauch Tönung). Keine Mischung aus runden und eckigen Formen: Grundlayout durchgehend eckig. Ausnahmen: kleine Felder und Hilfsabbildungen, wenn die Form etwas bedeutet." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Wissenschaftliches Layout, Schrift im LaTeX-Stil",
    x: "Notation wie in einem mathematischen Text; Schrift allgemein im LaTeX-Stil (Latin Modern → CMU → Cambria)." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Mehr Luft in den Rechnungen",
    x: "Rechnungen mehr ins Vertikale schreiben; etwas mehr Abstand zwischen Aufgaben und Teilaufgaben. Nur ein wenig — der Lesefluss zählt." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Volle Bildschirmbreite am PC",
    x: "Das Grundlayout nutzt die ganze Breite. Die Handy-Ansicht muss genauso gut funktionieren." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Kacheln farbcodiert",
    x: "Die Kacheln auf der Startseite farblich codieren; jedes Thema hat eine feste Farbe, die auf allen seinen Seiten wiederkehrt." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Aufgaben zum Aufklappen, Schalter an jeder Aufgabe",
    x: "Aufgaben als aufklappbare Karten. An jeder Aufgabe: Lösung verdecken (Abfrage-Modus), Werkzeug, PDF, nach oben." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Reihenfolge in der Aufgabe",
    x: "Erst Aufgabe und Lösungsschritte, Kernidee, Ergebnis und typische Fallen darunter." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Design-Notizen auf der Website",
    x: "Notizen immer auch auf der Seite festhalten, erreichbar über ein kleines Feld in der Kopfzeile." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "Analysis 1", t: "Hinweis oben auf der Seite",
    x: "Von KI erstellt, nur zur privaten Nutzung, kein eigenes geistiges Eigentum, kein Anspruch auf Richtigkeit." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "MBT", t: "Startseite: Themen + interaktive Werkzeuge",
    x: "Im Kern zwei Kategorien auf der Startseite: die Themen und zu jedem Thema ein interaktives Werkzeug, bei dem die Formeln sichtbar daneben mitlaufen." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "MBT", t: "Jede Umformung zeigen",
    x: "Bei jeder Gleichung zeigen, wie umgeformt wurde (Rechenschritt rechts hinter einem Strich, wie im Aufschrieb: „| :4,5“) und warum." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "MBT", t: "Trigonometrie immer begründen",
    x: "Bei jedem sin / cos / tan sagen: welches Dreieck, welcher Winkel, welche Seite ist Gegenkathete / Ankathete / Hypotenuse — und warum genau diese Funktion." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "MBT", t: "Zielgruppe: nichts voraussetzen",
    x: "11. Klasse; der Schüler kommt von der Hauptschule und hat sich hochgearbeitet. Nichts als selbstverständlich voraussetzen, sehr ausführlich, viele Beispiele und Grafiken." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "MBT", t: "Farben und Vorzeichen wie im Aufschrieb",
    x: "Waagerechte Anteile magenta, senkrechte grün (wie die Markierungen im Aufschrieb). Vorzeichen: nach rechts +, nach oben +, Momente im Uhrzeigersinn +. Gleichgewicht mit Ausrufezeichen über dem Gleichheitszeichen." },
  { d: "2026-12-01", s: "umgesetzt", e: "2026-12-01", q: "MBT", t: "Ordner über GitLab teilen",
    x: "Alles relativ verlinkt und offline lauffähig (KaTeX lokal), damit der ganze Ordner über GitLab synchronisiert werden kann." }
];
