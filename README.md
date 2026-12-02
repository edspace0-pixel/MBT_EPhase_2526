# Maschinenbautechnik · Klasse 11 — Lernseite

**So öffnest du die Seite:** über die GitHub-Pages-Adresse des Repos — oder Ordner herunterladen (bzw. klonen) und
die Datei **`index.html`** im Browser öffnen (Doppelklick). Die Seite funktioniert auch ohne Internet.

Was drin ist:

- **Themen** (der Reihe nach lesen): 0 Mathe-Werkzeugkasten · 1 Kräfte zerlegen · 2 Resultierende ·
  3 Seilkräfte & Gleichgewicht · 4 Momente & Auflagerkräfte · 5 Wirkungsgrad
- **Interaktive Werkzeuge** zu jedem Thema — Werte ändern oder Pfeile ziehen, rechts läuft die Rechnung mit.
- **Aufgaben** aus dem Unterricht mit ausführlicher Lösung (Knopf „🙈 Lösung verdecken“ zum Selbst-Üben).
- **Material:** Aufgabenblätter in `Aufgaben/`, Nachhilfe-Aufschriebe in `Aufschriebe/`.

Hinweis: Die Seite wurde mit Hilfe einer KI erstellt und dient nur der privaten Nachhilfe — kein Anspruch auf Richtigkeit.

---
Für die Pflege der Seite (nicht für den Schüler): `website_data/WORKFLOW.md`.
Die Seite wird aus `website_data/src/` gebaut: `py -I website_data/build.py` → schreibt `index.html` hier in den Ordner.
Veröffentlichen: committen + pushen; einmalig auf GitHub unter *Settings → Pages* „Deploy from a branch“, Branch `main`, Ordner `/ (root)` wählen.
Die leere Datei `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert ausliefert.
