# Brand kits

This tool reads one brand's own source files and makes two things from them in one run:

- the brand's library, `1 Brand kit (permanent)`, ready to go into its folder in Google Drive;
- the files for its Claude design system, under `system/`.

Beside them it writes `made-from.json`, for the maker only: the repositories, the commits, where each value and file came from and the notes. Never put it in Drive or in the Claude system. Nothing else the tool writes names a repository, a commit or a file of the website's code, because a kit's CSS and tokens go out with every page made from them. The build stops at a line that does.

Both carry the same `tokens.json`, byte for byte. The tool writes to a local folder and uploads nothing.

```
node scripts/brand-kit/build.mjs brand-kits/<brand>.json --out <folder>
node scripts/brand-kit/build.mjs check brand-kits/<brand>.json
node scripts/brand-kit/components.mjs brand-kits/<brand>.json --out <folder>
node scripts/brand-kit/build.mjs index <folder>/<brand>/system
node scripts/brand-kit/used.mjs <folder>/<brand>
node scripts/test-brand-kit.mjs
```

`check` compares the commit in the recipe with `origin/main` and names every value that has changed. It ends with exit code 1 when one has, so the kit needs making again.

It needs Node, git, a checkout of the brand's repository beside this one (or `--repos <folders>`), and Playwright with Chromium. Set `BRAND_KIT_PLAYWRIGHT` to a `node_modules` folder that has Playwright. `--no-browser` skips the pictures and PDFs, for a quick look at everything else.

## Add a brand

1. Copy `fixture/saltmarsh-ferry.json` to `brand-kits/<brand>.json`. The invented ferry uses every part of a recipe.
2. Name the repository and the full commit you read from. Nothing is read from a working tree, so another session's half-finished edit cannot get in.
3. Point at each value. Do not type one.

   | The value is in | Write |
   |---|---|
   | a stylesheet | `{ "css": "src/site.css", "scope": ":root", "var": "--ink" }`, with `"prop"` for an ordinary property and `"with"` for other rules to look in |
   | code | `{ "code": "src/card.ts", "match": "zen: \"(#[0-9a-f]{6})\"" }`, a pattern that matches once |
   | code, as a bare number in steps | `{ "code": ..., "match": "mt-(\\d+)", "times": 4 }`: Tailwind's `mt-10` is 10 steps of 4 pixels |
   | a JSON file | `{ "json": "brand.json", "key": "colours.ink" }` |
   | only a document | `{ "stated": "#14202b", "in": "docs/brand.md", "text": "Ink is #14202b" }` |

   Add `"at": [1440, 900]` to a size that depends on the screen, and `"repo"` to read from a second repository listed in `"repos"`.
4. Point at each file the same way. A plain path is read from the repository. `{ "npm": "<package>@<version>", "path": ... }`, `{ "url": ... }` and `{ "drop": "<file>" }` need the file's `sha256`. `drop` files live in `brand-kits/files/<brand>/`, committed with the recipe, so anyone can build the kit again. `--drop` points at another folder while you are still choosing them.
   Colours that belong to one page or one piece go in `"asides"`, each with a name and where it may be used. They are shown in the palette, the README and the book, and never join the tokens.
5. Say what each mark is drawn from (`svg`, `markup` inside a component, `shapes` held in code, `letters` set in the brand's own font, a `barcode`, or a `row` of those side by side at the widths and gap the brand's page sets) and what each version becomes. A version that is not black, white or as drawn has to name where the brand already uses it, or be marked `"proposed": true`. A mark that exists only as a picture gives a `png` for each version, or a list of them, the one to use first. Its `kind` sets the PNG sizes: `icon` and `square` for a mark, `wide` for a logo or a name, `symbol` for one of a set of small drawings, which needs one size only. `"widths": [2376, 1188]` on a mark sets other PNG widths. `"only": "<why>"` is for a mark that may be drawn one way, so the kit gives that reason once and does not ask for the other versions, and a second drawing of the same mark says `"only": true`.
   A barcode is `{ "barcode": { "text", "patterns", "stop", "start", "quiet", "tall" } }`, where the four in the middle say where the brand's own code keeps the bar widths. It must keep ten bars of white on each side. Read every export back with a scanner before you ship it.
