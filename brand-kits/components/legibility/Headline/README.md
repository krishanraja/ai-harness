# Headline

One headline voice at four sizes: Encode Sans at 125% width, weight 850.

```jsx
<Headline size="opening">See what a crawler can read on your homepage.</Headline>
<Headline>Product API plans.</Headline>
<Headline size="section">What to do next</Headline>
<Headline size="small">What a match tells you</Headline>
```

- `opening` is for the first line of a page, once. `band` is the default, for the line at the top of any band. `section` and `small` are for headings inside it.
- Write a sentence or a plain name, in sentence case. A line that is a full sentence ends with a full stop.
- Let one headline on a screen be much larger than everything else.
- On an `ink` band use `band` in `white`, 84 pixels in a wide window. Beside a giant figure the site sets the heading at 44.8 pixels, and 35.2 on a phone. `section` is the nearest size, 44 and 29.
- It keeps the space under it that the site does, `headline-space`: 24 pixels, and 16 on a phone. A larger headline keeps a third of its own size. Your own margin wins over it.
- Keep it in `ink`, or in `white` on `ink`. Never put half of it in italics or in a second colour.
- Never put a small label above it.
- In a design tool, use Encode Sans Expanded ExtraBold. The website’s own font file holds both widths.
