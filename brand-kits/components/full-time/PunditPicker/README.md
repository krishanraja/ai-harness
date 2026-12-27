# PunditPicker

Pick who tells you the match. The chosen cover takes a cream edge, and the name and line below it change.

```jsx
<PunditPicker label="Pick your AI Pundit" match={match} value={name} onPick={setName} />
```

- All six covers stay in one row, on a phone too. Every one is at least 44 pixels wide.
- The edge is 4 pixels, and 3 on a phone. An empty edge is always there, so nothing moves when you pick.
- Without `value` it keeps its own choice, starting with The Reporter.
- Keep the play button straight below it.
