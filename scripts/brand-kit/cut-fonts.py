#!/usr/bin/env python3
"""Cuts a fixed weight out of a variable font, so that Office and other desktop programs can use it.

    python3 scripts/brand-kit/cut-fonts.py <variable.ttf> "<Family>" <weight> <out folder> [opsz=14]

The letters are not changed. The file is named so that a program lists it under its own family. Keep the result in
brand-kits/files/<brand>/ beside the font's licence, and put the sha256 this prints in the recipe, with the address and
the sha256 of the variable font it came from. Needs fontTools. Made with 4.x, whose version can change a byte or two.
"""
import hashlib
import pathlib
import sys

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

NAMES = {300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black"}


def cut(source, family, weight, folder, axes):
    font = instancer.instantiateVariableFont(TTFont(source, recalcTimestamp=False), {"wght": weight, **axes})
    style, table = NAMES[weight], font["name"]
    basic = style in ("Regular", "Bold")  # the only two weights an old program can hold in one family
    for i in (16, 17, 21, 22, 25):
        table.removeNames(nameID=i)

    def name(i, value):
        table.removeNames(nameID=i)
        table.setName(value, i, 3, 1, 0x409)

    name(1, family if basic else f"{family} {style}")
    name(2, style if basic else "Regular")
    name(4, f"{family} {style}")
    name(6, f"{family.replace(' ', '')}-{style}")
    if not basic:
        name(16, family)
        name(17, style)
    font["OS/2"].usWeightClass = weight
    flags = font["OS/2"].fsSelection & ~(0x20 | 0x40 | 1)
    font["OS/2"].fsSelection = flags | (0x20 if style == "Bold" else 0x40)
    font["head"].macStyle = 1 if style == "Bold" else 0
    if "STAT" in font:
        del font["STAT"]
    out = pathlib.Path(folder) / f"{family.replace(' ', '')}-{style}.ttf"
    font.save(out)
    print(out, hashlib.sha256(out.read_bytes()).hexdigest())


if __name__ == "__main__":
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    source, family, weight, folder, *rest = sys.argv[1:]
    cut(source, family, int(weight), folder, {k: float(v) for k, v in (a.split("=") for a in rest)})
