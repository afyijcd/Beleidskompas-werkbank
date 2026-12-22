"""Plakt de onderdelen uit src/ samen tot een los HTML-bestand in dist/.

De nieuwste versie staat altijd in dist/beleidskompas-werkbank.html.
Is die anders dan de nieuwe build, dan gaat de vorige versie eerst naar
dist/archief/ met datum en tijd in de naam. Het archief houdt de laatste 10.
"""
import pathlib, shutil, datetime
root = pathlib.Path(__file__).parent
src = root / "src"
delen = ["core.js", "tools1.js", "tools2.js", "tools3.js", "bronnen.js", "form.js", "tools4.js", "dossier.js", "feedback.js", "start.js", "autosave.js", "inlezen.js", "example.js"]
js = "\n".join((src / f).read_text(encoding="utf-8") for f in delen)
assert "</script" not in js.lower()
page = (src / "page.html").read_text(encoding="utf-8").replace("/*__SCRIPT__*/", js)
pdf = (root / "vendor/pdf.bundle.js").read_text(encoding="utf-8")
assert "</script" not in pdf.lower() and "<!--" not in pdf
page = page.replace("/*__PDF__*/", pdf)
page = page.replace("__VERSIE__", datetime.date.today().isoformat())
uit = root / "dist/beleidskompas-werkbank.html"
archief = uit.parent / "archief"
BEWAAR = 10
uit.parent.mkdir(exist_ok=True)
if uit.exists() and uit.read_text(encoding="utf-8") != page:
    archief.mkdir(exist_ok=True)
    stempel = datetime.datetime.now().strftime("%Y-%m-%d %H.%M.%S")
    oud = archief / f"beleidskompas-werkbank {stempel}.html"
    shutil.move(uit, oud)
    print("vorige versie ->", oud.relative_to(root))
    for weg in sorted(archief.glob("beleidskompas-werkbank *.html"))[:-BEWAAR]:
        weg.unlink()
uit.write_text(page, encoding="utf-8")
print(len(page), "tekens ->", uit.relative_to(root))
# de uploadpakketten van de skill bevatten code uit deze build
import subprocess, sys
if shutil.which("node"):
    subprocess.run([sys.executable, str(root / "agent/maak_pakket.py")], check=True)
else:
    print("let op: geen Node, dus dist/skill/ is niet bijgewerkt")
