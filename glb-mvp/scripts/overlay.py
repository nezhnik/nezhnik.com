from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "images"
OUT = ROOT / "images" / "overlay"

VIEWS = ["s0", "s1", "s2", "s3", "s4"]

ZONES = {
    "hood": {"color": (255, 196, 72), "grid": (4, 3), "views": {"s0": (30, 42, 22, 12), "s1": (34, 40, 32, 14), "s2": (46, 42, 22, 12)}},
    "fender-l": {"color": (120, 200, 255), "grid": (2, 2), "views": {"s0": (32, 54, 10, 12)}},
    "door-fl": {"color": (90, 230, 160), "grid": (4, 2), "views": {"s0": (42, 48, 14, 16)}},
    "door-rl": {"color": (90, 200, 140), "grid": (4, 2), "views": {"s0": (56, 48, 12, 14)}},
    "quarter-l": {"color": (160, 180, 255), "grid": (2, 2), "views": {"s0": (68, 50, 10, 12)}},
    "fender-r": {"color": (120, 200, 255), "grid": (2, 2), "views": {"s2": (56, 54, 10, 12), "s3": (58, 52, 10, 14), "s4": (60, 50, 10, 14)}},
    "door-fr": {"color": (90, 230, 160), "grid": (4, 2), "views": {"s2": (44, 48, 14, 16), "s3": (46, 46, 14, 16), "s4": (48, 46, 14, 16)}},
    "door-rr": {"color": (90, 200, 140), "grid": (4, 2), "views": {"s2": (32, 48, 12, 14), "s3": (34, 46, 12, 16), "s4": (36, 46, 12, 16)}},
    "quarter-r": {"color": (160, 180, 255), "grid": (2, 2), "views": {"s3": (24, 48, 10, 14), "s4": (26, 46, 10, 14)}},
    "rear": {"color": (255, 140, 160), "grid": (4, 3), "views": {"s4": (18, 42, 16, 18)}},
    "roof": {"color": (220, 180, 255), "grid": (4, 2), "views": {"s0": (42, 36, 20, 7), "s2": (38, 36, 20, 7), "s3": (38, 34, 20, 7), "s4": (38, 34, 20, 7)}},
}


def main():
    OUT.mkdir(exist_ok=True)
    total = 0
    for name, zone in ZONES.items():
        cols, rows = zone["grid"]
        total += cols * rows
    print("cells", total)

    for view in VIEWS:
        im = Image.open(IMG / f"{view}.jpg").convert("RGBA")
        w, h = im.size
        overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        for name, zone in ZONES.items():
            box = zone["views"].get(view)
            if not box:
                continue
            x, y, bw, bh = box
            x1, y1 = w * x / 100, h * y / 100
            x2, y2 = x1 + w * bw / 100, y1 + h * bh / 100
            color = zone["color"] + (70,)
            draw.rectangle([x1, y1, x2, y2], fill=color, outline=zone["color"] + (220,), width=3)
            cols, rows = zone["grid"]
            for r in range(rows):
                for c in range(cols):
                    cx1 = x1 + (x2 - x1) * c / cols
                    cy1 = y1 + (y2 - y1) * r / rows
                    cx2 = x1 + (x2 - x1) * (c + 1) / cols
                    cy2 = y1 + (y2 - y1) * (r + 1) / rows
                    draw.rectangle([cx1 + 2, cy1 + 2, cx2 - 2, cy2 - 2], outline=(255, 255, 255, 180), width=1)
            draw.text((x1 + 6, y1 + 4), name, fill=(255, 255, 255, 255))
        out = Image.alpha_composite(im, overlay).convert("RGB")
        out.save(OUT / f"{view}.jpg", quality=70)
        print("wrote", view)


if __name__ == "__main__":
    main()
