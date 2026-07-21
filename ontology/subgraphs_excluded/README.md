# Excluded subgraphs

These five subgraphs were induced in Phase 1 but are **deliberately excluded from
aggregation**. They are kept for traceability, not used.

All five come from WordPress **category archive pages** on datascience-pm.com that sit at
the site root rather than under `/category/`, so the URL-based noise filter did not catch
them:

| doc_id | chars | `[read more]` links |
| --- | --- | --- |
| `life-cycle` | 16,223 | 26 |
| `project-management` | 12,974 | 24 |
| `team` | 13,131 | 20 |
| `agile` | 11,780 | 19 |
| `artificial-intelligence` | 5,287 | 7 |

Each is a list of post titles with one-paragraph excerpts. Genuine articles contain zero
`[read more]` links, so the separation is unambiguous.

## Why they are excluded

They contribute **duplicate edge weight on worse evidence**. Between them they link 70
distinct articles, and every one of those is already present in the corpus as a full
article. Three appeared to be missing on a first pass — `machine-learning-life-cycle`,
`machine-learning-operations` and `what-is-agile-data-science` — but all three are URL
aliases for articles the corpus already holds in full.

Since OLLM weights each edge by the number of documents supporting it, keeping these would
inflate the weight of whatever they happen to list, backed only by a truncated excerpt,
competing on equal terms with articles that actually argue the point.

The signature is visible in the induction itself: `project-management` yielded 17 paths and
**zero relations** — its teasers are cut mid-sentence and assert nothing between concepts.

Three of the eight Phase 1 agents independently flagged these pages as archive listings
without being told to look for them.
