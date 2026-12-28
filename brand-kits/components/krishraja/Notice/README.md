# Notice

What a form says back: it worked, it did not, or what to do next.

```jsx
<Notice kind="done" title="Your enquiry is on its way." />
<Notice kind="problem">Delivery could not be confirmed. <a href={mailto}>Open in email</a>.</Notice>
<Notice kind="note">Press Send in your email app to finish.</Notice>
```

- Only `done` has a `title`. `problem` and `note` are one sentence with no heading.
- Say what happened in one plain sentence, then give the way forward as a link.
- Use `problem` only when something was not sent. It is the one place `error` is used, in words on `white`.
- Keep what the person typed when a send fails.
- Never show a tick until the message has been accepted.
- `done` and `problem` are read aloud when they appear. `note` is not.
