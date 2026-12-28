# Row

One setting or one match, with a thin line under it. Wrap rows in `Rows`, which draws the line at the top.

```jsx
<Rows>
  <Row over="Your AI Pundit" title="The Reporter" picture={cover}><Link>Change</Link></Row>
  <Row over="Premier League" match={match}><Link>Open</Link></Row>
</Rows>
```

- The quiet line says what it is. The serif line says what it is set to.
- With `match`, the row starts with two small blocks in the two clubs’ colours and writes the score.
- One action to a row, at its right end. At least 64 pixels tall.
- Use rows and lines, never boxes with rounded corners.
