# Fonts: what is banned, and how a common font earns its place

The lists, the evidence for each ban and the date they were last reviewed live in `fonts.json` beside this file, the only source. Any font named elsewhere, here included, is an example and never says which list it is on. `scripts/fonts/font-rule.mjs` reads the lists and fails a pull request that adds a banned font to any repository that calls it.

## The rule

1. **Never:** Instrument Serif. No exception (Krish, 2026-12-22: "Instrument Serif is the first font, totally banned").
2. **Banned by default:** the `banned` list. These are the faces AI tools reach for, each named by at least three independent sources. Do not add one to anything Krish or an engine produces: a site, app, email, video, caption, card, deck, document or prompt that asks for one.
3. **Watch:** the `watch` list is allowed. Its evidence is thin or contested. Do not reach for one as the answer to "not Inter"; have a reason that belongs to the venture.
4. **Already in use:** a banned font that is live today stays until that venture has a replacement Krish approved on a rendered picture. List it under `current_until_replaced` in that repository's `font-rule.json` so its daily work goes on, and delete it from there when the replacement lands. The rule changes no look by itself.

## The exception: a common font, used in a way nobody else would

Krish, 2026-12-23: "there are definitely ways of using fonts in different ways, even if the font itself is common, so that it doesn't look cliched. The Creative Brain and Vision Brain fonts in the MindMake.co pages are an example of that."

What those pages do: the words are ordinary letters, and the lettering performs the idea. "Your taste is a superpower" is strung from strands the reader can pull and pluck. "You see it before it exists" is out of reach until a gold lens passes over it. The supporting text stays plain.

A font on the `banned` list may be used when all three hold:

- **It does something.** The letterforms are built, cut, moved or lit so that they carry this idea. Test: set the same words in the font's normal cut. If nothing is lost, it is the default use and it fails. A colour, a gradient, an italic word, tight tracking or a big size alone is the default use.
- **It is the moment, not the system.** One headline or piece of lettering. Body text, labels, buttons and captions do not qualify.
- **Krish approved it on the rendered picture.** Record it in `font-rule.json` at the root of that repository:

```json
{ "current_until_replaced": [],
  "exceptions": [{ "font": "Poppins", "files": ["public/art/title.js"], "does": "what the letters do, in one line",
                   "approved_on": "2026-12-23", "words": "his exact words",
                   "taste_report": "the report_id report_to_taste_engine gave for those words" }] }
```

Never write an entry without his words. Send them to `report_to_taste_engine` first and record the id it returns, so the approval can be read back from his own ledger. The check refuses an incomplete entry, refuses Instrument Serif in any, and puts a notice on the pull request naming every entry it adds, so none arrives unseen.

He is asked for this only when a venture's type system is settled (once each) or when a piece of lettering is itself the idea (rare). Nothing else waits on him: any font off the banned list needs no approval from this rule.

## Every venture has its own type system

Krish, 2026-12-23: "I don't want every single one of my ventures to look the same as one another." What is shared is this list, never a look.

- Each venture writes down its own headline, reading, interface and code faces, with sizes and weights, so its engine never guesses.
- No two ventures share a headline face. Before proposing one, put it beside the other ventures' current headlines and check that nobody would mistake one for another.
- Control Center is its own tool. It is never the template for a venture.

## Changing the lists

The lists describe a habit of AI tools, so they age. After the `review_by` date in `fonts.json` the check still works but says the list is due: a session redoes the count, updates `evidence` and both dates, and proposes what moved.

Krish decides. A session proposes, with the sources that name the font. A font that starts turning up everywhere moves from `watch` to `banned` the same way.
