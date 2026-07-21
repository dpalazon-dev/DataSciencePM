# Ontology viewer

A single-page app for reading `ontology/ontology.json` — 192 concepts, 204 is-a edges and
93 typed relations — as a navigable hierarchy.

React 19 · Vite 8 · Tailwind v4 · shadcn/ui (Base UI primitives).

```bash
npm install
npm run dev      # syncs the ontology, then serves on :5173
npm run build
```

`scripts/sync-ontology.mjs` copies `../ontology/ontology.json` into `src/data/` on `predev`
and `prebuild`. That copy is git-ignored, so the graph has exactly one source of truth and
the viewer can never display a stale version of it.

## Design decisions

**Depth horizon, not click-by-click expansion.** The control in the filter row sets how deep
the tree opens; individual nodes can still be toggled on top of it. Changing the horizon
clears manual overrides so it stays the single source of what is open. With 192 concepts,
rendering everything at once is unreadable and expanding one node at a time is slow —
setting the horizon is one action for the whole tree.

**No categorical colour for the six branches.** Six hues were measured against the data-viz
all-pairs gate and failed: orange↔green ΔE 3.2 under protanopia, orange↔magenta ΔE 12.9 for
normal vision. The latter is a hard fail that secondary encoding does not excuse, and the
documented remedy is to cut series. Branch identity is carried by the node's name and its
position instead, which a tree makes unambiguous, and the accent is spent on the one thing
that benefits from it — the selected node and the path to it.

**Weight is a meter, not a colour ramp on the row.** Each is-a edge carries the number of
source documents supporting it. It renders as a meter whose track and fill are steps of the
same blue ramp, with the numeral always visible: a tooltip may enhance a value, never gate
it. Colouring rows darker-where-heavier would double-encode a number the row already shows.

**The DAG is shown as a DAG.** Around twenty concepts have more than one parent. Each
renders in full under its best-supported parent and as a marked cross-link elsewhere, so no
subtree is silently duplicated, and the detail panel lists every parent with its weight.

**Relations view: a table, not a node-link diagram.** Three graph views were built and
thrown away — nested circle packing, layered columns, and an ego network. The first two drew
the is-a backbone, which is a hierarchy and renders as a tree however you lay it out. The
third drew the typed relations and was genuinely unreadable.

What settled it was measuring the data instead of assuming a graph:

- **84 of 192 concepts carry any relation.** The other 108 exist only in the taxonomy.
- **13 disconnected components**, and the two largest never touch: 40 concepts around
  CRISP-DM and Scrum, 20 around CRISP-ML(Q) and the ML lifecycle.
- **63 of the 84 sit at degree 1 or 2**, while CRISP-DM alone touches 16.
- **19 relations cross a branch**; the other 74 stay inside one.

That is not a network to browse as a network. It is a hierarchy plus 93 mostly-local
annotations. The thing a graph would have been for — the relations that cut across the
taxonomy — is 19 rows, and 19 rows is a list. The table sorts by evidence, verb or source,
filters by family, and isolates the crossing relations in one click.

**Ten verbs fold into four families** — composition, use, comparison, sequence — because four
categorical hues clear the all-pairs colour-vision gate in both modes and ten cannot at any
ordering. The family is a dot beside the verb; the verb itself is always spelled out.

`scripts/build_relation_graph.py` produces the adjacency, the verb-to-family mapping, hub
ranking and the components. It is kept even though no graph is drawn: the component
structure is a finding about the ontology, recorded in `NOTES.md`.

**Search replaces the tree rather than filtering it.** A filtered tree either hides matches
whose ancestors do not match, or keeps non-matching ancestors as noise. A flat hit list with
the full path avoids both.

**A table view exists.** Everything the tree encodes through position and marks is also
available as text, so nothing is reachable only by sight.

## Known constraint

Theme tokens are literal hex values in `:root` / `.dark`, and the page background is painted
on `<html>` rather than `<body>`. Both work around Tailwind v4's `@property` registration of
theme variables: chained `var()` tokens read correctly through the CSSOM while compiling to
the wrong colour, and a `<body>` background resolves against the wrong scope, so the theme
toggle updates the variables without repainting the page.
