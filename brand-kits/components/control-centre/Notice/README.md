# Notice


```jsx
<Notice what="This week’s board" onRetry={load} />
```

- `what` starts the sentence: “This week’s board could not be loaded.”
- It says that nothing was changed, and gives one way on. While `onRetry` runs, the button says “Loading again”.
- Use `tone="line"` when the page still has another main button.
- Never show a nought, an empty list or “All clear” in its place.
- Never show the technical message.