6. Quote the voice, the rules and the biographies from the brand's own documents as `{ "in": "<document>", "text": "<exact words>" }`. The tool checks that the document says them. A rule you had to write yourself is `{ "by": "kit", "text": ... }`, and the kit says so.
   When the document already holds the rule in words an outsider would not follow, write it plainly and point at the document: `{ "text": "<plain words>", "says": { "in": "<document>", "text": "<exact words>" } }`. A number inside a rule is read like any other value: `"text": "Never under {width}px wide.", "values": { "width": { ... } }`.
7. Give every gap a reason in `"none"`. The tool lists what the standard expects and stops at a gap with no reason.
   A line in `leftOut` takes `"never": true` for something that was never made, so it is not called left out, and `"manifestOnly": true` for something only the maker needs to know.
8. Fill in the parts that stop two people making two different things:

   | Key | What it does |
   |---|---|
   | `phone` | `{ "at": [390, 844], "below": "700px" }`. `below` is the last width that is a phone. Where the site changes at `min-width: 768px`, write `767.98px`, and the kit says "under 768px wide". Every type style is then measured at both sizes. Where the site sets a phone apart, give the style its own `"phone": { "fontSize": ... }`. A space or a corner that changes takes `"phone": <where the value is>`, or `true` to measure the same value on a phone. The second size becomes a token called `<name>-phone` |
   | `steps`, on a style or a space | Where the site changes this size at a width, when that is another rule than the one the value is read from. Most need nothing: the tool reads every `min-width`, `max-width` and container rule for the same selector, and prints each step in the README, `palette.txt` and `tokens.css`. The steps have to arrive at the measured size. Where they do not, the README says that the size was not read, and never that it is always the same. A phone size the sheet changes and the recipe does not name stops the build |
   | `boxes` | For a size that follows a container and not the window: `{ "plans": { "is": "the list of plans", "window": 1280 } }` gives the container's name in the stylesheet a name in plain words, and the window at which it reaches that width |
   | `uses` | Which colours each common job takes. `rule` says it in words and each job names a ground, words, an accent and a line. The pairs are measured. When a button and its keyboard ring, or a thick rule and a thin divider, take different colours, name the columns in `columns` and give each job its own `button`, `ring`, `rule` and `thin`. `then` is a sentence printed under the table |
   | `shows`, on a colour | The grounds a ring, a line or a sign has to be seen on, measured at 3:1 |
   | `smallest` | The one rule for the smallest logo, printed in START HERE and the README |
   | `use`, on an icon | The job of that one file. An icon made from somebody else's artwork also takes `maker`, `licence`, `people` and `ends`, and gets a line in `RIGHTS.csv` |
   | `rights`, on a picture | `"not confirmed"` when nobody has recorded who made it. The picture then stays out of the kit, and START HERE says so in the words of its `called`. A layout finds it in `k.held`, with its size and no file. To ship it as it is, add `"allowed": { "words": "<Krish's exact words>", "on": "2026-12-27" }`. The kit then says the rights are not confirmed beside the picture, in START HERE and on the line of every file that shows it |
   | `waits`, on a biography | A line printed above it, for words that must not be used yet: what is wrong with them and what to use instead |
   | `classPrefix` | `"kr-"` puts that in front of every type class, so adding `tokens.css` to a website cannot restyle the site's own `.row` or `.button`. The kit and the Claude system use the same names |
   | `guests` | `true` when people outside the company read the kit or its Claude system. It then names nobody inside and no private folder, and the build stops at a line that does |
   | `clean`, on a picture | `true` takes out the hidden notes a drawing or photo program left in a PNG or a JPEG, with every pixel as it was. Without it such a picture stops the build |
   | `rights`, on a mark | `{ "maker", "licence", "people" }` when the mark is not wholly the brand's own drawing, such as one that began as a template. It goes in `RIGHTS.csv` and the manifest |
   | `shows`, in a style's `sample` | What a person reads there, when the words in the source hold code. A sample that shows code stops the build |
   | `onPhone`, on a space | What to say in the phone column when the answer is not a number, such as `the full width` |
   | `shape`, on a mark | A sentence, for a drawing that is part of the look and is not a logo. It is listed apart from the logos everywhere, and the print PDF shows it filling its page |
   | `label`, `note` and `stretches`, on a mark | What a screen reader says for the picture, one more sentence for the guide, and `true` for a drawing that may be made wider or lower, such as a barcode |
   | `only`, `as` and `instead`, on a font | For a site that takes a few characters from a second font because its own draws them badly. `"only": "()"` names the characters, `as` is the name the site loads that font under, and `instead` is the font they stand in for. The templates then set those characters in the second font by themselves, and `tokens.json` and `tokens.css` give that font its range of characters, so that it never sets the height of a line |
   | `logoNote` | One sentence under the list of logos in the Claude system, such as which versions are still proposed |
   | `use`, on a font | The job of that one file, printed in the guide |
   | `onTheWeb`, on a type family | How to set it on a website, where the ready-made class and the variable do not give the same letters |
   | `called` and `note`, on a template | The title a PDF viewer or a browser tab shows, and one line for whoever opens the file |
   | `wide`, on a type family | For a headline set at another width of a variable font. `family` is then the font that is wide by itself, for design tools, and `wide` names the family whose web file has the width axis. Each style reads its `fontStretch` from the site. `tokens.css` sets both |
   | `drive` | The address of the kit's folder in Drive, so the Claude system can say where the editable files are |
   | `beware`, on a colour | One line printed beside it in the kit's `tokens.css`, for a colour that is easily taken for another |
   | `questions` | What only Krish can answer. Printed in START HERE under the list of proposed files |
   | `windows` | For a size the tool cannot follow through the window widths, what to say about it in the size table, by the name of the style |
   | `notALogo`, on a mark | A drawing kept with the logos that is not one, such as a character. It is left off the printer's sheet of logos |
   | `noVector`, on a mark | What to say when no vector of it exists, if the usual line is not true of this brand |
   | `notes` | What the maker needs to know and a designer does not, such as the day a rule was set. It goes in `made-from.json` only |
   | `oldGroups` | Older picture groups in a live Claude system: `{ "Films": { "name": "Films from before the redesign", "drop": ["moved.png"] } }`. They go last |
   | `start` | The jobs people do most, each `{ "job": "A deck", "text": "`Templates/ferry-deck.pptx`." }`, with every file name in backticks. START HERE is then one page: these jobs, the main colours, the fonts and what is missing. Every other file is explained in `00 WHICH FILE GOES WHERE.txt`. The build stops at a name that is not in the kit |
   | `edition` | `2` for a kit made from 27 December 2026 on. The guide to every file is then `01 WHICH FILE GOES WHERE.txt`, beside START HERE, and has a section for the pictures. The phone sizes say their job in words, `tokens.css` carries the spaces and corners that step or grow with the window, and a sheet that is only for looking at has the status `guide` |
   | `edition` 3 | Everything in 2. START HERE gives the colours of every ground, names `manifest.json`, and says all of what the typeface is for. The sheet of logos for a printer is proposed while any logo on it is |
   | `kinds` | With `edition` 2, one line for each kind of picture in `Imagery/`: `{ "note": "<one sentence for all of them>", "list": [{ "starts": "cover", "job": "Beside a name." }] }`. `starts` is how the names begin. The build stops at a picture no line covers. `credit: true` beside `list` names who made each picture on its own line and says a licence they all share once |
   | `laidOut` | `{ "maker": ..., "licence": ... }` for the pictures this builder lays out from the brand's own drawings, so `RIGHTS.csv` does not say the brand's site made them. `print` gives the sheet of logos for a printer a maker and a licence of its own, for a brand where one mark's maker is not known |
