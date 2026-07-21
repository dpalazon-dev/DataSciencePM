# DataSciencePM

A structured knowledge base on **Data Science Project Management** — methodologies,
frameworks, and best practices — designed as a navigable, downloadable knowledge store,
with a planned agentic layer (skills, hooks, commands) and a bootstrap tool to scaffold new
data science projects from scratch.

## Status

Work in progress. The ontology is generated — 192 concepts, 204 is-a edges and 93 typed
relations over 79 source documents — and a viewer reads it. The guides themselves are not
written yet. Content is produced in two stages:

1. **Ontology induction** — a taxonomy of concepts (topics → subtopics → concepts /
   methodologies) plus typed relations, learned from web-scraped sources.
2. **Knowledge distillation** — six guides, one per top-level branch, whose outline, section
   order and cross-references come from the ontology and whose content comes from the
   corpus. Every concept is a heading with a stable anchor, so a reader can be linked
   straight to `life-cycle-models.md#crisp-dm` without the store fragmenting into 192 files.

## Vision

- **Knowledge store.** Six guides of structured markdown, addressable down to the individual
  concept, following the contract in [knowledge/SCHEMA.md](knowledge/SCHEMA.md).
- **Ontology-first.** The taxonomic backbone is generated with an ontology-learning method
  that combines OLLM (Lo et al., NeurIPS 2024), the HT-R-O paradigm of LLM4Onto, and the OL
  primitives of LLMs4OL. The tool that does this is a personal Claude Code skill
  (`generar-ontologia`), kept outside this repo; the repo hosts its output.
- **Agentic layer (planned).** Skills, hooks and commands, plus a `dspm i <variant>`
  bootstrap tool to configure a new data science project (folder layout, environment,
  configs, and the relevant slice of this knowledge base).

## Planned structure

```
knowledge/     # six guides, one per top-level ontology branch (WIP)
knowledge/SCHEMA.md   # the contract the guides follow
ontology/      # generated ontology graph: nodes + is-a edges + typed relations
scripts/       # repo tooling; build_layers.py solves the layered layout
viewer/        # SPA for reading the ontology as a navigable hierarchy
tools/         # dspm bootstrap script and variants (future)
NOTES.md       # working plan and pending decisions
```

The contract the guides follow is specified in [knowledge/SCHEMA.md](knowledge/SCHEMA.md).

## Notes

See [NOTES.md](NOTES.md) for the working plan, the decisions taken and why, and what is
still open.
