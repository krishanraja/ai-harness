# Headline

One heavy serif for names, scores and headings.

```jsx
<Headline size="club">Tottenham</Headline>
<Headline size="pundit">The Numbers Guy</Headline>
<Headline size="page">Settings</Headline>
<Headline size="part">Pick your AI Pundit</Headline>
<Headline size="article" as="h1">One real match. Six AI Pundits.</Headline>
<Headline size="section">How a show is made</Headline>
```

- Ancizar Serif at weight 760, set 0.022em closer than normal, with a line height of 0.95. In a program that has only named weights, use Bold.
- Let one name or one score be much larger than everything else on the screen.
- Use sentence case. A name or a page title takes no full stop. A headline that is a sentence, or a pair of short lines, does: “One real match. Six AI Pundits.”
- `pundit`, `page` and `part` grow with the window, as they do on the site. `page` is `clamp(32px, 7cqh, 50px)` at every width, as on Settings. Past matches is 40 to 56 pixels, and Privacy, Terms and the waitlist are 36 to 48. Inside a box that has `container-type: size` it is measured against that box, and anywhere else against the window.
- `article` and `section` are for a longer page, such as an article. `article` is 48 pixels, down to 34 on a phone. `section` is 28 at every width and brings `section-space`, 40 pixels, above it. `LongerPage` shows both.
- Never set it in italics, in capitals or in a colour. Anything that is not a name, a score or a heading is in Schibsted Grotesk.
- Never put a small label above it.
