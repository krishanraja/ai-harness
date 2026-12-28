# CodeBlock

A command or an example, in white Sometype Mono on ink.

```jsx
<CodeBlock large label="Command to read a product">{command}</CodeBlock>
<CodeBlock label="Example">{json}</CodeBlock>
```

- `large` is for one command that carries a band. Without it, the block is for a page of documentation.
- Give a `label`, so a screen reader can say what the block is.
- Never put a real key in an example. Write `$LEGIBILITY_API_KEY`.
- Use Sometype Mono for code only. A date, a count or a label is Encode Sans.
- Keep it one colour. There are no coloured words in Legibility’s code.
