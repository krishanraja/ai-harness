# SlashPortrait

A photograph of Krish whose left edge is one straight cut, 10.3 degrees off vertical.

```jsx
<SlashPortrait src={portrait} alt="Krish Raja">
  <Headline size="hero" text="Your AI Chief of Staff." />
  <p>AI-Native Commercial Strategy Leader</p>
  <Button label="Get in touch" onClick={ask} />
</SlashPortrait>
```

- Use one to a page, at the top. It is the only slanted edge on the page.
- Words go on flat `sky` at the left. The photograph runs to the top, the right and the bottom. Never lean the cut the other way.
- The top of the cut sits in from the corner by .1817 of the photograph’s height. The component works that out from its own box.
- Leave out the children and it is the photograph alone. Give the box around it a height of 100px or more.
- Keep his hair and chin inside the frame. Move the photograph with `position`, such as `"50% 13%"`.
- On a phone, the photograph comes first at full width and the words follow it.
- Use only the three photographs in the Imagery group. Never show one wider than its own file: 1024px for the portrait, 800px for the headshot and 700px for the white chair.
- The cut goes on the portrait or the white chair. The headshot is shown whole and square, on `sky`.
- The rights to all three are not confirmed. Until Krish says who took them and agrees, nobody else may publish one, or a piece that shows one.
- The button says “Get in touch” on the homepage and “Ask about a keynote” on the speaker page.
- On the homepage the corner also peels back to show a drawing of a brain. That stays on the homepage and is not in this component.
