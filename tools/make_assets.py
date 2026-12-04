#!/usr/bin/env python3
"""Build transparent lab-adventure sprites in the official palette.

Tiles are 64×64. Mascot poses and water effects are larger transparent PNGs.
Replace any file with the same name, size class, and a transparent background.
"""

from pathlib import Path

import cairosvg
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
MASCOT = ROOT / "assets" / "mascot"
SPRITES = ROOT / "assets" / "sprites"
TILES = ROOT / "assets" / "tiles"
UI = ROOT / "assets" / "ui"

TEAL = "#0E9AA7"
BLUE = "#1565C0"
ORANGE = "#FF7A1A"
INK = "#163A45"
MINT = "#B8E8D4"
DROP = "#8FD8F7"
DROP_DARK = "#5EC4E8"


def write_svg(path: Path, svg: str, width: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    png = path.with_suffix(".png")
    cairosvg.svg2png(bytestring=svg.encode("utf-8"), write_to=str(png), output_width=width)
    crop_alpha(png)


def crop_alpha(path: Path, pad: int = 8) -> None:
    im = Image.open(path).convert("RGBA")
    bbox = im.getbbox()
    if not bbox:
        return
    l, t, r, b = bbox
    l = max(0, l - pad)
    t = max(0, t - pad)
    r = min(im.width, r + pad)
    b = min(im.height, b + pad)
    im.crop((l, t, r, b)).save(path)


def mascot(pose: str) -> str:
    worried = pose == "think"
    mouth = (
        '<path d="M174 268 Q200 256 226 268" fill="none" stroke="#163A45" stroke-width="6" stroke-linecap="round"/>'
        if worried
        else '<path d="M168 252 Q200 282 232 252" fill="none" stroke="#163A45" stroke-width="6" stroke-linecap="round"/>'
    )
    brows = ""
    if worried:
        brows = (
            '<path d="M146 156 L176 166" stroke="#163A45" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M254 156 L224 166" stroke="#163A45" stroke-width="6" stroke-linecap="round"/>'
        )
    arms = {
        "wave": """
          <path d="M148 286 C110 250 86 210 78 168" fill="none" stroke="#7ECFEE" stroke-width="28" stroke-linecap="round"/>
          <circle cx="74" cy="156" r="18" fill="#9ADFF6" stroke="#1565C0" stroke-width="4"/>
          <path d="M250 292 C300 310 324 348 332 378" fill="none" stroke="#7ECFEE" stroke-width="28" stroke-linecap="round"/>
          <circle cx="336" cy="390" r="16" fill="#9ADFF6" stroke="#1565C0" stroke-width="4"/>
        """,
        "point": """
          <path d="M150 300 C120 330 108 360 104 392" fill="none" stroke="#7ECFEE" stroke-width="28" stroke-linecap="round"/>
          <circle cx="102" cy="404" r="16" fill="#9ADFF6" stroke="#1565C0" stroke-width="4"/>
          <path d="M252 286 C310 280 350 274 378 270" fill="none" stroke="#7ECFEE" stroke-width="28" stroke-linecap="round"/>
          <circle cx="388" cy="268" r="16" fill="#9ADFF6" stroke="#1565C0" stroke-width="4"/>
          <path d="M400 268 L432 262" stroke="#7ECFEE" stroke-width="10" stroke-linecap="round"/>
        """,
        "cheer": """
          <path d="M150 280 C112 230 92 180 86 140" fill="none" stroke="#7ECFEE" stroke-width="28" stroke-linecap="round"/>
          <circle cx="82" cy="126" r="18" fill="#9ADFF6" stroke="#1565C0" stroke-width="4"/>
          <path d="M250 280 C292 230 320 180 332 138" fill="none" stroke="#7ECFEE" stroke-width="28" stroke-linecap="round"/>
          <circle cx="338" cy="124" r="18" fill="#9ADFF6" stroke="#1565C0" stroke-width="4"/>
        """,
        "think": """
          <path d="M158 368 C178 338 192 334 206 342" fill="none" stroke="#7ECFEE" stroke-width="26" stroke-linecap="round"/>
          <path d="M246 368 C226 338 212 334 204 342" fill="none" stroke="#7ECFEE" stroke-width="26" stroke-linecap="round"/>
          <circle cx="206" cy="338" r="16" fill="#9ADFF6" stroke="#1565C0" stroke-width="4"/>
        """,
    }[pose]
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="480" height="520" viewBox="0 0 480 520">
      <rect x="168" y="404" width="36" height="52" rx="16" fill="{DROP}" stroke="{BLUE}" stroke-width="5"/>
      <rect x="246" y="404" width="36" height="52" rx="16" fill="{DROP}" stroke="{BLUE}" stroke-width="5"/>
      <path d="M126 300 L112 408 Q112 436 146 436 L334 436 Q368 436 368 408 L354 300 Q240 338 126 300 Z" fill="#FFFFFF" stroke="#9BBCCC" stroke-width="5"/>
      <path d="M188 308 L240 348 L292 308" fill="none" stroke="#9BBCCC" stroke-width="5" stroke-linejoin="round"/>
      <rect x="156" y="360" width="52" height="40" rx="8" fill="#F4FBFE" stroke="#C5D7E2" stroke-width="3"/>
      <rect x="272" y="360" width="52" height="40" rx="8" fill="#F4FBFE" stroke="#C5D7E2" stroke-width="3"/>
      <rect x="286" y="368" width="22" height="22" rx="6" fill="{TEAL}"/>
      <path d="M297 382 C297 376 303 372 303 378 C303 384 297 388 297 382 Z" fill="#FFFFFF"/>
      <path d="M240 34 C240 34 348 150 348 230 C348 308 300 356 240 356 C180 356 132 308 132 230 C132 150 240 34 240 34 Z" fill="{DROP}" stroke="{BLUE}" stroke-width="6"/>
      <path d="M168 168 H312" stroke="{ORANGE}" stroke-width="8" stroke-linecap="round" opacity="0.95"/>
      <circle cx="188" cy="196" r="34" fill="#F3FCFF" stroke="{ORANGE}" stroke-width="8"/>
      <circle cx="292" cy="196" r="34" fill="#F3FCFF" stroke="{ORANGE}" stroke-width="8"/>
      <circle cx="188" cy="198" r="16" fill="{BLUE}"/>
      <circle cx="292" cy="198" r="16" fill="{BLUE}"/>
      <circle cx="188" cy="198" r="8" fill="{INK}"/>
      <circle cx="292" cy="198" r="8" fill="{INK}"/>
      <circle cx="182" cy="192" r="4" fill="#FFFFFF"/>
      <circle cx="286" cy="192" r="4" fill="#FFFFFF"/>
      {brows}
      {mouth}
      <ellipse cx="146" cy="262" rx="14" ry="8" fill="#FFB3C0" opacity="0.9"/>
      <ellipse cx="334" cy="262" rx="14" ry="8" fill="#FFB3C0" opacity="0.9"/>
      {arms}
    </svg>"""


def splash_svg() -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 360 240">
      <path d="M20 180 C70 120 90 150 120 90 C140 140 150 120 180 70 C210 130 230 100 260 60 C290 120 310 90 346 150 C300 150 40 160 20 180 Z" fill="{TEAL}"/>
      <path d="M40 188 C90 150 130 170 170 130 C200 168 240 150 286 124 C320 160 330 150 348 176 C300 196 70 204 40 188 Z" fill="#7FE0EF"/>
      <path d="M70 70 C78 40 92 48 96 74" fill="{DROP}" stroke="{BLUE}" stroke-width="4"/>
      <circle cx="48" cy="96" r="10" fill="#B8F1FA"/>
      <circle cx="250" cy="48" r="8" fill="#D9F8FF"/>
      <circle cx="300" cy="78" r="12" fill="#9AE7F5"/>
      <path d="M150 40 L162 8 L170 42" fill="#5ED4EA"/>
    </svg>"""


def pour_svg() -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="280" height="160" viewBox="0 0 280 160">
      <path d="M10 20 C80 20 90 90 150 96 C200 100 230 70 270 86" fill="none" stroke="#7FE0EF" stroke-width="28" stroke-linecap="round"/>
      <path d="M10 20 C80 20 90 90 150 96 C200 100 230 70 270 86" fill="none" stroke="{TEAL}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="268" cy="90" r="14" fill="#B8F1FA" stroke="{BLUE}" stroke-width="3"/>
    </svg>"""


def droplet_svg() -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
      <path d="M64 8 C64 8 108 52 108 80 C108 106 88 120 64 120 C40 120 20 106 20 80 C20 52 64 8 64 8 Z" fill="{DROP}" stroke="{BLUE}" stroke-width="6"/>
      <path d="M46 70 Q58 58 62 78" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
    </svg>"""


def star_image(size: int) -> Image.Image:
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx = cy = size / 2
    r_out = size * 0.46
    r_in = size * 0.2
    pts = []
    import math
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        r = r_out if i % 2 == 0 else r_in
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    d.polygon(pts, fill=(255, 122, 26, 255))
    return im


def make_tiles() -> None:
    TILES.mkdir(parents=True, exist_ok=True)

    floor = Image.new("RGBA", (64, 64), (232, 246, 252, 255))
    d = ImageDraw.Draw(floor)
    d.rectangle((0, 0, 63, 63), fill=(244, 251, 254, 255))
    d.rectangle((0, 0, 63, 63), outline=(197, 231, 238, 255))
    floor.save(TILES / "floor.png")

    wall = Image.new("RGBA", (64, 64), (14, 154, 167, 255))
    d = ImageDraw.Draw(wall)
    d.rectangle((0, 0, 63, 63), fill=(14, 154, 167, 255))
    d.rectangle((6, 6, 57, 18), fill=(120, 214, 222, 255))
    d.rectangle((6, 48, 57, 56), fill=(10, 110, 120, 255))
    wall.save(TILES / "wall.png")

    gate = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(gate)
    d.rounded_rectangle((6, 4, 58, 60), 8, fill=(255, 122, 26, 255))
    d.rounded_rectangle((14, 12, 50, 52), 6, fill=(22, 58, 69, 255))
    d.rectangle((28, 30, 36, 44), fill=(255, 209, 170, 255))
    d.ellipse((24, 22, 40, 36), outline=(255, 209, 170, 255), width=3)
    gate.save(TILES / "gate.png")

    opened = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(opened)
    d.rounded_rectangle((6, 4, 58, 60), 8, fill=(14, 154, 167, 255))
    d.rounded_rectangle((14, 12, 50, 52), 6, fill=(184, 232, 212, 255))
    opened.save(TILES / "gate-open.png")

    exit_im = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(exit_im)
    d.ellipse((6, 6, 58, 58), fill=(255, 122, 26, 255))
    d.ellipse((16, 16, 48, 48), fill=(255, 244, 232, 255))
    star_image(28).save("/tmp/star-bit.png")
    bit = star_image(30)
    exit_im.alpha_composite(bit, (17, 16))
    exit_im.save(TILES / "exit.png")

    star_image(64).save(TILES / "star.png")

    drop = Image.open(SPRITES / "droplet.png").convert("RGBA").resize((64, 64), Image.Resampling.LANCZOS)
    drop.save(TILES / "droplet.png")


def make_ui() -> None:
    UI.mkdir(parents=True, exist_ok=True)
    icons = {
        "home": """<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <path d="M10 30 L32 12 L54 30 V52 H40 V38 H24 V52 H10 Z" fill="none" stroke="#0E9AA7" stroke-width="4" stroke-linejoin="round"/>
        </svg>""",
        "book": """<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <path d="M12 14 H32 V52 H16 Q12 52 12 46 Z" fill="none" stroke="#0E9AA7" stroke-width="4"/>
          <path d="M52 14 H32 V52 H48 Q52 52 52 46 Z" fill="none" stroke="#0E9AA7" stroke-width="4"/>
        </svg>""",
        "help": """<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="20" fill="none" stroke="#0E9AA7" stroke-width="4"/>
          <path d="M26 26 Q26 18 34 18 Q44 18 42 28 Q40 34 32 36 V40" fill="none" stroke="#0E9AA7" stroke-width="4" stroke-linecap="round"/>
          <circle cx="32" cy="46" r="3" fill="#0E9AA7"/>
        </svg>""",
        "compass": """<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="22" fill="none" stroke="#0E9AA7" stroke-width="4"/>
          <path d="M32 14 L38 32 L32 50 L26 32 Z" fill="#FF7A1A"/>
        </svg>""",
    }
    for name, svg in icons.items():
        cairosvg.svg2png(bytestring=svg.encode("utf-8"), write_to=str(UI / f"{name}.png"), output_width=64, output_height=64)


def main() -> None:
    for pose in ("wave", "point", "cheer", "think"):
        write_svg(MASCOT / f"{pose}.svg", mascot(pose), 520)
    write_svg(SPRITES / "splash.svg", splash_svg(), 360)
    write_svg(SPRITES / "pour.svg", pour_svg(), 280)
    write_svg(SPRITES / "droplet.svg", droplet_svg(), 128)
    make_tiles()
    make_ui()
    # Remove intermediate svg files; the site ships PNG only.
    for folder in (MASCOT, SPRITES):
        for svg in folder.glob("*.svg"):
            svg.unlink()
    print("assets ready")


if __name__ == "__main__":
    main()
