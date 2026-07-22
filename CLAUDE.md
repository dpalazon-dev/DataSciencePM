# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

A knowledge store on Data Science Project Management, plus the tool that installs it. The
deliverable is structured markdown; the code exists only to put it in a project.

Three stages, all run:

1. **Ontology induction** — a taxonomy induced from a web-scraped corpus into `ontology/`:
   192 concepts, 204 is-a edges, 93 typed relations, from 79 documents.
2. **Knowledge distillation** — **six guides** in `knowledge/`, one per top-level branch,
   following the contract in [knowledge/SCHEMA.md](knowledge/SCHEMA.md). Not one file per
   node; see the invariant below for why.
3. **Installation** — `tools/dspm`, a zero-dependency Node CLI that scaffolds a project and
   installs the guides. See [tools/dspm/README.md](tools/dspm/README.md).

Checks, both of which should pass before committing:

- `python scripts/check_guides.py` — guide length, frontmatter, anchor health, links
- `node --test "tools/dspm/test/*.test.mjs"` — the installer

## The corpus

Two Apify `website-content-crawler` exports, each a CSV with `url` and `markdown` columns.
They live outside the repository; they are input, not content.

- **Primary** — a full crawl of **datascience-pm.com**, 114 rows, of which 74 are content.
- **Supplementary** — 6 rows from authoritative external sources (Wikipedia, Microsoft
  Learn, ml4devs, MachineLearningMastery, IBM), of which 5 are kept.

After filtering, **79 documents / ~678k characters**. Facts that are expensive to
rediscover, recorded in full in [NOTES.md](NOTES.md):

- **About a third of the primary rows are navigational noise** — category, author, tag and
  blog archives, plus terms-of-service and privacy-policy boilerplate. They must be filtered
  before induction or they poison it. NOTES.md carries the exact discard regex.
- **The site's own categories and its internal link graph are usable signal.** The
  categories seeded the top taxonomy level; internal-link centrality gives a pruning
  criterion for which nodes deserve full treatment versus a stub.
- **The corpus skews toward life-cycle and process models.** Roughly half the primary
  articles are methodology pieces, and all five supplementary documents deepen that same
  branch. Since edge weight is the number of supporting documents, a uniform pruning
  threshold preserves that branch in more detail than Teams and Roles or Product Management.
  This reflects the corpus, not necessarily the domain — watch for it when reviewing.

## Invariants

These are settled decisions with reasons behind them. Read NOTES.md before overriding one.

- **Content is written in English.** Conversation with the user is in Spanish, and
  [NOTES.md](NOTES.md) is kept in Spanish as a working log. Everything that ships as
  knowledge — README, schema, node files — is English.
- **`knowledge/` is six guides, one per top-level ontology branch** — not one file per
  concept. A file per node would mean 192 files, most of them a few sentences: a cloud of
  fragments, not a store. Concepts are headings with stable anchors, so
  `life-cycle-models.md#crisp-dm` is as precise as a dedicated file would have been while
  keeping the reader in context. A seventh guide would mean the ontology grew a seventh
  branch, never a manual decision. Full contract in [knowledge/SCHEMA.md](knowledge/SCHEMA.md).
- **`ontology/` is the single source of truth for structure.** The `parents` and `related`
  frontmatter fields in node files are generated denormalizations. Never hand-edit them —
  change the graph and regenerate.
- **Concept anchors in the guides are generated too.** `<a id="...">` tags come from
  `scripts/add_concept_anchors.py`, which strips and re-places all of them on every run.
  Hand-adding one is pointless — the next run deletes it. If a concept has no anchor, the
  guide does not name it: fix the prose, not the anchor. Run `scripts/check_guides.py`
  after; it fails on duplicate ids and on anchors parked in `At a glance` or `Sources`,
  because both leave every link resolving while sending the reader to the wrong place.
- **Relative markdown links, never wikilinks.** The store is meant to be installed into
  projects that are not Obsidian vaults, and this repository is public on GitHub, where
  `[[wikilinks]]` render as broken plain text.
- **`tools/dspm` is the point of the repository, and it does shape the guides.** This
  reverses an earlier invariant, deliberately. While the installer was an undefined
  someday-tool it was right to keep it from dictating the schema, and a speculative
  `variants` field was removed on those grounds. It is no longer speculative: the repo
  exists to scaffold a data science project and drop guides into it that the project's
  `CLAUDE.md` references. Design for that consumer.
- **The consumer is an AI agent working in a project, so length is a hard constraint.** Six
  guides at 8,000 words is ~75k tokens and eats a project's context before work starts.
  Guides target 1,500–2,500 words, are prescriptive rather than encyclopedic, and each loads
  independently.
- **Installed Claude Code tooling does not live here.** The repository hosts the knowledge
  and the installer that ships it, not the assistants that help write either. The
  `generar-ontologia` skill was removed on these grounds in `c69821c`; the
  `cli-ui-designer` agent, installed later to help with the CLI's output, was kept out for
  the same reason. `.claude/agents/` and `.claude/skills/` are git-ignored — install what
  you like, it stays on your machine. `.claude/launch.json` is different and is tracked:
  it describes how to run *this* project, not how to work on it.

## Working with the guides

The full contract is in [knowledge/SCHEMA.md](knowledge/SCHEMA.md). The parts most easily
got wrong:

- **The ontology supplies the outline.** Heading levels map to graph depth, and sections are
  ordered by edge weight — heaviest first — so CRISP-DM (28 articles) precedes KDDS (2)
  without anyone deciding by taste. Never invent a section the graph lacks or drop one it
  has; change the graph and regenerate.
- **Section length follows evidence.** A concept backed by 28 articles earns paragraphs; one
  backed by 2 earns two sentences. Padding a thin section to match a thick one manufactures
  confidence the corpus does not support.
- **Concept type shapes the beats, not the file.** methodology, role, practice and concept
  each have their own beats after the opening definition. `role` exists because the corpus
  has a large clean cluster of role articles; it is not a generic ontology type.
- **A multi-parent concept is written once**, under its best-supported parent, and linked by
  anchor from the others.
- **Typed relations are the cross-references.** The 19 that cross a branch are the links
  between guides, and they are why six files read as one store.
- **Provenance is many-to-many.** Several articles collapse into one concept (CRISP-DM has
  three); one article feeds many (a "10 metrics" listicle feeds ten). Each guide closes with
  a concept-to-articles table.
- **"X vs Y" articles are not sections.** They are a source genre, distilled into the
  distinctions beat of both concepts they compare and listed under both in Sources.

## Conventions

Commit messages are in English. Documentation edits and knowledge content are in English;
replies to the user are in Spanish.
