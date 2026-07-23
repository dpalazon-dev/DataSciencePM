# dspm

Scaffolds a data science project and installs the six guides its `CLAUDE.md` routes to.

```
node bin/dspm.js init ../my-project
```

No dependencies and no install step: Node 20+ ships everything it uses.

## Commands

| Command | Does |
| --- | --- |
| `dspm init [path]` | Interview, then scaffold the project and install the guides |
| `dspm sync [path]` | Refresh the guides and re-render the `CLAUDE.md` router block |
| `dspm phase [name]` | Show the phases, or move to one |
| `dspm find <question>` | Find the passage that answers it, cited by anchor |
| `dspm read <ref>` | Print a guide, or one section: `read phases.md#modeling` |
| `dspm check [path]` | Audit the project against the guides; exits 1 on an error |
| `dspm checklist [phase]` | What the phase owes, and what closes it |
| `dspm doc [type] [name]` | Start a document the guides prescribe |
| `dspm deep [path]` | Prepare a judging brief for what `check` cannot count |

## init is a configurator, not a form

You describe your situation. It works out the configuration and shows you its reasoning.

The first version did the opposite, and it showed: it opened by asking you to choose between
CRISP-DM, TDSP, Domino and CRISP-ML(Q) — names from a project-management text rather than
anything a practitioner wonders about on a Monday. Nobody chooses TDSP. They choose it
*because* there are four of them and it is going to production. It also never asked how many
people were involved or where the data was, which are the first two things anyone doing the
work already knows.

**It reads what it can.** Language and modelling stack from `pyproject.toml`, `requirements.txt`,
`DESCRIPTION` or the files themselves; whether this is a fresh directory or somebody's
running project; whether there is already CI, Docker, DVC or MLflow. Each of those is a
question not asked. Asking your language with a `pyproject.toml` in front of you is not
looking.

**It asks what only you know** — who is working on this, where the data is, whether anything
about it is sensitive, what has to exist at the end, what it replaces, how it gets delivered. All in your words, and a test fails if any of them names a methodology or a framework.
The questions adapt: asking a lone practitioner who else has to agree the work succeeded is
how a tool announces it was not written for them.

**It asks what kind of work this is, not which library you want.** Nobody sits down needing
scikit-learn; they sit down doing analysis, or fitting a forecast, or running models other
people built. Nine sets, one per role — and if the project already declares its dependencies,
the missing ones are *added* to what is there rather than the file being refused or replaced.
Pins, ordering and comments survive, and `scikit_learn>=1.3` is recognised as scikit-learn
rather than duplicated.

**It derives the rest, with reasons.**

```
Decisions I made for you
  Nothing was asked about method or layout; these follow from your answers.
  Numbered rows are yours to change before anything is written.

   1  Process model  TDSP
                     production-bound and multi-role, which is the case TDSP was written for
   2  Coordination   Data Driven Scrum
                     estimates on this work are unreliable, and capability-based iterations
                     do not pretend otherwise
   3  Layout         TDSP
   4  Delivers       An API service
   ·  Baseline       the manual process it replaces
   ·  Scaffolding    only what is missing — 14 files are already here
```

Only the numbered rows are choices — the rest are consequences, and numbering them would be
an offer the override menu could not honour. Every line carries the sentence that justifies
it, and where a guide settles the question the sentence cites it. That is not decoration: a configurator that cannot say why it chose
something is indistinguishable from one that guessed, and you would have no way to tell.
Anything you disagree with is numbered and changeable before a single file is written.

Two things fall out of the questions that nobody fills in when asked directly. **The baseline**
— `practices.md` requires a non-ML heuristic to compare against, and "what does it replace?"
answers it without the word "baseline" ever appearing. And **where this usually goes wrong**,
said plainly: data that has to be extracted waits on permissions, not code; data that does
not exist yet makes the first deliverable a feasibility answer, and "do not build this" is a
legitimate one.

## The layout is its own axis

`project-structure.md` names four published templates — TDSP, Cookiecutter Data Science,
DSLP, PyScaffold — and dspm implements the first two. Which one you get is **independent of
both the process model and the coordination framework**: the guide is explicit that framework
artefacts (backlog, board, increment) belong in a tracker and are "kept out of the
repository", and CRISP-DM and Domino are phase models with no folder opinion at all. Only
TDSP ships a directory structure, and dspm used to apply it to everyone.

