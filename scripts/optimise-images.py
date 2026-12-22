"""Make the WebP sizes used by <Photo> from the JPEGs in public/editorial.

    python3 scripts/optimise-images.py

Workers has no Next.js image optimiser, so the sizes are made once and committed.
Needs Pillow (pip install pillow).
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public" / "editorial"
LARGE = {"venue": 1920}  # the full-bleed hero gets a wider file
SKIP = {"ballroom"}  # not used on the site

for jpg in sorted(p for p in ROOT.glob("*.jpg") if p.stem not in SKIP):
    name = jpg.stem
    with Image.open(jpg) as image:
        image = image.convert("RGB")
        for width in (800, LARGE.get(name, 1600)):
            height = round(image.height * width / image.width)
            out = ROOT / f"{name}-{width}.webp"
            image.resize((width, height), Image.LANCZOS).save(out, "WEBP", quality=74, method=6)
            print(f"{out.name}  {width}x{height}  {out.stat().st_size // 1024} KB")

# Open Graph card: 1200x630 crop of the hero photo.
with Image.open(ROOT / "venue.jpg") as image:
    image = image.convert("RGB")
    ratio = 1200 / 630
    w, h = image.size
    if w / h > ratio:
        nw = round(h * ratio)
        box = ((w - nw) // 2, 0, (w - nw) // 2 + nw, h)
    else:
        nh = round(w / ratio)
        box = (0, (h - nh) // 2, w, (h - nh) // 2 + nh)
    og = image.crop(box).resize((1200, 630), Image.LANCZOS)
    og.save(ROOT.parent / "og.jpg", "JPEG", quality=82, optimize=True, progressive=True)
    print("og.jpg 1200x630")
