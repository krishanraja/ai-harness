# Banned fonts, and a look of its own for every venture, 2026-12-23

Status: ruled. Rulings (Krish):

- 2026-12-22: "Instrument Serif is the first font, totally banned. Then go and figure out what other fonts are really commonplace and come up with alternates for me to review and then for you to implement as a hard rule everywhere."
- 2026-12-23, on one type system for all: "I don't want every single one of my ventures to look the same as one another."
- 2026-12-23, on the list: "I agree if you recommend and think they are common but there are definitely ways of using fonts in different ways, even if the font itself is common, so that it doesn't look cliched. The Creative Brain and Vision Brain fonts in the MindMake.co pages are an example of that."

## Change

- `skills/krish-design/references/fonts.json`: the never, banned and watch lists. The only copy.
- `skills/krish-design/references/fonts.md`: the rule, the exception test drawn from the two Mindmake pages, and each venture's own type system.
- `skills/krish-design/SKILL.md`: two anti-defaults in section 6. The dossier template keeps its serif and mono pairing and its JetBrains Mono, and no longer prescribes Fraunces.
- `scripts/fonts/font-rule.mjs` and `.github/workflows/font-rule.yml`: a check any repository calls from its pull requests. It compares the pull request with its base and fails only on an added use.

## How the lists were drawn

Research on 2026-12-22 counted independent sources that name a font as an AI default: measured site cohorts, detectors' code, published lists and Anthropic's own notes. Three or more sources is banned, fewer is watch, and a font on the line with contested evidence went to watch. The count for each font and every page read are in `fonts.json` under `evidence`, not here, so this file never becomes a second copy of the lists.

## What it costs

One check of under a minute on each pull request. Krish is asked once per venture when its type system is settled, which he asked for, and otherwise only when lettering is itself the idea.

## After the first judge run

The panel found the list membership repeated here, no review date, no source list, an exception a session could write by itself, and two allowances of which the skill named one. Each is fixed: one source with its evidence and a review date, a taste ledger id on every exception and a notice on the pull request that adds one, and both allowances in the skill.

## What it does not change

No live look. A repository that uses a banned font today lists it as current until Krish approves its replacement. No venture's locked system is reopened here.

## If it is wrong

A pull request that adds no font fails, or a banned font gets in through a form the script does not read (a font inside a picture, a hosted tool such as Canva, a platform's own setting). The first shows at once as a red check that names the line; the second is caught only by looking. Rollback is removing the job from the callers, or making the workflow report only.
