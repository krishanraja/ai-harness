# PlayButton

The one main action of Full Time.

```jsx
<PlayButton playing={playing} onClick={toggle} />
```

- A cream square with an umber triangle, or two umber bars while it plays. The corners are square.
- 76 pixels on a computer, 62 on a phone, 80 in the full player and 44 in the small one. Never smaller than 44.
- One on a screen, straight after the match and the pundit’s name.
- Pointed at, the cream drops to nine tenths. It never glows, grows or turns lime.
- It names itself Play or Pause for a screen reader. Pass `aria-label` to say Replay or Retry.