| `rightsLine` | The rights sentence on the picture pages of the Claude system, when the usual one is not true of this brand |
| `owns` | What Krish owns, for the sentence that introduces him the first time a page names him: "Krish Raja, who owns <this>". The brand's name if it is not given, and `false` where he is the brand |
| `office` | What PowerPoint is told the brand's colours are: `text`, `ground`, `text2`, `ground2`, `link`, `visited` and six `accents`, each a token's name, the most used first. A new shape takes the first accent and a new text box takes the brand's font. `keep` lists the words on a template that nobody changes, as patterns, and `words` names the type family for new text |
| `lowWindow` | For a site that makes type smaller in a low window: the height it starts at, the sizes, and the sentence that says so |
| `smallScreen` | One sentence, `{ "text": "..." }`, for type that gets smaller on a very small screen. It goes in `palette.txt` and the Claude README |
| `larger`, on a mark | One more PNG, this many pixels wide, such as `2000` |
| `wordsTo`, on a channel picture | `[1040, "<why>"]` when words have to stop before the safe area does. The build stops when it is past the safe area |
   | `large`, on a colour | The grounds where the colour is only for words of 24 pixels or more, measured at 3:1. The palette then says large words and small words apart |
   | `{ "text": ... }`, in a job in `uses` | A cell whose answer is not one colour, such as a match that takes its two clubs' colours |
   | `window`, beside `at` on a size | For a size measured against a box: `at` is the box, and `window` is the window that gives the box that size, which is what a reader is told |
   | `wholeSizes` | `true` prints type sizes as whole pixels wherever a person reads them, in START HERE, the README and the book (`k.whole(size)` in a layout). `tokens.json` and `tokens.css` keep the exact figures |
   | `large`, on a picture | `{ "drop": "<file>", "sha256": "...", "origin": "<where it was found>" }`: a bigger original of a picture the site shows small. The kit adds it as `<name>-large-<width>w.jpg` beside the site's own copy, and `k.picture` uses it when the drawing needs the room |
   | `small`, on a picture | `true` when no larger copy exists. Its line in `RIGHTS.csv` then says how wide it may be used |
   | `webWidth`, on a picture | How wide its web copy is, when 1600 pixels is more than a page needs |
   | `status`, on one version of a mark | When that version alone is approved, live or proposed |
