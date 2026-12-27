# Notice

A message in the page, between two thin lines.

```jsx
<Notice title="Check your inbox.">We sent a sign-in link to {email}.</Notice>
<Notice error action={<Link onClick={retry}>Try again</Link>}>We could not load this show.</Notice>
```

- Say what happened, then what someone can do. One link at most.
- `error` turns the words the colour `error` and reads them out at once. Use it only when something failed.
- Say it plainly. Never blame the person, and never make a joke about a failure.
- It is part of the page. Never float it on top.
