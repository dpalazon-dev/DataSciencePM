# Data science project guides

Six guides on running a data science project, distilled from 79 crawled articles and
structured by the ontology in [`../ontology/`](../ontology/). `tools/dspm` installs them into
a project, where its `CLAUDE.md` references them.

**Load the one that fits the task. Do not load all six.** Each is 1,500–2,500 words and
stands on its own; together they are roughly 30k tokens, which is context a project needs
for its own work.

| Guide | Read it when you are… |
| --- | --- |
| [methodology.md](methodology.md) | deciding how to sequence the work, or whether the current method is failing |
| [phases.md](phases.md) | starting or closing a phase, and unsure what it owes |
| [project-structure.md](project-structure.md) | creating folders, documents or artefacts |
| [roles-and-collaboration.md](roles-and-collaboration.md) | deciding who owns what, or why a decision has no owner |
| [practices.md](practices.md) | setting success metrics, weighing risk, or facing an ethics question |
| [ai-assisted-delivery.md](ai-assisted-delivery.md) | training or deploying a model, or judging what to delegate to an AI assistant |

## What each one settles

**[Choosing and running a data science life cycle](methodology.md)** — pick a process model,
decide how much agile to wrap around it, and know when a lighter or heavier method is the
right call. *27 concepts, 61 source articles.*

**[What to do, and what to produce, in each phase](phases.md)** — what each phase produces,
what signals it is finished, and where the loop back to an earlier phase belongs.
*38 concepts, 39 sources.*

**[Laying out a project and deciding what it keeps](project-structure.md)** — scaffold the
repository, choose which documents the project owes, and know where data, models, experiments
and backlog items live. *25 concepts, 35 sources.*

**[Staffing a team and deciding who owns what](roles-and-collaboration.md)** — which roles the
project needs, who owns the business question, who facilitates, and where the team sits in the
organization. *40 concepts, 41 sources.*

**[Keeping a project honest](practices.md)** — what success means and who agrees it, the risk
and ethics questions to settle before modelling, and how to slice delivery so you find out
early. *35 concepts, 51 sources.*

**[Running AI and GenAI work](ai-assisted-delivery.md)** — what a GenAI project changes, what a
deployed model obliges you to build and watch, and where an AI assistant may be trusted.
*20 concepts, 32 sources.*

## How to read them

Every guide opens with **At a glance**: three to six bullets carrying its operative advice.
Someone who reads only that block should still act correctly. Everything after it elaborates.

Concepts are addressable by anchor — `methodology.md#crisp-dm`,
`practices.md#minimum-viable-product-mvp` — so a project can link to a specific idea rather
than a whole file.

Sections are **as long as the evidence behind them**. CRISP-DM has 28 source articles and
earns paragraphs; KDDS has 2 and earns a clause. A short section is not an oversight.

## Provenance and contract

Each guide closes with the corpus articles it drew on. The contract they follow — length,
register, structure, install rules — is [SCHEMA.md](SCHEMA.md). Which ontology concepts each
guide is responsible for is [MAPPING.md](MAPPING.md), generated and checked so nothing in the
graph is silently dropped.

Verify the set with `python scripts/check_guides.py`: length caps, frontmatter, internal
links and anchors, and concept coverage.
