"""Baut die Lernseite index.html aus website_data/src/.

Aufruf (im Ordner Jannick_MBT):
  py -I website_data/build.py                      -> index.html (die Seite für den Schüler)
  py -I website_data/build.py --out NAME           -> website_data/preview/NAME.html (Vorschau, Pfade angepasst)
  py -I website_data/build.py --lint               -> nur prüfen, nichts schreiben
  py -I website_data/build.py --stamp a,b,…        -> Prüfstand: Einheiten als geprüft stempeln (src/verif.json)
  py -I website_data/build.py --stamp all --general -> Generalprüfung stempeln

Einheiten (= Dateien in src/): thema_*.html, seite_*.html, aufgabe_*.html, tool_*.js
Prüfungen: '<' in Formeln, unbekannte Tags, Klammer-Paare \\( \\) und \\[ \\], doppelte IDs,
verdächtige ae/oe/ue-Schreibweisen (Warnung), verbotene Inhalte (<script>, <template>, Backtick-Fallen).
"""
import argparse
import datetime
import hashlib
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent      # website_data
ROOT = HERE.parent                                   # Jannick_MBT
SRC = HERE / "src"
VERIF_FILE = SRC / "verif.json"

ALLOWED = set("""div span p a b i em strong small sub sup br hr h2 h3 h4 ul ol li table thead tbody tr th td
figure figcaption section details summary code svg g line path polygon polyline rect circle ellipse text tspan
title desc u s mark blockquote caption colgroup col nav aside label img""".split())

# Wörter mit ae/oe/ue, die richtig geschrieben sind (kein Umlaut-Ersatz)
OK_WORDS = set("""dass muss musst aussage aussagen voraussetzung voraussetzungen koeffizient koeffizienten zuerst zueinander
neue neuen neuer neues neuem erneut erneuert treue klasse bequem bequemer konsequenz konsequent aktuell aktuelle aktuellen
manuell manuelle eventuell eventuelle individuell individuelle steuer steuern steuert feuer teuer abenteuer mauer
dauer dauert bauer sauer genauer genaueren genauere ungenauer schlauer blaue blauen blauer grauer graue grauen
statue poet israel michael aerodynamik boeing linear lineare linearen
reue treue trauer zuende hinzuerst dazuerfinden mitzuerst
true seilkraefte rueck rueckwaerts
""".split())

MATH_RE = re.compile(r"\\\((.*?)\\\)|\\\[(.*?)\\\]", re.S)
TAG_RE = re.compile(r"<(/?)([A-Za-z][A-Za-z0-9-]*)")
ID_RE = re.compile(r"\bid\s*=\s*\"([^\"]+)\"")


def read(p):
    return p.read_text(encoding="utf-8")


def uhash(text):
    return hashlib.sha1(text.replace("\r\n", "\n").encode("utf-8")).hexdigest()[:10]


def unit_files():
    return (sorted(SRC.glob("thema_*.html")) + sorted(SRC.glob("seite_*.html"))
            + sorted(SRC.glob("aufgabe_*.html")) + sorted(SRC.glob("tool_*.js")))


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def strip_math(text):
    return MATH_RE.sub(lambda m: " " * (m.end() - m.start()), text)


def lint_html(name, text, problems, warnings, all_ids):
    low = text.lower()
    for bad in ("<template", "</template", "<script", "</script", "<style", "<defs", "<marker", "<pattern"):
        if bad in low:
            problems.append(f"{name}: enthält {bad}> (nicht erlaubt im Fragment)")
    for a, b, lab in ((r"\\\(", r"\\\)", "\\( \\)"), (r"\\\[", r"\\\]", "\\[ \\]")):
        na, nb = len(re.findall(a, text)), len(re.findall(b, text))
        if na != nb:
            problems.append(f"{name}: Formel-Klammern {lab} unpaarig ({na} auf, {nb} zu)")
    for m in MATH_RE.finditer(text):
        seg = m.group(1) if m.group(1) is not None else m.group(2)
        ln = line_of(text, m.start())
        for mm in re.finditer(r"<(?=\S)", seg):
            ctx = seg[max(0, mm.start() - 18): mm.start() + 18].replace("\n", " ")
            problems.append(f"{name}:{ln}: '<' ohne Leerzeichen in Formel (HTML-Falle): …{ctx}…")
        if "„" in seg or "“" in seg or "”" in seg:
            problems.append(f"{name}:{ln}: deutsche Anführungszeichen in Formel")
        if re.search(r"\d,\d", seg):
            warnings.append(f"{name}:{ln}: Dezimalkomma in Formel ohne {{,}}: …{seg[:60]}…")
    plain = strip_math(text)
    for mm in TAG_RE.finditer(plain):
        tag = mm.group(2).lower()
        if tag not in ALLOWED:
            problems.append(f"{name}:{line_of(text, mm.start())}: unbekanntes/verbotenes Tag <{mm.group(1)}{tag}>")
    ids = ID_RE.findall(plain)
    seen = set()
    for i in ids:
        if i in seen:
            problems.append(f"{name}: doppelte id=\"{i}\"")
        seen.add(i)
        if i in all_ids and all_ids[i] != name:
            warnings.append(f"{name}: id=\"{i}\" gibt es auch in {all_ids[i]}")
        all_ids.setdefault(i, name)
    # Umlaut-Ersatz (Warnung): Text ohne Tags und Formeln
    txt = re.sub(r"<[^>]*>", " ", plain)
    sus = set()
    for w in re.findall(r"[A-Za-zÄÖÜäöüß]+", txt):
        lw = w.lower()
        if re.search(r"ae|oe|(?<!q)ue", lw) and lw not in OK_WORDS and not re.search(r"(eue|aue|äue)", lw):
            sus.add(w)
    if sus:
        warnings.append(f"{name}: prüfe Umlaute: " + ", ".join(sorted(sus)))


