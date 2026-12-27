# Sheets

The homepage’s sections, laid one over the other like sheets of paper on a desk.

- Each sheet has two round top corners (`--hs-radius-sheet`) and covers the last 28px of the one before (`--hs-sheet-lap`). On a phone both are 22px.
- Its shadow falls up, onto the sheet it covers (`--hs-shadow-sheet`).
- The homepage, decks, posts and banners use these colours. Every other page uses the site colours, whose names start with `mm-`. Never mix the two in one section.
- No two in a row share a ground: `--hs-sheet`, then cream `--hs-paper`, then `--hs-sheet-green`.
- One sheet carries one idea, under one `Headline`.

The site draws this with its own code, which is not bundled here. The preview is plain markup on the site’s real CSS, copied into `components/bundle.css`.
