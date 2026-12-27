# PlayButton

The one main action of the app. A page that is not the app has its own main action, a cream bar: see `Button`.

```jsx
<PlayButton playing={playing} onClick={toggle} />
```

- A cream square with an umber triangle, or two umber bars while it plays. The corners are square.
- On Today it is `clamp(56px, 8.45dvh, 76px)`: 76 pixels in a window 900 tall, 68 at 800 and 61 at 720. It is 62 on a phone and up to 959 pixels wide, and 52 on a phone 600 pixels tall or less. It is 80 in the full player and 44 in the small one. Never smaller than 44.
- One on a screen, straight after the match and the AI Pundit’s name.
- Pointed at, the cream drops to nine tenths. It never glows, grows or turns lime.
- It names itself Play or Pause for a screen reader. Pass `aria-label` to say Replay or Retry.
