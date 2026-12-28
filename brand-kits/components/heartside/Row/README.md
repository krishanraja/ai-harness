# Row

An answer to choose, on a line of its own.

```jsx
<Choices question="Where does Maple rule the house?">
  <Row name="spot" value="bed" label="Your side of the bed" defaultChecked />
  <Row name="spot" value="couch" label="The couch" />
</Choices>
```

- `Choices` writes the question and keeps the answers together for a screen reader. Give every answer the same `name`.
- Two to five answers. For more, or for very short ones, use `Chip`.
- A row is at least 56 pixels tall, and grows when its words need two lines.
- The chosen row has a burgundy edge, a burgundy ring and a pale tint, so color is never the only sign.
- Add `many` when a person may choose more than one.
