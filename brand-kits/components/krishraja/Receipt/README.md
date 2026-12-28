# Receipt

A figure, a row of bars that counts it, and the sentence that proves it.

```jsx
<Receipt figure="$9M → $61M" units={[9, 61]} title="Revenue Growth" context="Broadcaster Digital Transformation">
  Took digital revenue up 7x in three years, triple-digit growth in two of them.
</Receipt>
```

- Use it only on `ink`, inside an `InkSection`.
- Draw one bar for each unit: 9 bars, then 61. Never round, scale or shorten them. A figure that would need more than about 70 bars goes without.
- The bars are `sky`, lean by the same 10.3 degrees as the cut, and mean nothing by themselves. A screen reader skips them and hears the figure.
- With two numbers, the first row of bars is `white` and the second is `sky`.
- Write a range with an arrow. It is shown as the word “to”.
- A figure of up to 21 letters, spaces included, stays on one line. A longer one takes a second line.
- Use only figures already on krishraja.com. Never invent one, and never name the client.
