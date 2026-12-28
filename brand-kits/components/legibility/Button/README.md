# Button

A square button with a 3 pixel ink border that swaps its two colours when you point at it.

```jsx
<Button label="Check homepage" variant="gold" onClick={check} />
<Button label="Create a free account" variant="outline" href="/sign-in" />
<Button label="Copy the command" variant="outline" size="small" />
```

- `variant="gold"` is the one main action of a page, on `white` or `ink`. Use it once.
- `variant="ink"`, the default, is the main action on `gold`. `variant="outline"` is for every other button on `white`.
- On `ink`, use one gold button at most. Anything else there is a gold link. An ink or outline button takes a white border there and can be read, but the website has none on `ink`.
- Say what happens, in two to four words. Never “Submit” or “Learn more”.
- A large button is at least 56 pixels tall and a small one at least 44. Nothing a finger presses is shorter.
- While it works, disable it and change its words, such as “Reading…”. It turns flat grey with readable words and never fades.
- The keyboard ring is 3 pixels thick and stands 3 pixels away: `ink` on `white` and `gold`, and `gold` on `ink`.
- Never round a corner or add a shadow.
