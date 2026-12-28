# Notice

A short message about something that just happened.

```jsx
<Notice title="Your check is saved.">
  <p>We could not confirm the email. Your check is in your history.</p>
</Notice>
<Notice tone="error" title="We could not check that homepage."><p>Try again.</p></Notice>
```

- The first line says what happened. The second says what to do, or what is still true.
- `tone="error"` turns the line and the first sentence `destructive`. Never rely on the colour alone: the words must say it.
- It is read out by a screen reader as soon as it appears.
- No icon, no coloured box and no exclamation mark.
