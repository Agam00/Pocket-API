"""Draws the Pocket API icon set: a white "< >" (code) mark with an orange "/" accent.

Everything is drawn with shapes (no fonts), at 4x size and scaled down for smooth edges.
Usage (needs Pillow: pip install Pillow):
    python scripts/make_icons.py <output-dir>
Then copy the PNGs you want into assets/images/ (preview.png is only for checking).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

BLUE = (32, 138, 239, 255)  # colors.primary #208AEF
WHITE = (255, 255, 255, 255)
ORANGE = (247, 144, 9, 255)  # POST orange, used as an accent
SS = 4  # supersampling factor


def stroke(draw, points, width, color):
    """Polyline with round caps and joints. Each segment is an exact rectangle (polygon):
    Pillow's draw.line makes diagonal lines thinner than asked, so caps would bulge."""
    import math
    r = width / 2
    for (x1, y1), (x2, y2) in zip(points, points[1:]):
        length = math.hypot(x2 - x1, y2 - y1)
        nx, ny = -(y2 - y1) / length * r, (x2 - x1) / length * r  # unit normal * half width
        draw.polygon([(x1 + nx, y1 + ny), (x2 + nx, y2 + ny), (x2 - nx, y2 - ny), (x1 - nx, y1 - ny)], fill=color)
    for x, y in points:
        draw.ellipse([x - r, y - r, x + r, y + r], fill=color)


def draw_mark(draw, cx, cy, w, color, accent):
    """The "< / >" mark, w = total width of the mark."""
    sw = w * 0.11  # stroke width
    h = w * 0.62  # height of the chevrons
    # "<"
    stroke(draw, [(cx - w * 0.22, cy - h / 2), (cx - w * 0.5 + sw / 2, cy), (cx - w * 0.22, cy + h / 2)], sw, color)
    # ">"
    stroke(draw, [(cx + w * 0.22, cy - h / 2), (cx + w * 0.5 - sw / 2, cy), (cx + w * 0.22, cy + h / 2)], sw, color)
    # "/" in the accent color (or the main color for one-color icons)
    stroke(draw, [(cx + w * 0.075, cy - h * 0.5), (cx - w * 0.075, cy + h * 0.5)], sw, accent or color)


def render(size, mark_width, background=None, color=WHITE, accent=ORANGE):
    big = size * SS
    img = Image.new('RGBA', (big, big), background or (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw_mark(draw, big / 2, big / 2, mark_width * SS, color, accent)
    return img.resize((size, size), Image.LANCZOS)


def main(out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    # App icon: full square, no transparency (the OS rounds the corners).
    render(1024, 620, BLUE).convert('RGB').save(out / 'icon.png')
    # Android adaptive icon: the foreground must fit the central "safe zone" (~66%), on transparent.
    render(1024, 520).save(out / 'android-icon-foreground.png')
    # Monochrome (Android 13 themed icons): one color only, the system tints it.
    render(1024, 520, color=WHITE, accent=WHITE).save(out / 'android-icon-monochrome.png')
    # Splash: transparent mark, shown on the blue splash background.
    render(1024, 900).save(out / 'splash-icon.png')
    # Web favicon
    render(48, 30, BLUE).convert('RGB').save(out / 'favicon.png')
    # Preview of how a launcher crops the adaptive icon into a circle (for review only).
    fg = render(1024, 520)
    bg = Image.new('RGBA', (1024, 1024), BLUE)
    bg.alpha_composite(fg)
    mask = Image.new('L', (1024, 1024), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, 1023, 1023], fill=255)
    circle = Image.new('RGBA', (1024, 1024), (245, 245, 245, 255))
    circle.paste(bg, (0, 0), mask)
    preview = Image.new('RGBA', (2048 + 96, 1024 + 64), (245, 245, 245, 255))
    preview.paste(render(1024, 620, BLUE), (32, 32))
    preview.paste(circle, (1024 + 64, 32))
    preview.convert('RGB').resize((1072, 544), Image.LANCZOS).save(out / 'preview.png')


if __name__ == '__main__':
    main(sys.argv[1])
