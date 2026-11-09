# Knowledge store schema

`knowledge/` holds **seven guides**. They are the artefact `tools/dspm` installs into a new
data science project, and the artefact that project's `CLAUDE.md` references. This document
is the contract they follow.

## Who reads these

An AI coding agent working inside a data science project, and the person working alongside
it. Not a browser of an encyclopedia.

That single fact settles most of what follows:

- **Length is a hard constraint, not a preference.** Seven guides at 8,000 words each is
  ~88k tokens. A project that references all of them has spent its context before any work
  begins. Each guide targets **1,500–2,500 words** and is capped at 2,500. The cap binds:
  after the DAMA-DMBOK ingest every guide sits within 15 words of it, and further growth in
  the graph now costs prose rather than adding it.
- **The register is prescriptive.** Not "CRISP-DM has six phases" but "do not start data
  work until the business objective is written down and agreed". State what to do, what to
  produce, and when to stop.
- **Each guide loads independently.** A project may reference one without the others, so a
  guide never assumes a sibling has been read. Cross-references are links, not dependencies.

## The seven guides

Cut by what someone setting up a project needs to decide, not by the shape of the corpus.

| File | Answers |
| --- | --- |
| `methodology.md` | Which life cycle to follow, and how to combine it with an agile framework |
| `phases.md` | What to do and what to produce in each phase |
| `project-structure.md` | Folder layout, artefacts, documentation, reproducibility |
| `roles-and-collaboration.md` | Who does what, how the team is structured, which ceremonies |
| `practices.md` | Metrics, risk, quality, maturity |
| `ai-assisted-delivery.md` | Running AI/GenAI projects and working with AI assistants |
| `data-governance.md` | Who decides about data, and the policy, quality and privacy bar |

`knowledge/README.md` indexes them and states what each is for, so an agent can pick without
loading all seven.

The count is not fixed by the ontology's branch count — the mapping from branch to guide is
deliberately many-to-many, recorded in `MAPPING.md`. `data-governance.md` was added on the
stated criterion and not because the graph grew a `Data Governance` branch: none of the other
six answers who decides about the data, what policy binds it, what quality bar it must clear,
or which privacy law applies. That question had no home.

## Frontmatter

```yaml
---
id: methodology
title: Choosing and running a data science life cycle
summary: >
  Pick a process model, decide how much agile to wrap around it, and know when a
  lighter or heavier method is the right call.
applies_to: [any data science project]
concepts: 31
sources: 47
maturity: draft
---
```

| Field | Notes |
| --- | --- |
| `id` | Slug; equals the filename without `.md`. |
| `title` | A sentence describing the job, not a category name. |
| `summary` | One sentence. What the reader can decide after reading it. |
| `applies_to` | When this guide is worth loading. Used by the installer and by the reader. |
| `concepts` | Ontology concepts covered. **Generated.** |
| `sources` | Distinct corpus articles drawn on. **Generated.** |
| `maturity` | `stub` · `draft` · `stable`. |

## Body

Open with an **At a glance** block: three to six bullets carrying the guide's operative
advice. An agent that reads only this block should still act correctly. Everything after it
is elaboration.

Then `##` sections per decision or phase, with `###` only where a section genuinely
subdivides. Heading text stays stable, since anchors are the addressing mechanism:
`methodology.md#crisp-dm` must keep working once a project references it.

Close with **Sources**, a compact list of the corpus articles behind the guide. Web sources
are markdown links. Book sources have no URL and are cited by edition, chapter and section —
`DAMA-DMBOK 2nd ed., ch. 3 Data Governance, §2.9-2.10` — which is precise enough to find the
passage and honest about the fact that the reader needs the book.

## What the ontology is for now

It stopped being the file index. It is the scaffolding that keeps the guides honest:

- **Coverage.** `MAPPING.md` records which ontology concepts each guide must cover, so
  nothing in the graph is silently dropped and nothing is invented outside it. The only
  concepts a guide may leave unmentioned are the container nodes the induction created to
  group things and that no source article names.
- **Ordering and emphasis.** Edge weight is how many source documents support a concept.
  CRISP-DM (28 articles) leads its section; KDDS (2) gets a clause. **Section length follows
  evidence** — padding a thin topic to match a thick one manufactures confidence the corpus
  does not have.
- **Cross-references.** The typed relations, and especially those that cross a branch, are
  the links between guides.
- **Provenance.** `ontology/subgraphs/` records which articles mention each concept.

## Install contract

`tools/dspm` copies the guides into a target project and wires them up. What it writes:

```
<project>/
  .claude/dspm/            the seven guides, verbatim
  <scaffolding>            folders and starter files for the chosen variant
  CLAUDE.md                created, or appended to between markers
```

Rules the guides must satisfy for this to work:

- **Self-contained.** No links outside `.claude/dspm/` except to public URLs. A relative
  link to `../../ontology/` would dangle once installed.
- **Verbatim copy.** The installer does not rewrite guide content. What is reviewed here is
  what lands in the project.
- **Marked insertion.** The `CLAUDE.md` block is delimited so re-running the installer
  replaces it instead of duplicating it, and never touches text the project owns.

A **variant** selects the scaffolding profile, not the guides. All seven are always installed,
which is affordable precisely because they are short — the earlier per-node design would
have forced slicing.

## Conventions

- **Content is written in English.**
- **Relative markdown links, never wikilinks.** The store installs into projects that are
  not Obsidian vaults, and this repository renders on GitHub, where `[[wikilinks]]` appear
  as broken plain text.
- **"X vs Y" source articles are not sections.** They are a genre, distilled into the
  distinction that matters for the decision at hand.
- **Never restructure a guide by hand to fit prose.** Coverage comes from `MAPPING.md`;
  change the mapping, not the guide's silence.