def lint_js(name, text, problems, warnings):
    if "</script" in text.lower():
        problems.append(f"{name}: enthält </script (bricht die Seite)")
    if not re.search(r"TOOL\.[a-z0-9_]+\s*=", text):
        problems.append(f"{name}: kein 'TOOL.<key> = {{…}}' gefunden")
    sus = set()
    for s in re.findall(r"\"([^\"\n]*)\"|'([^'\n]*)'|`([^`]*)`", text):
        for part in s:
            for w in re.findall(r"[A-Za-zÄÖÜäöüß]{4,}", re.sub(r"\\[a-zA-Z]+", " ", part)):
                lw = w.lower()
                if re.search(r"ae|oe|(?<!q)ue", lw) and lw not in OK_WORDS and not re.search(r"(eue|aue|äue)", lw):
                    sus.add(w)
    if sus:
        warnings.append(f"{name}: prüfe Umlaute: " + ", ".join(sorted(sus)))


def build(out_name=None, lint_only=False):
    problems, warnings, all_ids = [], [], {}
    shell = read(SRC / "_shell.html")
    daten = read(SRC / "daten.js")
    verif = json.loads(read(VERIF_FILE)) if VERIF_FILE.exists() else {}
    vunits, templates, tools = {}, [], []
    for f in unit_files():
        text = read(f)
        stem = f.stem
        vunits[stem] = uhash(text)
        if f.suffix == ".html":
            lint_html(f.name, text, problems, warnings, all_ids)
            tid = "tpl-" + stem.replace("_", "-", 1)
            templates.append(f'<template id="{tid}">\n{text}\n</template>')
        else:
            lint_js(f.name, text, problems, warnings)
            tools.append(f"<script>\n\"use strict\";\n(function(){{ try {{\n{text}\n}} catch (e) {{ window.ERRS.push(\"{f.name}: \" + e.message); }} }})();\n</script>")
    if lint_only:
        return problems, warnings, None
    stamp = datetime.datetime.now().strftime("%d.%m.%Y %H:%M")
    vjs = ("const VUNITS = " + json.dumps(vunits, ensure_ascii=False) + ";\n"
           + "const VERIF = " + json.dumps(verif, ensure_ascii=False) + ";\n"
           + "const BUILD = " + json.dumps(stamp) + ";")
    if out_name:
        asset, root = "../", "../../"
        out = HERE / "preview" / (out_name + ".html")
    else:
        asset, root = "website_data/", ""
        out = ROOT / "index.html"
    html = (shell.replace("@@ASSET@@", asset).replace("@@ROOT@@", root)
            .replace("/*@@VUNITS@@*/", vjs).replace("/*@@DATA@@*/", daten)
            .replace("<!--@@TEMPLATES@@-->", "\n".join(templates))
            .replace("<!--@@TOOLS@@-->", "\n".join(tools)))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8", newline="\n")
    return problems, warnings, out


def do_stamp(names, general):
    verif = json.loads(read(VERIF_FILE)) if VERIF_FILE.exists() else {}
    files = {f.stem: f for f in unit_files()}
    if names == ["all"]:
        names = list(files)
    today = datetime.date.today().isoformat()
    for n in names:
        if n not in files:
            print("unbekannte Einheit:", n)
            continue
        h = uhash(read(files[n]))
        e = verif.setdefault(n, {})
        e["v"], e["vd"] = h, today
        if general:
            e["g"], e["gd"] = h, today
        print(f"gestempelt: {n} = {h}" + (" (general)" if general else ""))
    VERIF_FILE.write_text(json.dumps(verif, ensure_ascii=False, indent=1), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out")
    ap.add_argument("--lint", action="store_true")
    ap.add_argument("--stamp")
    ap.add_argument("--general", action="store_true")
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    if a.stamp:
        do_stamp([s.strip() for s in a.stamp.split(",") if s.strip()], a.general)
        return 0
    problems, warnings, out = build(a.out, a.lint)
    if out:
        print("geschrieben:", out)
    for p in problems:
        print("FEHLER  ", p)
    if not a.quiet:
        for w in warnings:
            print("Warnung ", w)
    print(f"{len(problems)} Fehler, {len(warnings)} Warnungen")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
