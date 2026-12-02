"""Prüft eine Einheit der Lernseite im echten Browser (Chrome headless).

Aufruf (im Ordner Jannick_MBT):
  py -I website_data/check.py thema_zerlegung
  py -I website_data/check.py tool_knoten
  py -I website_data/check.py aufgabe_49 --shot "#/aufgaben/a-49" C:/pfad/bild.png [--h 2600] [--w 1400] [--dark]
  py -I website_data/check.py thema_zerlegung --shot "#/thema/zerlegung/z-bsp3" C:/pfad/bsp3.png --h 1400
      (Anker → nur dieses Element wird fotografiert; Standard ist hell, --dark für dunkel)
  py -I website_data/check.py all

Ablauf: baut die Vorschau website_data/preview/<einheit>.html (alle Einheiten drin), öffnet sie mit ?selftest=all
und zeigt: Build-Fehler/Warnungen der Einheit, KaTeX-Fehler, rohe Formel-Klammern, JS-Fehler, unbekannte Tags,
doppelte IDs und die Rechen-Tests der Werkzeuge. Mit --shot zusätzlich ein Bildschirmfoto einer Route.
"""
import argparse
import html
import json
import pathlib
import re
import subprocess
import sys
import urllib.parse

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build  # noqa: E402

CHROME = [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
          r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"]


def chrome():
    for c in CHROME:
        if pathlib.Path(c).exists():
            return c
    sys.exit("Chrome/Edge nicht gefunden")


def file_url(p):
    return "file:///" + str(p).replace("\\", "/")


def routes_for(unit):
    kind, _, key = unit.partition("_")
    if kind == "thema":
        return ["#/thema/" + key]
    if kind == "seite":
        return ["#/" + key]
    if kind == "aufgabe":
        return ["#/aufgaben"]
    if kind == "tool":
        return ["#/tool/" + key + "/"]
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("unit")
    ap.add_argument("--shot", nargs=2, metavar=("ROUTE", "PNG"))
    ap.add_argument("--w", type=int, default=1400)
    ap.add_argument("--h", type=int, default=2400)
    ap.add_argument("--dark", action="store_true")
    ap.add_argument("--solo", help="nur das Element mit dieser id fotografieren")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    unit = a.unit
    name = "check_" + re.sub(r"[^a-z0-9_]", "", unit.lower())
    problems, warnings, out = build.build(name)
    mine = (lambda s: True) if unit == "all" else (lambda s: s.startswith(unit + ".") or s.startswith(unit + ":"))
    print("== Build ==")
    for p in problems:
        if mine(p):
            print("FEHLER  ", p)
    for w in warnings:
        if mine(w):
            print("Warnung ", w)
    others = [p for p in problems if not mine(p)]
    if others:
        print(f"({len(others)} Build-Fehler in anderen Einheiten, nicht deine)")
    url = file_url(out) + "?selftest=all"
    r = subprocess.run([chrome(), "--headless=new", "--disable-gpu", "--no-sandbox", "--virtual-time-budget=15000",
                        "--dump-dom", url], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180)
    m = re.search(r'<pre id="selftest-out">(.*?)</pre>', r.stdout, re.S)
    if not m:
        print("KEIN Selbsttest-Bericht — vermutlich JS-Fehler beim Laden. Ende der Seite:")
        print(r.stdout[-2000:])
        return 1
    rep = json.loads(html.unescape(m.group(1)))
    pref = routes_for(unit)
    tid = "tpl-" + unit.replace("_", "-", 1)
    print("== Browser-Selbsttest ==")
    bad = 0
    for t in rep["templates"]:
        if unit == "all" or t["id"] == tid:
            if t["unknown"] or t["dupIds"] or t.get("katexErr") or t.get("rawDelims"):
                bad += 1
                print("FEHLER   Template", t["id"], "unbekannte Elemente:", t["unknown"], "doppelte IDs:", t["dupIds"],
                      "KaTeX-Fehler:", t.get("katexErr", [])[:10], "rohe \\( \\):", t.get("rawDelims"))
            else:
                print("ok       Template", t["id"], f"({t['n']} Elemente, {t.get('katex', '?')} Formeln)")
    for p in rep["pages"]:
        if unit == "all" or (pref and any(p["route"].startswith(x) or p["route"] == x.rstrip("/") for x in pref)):
            st = "ok      " if not (p["katexErr"] or p["rawDelims"] or p["jsErr"]) else "FEHLER  "
            if st.startswith("F"):
                bad += 1
            print(st, p["route"], f"Formeln={p['katex']}", "KaTeX-Fehler:", p["katexErr"][:8], "rohe \\( \\):", p["rawDelims"], "JS:", p["jsErr"][:5])
    for t in rep["tools"]:
        if unit == "all" or unit == "tool_" + t["tool"]:
            if not t["pass"]:
                bad += 1
            print("ok      " if t["pass"] else "FEHLER  ", "Test", t["tool"], t["preset"], "falsch:" if t["bad"] else "", t["bad"], {k: round(v, 5) if isinstance(v, (int, float)) else v for k, v in t["got"].items()})
    if rep["errors"]:
        print("JS-Fehler (gesamte Seite):", rep["errors"][:10])
    if a.shot:
        route, png = a.shot
        # Route als ?r=… übergeben (das #-Zeichen geht auf der Kommandozeile manchmal verloren).
        # Anker (Stelle in einer Seite) → ?solo=<id>: nur dieses Element wird gezeigt, oben im Bild.
        # Git-Bash macht aus "#/thema/…" manchmal "C:/Program Files/Git/thema/…" → reparieren
        route = re.sub(r"^.*?Program Files/Git(/usr)?/", "/", route.replace("\\", "/"))
        parts = [p for p in route.lstrip("#").split("/") if p]
        solo = a.solo
        if not solo and len(parts) >= 3 and parts[0] == "thema":
            solo, parts = parts[2], parts[:2]
        elif not solo and len(parts) >= 2 and parts[0] == "formeln":
            solo, parts = parts[1], parts[:1]
        elif not solo and len(parts) >= 2 and parts[0] == "aufgaben":
            solo = parts[1]
        q = ["dark" if a.dark else "light", "r=" + urllib.parse.quote("/" + "/".join(parts))]
        if solo:
            q.append("solo=" + urllib.parse.quote(solo))
        shot_url = file_url(out) + "?" + "&".join(q)
        print("Foto-URL:", shot_url)
        subprocess.run([chrome(), "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", "--virtual-time-budget=8000",
                        f"--window-size={a.w},{a.h}", "--screenshot=" + png] + (["--force-dark-mode"] if a.dark else []) + [shot_url],
                       capture_output=True, text=True, timeout=180)
        print("Bild:", png, "existiert" if pathlib.Path(png).exists() else "FEHLT")
    print("== Ergebnis:", "ALLES OK" if not bad and not [p for p in problems if mine(p)] else "es gibt Fehler (siehe oben)", "==")
    return 0


if __name__ == "__main__":
    sys.exit(main())
