# Progress

How far into the show you are, with the state on the left and the time on the right.

```jsx
<Progress state="Playing" at={67} of={199} onSeek={seek} />
```

- The played part and the handle are `ink`. The rest is `track`. The bar is 8 pixels thick with square ends.
- It is a real slider, so the arrow keys work. The part a finger can press is 44 pixels tall.
- Say the state in one word: Ready, Playing, Paused, Finished.
- Write the time as `1:07 / 3:19`. Both are in seconds in the code.
