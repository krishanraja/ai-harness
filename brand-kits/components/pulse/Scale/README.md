# Scale

A numbered ruler from 0 to 100, with a printed sheet under it that every figure is read against.

```jsx
<Scale zones names={false} lines="edges" />
<Scale title="Weights for this reading" band={{ low: 42, high: 51 }} reading={47}>
  <Row name="Adzuna US jobs" value={40.3} />
</Scale>
```

- Everything Pulse measures stands on this scale: a reading, a vote, a pillar, a day, a role.
- The five levels are Contracting, under 30. Cooling, 30 to 44. Stable, 45 to 59. Growing, 60 to 74. Surging, 75 and over.
- `zones` writes the level names over the ruler. Use it with `names={false}`, so the names have the whole width. For the reading itself, use `Reading`.
- `band` shades a band down the sheet, and `reading` draws a full-height line at the reading. `average` draws a broken line, and writes “Average” and the figure under it. In a role row, a short line is the earlier week.
- With nothing on it the scale means no reading. It never means a low one.
- Never start the scale anywhere but 0, stretch it, or give one row a scale of its own.
