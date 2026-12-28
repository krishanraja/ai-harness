# Ground

A band of the page that brings its own ground, and recolours everything inside it.

```jsx
<Ground tone="paper">
  <Claim>What do we keep at the end?</Claim>
</Ground>
```

- `ink` is the page. `raise` is every other band. `paper` is for a section that explains how we work, or for a document.
- Nothing inside needs to know where it sits, as long as it uses the tokens.
- Two bands in a row never share a ground.
- `padded` adds the space above and below a section, `--journey-space`.
