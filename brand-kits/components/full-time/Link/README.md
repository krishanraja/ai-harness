# Link

The quiet action. A page has one main action, `PlayButton` in the app or a cream `Button` elsewhere. Every other action is a link, unless it is one of several choices.

```jsx
<Link href="/legal/privacy">Privacy</Link>
<Link onClick={openProof}>Show me why</Link>
```

- Weight 600 with a 2 pixel underline. The underline never goes away, so nobody has to guess what can be pressed.
- With `href` it is a link. Without one it is a button, and it is 44 pixels tall.
- Name where it goes or what it shows. Never “click here” or “learn more”.
- `Show me why` opens the proof behind a claim. Keep it beside the claim.
