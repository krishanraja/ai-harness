# Field

A labelled box where people type.

```jsx
<Field label="Email" type="email" autoComplete="email" />
<Field label="Password" type="password" hint="Use at least eight characters." />
<Field label="Your decision" placeholder="What are you deciding?" ask="Ask the Index" />
```

- The box is `field`, a paler paper, with a 2 pixel `ink` edge and square corners. It is at least 48 pixels tall.
- What people type is `ink` on every ground. On a field of `ink`, put `class="on-ink"` on the field: the label, the hint, the error and the ring turn to paper.
- The label stays above the box while someone types.
- An error replaces the hint. It is bold and `red` on paper, and it says what to do.
- `ask` joins an arrow button to the box, for one question and one press. Its words name the button for a screen reader.
