# Plans

A price list on gold, one row to a plan, with a block for every thousand trusted reads it includes.

```jsx
<Band ground="gold"><Plans>
  <Plan name="Starter" price="$29" thousands={5} includes={["5,000 trusted reads a month"]} action="Review Starter" variant="ink" />
</Plans></Band>
```

- The blocks count something real: `thousands` is the plan’s allowance divided by 1,000. Never draw them for decoration.
- One plan has the solid button. The others are outlines.
- A name takes up to eight letters and a price up to $999. A longer one runs into the column beside it.
- Use full-width rows. Never make three cards with one of them raised.
- The prices here are the ones on legibility.io on 27 December 2026. Check the site before you use them.
