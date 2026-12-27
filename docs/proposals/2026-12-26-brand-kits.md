# One builder for every brand's library and Claude design system

Status: built and tested on an invented brand, then used for its first real one, mind/make. Admitted when this change merges.

Ruling (Krish, 2026-12-26): every brand gets a refreshed Claude design system and one standard brand library in its venture folder.

## Who asked

Krish, 26 December 2026: "when this is done, build out new Claude Design Systems for each brand, and upgrade and standardize and refresh all my Brand Asset Libraries in each Venture folder". That the builder and the recipes live in this repository, with one recipe a brand, is a session's decision and not his words.

## The problem

Each venture's library was made by hand at a different time. Colours were copied into Google Drive and into Claude separately, so they disagreed with the live sites and with each other. At least two design systems still showed fonts Krish has since ruled out. No file said where a picture came from or whether it could be used.

## What changes

| Place | What is there now |
|---|---|
| `scripts/brand-kit/` | The builder. Node, with no packages added. It uses the Playwright a neighbouring checkout already has |
| `scripts/brand-kit/fixture/` | An invented rowing ferry that proves it, with two openly licensed fonts. It is never uploaded |
| `brand-kits/` | Where each brand's recipe and pages go. Empty today except for its README |
| `scripts/test-brand-kit.mjs` | The test, now run on every pull request by `validate.yml` |
| `README.md`, `docs/QUALITY_MANUAL.md` | A pointer, and an entry that says how to judge a kit |

The builder reads a brand's values from named files at one commit. It stops when something is missing, unlicensed, unreadable or ruled out, and says what. Each brand's pages are its own file, so only the order of the sections is shared.

Make Your Mind Up keeps its own builder.

## What was checked

- `node scripts/test-brand-kit.mjs`, and the same with `--browser`, pass. The second makes the kit twice and finds the same bytes.
- Every page, picture and slide of the invented brand was opened and looked at. The slides were also opened in LibreOffice and match their previews.
- The readers were tried, read only, on real files from eight ventures' repositories. That found two faults the invented brand had hidden. Bars in one mark lost their size, and some web fonts name themselves "Thin". Both are fixed, and the first has a test.

## What it does not change

The builder uploads, sends and publishes nothing, and changes no permission. Adding files to Drive or to a Claude system still needs the approval it needed before. Old folders are not moved or deleted.

## Which part of the North Star it moves

The harness's number is corrections Krish had to give twice in a week. A look he has ruled on is now read from one place, and a ruled-out font stops the build, so he should not have to correct the same colour or font in Drive after correcting it on a site. That is expected and not measured.

## Upkeep

After a brand's look changes, run `check`, move the recipe's commit forward and build again. Nothing runs on a schedule.

## If it is wrong

Remove the two folders, the test and its place in `validate.yml` in one pull request. The kits already in Drive stay as they are: they are ordinary files and do not need the builder.
