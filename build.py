"""Plakt de onderdelen uit src/ samen tot een los HTML-bestand in dist/."""
import pathlib
root = pathlib.Path(__file__).parent
src = root / "src"
delen = ["core.js", "tools1.js", "tools2.js", "tools3.js", "bronnen.js", "form.js", "dossier.js", "start.js", "example.js"]
js = "\n".join((src / f).read_text(encoding="utf-8") for f in delen)
assert "</script" not in js.lower()
page = (src / "page.html").read_text(encoding="utf-8").replace("/*__SCRIPT__*/", js)
pdf = (root / "vendor/pdf.bundle.js").read_text(encoding="utf-8")
assert "</script" not in pdf.lower() and "<!--" not in pdf
page = page.replace("/*__PDF__*/", pdf)
uit = root / "dist/beleidskompas-werkbank.html"
uit.parent.mkdir(exist_ok=True)
uit.write_text(page, encoding="utf-8")
print(len(page), "tekens ->", uit.relative_to(root))
