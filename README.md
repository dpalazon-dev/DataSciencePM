# DataSciencePM

A structured knowledge base on **Data Science Project Management** — methodologies,
frameworks, and best practices — designed as a navigable, downloadable knowledge store,
with a planned agentic layer (skills, hooks, commands) and a bootstrap tool to scaffold new
data science projects from scratch.

## Status

Work in progress. The repository currently holds planning notes and the per-node schema; no
knowledge content has been generated yet. That content is produced in two stages:

1. **Ontology induction** — a taxonomy of concepts (topics → subtopics → concepts /
   methodologies) plus optional typed relations, learned from web-scraped sources.
2. **Knowledge distillation** — one markdown file per node, following a fixed schema, so the
   result is a documentation/guide store meant to be consulted (and installed) piece by
   piece, not swallowed whole by an LLM.

## Vision

- **Knowledge store.** Topics, subtopics, concepts, methodologies and best practices as
  structured markdown with a predefined per-node schema.
- **Ontology-first.** The taxonomic backbone is generated with an ontology-learning method
  that combines OLLM (Lo et al., NeurIPS 2024), the HT-R-O paradigm of LLM4Onto, and the OL
  primitives of LLMs4OL. The tool that does this is a personal Claude Code skill
  (`generar-ontologia`), kept outside this repo; the repo hosts its output.
- **Agentic layer (planned).** Skills, hooks and commands, plus a `dspm i <variant>`
  bootstrap tool to configure a new data science project (folder layout, environment,
  configs, and the relevant slice of this knowledge base).

## Planned structure

```
knowledge/     # markdown per node, one file per ontology node (WIP)
knowledge/SCHEMA.md   # the contract every knowledge node follows
ontology/      # generated ontology graph: nodes + is-a edges + typed relations
scripts/       # repo tooling; build_layers.py solves the layered layout
viewer/        # SPA for reading the ontology as a navigable hierarchy
tools/         # dspm bootstrap script and variants (future)
NOTES.md       # working plan and pending decisions
```

The per-node contract is specified in [knowledge/SCHEMA.md](knowledge/SCHEMA.md).

## Notes

See [NOTES.md](NOTES.md) for the working plan, decided points, and open decisions (e.g. the
per-node markdown schema still to define).
