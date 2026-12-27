# Field

A place to type. Its label is set into the top edge.

```jsx
<Field label="Dog’s name" placeholder="Type their name" />
<Field label="Dog’s name" error="Type a name to go on." />
```

- 56 pixels tall, with words at 16 pixels, so a phone does not zoom in on it.
- `hint` is one line of help. `error` takes its place in burgundy, and says what to do next.
- The label is the name of the thing, in one to four words. A longer one is cut short at the end of the edge.
- When a person is typing, the edge is ink. It is never burgundy unless something is missing.
- On a paper ground, put `class="hs-on-paper"` on the ground, so the label sits on the right color.
