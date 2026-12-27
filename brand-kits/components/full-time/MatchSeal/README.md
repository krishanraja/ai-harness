# MatchSeal

A score in a dark disc, with a ring woven from the two clubs’ colours.

```jsx
<MatchSeal match={{ home: "Tottenham", away: "Coventry", score: [3, 1] }} size={240} />
```

- This is the website’s own component. The clubs, the score and `seed` decide the ring, so no two matches look the same.
- Keep the disc a circle. Apart from the seal and the ball in the logo, every shape here has square corners.
- Use it alone when there is no room for a `SplitBoard`. Keep it at least 96 pixels wide, so the weave stays clear.
- Never put a badge, a face or the logo inside it.
