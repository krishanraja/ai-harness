# Notice

A bold line above the title of a page, when the reading shown is not simply today’s.

```jsx
<Notice action="View latest" onAct={latest}>Reading for 2026-12-21.</Notice>
<Notice action="Retry" onAct={refresh}>Refresh failed. Showing the last verified reading from 2026-12-27.</Notice>
```

- Say what the reader is looking at, with its date. Then say what they may do with it.
- One notice at a time, and one button in it.
- It stands on `paper`, at the top of a page.
- A 2 pixel `ink` line closes it. There is no coloured box and no icon.
- It is read out by a screen reader as soon as it appears.
- The three lines in the preview are the site’s own. The dates in it are examples of where a date goes.
