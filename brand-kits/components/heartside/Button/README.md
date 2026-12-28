# Button

The main button is burgundy, with cream words in Brygada 1918 Bold.

```jsx
<Button label="Make one for my dog" href="/pages/make" />
<Button label="Upload" variant="ink" onClick={choose} />
<Button label="Make one for my dog" variant="cream" href="/pages/make" />
```

- `stamp` is the default. It is always the next step towards the gift, and there is one on a screen.
- `ink` is an outline for a second choice beside it. `cream` is the main button on a burgundy ground.
- With `href` it is a link. Anything else you pass, such as `target` or `aria-label`, goes with it.
- Say what happens, in one to five words: “Next”, “Add to cart”. The first page says “Design yours in minutes”, and a gift’s own page “Make one for my dog”. Never “Submit” or “Shop now”.
- It is 54 pixels tall and the outline is 48. On the first page and in the steps of making a gift it is 56: add `style={{ minHeight: "var(--hs-button-steps)" }}`. A long label turns onto a second line and the button grows.
- Never round it into a pill, and never add a shadow or a gradient.
