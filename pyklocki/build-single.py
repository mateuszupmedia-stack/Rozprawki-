#!/usr/bin/env python3
"""
Buduje jeden samodzielny plik PYBlocks.html (wszystkie skrypty, style
i grafiki w środku). Plik można otworzyć dwuklikiem, wysłać mailem
lub wrzucić na dysk – działa bez internetu.

Uruchomienie (w folderze pyklocki):
    python3 build-single.py
"""
import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "PYBlocks.html"
MEDIA = ROOT / "vendor" / "media"


def data_uri(name: str) -> str:
    """Zamienia plik z vendor/media na adres data: (osadzony w pliku)."""
    raw = (MEDIA / name).read_bytes()
    mime = {"svg": "image/svg+xml", "cur": "image/x-icon", "png": "image/png", "gif": "image/gif"}[name.rsplit(".", 1)[1]]
    return f"data:{mime};base64,{base64.b64encode(raw).decode()}"


def patch_blockly(js: str) -> str:
    """Blockly wczytuje ikony z folderu media – podmieniamy je na osadzone dane."""
    # adresy w CSS: <<<PATH>>>/plik
    js = re.sub(r"<<<PATH>>>/([\w.-]+\.(?:svg|cur|png))", lambda m: data_uri(m.group(1)), js)
    # ikony doklejane do ścieżki media w kodzie JS
    for name in ("foldout-icon.svg", "delete-icon.svg", "resize-handle.svg"):
        js = re.sub(r"\$\{[\w.]+pathToMedia\}" + re.escape(name), data_uri(name), js)
    js = js.replace('url:"sprites.svg"', 'url:"' + data_uri("sprites.svg") + '"')
    js = re.sub(r"[\w.]+\.options\.pathToMedia\+Hp\.url", "Hp.url", js)
    return js


def inline_script(path: str) -> str:
    js = (ROOT / path).read_text(encoding="utf-8")
    if path.endswith("blockly_compressed.js"):
        js = patch_blockly(js)
    js = js.replace("</script", "<\\/script")  # nie zamykać znacznika <script> przedwcześnie
    return f"<script>/* {path} */\n{js}\n</script>"


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")
    # logo i ikona karty – osadzone w pliku
    html = re.sub(r'(src|href)="(img/[\w.-]+\.png)"', lambda m: f'{m.group(1)}="data:image/png;base64,{base64.b64encode((ROOT / m.group(2)).read_bytes()).decode()}"', html)
    html = re.sub(r'<script src="([^"]+)"></script>', lambda m: inline_script(m.group(1)), html)
    OUT.write_text(html, encoding="utf-8")
    print(f"Zapisano {OUT.name} ({OUT.stat().st_size / 1024 / 1024:.1f} MB)")


if __name__ == "__main__":
    main()
