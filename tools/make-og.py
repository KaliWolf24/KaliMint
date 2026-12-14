#!/usr/bin/env python3
"""Draw the KaliMint social image and home-screen icons."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets"
OUT.mkdir(exist_ok=True)

BG = (7, 17, 15, 255)
MINT = (94, 242, 197, 255)
INK = (231, 246, 241, 255)
MUTED = (169, 192, 184, 255)


def font(size, bold=False, mono=False):
    if mono:
        names = [
            "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        ]
    elif bold:
        names = [
            "/usr/share/fonts/truetype/macos/Inter-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ]
    else:
        names = [
            "/usr/share/fonts/truetype/macos/Inter-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ]
    for name in names:
        path = Path(name)
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def icon(size):
    image = Image.new("RGBA", (size, size), BG)
    draw = ImageDraw.Draw(image)
    pad = max(2, size // 16)
    radius = size // 5
    draw.rounded_rectangle((pad, pad, size - pad, size - pad), radius=radius, outline=MINT, width=max(2, size // 28))
    glyph = font(int(size * 0.52), bold=True)
    text = "K"
    box = draw.textbbox((0, 0), text, font=glyph)
    tw, th = box[2] - box[0], box[3] - box[1]
    draw.text(((size - tw) / 2 - box[0], (size - th) / 2 - box[1] - size * 0.02), text, font=glyph, fill=MINT)
    return image


def og():
    image = Image.new("RGBA", (1200, 630), BG)
    draw = ImageDraw.Draw(image)
    for x in range(0, 1200, 56):
        draw.line((x, 0, x, 630), fill=(94, 242, 197, 18))
    for y in range(0, 630, 56):
        draw.line((0, y, 1200, y), fill=(94, 242, 197, 18))
    draw.rectangle((0, 0, 18, 630), fill=MINT)
    mark = icon(168)
    image.alpha_composite(mark, (78, 150))
    title = font(92, bold=True)
    draw.text((290, 168), "Kali", font=title, fill=INK)
    kali_box = draw.textbbox((290, 168), "Kali", font=title)
    draw.text((kali_box[2] - 4, 168), "Mint", font=title, fill=MINT)
    sub = font(36)
    draw.text((290, 290), "Crypto tools and custom work", font=sub, fill=MUTED)
    who = font(28)
    draw.text((290, 350), "Katie Schley", font=who, fill=INK)
    mono = font(24, mono=True)
    draw.text((78, 540), "kaliwolf24.github.io/KaliMint", font=mono, fill=MINT)
    image.convert("RGB").save(OUT / "og.png", "PNG", optimize=True)


icon(32).convert("RGB").save(ROOT / "favicon.ico", format="ICO", sizes=[(32, 32)])
icon(180).convert("RGB").save(OUT / "apple-touch.png", "PNG", optimize=True)
icon(192).convert("RGB").save(OUT / "icon-192.png", "PNG", optimize=True)
icon(512).convert("RGB").save(OUT / "icon-512.png", "PNG", optimize=True)
og()
print("images written")
