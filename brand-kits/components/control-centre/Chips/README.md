# Chips


```jsx
<Chips label="Show" value={show} onChange={setShow} items={[{ id: "all", label: "All", count: 7 }, { id: "events", label: "Events" }]} />
<Chips label="Kinds" many value={kinds} onChange={setKinds} items={kinds} />
```

- One answer by default. With `many`, `value` is a list and each chip is on or off by itself.
- The chosen chip is never cobalt, so it does not compete with the main button.
- Under a finger a chip is 44 pixels tall. With a mouse it is 40.
- Use it for up to about eight short words, and never a drop-down list for so few.
- `label` says what is being chosen, for someone who cannot see the page.
