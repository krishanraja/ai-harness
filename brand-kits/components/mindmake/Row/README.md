# Row

A row in a list: a question that opens its answer beside it, on a thin line.

```html
<div class="journey-questions">
  <details class="journey-detail" name="keep" open>
    <summary>What do we keep at the end?</summary>
    <p>The system, the automations and the record of your standards.</p>
  </details>
</div>
```

- Give the rows of one list the same `name`, so opening one closes the last.
- The first row is open when the page arrives, so nobody meets a wall of closed questions.
- On a phone the answer opens under its question.
- Rows are parted by a line, never by a box or a shadow.

The questions page draws this with its own code, which is not bundled here. The preview is plain markup on the site’s real CSS, copied into `components/bundle.css`.