9. Write `brand-kits/<brand>.layout.mjs`: the brand book, the pictures it draws, the slides and the email. This is where the brand looks like itself. Do not start from another brand's file. The test fails when two brands share a headline font or a third of their lines.
10. Build it. Then open every page and picture at full size, and give it to someone who did not make it.

## What the layout file gives

One default export. Each function is handed the kit (`k`): `k.mark(thing, ground)`, `k.hex(token, theme)`, `k.colours`, `k.styles`, `k.phones` (the phone size of a style or a space), `k.uses`, `k.words`, `k.pictures`, `k.icons`, `k.files` (every file in the kit so far, for a page that shows the folder) and the rest. `k.slidePages(deck)` draws a template as a page, for a thumbnail. The brand's fonts and `tokens.css` are already on the page.

| Part | What it is |
|---|---|
| `page`, `css(k)` | The size of a page of the brand book, and its styles |
| `book` | `cover`, `logo`, `colours`, `type`, `shape`, `pictures` and `rules`, each returning a page or a list of pages. Any other name is an extra section before the rules. `k.bands(name)` gives the widths where a size steps, as `[from, to, step]`. `colours` is also printed as `palette.pdf`, so it has to show each colour's use and RGB |
| `small(k)` | Optional: how wide each picture is printed in the book, as `{ name: { width, on } }`. It takes a name from Imagery or from Channel art. Pages then use `k.small(name)`. A book over 7 MB cannot be uploaded, and full-size pictures reach that quickly. Leave out `on` for a picture with a clear ground |
| `art` | One drawing for each channel picture the recipe gives no file for |
| `slides` | Text boxes, flat shapes, pictures (with `crop`), either of those cut to an outline of its own (`points`), words with their own `letters` spacing, one `title` for each slide, one giant figure that gets smaller by itself (`figures`), a shape that thins out (`fade`) and a dashed outline for a safe area (`guide`), made into an editable PowerPoint file and its PDF preview. Boxes in a row that share a `group` name become one named group. A slide's `notes` become its speaker notes, and the builder adds to them how many letters each place on that slide holds, which it measures. A wider space between words (`gap`) stops the build: PowerPoint gives typed words the settings of the first letter, so everything that makes a headline look right has to hold for the whole line. `aside` marks a line that is only for whoever edits the slide, and `still` a line that is not to be typed over |
| `email` | HTML for each email piece |

