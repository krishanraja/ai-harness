# Tabs

A small set of choices, all in view, with the chosen one heavier and ruled.

```jsx
<Tabs label="Ways to get started" options={routes} value={id} onChange={setId} />
```

- Use it for two to six choices of one or two words. Beyond six, use ruled rows.
- Never hide a choice behind a menu, a “more” or a sideways scroll. Let them wrap.
- The chosen one goes from 600 to 800, with a 3px rule under it. Its width is held, so nothing shifts.
- Leave room below for the longest option, so a choice never moves the page.
- `label` says what is being chosen. It is read aloud, not shown.
