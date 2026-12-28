# Row

One item in a list, with its name, a short note on the right and a sentence under it.

```jsx
<Rows>
  <Row title="The response contained very little text" href="/why/js_shell" aside="Content">
    The checker counted fewer than 500 characters of text before scripts ran.
  </Row>
</Rows>
```

- Put rows inside `Rows`. It draws the 3 pixel `ink` line that opens the list and the 1 pixel `hairline` between items.
- Write the title as a finding or a plain name, and the sentence as what was seen.
- `aside` is a date, a count or one word. Never set it in capitals.
- Never put rows in boxes with rounded corners.
