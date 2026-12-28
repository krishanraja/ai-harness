# Field

A labelled box in a 3 pixel ink frame.

```jsx
<Field label="Your email" type="email" autoComplete="email" hint="We’ll email you a sign-in link." />
<Field label="Your email" error="Enter an email address, such as you@company.com." />
```

- The label stays above the field while someone types. Grey words inside the field are only an example.
- An error replaces the hint, in `destructive`. It says what to enter.
- The box is `field-height` tall, with square corners and the same frame as a button.
- For one address and one button, use `CheckForm`.
