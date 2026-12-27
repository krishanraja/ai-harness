# InkSection

The dark band of a page, where the figures and the episodes stand.

```jsx
<InkSection title="Success across UK, AU and USA." lead="I’ve launched markets…">
  <Receipt figure="$55M P&L" units={[55]} title="P&L Leadership" context="Data & Automation">…</Receipt>
</InkSection>
```

- Use one on the homepage, after something light. Never open a page on `ink`. A profile page may end on it, where it asks.
- Fill it with proof: a `Receipt`, or an episode. Not with claims.
- Words are `white`, dividers are 1px `line-on-ink`, marks and the keyboard ring are `sky`, and the button is `tone="white"`.
- The heading sits on the left and one sentence about it on the right, level with its foot. On a phone they stack.
- It is `section-space` above and below, and `gutter` at the sides.
- `Section` is the same band on any ground: `white`, `sky`, `mist` or `ink`. On a page that is not the homepage give it `size="profile-section"`.
- Wrap a whole page once in `Site`. It turns the styles on and picks the laptop or the phone sizes.
