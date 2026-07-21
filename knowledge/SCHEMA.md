# Per-node markdown schema

Every file in `knowledge/` is one ontology node. This document defines the contract those
files follow, so that the knowledge store can be read by humans, rendered on GitHub, and
sliced programmatically by the planned `dspm i <variant>` installer.

## Design constraints

The schema is driven by two consumers, and where they conflict the installer wins:

1. **A human browsing** the repo or a vault — wants prose, headings, working links.
2. **`dspm i <variant>`** installing a slice into a new project — wants uniform, filterable
   metadata, self-contained nodes, and a cheap index that does not require opening bodies.

Three consequences:

- **Frontmatter is identical across all node types.** Tooling parses one shape.
- **Bodies differ by type.** A methodology and a role have genuinely different structure;
  forcing one template produces empty sections.
- **`summary` lives in frontmatter**, so indexes and installer manifests can be built
  without reading a single body.

## File layout

```
knowledge/<id>.md
```

Flat, one file per node, no topic subdirectories. The taxonomy lives in `ontology/`, not in
the directory tree. This is deliberate: the taxonomy is re-induced and revised, and
taxonomy-shaped folders would relocate files and break every relative link on each run.
Filenames stay stable for the life of the node.

`<id>` is a lowercase kebab-case slug and is the node's stable identity. Renaming an `id` is
a breaking change.

## Frontmatter

Required on every node, in this order:

```yaml
---
id: crisp-dm
title: CRISP-DM
type: methodology
parents: [process-models]
summary: >
  A six-phase process model for data mining and data science projects, published in 1999
  and still the most widely used lifecycle in practice.
aliases: [Cross-Industry Standard Process for Data Mining]
related: [semma, kdd, tdsp]
variants: [general, project-management]
maturity: stable
sources:
  - https://www.datascience-pm.com/crisp-dm-2/
  - https://www.datascience-pm.com/crisp-dm-still-most-popular/
  - https://www.datascience-pm.com/crisp-dm-for-data-science-teams-5-actions-to-consider/
---
```

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable slug; must equal the filename without `.md`. |
| `title` | string | Human-readable display name. |
| `type` | enum | `topic` · `subtopic` · `methodology` · `role` · `practice` · `concept`. |
| `parents` | list of ids | Backbone edge, upward. **Generated** — see below. |
| `summary` | string | One sentence. Definitional, not promotional. Feeds indexes. |
| `aliases` | list of strings | Expansions and synonyms. Empty list if none. |
| `related` | list of ids | Non-taxonomic links. **Generated** — see below. |
| `variants` | list of strings | Which `dspm i` variants include this node. Drives slicing. |
| `maturity` | enum | `stub` · `draft` · `stable`. |
| `sources` | list of URLs | Provenance: the crawled records this node was distilled from. |

### `parents` and `related` are generated, not hand-written

`ontology/` is the single source of truth for graph structure. These two fields are
denormalized copies, regenerated from the graph on build so that a node file carries its own
context when installed in isolation. Editing them by hand desynchronizes the two
representations — change the graph instead.

### Provenance is many-to-many

`sources` is a list because the record-to-node mapping runs both ways. Several crawled
articles can collapse into one node (CRISP-DM has three). One article can feed many nodes
(a "10 metrics" listicle feeds ten). Node count is therefore decoupled from record count.

## Bodies by type

Sections appear in the order given. Omit a section only when it genuinely does not apply;
prefer a short honest section to a padded one. `See also` closes every non-index node and
renders `related` as relative links.

### `topic` / `subtopic` — index nodes

```markdown
## Scope
## Contents      <- generated child index
## Where to start
```

### `methodology`

```markdown
## Overview
## When to use
## When not to use
## Phases
## Inputs and outputs
## Trade-offs
## Adoption checklist
## See also
```

### `role`

```markdown
## Purpose
## Responsibilities
## Skills
## Interfaces        <- who this role works with, and on what
## Distinctions      <- versus adjacent roles
## Anti-patterns
## See also
```

### `practice`

```markdown
## Practice          <- one imperative sentence
## Rationale
## How to apply
## Signals you are not doing it
## Exceptions
## See also
```

### `concept`

```markdown
## Definition
## Why it matters
## Key distinctions
## In practice
## Pitfalls
## See also
```

## Comparison articles are not nodes

Source articles of the form "X vs Y" are a genre, not an ontology node. They are distilled
into the `Key distinctions` section of a `concept` node, or the `Distinctions` section of a
`role` node — feeding both sides of the comparison, and listed in `sources` on both.

## Linking

Relative markdown links only:

```markdown
See also:
- [SEMMA](semma.md)
- [Data Science Life Cycle](data-science-life-cycle.md)
```

Not wikilinks. The store is meant to be installed into projects that are not Obsidian
vaults, and this repository renders on GitHub, where `[[wikilinks]]` appear as broken plain
text. Relative links work in GitHub, Obsidian, and any plain editor.

## Language

Content is written in English.
