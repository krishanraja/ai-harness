# Reading

The reading of one day, hanging from the scale at its own value.

```jsx
<Reading data={data} onRefresh={refresh} />
```

- The preview is the reading published on 27 December 2026: 47, in a band from 42 to 51.
- The big number stands under its own place on the ruler. A reading of 47 hangs under 47. Near either end it moves in just enough to stay on the sheet, and the pointer keeps the true place.
- The bar under it is the band, with both limits written. The band shows how much the reading depends on which sources voted. It is not a forecast.
- Each tick below is one voting input at its own value.
- On the left are the level with its shape, the band in words, the change over 30 days, the data coverage and the date.
- Give it `data` in the shape the site publishes. Never pass a number Pulse did not publish.
- Use it once on a page, with the `CitationBand` directly under it.
- When there is no reading, show an empty `Scale` and say so in words. Never show 0.
