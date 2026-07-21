# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

A knowledge store on Data Science Project Management, not a software project. There is no
build, no test suite and no application code. The deliverable is structured markdown.

Content is produced by a two-stage pipeline:

1. **Ontology induction** — a taxonomy is induced from a web-scraped corpus and written to
   `ontology/`.
2. **Knowledge distillation** — one markdown file per ontology node is written to
   `knowledge/`, following the contract in [knowledge/SCHEMA.md](knowledge/SCHEMA.md).

Neither stage has run yet. `knowledge/` currently holds only the schema.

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
- **`knowledge/` is flat.** One file per node, `knowledge/<id>.md`, no topic subdirectories.
  The taxonomy will be re-induced and revised; taxonomy-shaped folders would relocate files
  and break every relative link on each pass. Structure belongs in `ontology/`.
- **`ontology/` is the single source of truth for structure.** The `parents` and `related`
  frontmatter fields in node files are generated denormalizations. Never hand-edit them —
  change the graph and regenerate.
- **Relative markdown links, never wikilinks.** The store is meant to be installed into
  projects that are not Obsidian vaults, and this repository is public on GitHub, where
  `[[wikilinks]]` render as broken plain text.
- **`dspm i <variant>` is deferred and must not shape anything.** The README mentions it
  under Vision; it is a future installer that does not exist and is to be designed last,
  once the ontology and the nodes exist. Do not add fields, abstractions or constraints
  because the installer might one day want them. A `variants` frontmatter field was added
  for it and then removed for exactly this reason.
- **The `generar-ontologia` skill does not live here.** It is the user's personal Claude
  Code skill, deliberately removed from this repo in `c69821c`. The repo hosts the output,
  not the tool. Do not re-add it.

## Working with node files

The full contract is in [knowledge/SCHEMA.md](knowledge/SCHEMA.md). The parts most easily
got wrong:

- **Frontmatter is uniform across all node types; bodies are not.** There are six types —
  `topic`, `subtopic`, `methodology`, `role`, `practice`, `concept` — each with its own
  section list. `role` exists because the corpus has a large, clean cluster of role
  articles; it is not a generic ontology type.
- **Provenance is many-to-many, so `sources` is a list.** Several crawled articles can
  collapse into one node (CRISP-DM has three); one article can feed many nodes (a "10
  metrics" listicle feeds ten). Node count is decoupled from record count — 74 usable
  articles are expected to yield roughly 70 nodes at the intended granularity.
- **"X vs Y" articles are not nodes.** They are a source genre, distilled into the
  distinctions section of both nodes they compare and listed in `sources` on both.

## Conventions

Commit messages are in English. Documentation edits and knowledge content are in English;
replies to the user are in Spanish.
