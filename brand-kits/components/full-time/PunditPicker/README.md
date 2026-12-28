# PunditPicker

Pick who tells you the match. The chosen cover takes a cream edge, and the name and line below it change.

```jsx
<PunditPicker match={match} value={name} onPick={setName} />
<PunditPicker match={match} available={["The Reporter"]} />
```

- All six covers stay in one row, on a phone too. Every one is at least 44 pixels wide.
- The edge is 4 pixels, and 3 on a phone. An empty edge is always there, so nothing moves when you pick.
- `available` lists the AI Pundits who have a show for the match. The others are dark, cannot be picked, and are named “no show for this match” to a screen reader.
- On a phone “This match’s AI Pundit” is made a little smaller, 23.8 pixels, so that it stays on one line.
- The heading follows the number: “This match’s AI Pundit” for one show, “Pick your AI Pundit” for more.
- Without `value` it keeps its own choice, starting with the first one who has a show.
- Keep the play button straight below it.
