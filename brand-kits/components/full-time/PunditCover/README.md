# PunditCover

The picture for one AI Pundit’s show. Each AI Pundit has one paper and one way of drawing.

```jsx
<PunditCover name="The Gaffer" match={{ home: "Tottenham", away: "Coventry", score: [3, 1] }} width={200} />
```

- This is the website’s own drawing. The match decides the lines, so every show has a new cover. Leave out `match` for a cover that stands for the AI Pundit alone.
- The shape is 100 by 118. Keep it, and keep its corners square.
- Keep an AI Pundit’s name, paper and line together. Never swap them.
- They are characters written by AI. Say AI Pundit, and never give one a face, a real person’s name or a real person’s voice.
