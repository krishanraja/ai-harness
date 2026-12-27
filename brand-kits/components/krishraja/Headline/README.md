# Headline

The site’s title: Piazzolla at weight 800, wiped in once, line by line, by a bar.

```jsx
<Site><Headline size="section" text="Your choice of engagement." /></Site>
```

- `size` is `hero`, `ask` or `section`, after the type styles `kr-hero`, `kr-ask` and `kr-section`. These are the homepage’s sizes. Use `hero` once and `ask` once.
- Break `hero` into three short lines, as the homepage does.
- A profile page sets its title in `kr-profile-title` and its section headings in `kr-profile-section`. Take those two styles from `tokens.css`; this piece does not draw them.
- Write it in sentence case. End it with a full stop when it is a sentence.
- What you put after it keeps clear by itself.
- Never set it in italics, in capitals, or at any weight but 800.
- The bar is `sky` on `white` and `ink`, and `white` on `sky`. `Section` sets that for you.
- It plays the first time it is seen, and never again. Pass `still` where nothing should move.
- For anyone who has asked for less motion the words are simply there.
- A phone takes the phone size of the same style by itself, inside `Site`.
