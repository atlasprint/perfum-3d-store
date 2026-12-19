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
    # Check the actual submit target, including the separate cart footer.
    def connected(markup):
        for attrs, body in re.findall(r"<form\b([^>]*)>(.*?)</form>", markup, re.S):
            if "routes.cart_url" not in attrs or 'method="post"' not in attrs:
                continue
            if not re.search(r'<input\b[^>]*name="updates\[\]"', body):
                continue
            form_id = re.search(r'\bid="([^"]+)"', attrs)
            for button in re.findall(r'<button\b[^>]*>', markup, re.S):
                if 'name="checkout"' not in button or 'type="submit"' not in button:
                    continue
                target = re.search(r'\sform="([^"]*)"', button)
                if target:
                    if form_id and target[1] == form_id[1]:
                        return True
                elif button in body:
                    return True
        return False

    assert connected(cart), "Checkout must submit the cart containing line quantities"
    assert not connected(cart.replace('name="checkout"', 'name="update"'))
    assert not connected(cart.replace('name="updates[]"', 'name="unused"'))
    print("PASS cart submit target and quantity controls")

digest = sha256(archive.read_bytes()).hexdigest()
Path("theme-preview.sha256").write_text(f"{digest}  {archive.name}\n")
print(f"Validated {len(names)} theme files and the cart form. SHA256 {digest}")
