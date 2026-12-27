# SevenDays

The last seven days, one row a day, on the same scale as the reading.

```jsx
<SevenDays data={data} />
```

- The preview is the week up to 27 December 2026, as published.
- A dot is the reading of that day and the bar behind it is its band. The latest day is heavier.
- The small ticks are that day’s voting inputs. On a phone they are left out, so pass `mobile` there.
- A day with no verified reading stays as an empty row, and the heading counts the readings there are.
- Never join the days with a line, and never fill a gap.
