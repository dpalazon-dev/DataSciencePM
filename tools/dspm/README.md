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

Flags — `--name`, `--model`, `--framework`, `--guides <path>`, `--yes` — exist so a
non-interactive caller can answer the same questions. `--model` is one of `crisp-dm`,
`crisp-ml-q`, `tdsp`, `domino`; `--framework` one of `data-driven-scrum`, `scrum`,
`kanban`, `none`.

## What it writes

```
<project>/
  CLAUDE.md              created, or a marked block spliced into yours
  .claude/dspm/          the six guides verbatim, plus project.md
  Docs/Project/          Charter.md (from the interview), Exit Report.md
  <the tree>             parsed from project-structure.md, not defined here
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

## Four decisions worth knowing

**The block in `CLAUDE.md` is a router, not a dump.** Pasting six guides would cost roughly
30k tokens and spend a project's context before any work began — which is why the guides
were held to 2,500 words each in the first place. The block says *when to read which file*.
It sits between `<!-- dspm:start -->` and `<!-- dspm:end -->`, so re-running replaces it and
never touches what the project wrote around it.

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
