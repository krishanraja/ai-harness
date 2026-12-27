# LongerPage

How to lay out a page that is not the app, such as an article or a landing page. Only the app has to fit on one screen. This one may scroll.

| Part | Size |
|---|---|
| The page headline | 48 pixels, down to 34 on a phone, `clamp(34px, 7vw, 48px)` |
| A section heading | 28 pixels at every width |
| Above a section | 40 pixels, and nothing extra below it |
| Reading text | the `reading` style, on a line height of 1.5 |
| A line of reading | no wider than 640 pixels |
| The main action | one cream `Button` on the page |

- Keep the ground `ground` from top to bottom. Put a match in a `SplitBoard` that runs from edge to edge.
- Put no small label above a heading, and no card round a section. A gap or one thin line is enough.
