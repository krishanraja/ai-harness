# MiniPlayer

The small player. It stays at the foot of a page while a show plays, above the tabs.

```jsx
<MiniPlayer match={match} name="The Reporter" state="Playing" at={67} of={199} onToggle={toggle} onOpen={openThePlayer} />
```

- The line along its top is the progress. The state and the AI Pundit come first, then the match.
- `state` is Playing, Loading, Paused, Replay or Retry. Say it in one word.
- Pressing the words opens `FullPlayer`. Pressing the square plays or pauses.
- On the website the headline is the show’s own. Without one, it is the match.
