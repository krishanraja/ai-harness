# Move


```jsx
<Move
  head="Do this first today"
  text="Offer Rachel Kemp three times for a call."
  press={{ label: "Open today’s first action", href: "/today/1" }}
  more={<Link href="/why">Why this comes first</Link>}
  meta="None is booked this week. She replied on Friday."
/>
```

- A page has one. It stands at the top and runs from edge to edge of its column.
- `text` is one sentence that says what to do and names the thing. It takes the largest size at which it fits.
- `press` takes everything a `Button` takes. There is one main button, and `more` holds a link or a quiet button beside it.
- `meta` is one short fact that helps someone decide. It is never a second instruction.
- On a phone the button fills its row.
- When nothing is waiting, leave it out and say so in an ordinary `Headline`.
