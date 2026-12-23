# Banned fonts, and a look of its own for every venture, 2026-12-23

Status: ruled. Rulings (Krish):

- 2026-12-22: "Instrument Serif is the first font, totally banned. Then go and figure out what other fonts are really commonplace and come up with alternates for me to review and then for you to implement as a hard rule everywhere."
- 2026-12-23, on one type system for all: "I don't want every single one of my ventures to look the same as one another."
- 2026-12-23, on the list: "I agree if you recommend and think they are common but there are definitely ways of using fonts in different ways, even if the font itself is common, so that it doesn't look cliched. The Creative Brain and Vision Brain fonts in the MindMake.co pages are an example of that."

## Change

- `skills/krish-design/references/fonts.json`: the never, banned and watch lists. The only copy.
- `skills/krish-design/references/fonts.md`: the rule, the exception test drawn from the two Mindmake pages, and each venture's own type system.
- `skills/krish-design/SKILL.md`: two anti-defaults in section 6. The dossier template no longer asks for Fraunces and JetBrains Mono, both of which it used to prescribe.
- `scripts/fonts/font-rule.mjs` and `.github/workflows/font-rule.yml`: a check any repository calls from its pull requests. It compares the pull request with its base and fails only on an added use.

## How the lists were drawn

Research on 2026-12-22 counted independent sources that name a font as an AI default: measured site cohorts, detectors' code, published lists and Anthropic's own notes. Three or more sources is banned, fewer is watch. Inter has 16, Space Grotesk 14, Fraunces 11, Instrument Serif 10, Geist 9.

Newsreader, JetBrains Mono and Geist Mono sat on or near the line with contested evidence, so they are on watch. Archivo and Figtree are named by one list Krish shared on 2026-12-23 and little else; Archivo is also the plain text face on the two pages he holds up as the good example, so both are on watch.

## What it does not change

No live look. A repository that uses a banned font today lists it as current until Krish approves its replacement. No venture's locked system is reopened here.

## If it is wrong

A pull request that adds no font fails, or a banned font gets in through a form the script does not read (a font inside a picture, a hosted tool such as Canva, a platform's own setting). The first shows at once as a red check that names the line; the second is caught only by looking. Rollback is removing the job from the callers, or making the workflow report only.