That was a contradiction worth naming: `methodology.md` says TDSP "is a poor fit for a lone
data scientist", and `project-structure.md` says the full document set is "disproportionate"
on a short engagement — while the tool handed both to exactly those people. `--template
cookiecutter` produces 10 folders against TDSP's 17, and every template still honours what
the guide calls non-negotiable: `Sample_Data/` for samples only, `tests/` first-class, and
the charter and exit report, which are never skipped "even on a two-week proof of concept".

## Turning a rule off

One rule that does not fit is otherwise enough to make a team stop running `check` at all —
the classic linter adoption failure. `.dspmrc.json` at the project root disables or downgrades
a rule, and **requires a reason**: a silently disabled rule is indistinguishable from one
nobody understood.

```json
{ "rules": { "provenance": { "status": "off", "reason": "we use DVC; provenance lives there" } } }
```

A disabled rule stays visible in the output as a deliberate choice rather than disappearing,
and an unknown rule id is reported rather than ignored — a typo that silently disables
nothing is worse than an error.

## Asking the guides

```
$ dspm find "when do I stop preparing data"
phases.md#data-preparation
  Data Preparation
  Preparation errors propagate: bad data here becomes wrong insight later.
```

`find` returns the *section*, not the file, which is the difference between an answer
costing a paragraph and costing 2,500 words. What it prints as a citation is what `read`
takes as an argument — `dspm read phases.md#data-preparation` — because a citation you
cannot paste back into the tool is one that makes people open the file instead.

Two things keep it honest. Query terms are stemmed, so "when do I stop **preparing** data"
reaches the section headed "Data **Preparation**" rather than quietly returning its
second-best result. And a section has to be *titled* with something you asked about, or
contain every term, before it counts as a hit — otherwise asking about Kubernetes ingress
returns CRISP-DM, because "controller" and "tuning" brush against "version control" and
"hyperparameter tuning". A search that always returns something is a search that lies.

Inside a project, both commands read that project's installed guides rather than the clone:
those are the ones its `CLAUDE.md` cites and its team reviewed, and answering from a newer
copy would quote text the project does not have.

Headless, the situation is given by flag and the derivation runs exactly as it would
interactively: `--team`, `--data`, `--sensitivity`, `--deliverable`, `--replaces`, `--delivery`.

`--model`, `--framework`, `--template`, `--target`, `--language` and `--stack` are
**overrides**, not answers: passing one means "I know what you would have derived, and I want
this instead". They are validated before the interview starts, so a typo fails loudly rather
than falling back to a derivation you did not ask for.

`dspm init` with no path means the current directory, but only when a human is there to
confirm it at the review step. Headless, it refuses and asks you to name the target or pass
`--yes` — a caller that passes no path scaffolds whatever directory it happened to be
standing in, and that has already happened once during development.

## What `check` cannot count

`check` compares shapes: files exist, TODOs are gone. It cannot tell "hours saved per analyst
per week" from "improve retention" written where a KPI belongs, so a project can pass green
and be a disaster — and a green check manufactures confidence.

`dspm deep` closes that gap without breaking the zero-dependency rule: **it does not call a
model.** It pairs the project's own words with the criterion the guides give for judging them,
and hands the result to whatever agent is already working in the project. dspm asks the
question; the agent in the room answers it.

## Checking a project

`check` is the only part of dspm that can fail a build — everything else is advisory.

```
$ dspm check
✗ Modelling has started and the charter does not say how value is measured
  ⎿ A number you could check in three months, agreed before modelling.
  ⎿ practices.md#decide-what-success-means-before-you-model
```

**Every rule cites the guide section that mandates it.** That is what separates a tool that
teaches from one that nags, it lets someone who disagrees go read the argument, and it means
no rule can be added without pointing at the text that justifies it. A test asserts every
citation resolves to a real anchor, so a rule cannot outlive the advice behind it.

