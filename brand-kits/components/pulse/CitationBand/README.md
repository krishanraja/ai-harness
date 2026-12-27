# CitationBand

The full citation for one reading, on a field of `ink` across the page, with the button that copies it.

```jsx
<CitationBand data={data} />
```

- It writes the sentence itself: the name of the index, the reading with its band, the level, the date, the data coverage and the address of that day’s page.
- Put it inside the page margin, in the same box as the `Reading`: `padding: 0 var(--page-side)`. The ink reaches out to both edges of the window by itself, and the words stay in line with the page. With no margin round it, the words touch the edge of the window.
- Put it directly under the `Reading`, once.
- Copy citation is the one main action there. The button says “Citation copied” for three seconds afterwards.
- If the browser will not copy, a box opens with the sentence ready to select.
- It writes nothing when the date and the number do not match what was published.
- This is the only field of `ink` in a page. On a phone the bar at the foot of the screen is the other one.
