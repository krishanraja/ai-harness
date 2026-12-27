# SplitBoard

The match, drawn from its own facts. It leads the site, from edge to edge.

```jsx
<SplitBoard match={{ home: "Tottenham", away: "Coventry", score: [3, 1] }} height={420} />
```

- This is the website’s own component. It picks both colours, both inks and the size of each name, and it draws the seal between them.
- Give it a real match. Use one of the 20 clubs, spelled as the website spells it. Leave out `score` before the match has finished and it shows “v”.
- `seed` is any short text. The same seed always draws the same seal. The website uses the number of the show.
- Let it run the full width of its space, and at least 180 pixels tall.
- The website puts a club badge above each name. Those belong to the clubs, so this piece leaves them out. Never add one.
- Put nothing on top of the board: no words, no button and no logo.
- Never use a club’s colour to say which kit it wore.
