# Chip

A short answer. Chips run along a line, and turn onto the next one when it is full.

```jsx
<Choices question="Best thing you do together?" chips>
  <Chip name="together" value="walk" label="Walks" />
  <Chip name="together" value="coffee" label="Morning coffee" />
</Choices>
```

- One to four words each. For a longer answer, use `Row`.
- 44 pixels tall, with 8 pixel corners.
- Add `many` when a person may choose more than one, and say how many in the question.
- A chip is an answer. It is never a label on a picture.
