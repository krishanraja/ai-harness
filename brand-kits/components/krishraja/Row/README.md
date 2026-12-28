# Row

A list with an ink rule above each row, and no box round anything.

```jsx
<Rows>
  <Row title="Email me directly" detail="krish@mindmake.co" href="mailto:krish@mindmake.co" />
</Rows>
<Rows kind="saying">
  <SayingRow talk="The Agentic Org Chart" line="Never let a worker grade its own homework." onOpen={openTheLine} />
</Rows>
```

- Use `Row` for a title and one line of detail. Use `SayingRow` for a line taken from a talk, with the talk’s name beside it.
- The rule is `rule` thick in `ink`. On `ink` use a 1px `line-on-ink` instead.
- Never put a row in a card, give it a shadow or add an icon.
- The whole row is the link. Pointed at, only its title is underlined.
- On a slide, one saying may fill the page by itself, on `sky`.
- Quote a talk word for word. Never write a line he has not said.
- For a list of talks use `TalkRow`.
