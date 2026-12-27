# Barcode

A real Code 128 barcode of an address, drawn by the website’s own code.

```jsx
<Barcode text="legibility.io" letters className="barcode-hero" />
```

- Draw it only for an address the page is about: legibility.io at the top of Legibility’s own pages, or the address that was just checked.
- Use it once at the top of a page, across the full width.
- Keep it `ink` on `white`. A scanner may not read any other pair, and it cannot read light bars on dark.
- Keep the white margin of ten bars on each side. It is inside the drawing.
- Never crop it, cover it, tilt it or make it move. It may be wider or lower, because every bar changes together.
- Never draw it narrower than about 357 pixels on an ordinary screen. Write the address there instead.
- Scan it with a phone before you publish.
- `letters` writes the address under the bars. Leave it out where the address is already in words beside it.