## The component pages

Each piece in the Claude system (a button, a heading, a form field) has a page that shows it and a page of rules. They are kept in `brand-kits/components/<brand>/`, in the folders the system uses. After a build, and once the pictures have their upload ids, this writes them into `system/project/`:

```
node scripts/brand-kit/components.mjs brand-kits/<brand>.json --out <folder> [--ids <file>]
```

`--ids` takes a saved answer of the Claude `list_assets` tool and fills in the ids that are missing from `uploads.json`. It matches pictures by their bytes. From the same recipe commit and the same pictures, the pages come out byte for byte the same.

| File | What it is |
|---|---|
| `<Name>/README.md` | The rules for one piece. Its first line is the name |
| `<Name>/preview.html` | Its `@dsCard` line, its own styles between `<style>` and `</style>`, and its body. The rest of the page is added. A page that has to be whole, such as the cover, starts with `<!DOCTYPE` after the card line and is copied as it is |
| `<Name>/<Name>.d.ts`, `index.d.ts` | What a piece can be given |
| `page.css` | Classes that only lay out the previews. A rule for a bare tag such as `p` or `body` stops the run: everybody else loads `bundle.css` alone, so it belongs there |
| `bundle.css`, `bundle.js` | The pieces themselves. Where they are built from the site's own components, `bundle.mjs` makes both. It is given `file`, which turns a picture's name into its address. It needs esbuild, and postcss if it reads a stylesheet, from `BRAND_KIT_MODULES` (a `node_modules` folder) or a checkout beside this one that has them |
| `set.json` | The system's name for code, the libraries it loads, lines for its README and the site's rules to copy. `"least": 13` beside those rules sets any smaller label at 13px, takes it out of capitals and closes wide letter spacing, for a brand whose own rule is ahead of its live site |
| `grounds`, in `set.json` | Every ground a piece may stand on, and how each piece is asked for: `{ "on": { "ink": { "class": "band-ink" } }, "pieces": [{ "piece": "Button", "props": { "label": "Go" }, "on": ["ink"] }] }`. `within` names a piece the page is wrapped in, `class` a class on the page, and `known` a fault the live site has too, with why it is kept |
| `project/` | Pages that belong elsewhere in the system |

Nothing that can be read is typed. Write these in any of the files:

| Write | It becomes |
|---|---|
| `{{file Logos/mindmake-logo-on-dark.svg}}` | the address of that uploaded picture |
| `{{token mm-bg paper}}` | a token's value, in one theme when it has several |
| `{{aside Creative Brain: Cream}}` | a colour from the recipe's `asides` |
| `{{site}}` | the site's own rules that `set.json` names, by selector, with the ones inside `@media`, `@supports`, `@container` and `@layer` |
| `{{types Brand Header}}` | the types of those pieces, in that order |
| `{{data Logos/mindmake-mark-black.svg}}` | the picture itself, written into the code, up to 40,000 bytes. `bundle.js` and `bundle.css` take their pictures this way, because an uploaded address only works inside Claude. The run stops at a bundle that asks Claude for a picture |

