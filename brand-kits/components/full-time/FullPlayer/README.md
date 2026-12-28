# FullPlayer

The whole player. It slides up when someone presses the small one.

```jsx
<FullPlayer match={match} name="The Reporter" date="Mon 19 Oct 2026" at={67} of={199} playing speed={1}
  onSeek={seek} onToggle={toggle} onSpeed={setSpeed} onClose={closeThePlayer} />
```

- It is at most 448 pixels wide. The match runs across it as a short board.
- Time that has played is `ink`. Time to come is `track`. The time left is written with a minus sign.
- Back and forward move 15 seconds. The five speeds are 0.75, 1, 1.25, 1.5 and 2.
- On the website it slides up in 230 milliseconds. For anyone who has asked for less movement it simply appears.
- Keep the last line word for word: “AI Pundits write from checked match data. Synthetic voice. No broadcast audio.”
