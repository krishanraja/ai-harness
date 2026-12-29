# Segments


```jsx
<Segments label="Pipeline" size="place" value={tab} onChange={setTab}
  items={[{ id: "meet", label: "To meet", count: 7 }, { id: "deals", label: "Deals" }]} />
<Segments label="Day" kind="days" value={day} onChange={setDay} items={days} />
```

- Use it to switch what a page shows. The chosen word is extra bold over a 3 pixel cobalt line.
- `size="place"` is for the parts of a whole page: 22 pixels on a computer. Leave it out inside a page.
- `kind="days"` sets even columns under a thick line, for the days of a week. The chosen one is solid cobalt. Give a day `late` when something in it was missed, and say so in words below. On a phone use three-letter days, such as Wed: a longer word breaks over several lines there.
- `count` is written after the word. A count of nought is left out.
- The arrow keys, Home and End move between them. You hold the chosen one in `value`.
- For choosing a filter or an answer, use `Chips`.