A picture, token or colour the kit does not have stops the run, and the last good pages stay as they were.

Then open them all, at five widths from 1440 down to a phone, and every piece on every ground:

```
node scripts/brand-kit/preview.mjs <folder>/<brand>/system --set brand-kits/components/<brand>/set.json --shots <folder>
```

It fails words, a button's edge or a keyboard ring that cannot be seen on a ground, words outside the window or over other words, and anything that does not load. It also names the cards whose first height is not the one in their own first line. A preview shows a piece where it looks right. This looks where it might not, and opens each fold to look at what is inside it. It needs a `BRAND_KIT_MODULES` folder that has react 18.

A rule of the site that needs the site's own wrapper around the piece leaves a plain browser button on any other page. `"within": ".mm-site"` beside the site's rules in `set.json` makes each one stand by itself, with the same weight. `"as": [["<text in a rule>", "<new text>"]]` beside one group of rules gives a rule the site has for a button to a link too. A size in one file that points at names another file sets takes `"where": { "--name": { "css": ..., "var": ... } }`.

## Somebody uses it

A template looks right with its own words. Run this on the finished kit before anybody else opens it:

```
node scripts/brand-kit/used.mjs <folder>/<brand> [--shots <folder>] [--only slides|web|nav]
```

It reads every template exactly as it ships, before any word is changed: a line that turns over by itself, words that touch and a preview that is not a picture of its file are faults. Then it fills every place on every slide to the length its own note calls safe, and then with one short word, changes the match, the reading or the name the way the note says and no more, and adds a new shape and a new text box. LibreOffice draws each one with the kit's own fonts. Then it builds the web pieces, with other words, into a plain page outside Claude at six sizes of window. It fails on words over words or over a drawing, words off the slide, its margins or a banner's safe area, a colour or a word left behind, a place with no stated length, a change the note never says to make, a font or a first colour that is not the brand's, words nobody can read on their ground, a headline that touches what is under it, and a file that is not in the folder. It needs `soffice`, `pdftohtml` and the two folders above, and CI does not have them, so run it yourself and say that you did.

What each brand's own people change is in `brand-kits/used/<brand>.mjs`: `slides` for the longest names and the figures from 0 to 1,000, `web` for the pieces, `pages` for a page made from `tokens.css` alone, and `known` for a fault the live site has too, with the reason it is kept. Look at the pictures as well. The check knows what was asked of it and nothing more.

`nav` presses every link and button of the pieces that take a reader somewhere, on a phone and on a computer: each piece's own example from its page (`examples`), cases with addresses and with actions (`cases`), and previews (`previews`). A piece passes when every place in `all` can be reached, leads where it says, and the one in `current` is marked and looks different.

## Maker pages

A picture of one match, one reading or one result is never a slide that somebody edits by following a note. That was tried three times, and each time a fact and its drawing came apart. Those pictures are made with a maker page: one file in `Templates/` that opens in Chrome or Edge with no internet, has a few boxes to fill in, draws the finished picture with the brand's own drawing code and fonts, refuses what it cannot draw truthfully and says why, and saves a PNG at the right size.

- The shell every maker shares is `scripts/brand-kit/maker/`. A brand's own part is `brand-kits/makers/<brand>/`: `maker.mjs` says which of the product's code to read and which pieces it draws, `page.mjs` holds the boxes, the drawing and the refusals, and the stylesheet lays the pictures out.
- Name it in the recipe with `"maker": { "title": ... }`. The build writes `Templates/<brand>-maker.html`, draws each piece's own example, and hands it to the layout as `k.made('<piece>')`, so the slides and the book show what the page really makes. Slide files the page takes the place of leave the folder of current templates, in Drive and in the design system, and are kept in its archive.
- Slides stay for words: decks, one-pagers, banners and statements.

