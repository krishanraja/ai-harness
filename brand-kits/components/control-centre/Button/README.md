# Button


```jsx
<Button label="Save the words" onClick={save} />
<Button label="Read it first" tone="line" href="/read" />
<Button label="Not now" tone="quiet" onClick={later} />
<Button label="Open her page" size="large" hint="5 minutes" href="/people/1" />
```

- `main` is the default: solid cobalt. A page has one. `line` is an outline for a second choice, and `quiet` is a plain word for a third.
- `normal` is 44 pixels tall, `large` 52 and `small` 36. Under a finger `small` is 44 too.
- The words stand at the left edge, whatever the width. `hint` stands at the right: how long it takes, or a key.
- Inside solid cobalt it turns by itself: black on pale cobalt, white on deep cobalt.
- With `href` it is a link. Anything else you pass, such as `target` or `aria-label`, goes with it. A `disabled` button is never a link.
- Say what happens: “Draft the email”, “Try again”. Never “Submit” or “OK”.
- A long label turns onto a second line and the button grows. Never give it an icon, a round corner or a shadow.
