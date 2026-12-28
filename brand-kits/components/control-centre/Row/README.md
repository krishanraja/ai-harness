# Row


`Section`, `Row` and `Meter` make every list in the app.

```jsx
<Section title="Waiting on you" meta="3 of 5">
  <Row title="Send the note to Owen Pritchard" sub="It was due on Friday" meta="Late" tone="late" href="/notes/2" />
  <Row title="Rachel Kemp" sub="Harlow Mutual" current onClick={open} />
  <Row title="Posts this week" meta={<Meter done={3} of={5} label="3 of 5 posts" />} />
</Section>
```

- `tone` sets the small sloping mark at the start: `waiting` in the colour of the words, `late` in the warning colour, `main` in cobalt and `quiet` in the empty colour. Leave it out for a plain row.
- A mark never says anything alone. Say the state in `meta` as a word.
- `current` is the row that is open now. It is solid cobalt.
- With `href` the whole row is a link, and with `onClick` it is a button. With neither it is only words.
- `Meter` shows steps done out of a few. Give it a `label` that says the same in words, and never use it for more than about eight.
- Long words wrap. They are never cut with dots.