Test it with what the business really produces:

```
node scripts/brand-kit/makers.mjs <kit>/Templates/<brand>-maker.html --spec brand-kits/used/<brand>.maker.mjs [--only <words>] [--from <n> --to <n>] [--shots <folder>]
```

`draw` lists cases that must come out, `refuse` lists cases that must not, with the reason a person has to be given, and `seen` looks at each picture. Say in the file where each list came from.

## What stops a build

A missing file. A typed value. An alias that leads nowhere. Text under 4.5:1 on its stated ground, in any theme. A font Krish has ruled out, read from the name inside the file. A font with no licence. A picture with no rights line, or showing a person with no live page that already shows them. A recoloured mark with no proof. A quote its document does not hold. A page where words run off, are cut off, are too small or too faint, use another font, use a weight the kit has no file for, or leave one short word alone on a line. Two pieces of text over each other, or a line drawn through words. A picture that carries hidden notes, inside a slide deck too. Words left behind for the maker, a value nobody filled in, and a claim that a file opens in a program: say what it was made for and what has not been tested. A banner whose words leave the safe area that the kit prints beside it. A straight quote mark: the tool turns every one, and stops if one is left, except inside `<pre>`, where a command is kept as typed. Two files with the same role. A list of proposed files in START HERE that differs from the manifest. A font path in `tokens.json` that leads nowhere. A brand book that leaves out a colour, a mark or a rule.

A font that is ruled out for design and still needed for print goes in with `"printOnly": "<why>"`, into `fonts/print only/`, and never into the tokens. Fonts on the "never" list cannot go in at all.

A failed build leaves the last good kit alone, and leaves its pages in `<brand>.part/work` so you can open the one at fault.

## Putting it in place

The tool stops at the folder. To publish, a session with the right to do so:

1. adds each file to the brand's kit folder in Drive and reads its size back, then moves the copy it replaced into the kit's own `_Archive (replaced <date>)` folder, only when this work uploaded that copy, and deletes nothing;
2. uploads the pictures listed in `system/uploads.json` to the Claude system, and writes the id and the size each one came back with into its `"blob"` and `"size"` (the store tidies an SVG, so its size changes);
3. runs `components.mjs`, for a brand that has component pages, opens each page that changed, and sends them;
4. runs `index` (with `--ids` and the saved answer of list_assets, so each picture is named by the id it really has, `--onto <file>` for a system that is already live, so its older groups stay, and `--note` when the look was not read from a live website), and sends `project/design-system.json` last.

## Limits

- Two builds of the same recipe give the same bytes, except now and then a PDF that holds a table: Chromium numbers the table cells for screen readers itself, and the numbers can move. The pages and the words are the same. Compare the pages before you send such a file again.
- Colours are screen colours. The print PDF holds shapes, and a printer converts the colours.
- `letters` needs a static TTF or WOFF of the exact weight. It applies the font's own pair kerning and no ligatures, with the brand's own `spacing` between letters and `wordSpacing` between words.
- A shape in `shapes` may be plain numbers with one read from the source: `{ "fill": "{cut},0 1000,0 1000,1000 0,1000", "values": { "cut": { "code": ..., "match": ..., "times": 1000 } } }`.
- One web file a font weight. For a font split by language, name the Latin file.
- The crop sheet shows roughly what each network covers, on a computer and on a phone. LinkedIn and X publish no exact figures for what they cover, though LinkedIn’s help page gives the size of a banner. Check each network's current sizes on the day.
- Chromium prints a page a fraction smaller than its sheet, which leaves a thin line down the edge. The builder prints each page slightly over size and trims the sheet to it, so every page's own colour reaches the last pixel.
- A blurred shadow in the book is kept by the PDF as a large picture. Draw it as a gradient when the book grows past 7 MB.
- Office programs cannot use a variable font. Give them fixed cuts, each named so that the family is found.
