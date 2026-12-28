# Band

A strip of `white`, `ink` or `gold` that runs the full width of the page.

```jsx
<Band><Headline>What the reader saw</Headline></Band>
<Band ground="ink"><Figure value="0.7" title="How the reading is judged." /></Band>
<Band ground="gold"><Headline>Product API plans.</Headline></Band>
```

- Build every page as a stack of bands with no space between them. The content keeps `page-margin` on both sides and stops at `page-width`. The colour does not stop.
- White to read, ink to prove something, gold to ask or to give a price.
- Two white bands in a row are parted by a 3 pixel line. Pass `ruled` to the second one.
- Never use a gradient, a tint or a picture as the ground.
