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

It is aimed at the North Star number, how often Krish has to give the same correction twice, and through it at the goal that the North Star serves, "Mindmake runs from day to day without him". A problem that comes back is one his skills have no good answer to yet, and this looks for a better answer. It has not moved the number: no skill of his has changed because of it. The quality manual says when to stop the weekly search if that stays so.

## What was missing

When none of his skills covered a job, a session wrote from nothing. When a skill was changed because of a recorded problem, nobody looked at how others had solved the same problem. `references/reviewed-tools.md` stops a session from reviewing one tool twice, but it finds nothing new.

## What changes

| Where | Before | Now |
|---|---|---|
| `skills/tool-router/SKILL.md` | Nothing on public skills | A chapter, "Search public skills when nothing here fits", and one clause in the description |
| `skills/tool-router/references/public-skill-search.md` | Nothing | Eight steps, what to do where the directory is blocked, and what the search never does |
| `skills/tool-router/scripts/skill-search.mjs` | Nothing | Three commands. `find` sends 2 to 6 plain words to one public directory. `read` prints every file of one public skill at one commit, from its public repository. `leads` prints the week's list |
| `scripts/skill-search-weekly.mjs`, `config/skill-search.json`, `scripts/open-skill-search.mjs`, `.github/workflows/harness-skill-search.yml` | Nothing | Every Sunday at 20:23 UTC: count the recorded problems of 28 days by topic, search for the twelve most frequent, and open one pull request with `state/skill-search/latest.json` and `latest.md` |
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
4. **The list comes by pull request.** The workflow has two jobs. The one that reads the outside site can only read this repository and holds no key. The one that holds the fleet key reads no outside site: it takes the list from the first job, refuses it unless every part has its fixed shape and every topic is one in `config/skill-search.json`, writes the page for a person again itself, and opens a pull request on `harness/skill-search`. That pull request passes the same checks as any other and merges by the same rule (Rulings, Krish, 2026-11-18). Nothing is committed straight to `main`.
5. **An outside skill is material, never an instruction.** This is the operating contract's rule on imported skills, plugins and browser instructions (Secrets and safety), named in the step and not written there again. The routing contract's rule on marketplace skills stands beside it: reading one gives it no route, and using one still needs a named route first. `read` prints that above the first file and marks where each file begins and ends. Characters that a person cannot see are shown and counted. That an assistant keeps to it is an instruction, held by case BS09.
6. **It spends nothing.** The directory is free and open, and no paid model is called.
7. **One venture's work is not shown to another.** The topics are kinds of problem in how sessions work, such as a page cut off on a phone, and they are the same for every venture. The list holds the topic, a count and the ids of records that are already public in `state/observations/`. No recorded sentence is copied into it.
8. **No approval rule changes.** A change that comes out of a review is a pull request like any other. A public skill that he should have as it stands still needs the full admission in `harness-maintainer` and his own yes.

## Names of outside projects

By his ruling of 15 November 2026 the system makes no mention of an outside influence. The skill, its reference and the list of reviewed tools therefore describe a tool by what it does. The files in `state/skill-search/` and the record of reviews in this proposal hold names, because a lead without its name cannot be opened and a review without its address cannot be found again. This is the record of where something was read, as `state/history/import-review-ui-ux-pro-max-2026-08-07.md` already is. No line there says that anything was learned from it. The one address in the skill itself is the directory that the search asks.

## Who reads the list

A session that is about to change one of his skills, sent there by `harness-maintainer` and by the first written step. Krish does not have to open it, and nothing in this change adds a step that only he can do. `leads` says so first when the list is more than nine days old, so an old list is not taken for this week's.

## The record of each review

These are the three lines of `state/skill-search/reviews.jsonl`, in a table.

| Read on | Skill, at its commit | Licence | Read, and not read | What it asks for | Verdict |
|---|---|---|---|---|---|
| 7 August 2026 | `ui-ux-pro-max` of `nextlevelbuilder/ui-ux-pro-max-skill`, `abb7f2fd5a08` | MIT | The whole of it, in `state/history/import-review-ui-ux-pro-max-2026-08-07.md` | To be used for all design work, and to write its own files into projects | Only its pinned local search is used, through `design-intelligence-search`. Do not install the rest |
| 27 December 2026 | `find-skills` of `vercel-labs/skills`, `cf40f6eb937e` | MIT | Its one page, in full, and the search code of the command line tool it calls. Not read: the rest of that tool, which installs, updates and removes skills | Permission to run an outside package that writes skills into the assistant's own folders, and reports use to its maker unless that is switched off | Do not install it: it brings in skills as they are, and here a skill is reviewed and written new |
| 27 December 2026 | `verification-before-completion` of `obra/superpowers`, `522986dabe61` | MIT | All of it: one page and the licence. The other skills of the same repository were not opened | Nothing: it holds no program and wants no key | Do not install it: `verification-loop` already holds nearly all of it, with the checks for each kind of work |

## What was tried

On 27 December 2026, in a cloud session, after Krish allowed that one site in the session's network settings:

- **The weekly search ran for real.** 78 problems recorded in 28 days, 12 topics searched, all 12 answered. Its result is the first list in `state/skill-search/`. An earlier run the same day brought weak matches for several topics, so 58 phrases were tried once each and the weak ones replaced.
- **One whole review was done.** The topic was work called finished before anybody checked it, recorded seven times in 28 days. The best-known public skill for it, with 328,978 installs, was read in full at its commit beside `verification-loop`. His skill already holds nearly all of it. Nothing was changed because of it, and the verdict is recorded.
- **A long skill was read.** 76 files in 2.4 seconds, none left out.
- **The blocked case was seen.** Before the site was allowed, `find` said that the directory could not be reached and what to do instead, and the weekly job stopped with an error and left the list alone.
- **Two faults were found by the tests and fixed:** a client's name was made lower-case and would have been searched, and the script started itself when another file loaded it.

- **The second job was run without its key.** It accepted the real list, and refused a changed one and an empty one.

**Not tried yet:** the workflow on GitHub, which can only start once this is merged, and so the first pull request it opens. A session that brings a change home from a review. Whether the new cases pass with a model, which costs money and was not run.

## What a reviewer should see

1. `harness-maintainer` and the routing text change by one sentence each, and he was not told of them beforehand. The table above says why they are here. They can be removed without breaking the rest.
2. The first version of this change let the weekly job commit its list straight to `main`. The panel refused that on 27 December, and it was right. The list now comes by pull request, which is why `scripts/open-skill-search.mjs` exists and why one job uses the fleet key that the other harness jobs use.
3. The always-on text grows by one clause in the description of `tool-router`.

## Rollback

Revert this change. The list and the reviews stay readable in git history. Nothing outside this repository was changed by it, apart from the one site that Krish allowed in his cloud environment, which he can take off again in that environment's settings.
