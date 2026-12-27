# Headline

One heavy serif for names, scores and headings.

```jsx
<Headline size="club">Tottenham</Headline>
<Headline size="pundit">The Numbers Guy</Headline>
<Headline size="page">Settings</Headline>
<Headline size="part">Pick your AI Pundit</Headline>
```

- Ancizar Serif at weight 760, set 0.022em closer than normal, with a line height of 0.95. In a program that has only named weights, use Bold.
- Let one name or one score be much larger than everything else on the screen.
- Use sentence case. A name or a page title takes no full stop. A headline that is a sentence, or a pair of short lines, does: “One real match. Six AI Pundits.” That is the aim. Three live pages still differ: “Your teams.”, “Sign in by email.” and “Get the launch note.”
- `pundit`, `page` and `part` grow with the window, as they do on the site. `page` is `clamp(32px, 7cqh, 50px)` at every width, as on Settings. Past matches is 40 to 56 pixels, and Privacy, Terms and the waitlist are 36 to 48. Inside a box that has `container-type: size` it is measured against that box, and anywhere else against the window.
- On a longer page, such as an article, the page headline is up to 48 pixels and a section heading is 28. `LongerPage` shows one.
- Never set it in italics, in capitals or in a colour. Anything that is not a name, a score or a heading is in Schibsted Grotesk.
- Never put a small label above it. The live Teams page still has one, “Premier League”.
