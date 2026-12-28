# CheckForm

The homepage’s form: one address, one gold button, in one frame.

```jsx
<CheckForm onCheck={(address) => read(address)} busy={reading} error={problem}>
  <p className="small-print">LegibilityBot respects robots.txt. We save your result only when you ask.</p>
</CheckForm>
```

- The field and the button touch. They share one 3 pixel `ink` line between them.
- The label stands above on the left, and what it costs stands on the right.
- Its button is the page’s one gold action. Do not add another.
- It turns from one row into two by the room it has, so it needs no phone version.
- While it reads, pass `busy`. An error goes under the form and says what happened and what to do.
- It sends nothing by itself. `onCheck` receives the address.