**Errors fail; warnings do not.** Errors are what the guides call non-negotiable or what
cannot be undone — real data reaching a git history is the archetype. That split is what
lets a team put `dspm check` in CI on day one without the build going red over a stub
document.

**Some rules are phase-aware.** An unwritten charter is advice on the first day and a defect
once modelling has started, so a fresh project reports warnings and exits 0, while one that
moved on without doing the work reports errors and exits 1.

`checklist` is the read-only companion: it hands back what the current phase produces and
the **Done when:** line `phases.md` already ends every phase with. Nothing in it has an
opinion — change the guide and the checklist changes. When a process model names a phase the
guides do not cover, such as TDSP's Customer Acceptance, it says so rather than answering
from the nearest section.

## Starting a document

`init` writes the two documents `project-structure.md` says a project never skips. `doc`
covers the rest of the list it describes — `data-dictionary`, `experiment`, `model-card`,
`runbook` — which otherwise get started from the blank page the guide explicitly tells you
not to start from.

The templates are transcribed, not invented: § Data management enumerates field by field
what to record about a data set, and § Documentation states what an experiment design, a
model card and a runbook must contain. A template the tool made up would quietly compete
with the guide it ships, so each one cites its source and a test asserts the citation
resolves. Each document is written to the folder the parsed tree puts it in, and a test
fails if that folder is not in the tree.

Every prompt is a `TODO`, because a heading with nothing under it looks finished from a
distance and a TODO does not — which is also how `check` counts them. Nothing is ever
overwritten: a half-filled model card is worth more than a fresh empty one. Pass a name to
start another, `dspm doc data-dictionary customers`, since a project has more than one data
set and more than one experiment.

The commands compose: `check` reports that `Docs/Data` is empty, `doc data-dictionary`
fills it, and `check` goes quiet.

## What it writes

```
<project>/
  CLAUDE.md                              created, or a marked block spliced into yours
  .claude/dspm/                          the six guides verbatim, plus project.md
  .claude/skills/data-science-pm/        the routing, loaded only when relevant
  Docs/Project/                          Charter.md (from the interview), Exit Report.md
  <the tree>                             parsed from project-structure.md, not defined here
```

## How it looks, and when it doesn't

Every visual decision is in [`src/ui.js`](src/ui.js); nothing else writes an escape
sequence. Three rules, none of which a web idiom has an answer for:

**Colour only when something can render it.** `dspm init > setup.log`, a CI job, an agent
capturing stdout — all get plain bytes. Colour there is corruption, not decoration, and
since the non-interactive path is a first-class mode for this tool, the clean case is the
common one. [NO_COLOR](https://no-color.org) is honoured (present and non-empty disables it,
whatever the value) and `FORCE_COLOR` overrides the TTY check, which is how CI asks for
colour on a pipe.

**Every glyph has an ASCII twin.** A Windows console on a legacy code page renders `✓` as
mojibake, so `sym()` picks per terminal. The fallbacks are strictly ASCII rather than the
cp437 characters such a console can usually manage — if it is not trusted to draw `✓`,
trusting it to draw `√` instead is the same bet with extra steps.

**Width is unknown and changes while running.** Long paths are shortened by us, since
nothing wraps them gracefully on our behalf: relative to the working directory when that is
shorter, `~` for the home directory, and the middle elided last, keeping both ends because
the start says where and the end says what.

The palette is 16-colour ANSI with semantic roles — accent, success, warning, danger — and
the accent is cyan rather than the orange a web palette would reach for, because 16-colour
ANSI has no orange and cyan stays legible on dark and light terminal themes alike.

## Choosing from a list

Two interfaces over the same list, because people reach for both:

```
  Process model (↑↓ or 1-4, enter to confirm)
  ❯ 1 - CRISP-DM      the default; start here unless you have a reason not to
    2 - CRISP-ML(Q)   adds a QA layer; for real robustness or regulatory risk
```

