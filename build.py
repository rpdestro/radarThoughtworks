"""Prepara os arquivos estáticos do RadarTech para publicação."""
from pathlib import Path
from shutil import copy2

root = Path(__file__).resolve().parent
output = root / "dist"
output.mkdir(exist_ok=True)
for name in (
    "index.html", "app.js", "assunto.html", "assunto.js", "fichas.js", "style.css",
    "hero.webp", "logo.svg", "favicon.svg", "radar.json", "relatorio.md",
):
    copy2(root / "web" / name, output / name)
