# Brand kits

This tool reads one brand's own source files and makes two things from them in one run:

- the brand's library, `1 Brand kit (permanent)`, ready to go into its folder in Google Drive;
- the files for its Claude design system, under `system/`.

Both carry the same `tokens.json`, byte for byte. The tool writes to a local folder and uploads nothing.

```
node scripts/brand-kit/build.mjs brand-kits/<brand>.json --out <folder>
node scripts/brand-kit/build.mjs check brand-kits/<brand>.json
node scripts/brand-kit/build.mjs index <folder>/<brand>/system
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
   | a JSON file | `{ "json": "brand.json", "key": "colours.ink" }` |
   | only a document | `{ "stated": "#14202b", "in": "docs/brand.md", "text": "Ink is #14202b" }` |

   Add `"at": [1440, 900]` to a size that depends on the screen, and `"repo"` to read from a second repository listed in `"repos"`.
4. Point at each file the same way. A plain path is read from the repository. `{ "npm": "<package>@<version>", "path": ... }`, `{ "url": ... }` and `{ "drop": "<file>" }` need the file's `sha256`. `drop` files live in `brand-kits/files/<brand>/`, committed with the recipe, so anyone can build the kit again. `--drop` points at another folder while you are still choosing them.
   Colours that belong to one page or one piece go in `"asides"`, each with a name and where it may be used. They are shown in the palette, the README and the book, and never join the tokens.
5. Say what each mark is drawn from (`svg`, `markup` inside a component, `shapes` held in code, `letters` set in the brand's own font, or a `row` of those side by side at the widths and gap the brand's page sets) and what each version becomes. A version that is not black, white or as drawn has to name where the brand already uses it, or be marked `"proposed": true`. A mark that exists only as a picture gives a `png` for each version. Its `kind` sets the PNG sizes: `icon` and `square` for a mark, `wide` for a logo or a name, `symbol` for one of a set of small drawings, which needs one size only.
6. Quote the voice, the rules and the biographies from the brand's own documents as `{ "in": "<document>", "text": "<exact words>" }`. The tool checks that the document says them. A rule you had to write yourself is `{ "by": "kit", "text": ... }`, and the kit says so.
   When the document already holds the rule in words an outsider would not follow, write it plainly and point at the document: `{ "text": "<plain words>", "says": { "in": "<document>", "text": "<exact words>" } }`. A number inside a rule is read like any other value: `"text": "Never under {width}px wide.", "values": { "width": { ... } }`.
7. Give every gap a reason in `"none"`. The tool lists what the standard expects and stops at a gap with no reason.
8. Fill in the parts that stop two people making two different things:

   | Key | What it does |
   |---|---|
   | `phone` | `{ "at": [390, 844], "below": "700px" }`. Every type style is then measured at both sizes. Where the site sets a phone apart, give the style its own `"phone": { "fontSize": ... }`. A space or a corner that changes takes `"phone": <where the value is>`, or `true` to measure the same value on a phone. The second size becomes a token called `<name>-phone` |
   | `uses` | Which colours each common job takes. `rule` says it in words and each job names a ground, words, an accent and a line. The pairs are measured. When a button and its keyboard ring, or a thick rule and a thin divider, take different colours, name the columns in `columns` and give each job its own `button`, `ring`, `rule` and `thin`. `then` is a sentence printed under the table |
   | `shows`, on a colour | The grounds a ring, a line or a sign has to be seen on, measured at 3:1 |
   | `smallest` | The one rule for the smallest logo, printed in START HERE and the README |
   | `use`, on an icon | The job of that one file. An icon made from somebody else's artwork also takes `maker`, `licence`, `people` and `ends`, and gets a line in `RIGHTS.csv` |
   | `rights`, on a picture | `"not confirmed"` when nobody has recorded who made it. The kit then says so beside the picture, in START HERE and on the line of every file that shows it. Leave the picture out instead unless Krish has said it may ship |
   | `shape`, on a mark | A sentence, for a drawing that is part of the look and is not a logo. It is listed apart from the logos everywhere, and the print PDF shows it filling its page |
   | `called` and `note`, on a template | The title a PDF viewer or a browser tab shows, and one line for whoever opens the file |
   | `drive` | The address of the kit's folder in Drive, so the Claude system can say where the editable files are |
   | `questions` | What only Krish can answer. Printed in START HERE under the list of proposed files |
   | `notes` | What the maker needs to know and a designer does not, such as the day a rule was set. It goes in `manifest.json` only |
   | `oldGroups` | Older picture groups in a live Claude system: `{ "Films": { "name": "Old films, do not use", "drop": ["moved.png"] } }`. They go last |
9. Write `brand-kits/<brand>.layout.mjs`: the brand book, the pictures it draws, the slides and the email. This is where the brand looks like itself. Do not start from another brand's file. The test fails when two brands share a headline font or a third of their lines.
10. Build it. Then open every page and picture at full size, and give it to someone who did not make it.

## What the layout file gives

One default export. Each function is handed the kit (`k`): `k.mark(thing, ground)`, `k.hex(token, theme)`, `k.colours`, `k.styles`, `k.phones` (the phone size of a style or a space), `k.uses`, `k.words`, `k.pictures`, `k.icons`, `k.files` (every file in the kit so far, for a page that shows the folder) and the rest. `k.slidePages(deck)` draws a template as a page, for a thumbnail. The brand's fonts and `tokens.css` are already on the page.

| Part | What it is |
|---|---|
| `page`, `css(k)` | The size of a page of the brand book, and its styles |
| `book` | `cover`, `logo`, `colours`, `type`, `shape`, `pictures` and `rules`, each returning a page or a list of pages. Any other name is an extra section before the rules. `colours` is also printed as `palette.pdf`, so it has to show each colour's use and RGB |
| `small(k)` | Optional: how wide each picture is printed in the book, as `{ name: { width, on } }`. Pages then use `k.small(name)`. A book over 7 MB cannot be uploaded, and full-size pictures reach that quickly. Leave out `on` for a picture with a clear ground |
| `art` | One drawing for each channel picture the recipe gives no file for |
| `slides` | Text boxes, flat shapes, pictures (with `crop`), either of those cut to an outline of its own (`points`), words with their own `letters` and `gap` spacing, a shape that thins out (`fade`) and a dashed outline for a safe area (`guide`), made into an editable PowerPoint file and its PDF preview. A slide's `notes` become its speaker notes |
| `email` | HTML for each email piece |

## What stops a build

A missing file. A typed value. An alias that leads nowhere. Text under 4.5:1 on its stated ground, in any theme. A font Krish has ruled out, read from the name inside the file. A font with no licence. A picture with no rights line, or showing a person with no live page that already shows them. A recoloured mark with no proof. A quote its document does not hold. A page where words run off, are cut off, are too small or too faint, use another font, use a weight the kit has no file for, or leave one short word alone on a line. A straight quote mark: the tool turns every one, and stops if one is left. Two files with the same role. A list of proposed files in START HERE that differs from the manifest. A font path in `tokens.json` that leads nowhere. A brand book that leaves out a colour, a mark or a rule.

A font that is ruled out for design and still needed for print goes in with `"printOnly": "<why>"`, into `fonts/print only/`, and never into the tokens. Fonts on the "never" list cannot go in at all.

A failed build leaves the last good kit alone, and leaves its pages in `<brand>.part/work` so you can open the one at fault.

## Putting it in place

The tool stops at the folder. To publish, a session with the right to do so:

1. adds each file to the brand's kit folder in Drive and reads its size back;
2. uploads the pictures listed in `system/uploads.json` to the Claude system, and writes the id and the size each one came back with into its `"blob"` and `"size"` (the store tidies an SVG, so its size changes);
3. writes the components and previews, which are the brand's own work and are not made here;
4. runs `index` (with `--onto <file>` for a system that is already live, so its components and older groups stay), and sends `project/design-system.json` last.

## Limits

- Colours are screen colours. The print PDF holds shapes, and a printer converts the colours.
- `letters` needs a static TTF or WOFF of the exact weight. It applies the font's own pair kerning and no ligatures, with the brand's own `spacing` between letters and `wordSpacing` between words.
- A shape in `shapes` may be plain numbers with one read from the source: `{ "fill": "{cut},0 1000,0 1000,1000 0,1000", "values": { "cut": { "code": ..., "match": ..., "times": 1000 } } }`.
- One web file a font weight. For a font split by language, name the Latin file.
- The crop sheet shows roughly what each network covers, on a computer and on a phone. LinkedIn and X publish no exact figures. Check each network's current sizes on the day.
- A blurred shadow in the book is kept by the PDF as a large picture. Draw it as a gradient when the book grows past 7 MB.
- Office programs cannot use a variable font. Give them fixed cuts, each named so that the family is found.