Arrow keys move the selection when the terminal offers raw mode. Typing the number works at
the same time, which is the contract [Cookiecutter](https://github.com/cookiecutter/cookiecutter)
established for this kind of scaffolding tool — its `read_user_choice` renders `1 - option`,
defaults to the first, and re-asks until the answer is valid. Without raw mode dspm degrades
to exactly that numbered prompt.

Two rules regardless of which interface is in use. **An invalid answer is re-asked, never
turned into the default** — quietly selecting something the user did not pick is worse than
asking twice, because they leave believing they chose. And **an option is never allowed to
wrap**: the redraw moves the cursor up by the number of options, so a wrapped line would
desynchronise the list from the second keypress on. Hints are trimmed to fit, and dropped
entirely when the terminal is too narrow for a readable one.

## Streams

**Status goes to stderr. stdout is reserved for data.** Nothing dspm prints today is data,
so `dspm init` writes to stdout exactly nothing — which is the point: it makes
`dspm <command> --json | jq` possible without the JSON writer having to defend itself
against an interleaved progress tick.

Prompts and the selector are on stderr too, since a human reads them, which is also what
lets a command both interview and emit data. `--help` and `--version` stay on stdout because
they are the answer to a question rather than status, so `dspm --help | less` works.

The consequence worth knowing: `dspm init > setup.log` writes an empty file. Use
`2> setup.log`, the same as for git or cargo.

## Four decisions worth knowing

**Nothing is dumped into `CLAUDE.md`, and the split is by *when* the knowledge is needed.**
`CLAUDE.md` loads in every session, so it keeps only what is true of every turn — which
method the project runs, which phase it is in, and the two data rules whose violation cannot
be undone. About **160 tokens**. The routing table, which is only relevant when a data
science question is actually being asked, is the `data-science-pm` **skill**: the docs are
explicit that skills are for "domain knowledge or workflows that are only relevant
sometimes", loaded on demand. It costs nothing until it fires.

The block sits between `<!-- dspm:start -->` and `<!-- dspm:end -->`, so re-running replaces
it and never touches what the project wrote around it.

For scale: the guides themselves are ~30k tokens. Pasting them in would have spent a
project's context before any work began, which is why they were held to 2,500 words each.

**The guide paths are deliberately not `@` imports** — the one thing here most likely to be
"fixed" by someone who has read half the guidance. `@path` is the documented way to
reference a file, and it is wrong for this: [the docs](https://code.claude.com/docs/en/memory)
state that imported files "are expanded and loaded into context at launch", and that
splitting into imports "doesn't reduce context". Importing six guides would load all 30k
tokens every session. The import parser skips code spans, so backticked paths are read on
demand instead. Tests assert that no bare `@` reaches the block and that a project named
`@acme/churn` is backticked rather than imported.

Three smaller consequences of how CLAUDE.md loads: the markers are HTML comments, which are
**stripped before the file enters context**, so the rationale committed next to them is
free; the two data rules carry `IMPORTANT` and `MUST NOT`, because the docs note emphasis
improves adherence and those are the two where being wrong puts real data in a git history;
and every line is measured against the docs' own test — *would removing this cause a
mistake?*

**The folder tree is parsed out of `project-structure.md`.** It is not defined in this
package. The repository's rule is that the scaffold is not invented, and a rule kept by a
comment is a rule that drifts; parsing the guide's own fenced block makes the tool unable to
disagree with the guide. Same for the routing table, which comes from `knowledge/README.md`,
and CRISP-DM's phase list, which comes from the table in `phases.md`.

**The charter is asked before any folder is created.** `project-structure.md` opens with
"write the charter before creating any folder", so a tool that scaffolds first and asks what
the project is afterwards would teach the opposite of the guide it installs. A
non-interactive run cannot invent those answers, so it writes the charter with `TODO`
markers and says so — an unfinished charter should look unfinished.

**Guides come from a local clone first, GitHub second.** A clone is inspectable, is what the
user reviewed, and works offline. The download exists so the tool is usable without one, and
it is announced rather than done silently. Override with `--guides <path>` or `DSPM_GUIDES`.

## Tests

```
npm test          # or: node --test test/
```

They cover what can actually go wrong: that the scaffold still matches the guide it is
parsed from, that re-running does not stack router blocks or eat the team's notes, and that
the interview maps answers onto the right fields. Readline is not under test — `ask.js` has
a driver seam the tests script instead, because faking a TTY on a pipe tests Node rather
than dspm.
