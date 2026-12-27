# OfferStrip

A strip across the very top of a page. On most days it is one dark line about shipping. While an offer runs it is burgundy, with the offer under that line.

```jsx
<OfferStrip top="Free US shipping on every order." />
<OfferStrip top="Free US shipping on every order." deal={offer.terms} />
```

- One strip on a page, above the header, across the whole width.
- Leave `deal` out when no offer is running, and the strip turns dark by itself.
- `deal` is the terms of an offer that is really running, taken from the shop that day.
- It stands still. It never scrolls, blinks or counts down.
- On a phone the words turn onto a second line, and nothing is cut.
