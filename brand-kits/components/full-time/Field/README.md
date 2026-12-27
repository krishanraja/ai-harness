# Field

One thing to type, such as an email address.

```jsx
<Field label="Email address" type="email" placeholder="you@email.com" error={error} />
```

- The name stays above the box. Never leave it only inside.
- The box is `raise` with a thin line, 48 pixels tall, with square corners. The line turns `ink` while someone types. At rest the line is faint, as it is on the live site, so the name above the box has to say where it is.
- When something is wrong, say what to do about it in plain words under the box. The message is `error`, and a screen reader reads it out.
- The hint inside is an example, never an instruction.
