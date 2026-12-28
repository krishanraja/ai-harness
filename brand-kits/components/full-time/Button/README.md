# Button

A square button for three jobs. Playing a show has its own `PlayButton`, and every other action is a `Link`.

```jsx
<Button label="Pick your AI Pundit" href="https://fulltime.fm" />
<Button label="Email me a sign-in link" onClick={send} />
<Button label="Allow" variant="choice" pressed={answer === "yes"} onClick={allow} />
```

- The one main action on a page that is not the app, such as a landing page, is a cream bar at least 48 pixels tall, with umber words in semibold at 16 pixels. That is the default, `variant="send"`, with an `href`. Use one on a page.
- The same bar sends a form.
- `variant="choice"` is one of two or more equal answers. It has a thin edge, and the chosen one fills with cream. It is 44 pixels tall.
- When you ask someone for permission, give both answers the same weight. Choose neither for them.
- Say what happens, in one to six words. While it works, disable it and change the words, such as “Sending…”.
- Never round a corner, add a shadow or use lime.
