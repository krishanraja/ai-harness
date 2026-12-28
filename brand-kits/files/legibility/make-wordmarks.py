"""Draws the large wordmark and lockup files in this folder from Legibility's own master.

python3 make-wordmarks.py <legibility-wordmark-new.png.png>    the master, 1715 by 496, from src/assets in krishanraja/legibility

The letters are the master's own alpha channel, filled with one colour and never resized: the way the site's script,
scripts/build-brand-assets.ts, makes its black wordmark. The lockup sets the mark (src/components/site/Mark.tsx) beside
them as the site's footer does: mark 92 tall, gap 18, wordmark 304 wide.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).parent
master = Image.open(sys.argv[1]).convert("RGBA")
assert master.size == (1715, 496), master.size
letters = master.getchannel("A")
scale = letters.width / 304
SS = 8
unit = 92 * scale / 56
mark = Image.new("L", (round(34 * unit * SS), round(56 * unit * SS)))
for x, y, w, h in [(3, 14, 6, 32), (14, 0, 6, 46), (25, 8, 6, 38), (0, 50, 34, 6)]:
    # A bar begins and ends on a whole pixel of the finished file, so its edges are sharp.
    l, t, r, b = [round(v * unit) * SS for v in (x, y, x + w, y + h)]
    ImageDraw.Draw(mark).rectangle([l, t, r - 1, b - 1], fill=255)
mark = mark.resize((round(34 * unit), round(56 * unit)), Image.BOX)
gap = round(18 * scale)
lockup = Image.new("L", (mark.width + gap + letters.width, max(mark.height, letters.height)))
lockup.paste(mark, (0, (lockup.height - mark.height) // 2))
lockup.paste(letters, (mark.width + gap, (lockup.height - letters.height) // 2))
for name, shape in (("wordmark", letters), ("lockup", lockup)):
    for ink, rgb in (("ink", (11, 11, 11)), ("black", (0, 0, 0)), ("white", (255, 255, 255))):
        out = Image.new("RGBA", shape.size, rgb + (0,))
        out.putalpha(shape)
        out.save(HERE / f"{name}-{ink}-{shape.width}w.png", optimize=True)
        print(name, ink, out.size)
