# Button

A square button, 48 pixels tall, with bold words.

```jsx
<Button label="Try again" onClick={retry} />
<Button label="Ask about my situation" variant="line" arrow href="/ask" />
<Button label="Copy citation" variant="paper" onClick={copy} />
```

- `ink` is the default and the main action. `line` is every other action beside it.
- `paper` is only for the field of `ink` behind a citation.
- Say what happens, in two to four words. Never “Submit” or “Learn more”.
- `arrow` is for a button that opens another page.
- The one main action under a reading is Copy citation.
- The keyboard ring is 3 pixels thick and stands 3 pixels away: `ink` on `paper`, and `paper` on `ink`.
- A button that cannot be pressed fades to 45 per cent, as it does on the site.
- Never round a corner, add a shadow or make a button `red`.
