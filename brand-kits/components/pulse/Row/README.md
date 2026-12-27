# Row

One line on a `Scale`: its name and figure on the left, and its mark at that figure on the right.

```jsx
<Scale title="Weights for this reading">
  <Row kind="pillar" name="Hiring activity" note="Demand pillar" weight={50} value={55} />
  <Row name="Adzuna US jobs" value={40.3} />
</Scale>
```

- A dot is a value. A diamond is a pillar.
- Put rows inside one `Scale`. They share its ruler, so two rows can always be compared by eye.
- `carriedFrom` is the day an older figure comes from. Its mark is hollow, and the words beside it give the date. On a phone the words are left out and the hollow mark stays.
- `chosen` marks the one row a person has picked, on `select`, with its name in bold.
- When there is no figure, leave `value` as null. The row writes two dashes and draws no mark. Never write 0.
- A thin `rule` parts two rows, and a 2 pixel `ink` line starts a new pillar.
