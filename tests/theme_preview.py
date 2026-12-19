"""Validate the storefront archive without connecting to Shopify."""
from hashlib import sha256
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(".")
folders = {"assets", "config", "layout", "locales", "sections", "snippets", "templates", "blocks"}
paths = sorted(p for d in folders for p in (root / d).rglob("*") if p.is_file())
archive = Path("theme-preview.zip")
with ZipFile(archive, "w", compression=ZIP_DEFLATED) as out:
    for p in paths:
        name = p.relative_to(root)
        if p.is_symlink() or any(part.startswith(".") for part in name.parts):
            raise ValueError(f"Review unexpected theme file {name}")
        out.write(p, name.as_posix())

with ZipFile(archive) as preview:
    assert preview.testzip() is None
    names = set(preview.namelist())
    def read(name):
        return preview.read(name).decode("utf-8-sig")

    layout = read("layout/theme.liquid")
    assert "content_for_header" in layout and "content_for_layout" in layout
    for name in ("index", "product", "cart"):
        assert any(f"templates/{name}.{ext}" in names for ext in ("json", "liquid")), name
    for name in sorted(names):
        if not name.startswith(("config/", "templates/")) or not name.endswith(".json"):
            continue
        obj = json.loads(re.sub(r"^\s*/\*.*?\*/", "", read(name), count=1, flags=re.S))
        if name.startswith("templates/"):
            for section in obj.get("sections", {}).values():
                kind = section["type"]
                assert f"sections/{kind}.liquid" in names, (name, kind)
    cart = "\n".join(read(p) for p in ["templates/cart.liquid"])
    forms = re.findall(r"<form\b[^>]*>", cart, re.S)
    assert any("routes.cart_url" in form and 'method="post"' in form for form in forms)
    assert re.search(r'<button\b[^>]*name="checkout"', cart, re.S)

digest = sha256(archive.read_bytes()).hexdigest()
Path("theme-preview.sha256").write_text(f"{digest}  {archive.name}\n")
print(f"Validated {len(names)} theme files and the cart form. SHA256 {digest}")
