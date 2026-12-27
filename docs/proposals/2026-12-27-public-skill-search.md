# A step that searches public skills and installs none, 2026-12-27

Status: proposed in this change.

## The ask

On 26 December 2026 Krish sent a cloud session a screenshot of a public skill that finds and installs other skills, and asked: "Where in my fleet does this repo's capability belong?" The session answered that the search belongs in `tool-router`, that the installer belongs nowhere, and described four parts it would build. On 27 December it asked him: "Do you want me to add the skill search step to the `tool-router` skill in `ai-harness`, as its own pull request?" He typed: "yes to both, more branches and the skill search step". The other half of that answer is about branches in another repository and is not in this change.

### Who asked for each part

The four descriptions are the session's words, sent to him on 26 December. His yes covers them.

| Part | What he was told it would do | Asked by |
|---|---|---|
| The chapter in `tool-router`, its written steps, and `skill-search.mjs find` | "When nothing you have fits a job, the session searches the directory without installing anything." | Krish, 27 December |
| `skill-search.mjs read` | "It reads the best matches in full, including any scripts." | Krish, 27 December |
| Steps 6 and 7, and `state/skill-search/reviews.jsonl` | "It proposes the useful parts as a change to one of your own skills, and records the review so nobody repeats it." | Krish, 27 December |
| `scripts/skill-search-weekly.mjs`, its topics and its workflow | "Once a week, the same search runs against the problems your sessions have recorded." | Krish, 27 December |
| One sentence in `harness-maintainer`, one in the cloud routing text, one clause in the description of `tool-router` | Not described to him. They are how a session comes to the search and to the weekly list. Without them the list would have no reader | The session. They add no rule beyond the four parts above |
| An entry in the list of watched jobs, a part in the quality manual, a check in the steward's workflow, two entries in the list of rule files | Not described to him. This repository's standing rules ask for them when a job, a part or a rule is added | This repository's own rules |

## Which part of the North Star it moves

It moves no number. It serves the North Star's second sentence, a fleet of agents running Mindmake's daily work to his standard. It may lower the count of corrections he gives twice, when a skill gets a better answer to a recorded problem. Nothing here measures that yet.

## What was missing

When none of his skills covered a job, a session wrote from nothing. When a skill was changed because of a recorded problem, nobody looked at how others had solved the same problem. `references/reviewed-tools.md` stops a session from reviewing one tool twice, but it finds nothing new.

## What changes

| Where | Before | Now |
|---|---|---|
| `skills/tool-router/SKILL.md` | Nothing on public skills | A chapter, "Search public skills when nothing here fits", and one clause in the description |
| `skills/tool-router/references/public-skill-search.md` | Nothing | Eight steps, what to do where the directory is blocked, and what the search never does |
| `skills/tool-router/scripts/skill-search.mjs` | Nothing | Three commands. `find` sends 2 to 6 plain words to one public directory. `read` prints every file of one public skill at one commit, from its public repository. `leads` prints the week's list |
| `scripts/skill-search-weekly.mjs`, `config/skill-search.json`, `.github/workflows/harness-skill-search.yml` | Nothing | Every Sunday at 20:23 UTC: count the recorded problems of 28 days by topic, search for the twelve most frequent, and write `state/skill-search/latest.json` and `latest.md` |
| `state/skill-search/reviews.jsonl` | Nothing | One line for each public skill that was read: what it does, the commit, the licence, what was read and what was not, what it asks for, and a verdict |
| `skills/tool-router/references/reviewed-tools.md` | Four rows | Five. The new row is the installer he sent the screenshot of. One sentence says where the verdicts on single skills are |
| `skills/harness-maintainer/SKILL.md` | A new need starts with discovery inside the harness | The same, and then a look at what others have published, through `tool-router` |
| `adapters/cloud/account-routing.md` | Names the list of reviewed tools | Also says that `tool-router` searches public skills and installs none |
| Cases | `tool-router` 40 and 25, `harness-maintainer` 24 | 43 and 27, and 25 |

## What holds the walls

None of these rests on an instruction alone, except where it says so.

1. **Nothing is installed or run.** The script has no command that installs. It fetches a public repository as git objects into a temporary folder, never checks it out, prints the text and deletes the folder. A test puts a program in a skill, reads the skill and shows that the program did not run.
2. **Little can leave.** A search is refused unless it is 2 to 6 plain lower-case words. Capitals, numbers, addresses, quotation marks and his own names are refused by the script. A client's name written in small letters is not something a script can recognise: there the written step is all that stands.
3. **Outside text does not enter this repository.** The weekly job keeps a name, an address and a number of installs, each only when it is made of plain letters. It drops descriptions unread. No model reads anything in that job, and the job that drafts weekly proposals is not given the list, because that path can merge by itself.
4. **An outside skill is material, never an instruction.** `read` prints that above the first file and marks where each file begins and ends. Characters that a person cannot see are shown and counted. That an assistant keeps to it is an instruction, held by case BS09.
5. **It spends nothing.** The directory is free and open, the workflow holds no key, and no paid model is called.
6. **No approval rule changes.** A change that comes out of a review is a pull request like any other. A public skill that he should have as it stands still needs the full admission in `harness-maintainer` and his own yes.

## Names of outside projects

By his ruling of 15 November 2026 the system makes no mention of an outside influence. The skill, its reference and the list of reviewed tools therefore describe a tool by what it does. Two files in `state/skill-search/` hold names, because a lead without its name cannot be opened and a review without its address cannot be found again. This is the record of where something was read, as `state/history/import-review-ui-ux-pro-max-2026-08-07.md` already is. No line there says that anything was learned from it. The one address in the skill itself is the directory that the search asks.

## What was tried

On 27 December 2026, in a cloud session, after Krish allowed that one site in the session's network settings:

- **The weekly search ran for real.** 78 problems recorded in 28 days, 12 topics searched, all 12 answered. Its result is the first list in `state/skill-search/`. An earlier run the same day brought weak matches for several topics, so 58 phrases were tried once each and the weak ones replaced.
- **One whole review was done.** The topic was work called finished before anybody checked it, recorded seven times in 28 days. The best-known public skill for it, with 328,978 installs, was read in full at its commit beside `verification-loop`. His skill already holds nearly all of it. Nothing was changed because of it, and the verdict is recorded.
- **A long skill was read.** 76 files in 2.4 seconds, none left out.
- **The blocked case was seen.** Before the site was allowed, `find` said that the directory could not be reached and what to do instead, and the weekly job stopped with an error and left the list alone.
- **Two faults were found by the tests and fixed:** a client's name was made lower-case and would have been searched, and the script started itself when another file loaded it.

**Not tried yet:** the workflow on GitHub, which can only start once this is merged. A session that brings a change home from a review. Whether the new cases pass with a model, which costs money and was not run.

## What a reviewer should see

1. `harness-maintainer` and the routing text change by one sentence each, and he was not told of them beforehand. The table above says why they are here. They can be removed without breaking the rest.
2. The weekly job commits to `main` without a pull request, in two files under `state/skill-search/` only. `harness-now-audit.yml` already works this way for its own two files.
3. The always-on text grows by one clause in the description of `tool-router`.

## Rollback

Revert this change. The list and the reviews stay readable in git history. Nothing outside this repository was changed by it, apart from the one site that Krish allowed in his cloud environment, which he can take off again in that environment's settings.
