# ColourJobs


Choose the ground first. The words follow from it. Put `data-theme="black"` or `data-theme="paper"` on the page, or on any part of it.

| Job | Token |
|---|---|
| The page | `ground` |
| Words, the line over a section, the keyboard ring | `ink` |
| Quieter words, and the edge of a filter or a second button | `ink-muted` |
| The next thing to do, the open place and the main button | `cobalt`, with `on-cobalt` words |
| The line between two rows | `rule` |
| The empty part of a meter or a slider | `empty` |
| Late or failed | `late`, always a word, always extra bold |
| A chosen filter or answer | `picked`, with `on-picked` words |

- Two classes change what stands inside them: `cc-block` is solid cobalt and `cc-picked` is a chosen filter or answer. An open row is cobalt, so it is `cc-block`. The buttons, links, lines and words inside turn by themselves. Never set a colour on them by hand.
- A page has one `Move`. The open place, the open row, the open day and the main button are also cobalt. Nothing else is.
- `rule` and `empty` are too faint for words.
- There is no second warning colour and no colour for success. Say it in words.
