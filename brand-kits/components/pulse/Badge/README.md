# Badge

The reading as a small badge that another site can carry. It links back to Pulse.

```html
<script src="https://pulse.fractionl.ai/embed.js" async></script>
<div data-fwi-badge></div>
<div data-fwi-badge="card"></div>
```

- On a real page, use the first line once, then the second or the third where the badge should stand. The badge then fetches the latest reading by itself.
- The preview shows 47, the reading of 27 December 2026. `<Badge reading={47} />` is only for drawing one in a mock-up.
- `data-fwi-badge="card"` is the larger one, with the name of the index in it.
- It wears the type of the page it stands on. The `paper` ground, the 2 pixel `ink` edge and the shape of the level stay the same.
- When there is no reading it writes two dashes.
- Do not redraw it, change its colours or take the link out.
