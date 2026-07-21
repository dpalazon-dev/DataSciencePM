# Knowledge store schema

`knowledge/` holds **six guides**, one per top-level branch of the ontology, plus an index.
This document is the contract they follow.

## Why six files and not one per concept

An earlier version of this schema specified one markdown file per ontology node. That would
have produced 192 files, most of them a few sentences long — a cloud of fragments rather
than a knowledge store. A reader looking up CRISP-DM wants it in context with the process
models it competes with, not alone in its own file.

Addressability is what a file-per-node was really buying, and **anchors buy it without the
fragmentation**: `life-cycle-models.md#crisp-dm` is exactly as precise as `crisp-dm.md`
would have been, and it lands the reader inside a coherent document.

The corpus is a further argument. It is 79 articles; distilling them into 192 fragments and
then wanting to reunify is a sign the granularity was wrong.

## Files

```
knowledge/README.md                          index across the six guides
knowledge/life-cycle-models.md               42 concepts
knowledge/project-practices.md               42
knowledge/agile-and-iterative-methods.md     37
knowledge/teams-and-roles.md                 35
knowledge/ai-and-ml-project-management.md    22
knowledge/product-management.md              15
```

One file per first-level branch of `ontology/ontology.json`. Filenames are the kebab-case
slug of the branch label. Adding a seventh guide means the ontology grew a seventh branch —
never a manual decision.

## Frontmatter

Per guide, not per concept:

```yaml
---
id: life-cycle-models
title: Life Cycle Models
summary: >
  Process models and life cycles for data science work — CRISP-DM, SEMMA, TDSP, OSEMN and
  the phase vocabulary they share.
concepts: 42
sources: 47
maturity: draft
---
```

| Field | Notes |
| --- | --- |
| `id` | Slug; equals the filename without `.md`. |
| `title` | The branch label from the ontology, verbatim. |
| `summary` | One sentence. Definitional, not promotional. |
| `concepts` | Ontology concepts covered. **Generated** — count from the graph. |
| `sources` | Distinct corpus articles drawn on. **Generated.** |
| `maturity` | `stub` · `draft` · `stable`. |

## Structure

The ontology supplies the outline. Never invent a section the graph does not have, and
never omit one it does.

| Markdown | Ontology |
| --- | --- |
| `#` | the branch — one per guide, matches `title` |
| `##` | its children (level 2) |
| `###` | their children (level 3) |

Heading text is the concept label **verbatim**, so the anchor is derived deterministically:
GitHub lowercases it, turns spaces into hyphens and drops the rest, giving
`CRISP-ML(Q)` → `#crisp-mlq`. Renaming a concept in the ontology renames its anchor, which
is correct — it is a rename.

**Order sections by edge weight, heaviest first.** The graph already records how many
documents support each parent-child edge; that ordering puts CRISP-DM (28 articles) above
Knowledge Discovery in Data Science (2) without anyone deciding by taste. Ties break
alphabetically.

**A concept with more than one parent is written once**, under its best-supported parent,
and referenced from the others by anchor link. The ontology's `parents` list says which.

## Section length follows evidence

The guides are not uniform, and should not be. A concept backed by 28 articles earns
several paragraphs; one backed by 2 earns two or three sentences. Padding a thin section to
match a thick one manufactures confidence the corpus does not support.

`ontology/ontology.json` carries the edge weights and `ontology/subgraphs/` records which
articles mention each concept, so the budget is knowable before writing.

## Section shape by concept type

Every section opens with a **definitional sentence** — what the thing is, no throat-clearing.
After that the beats depend on what kind of concept it is:

| Type | Beats after the definition |
| --- | --- |
| **methodology** | when to use · when not to · phases · trade-offs |
| **role** | purpose · responsibilities · how it differs from adjacent roles |
| **practice** | the practice as an imperative · rationale · how to apply · exceptions |
| **concept** | why it matters · distinctions · pitfalls |

These are beats, not headings. A short section covers them in a paragraph; a long one may
give them their own `####`. Do not emit an empty beat — omit it.

## Typed relations become cross-references

The 93 typed relations in the ontology are the store's connective tissue. Render them as a
compact line closing the section:

```markdown
**Related** — has phase: [Business Understanding](#business-understanding) ·
uses: [Scrum](agile-and-iterative-methods.md#scrum) ·
compares with: [SEMMA](#semma)
```

Same guide → anchor link. Different guide → relative file link plus anchor. The 19 relations
that cross a branch are exactly the links between guides, and they are the reason the six
files read as one store rather than six leaflets.

## Provenance

Every guide ends with a table mapping each concept to the corpus articles it was distilled
from. Keeping it at the foot rather than under each section keeps the prose readable while
leaving every claim traceable.

```markdown
## Sources

| Concept | Articles |
| --- | --- |
| CRISP-DM | [What is CRISP DM?](https://www.datascience-pm.com/crisp-dm-2/) · … |
```

Provenance is many-to-many: several articles collapse into one concept (CRISP-DM has three),
and one article feeds many concepts (a "10 metrics" listicle feeds ten).

## Conventions

- **Content is written in English.**
- **Relative markdown links, never wikilinks.** The store installs into projects that are
  not Obsidian vaults, and this repository renders on GitHub, where `[[wikilinks]]` appear
  as broken plain text.
- **"X vs Y" source articles are not sections.** They are a genre, distilled into the
  distinctions beat of both concepts they compare and listed under both in Sources.
- **`ontology/` remains the single source of truth for structure.** Section order, nesting
  and cross-references are generated from it. Change the graph and regenerate; never
  restructure a guide by hand.
