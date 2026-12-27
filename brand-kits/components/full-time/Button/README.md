# Button

A square button for two jobs only. Playing a show has its own `PlayButton`, and most other actions are a `Link`.

```jsx
<Button label="Email me a sign-in link" onClick={send} />
<Button label="Allow" variant="choice" pressed={answer === "yes"} onClick={allow} />
```

- `variant="send"`, the default, sends a form. It is a cream bar with umber words, 48 pixels tall. Use it once on a screen.
- `variant="choice"` is one of two or more equal answers. It has a thin edge, and the chosen one fills with cream. It is 44 pixels tall.
- When you ask someone for permission, give both answers the same weight. Choose neither for them.
- Say what happens, in one to six words. While it works, disable it and change the words, such as “Sending…”.
- Never round a corner, add a shadow or use lime.
