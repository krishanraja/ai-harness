# Sheets

The homepage’s sections, laid one over the other like sheets of paper on a desk.

- Each sheet has two round top corners (`--hs-radius-sheet`) and covers the last 28px of the one before (`--hs-sheet-lap`). On a phone both are 22px.
- Its shadow falls up, onto the sheet it covers (`--hs-shadow-sheet`).
- The homepage, decks, posts and banners use these colours. Every other page uses the site colours, whose names start with `mm-`. In new work, never mix the two in one section. The live site does so only in the homepage’s opening, on its sheet of client words and in two sections of the AI brain page.
- No two in a row share a ground: `--hs-sheet`, then cream `--hs-paper`, then `--hs-sheet-green`.
- One sheet carries one idea, under one `Headline`. A sentence under it takes the class `hs-lede`: it is quiet cream (`--hs-cream-2`) on the dark sheets and quiet ink (`--hs-paper-ink-2`) on the cream one.

The site draws this with its own code, which is not bundled here. The preview is plain markup on the site’s real CSS, copied into `components/bundle.css`.
