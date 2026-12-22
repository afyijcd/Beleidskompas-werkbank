"""Maakt de uploadbare pakketten van de skill in dist/skill/, uit de laatste build. Node nodig.

- beleidskompas-agent.zip        SKILL.md in de hoofdmap (Microsoft 365 Copilot, Gemini)
- beleidskompas-agent-map.zip    alles in één map (ChatGPT, Claude)
- beleidskompas-agent-opdracht.md  één tekstbestand voor tools zonder skills
"""
import pathlib, re, subprocess, zipfile
root = pathlib.Path(__file__).resolve().parent.parent
skill = (root / '.claude/skills/beleidskompas-agent/SKILL.md').read_text(encoding='utf-8')
html = (root / 'dist/beleidskompas-werkbank.html').read_text(encoding='utf-8')
code = next(s for s in re.findall(r'<script[^>]*>([\s\S]*?)</script>', html) if 'const TOOLS = {}' in s)
mjs = (root / 'agent/maak_dossier.mjs').read_text(encoding='utf-8')
# gewone .js, want niet elke tool accepteert .mjs
js = re.sub(r"^import (\{[^}]+\}|\w+) from '([^']+)';", r"const \1 = require('\2');", mjs, flags=re.M)
js = js.replace("path.dirname(fileURLToPath(import.meta.url))", "__dirname").replace("maak_dossier.mjs", "maak_dossier.js").replace("node agent/", "node scripts/")
assert 'import.meta' not in js and not re.search(r'^import ', js, re.M)
keuzes = subprocess.run(['node', str(root / 'agent/maak_dossier.mjs'), '--keuzes'], capture_output=True, text=True, check=True).stdout
assert len(skill) < 20000, 'Copilot staat minder dan 20.000 tekens toe'
files = {'SKILL.md': skill, 'scripts/maak_dossier.js': js, 'scripts/werkbank.js': code,
         'scripts/maak_werkbestand.py': (root / 'agent/maak_werkbestand.py').read_text(encoding='utf-8'),
         'references/keuzes.json': keuzes, 'references/voorbeeld-invulling.json': (root / 'agent/voorbeeld/invulling.json').read_text(encoding='utf-8')}
uit = root / 'dist/skill'; uit.mkdir(parents=True, exist_ok=True)
for naam, prefix in (('beleidskompas-agent.zip', ''), ('beleidskompas-agent-map.zip', 'beleidskompas-agent/')):
    with zipfile.ZipFile(uit / naam, 'w', zipfile.ZIP_DEFLATED) as z:
        for pad, tekst in files.items():
            z.writestr(zipfile.ZipInfo(prefix + pad, (2026, 1, 1, 0, 0, 0)), tekst.encode(), zipfile.ZIP_DEFLATED)
body = skill.split('---\n', 2)[2].strip()
(uit / 'beleidskompas-agent-opdracht.md').write_text(
    'Voer onderstaande opdracht uit voor de stukken die ik upload. De mappen `scripts` en `references` heb je hier niet: volg "Zonder bouwprogramma" en gebruik de keuzelijst onderaan dit bestand.\n\n'
    + body + '\n\n## Keuzelijst (keuzes.json)\n\n```json\n' + keuzes.strip() + '\n```\n', encoding='utf-8')
print('pakketten ->', ', '.join(f'{p.name} ({p.stat().st_size // 1024} kB)' for p in sorted(uit.iterdir())))
