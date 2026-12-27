# Aside

The mist panel beside the talks on a profile page, such as a short biography.

```jsx
<Aside title="A short speaker bio">
  <p>Krish Raja is the founder of Mindmake…</p>
  <Link label="Read the Adobe Symposium interview" href="…" external />
</Aside>
```

- Use one to a page, for something the reader may want but was not asked to read.
- It is flat `mist` with square corners, 32px inside, or 24px and 20px on a phone. The title is 27px.
- From 900 pixels wide it stands at the right of the rows. Below that it follows them.
- Never put a button in it. A `Link` is enough.
