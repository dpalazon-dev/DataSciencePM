# Data science project guides

Seven guides on running a data science project, distilled from 199 source documents and
structured by the ontology in [`../ontology/`](../ontology/). `tools/dspm` installs them into
a project, where its `CLAUDE.md` references them.

**Load the one that fits the task. Do not load all seven.** Each is 1,500–2,500 words and
stands on its own; together they are roughly 35k tokens, which is context a project needs
for its own work.

| Guide | Read it when you are… |
| --- | --- |
| [methodology.md](methodology.md) | deciding how to sequence the work, or whether the current method is failing |
| [phases.md](phases.md) | starting or closing a phase, and unsure what it owes |
| [project-structure.md](project-structure.md) | creating folders, documents or artefacts |
| [roles-and-collaboration.md](roles-and-collaboration.md) | deciding who owns what, or why a decision has no owner |
| [practices.md](practices.md) | setting success metrics, weighing risk, or facing an ethics question |
| [ai-assisted-delivery.md](ai-assisted-delivery.md) | training or deploying a model, or judging what to delegate to an AI assistant |
| [data-governance.md](data-governance.md) | using data you do not own, or facing a quality, privacy or ownership question |

## What each one settles

**[Choosing and running a data science life cycle](methodology.md)** — pick a process model,
decide how much agile to wrap around it, and know when a lighter or heavier method is the
right call. *33 concepts, 77 sources.*

**[What to do, and what to produce, in each phase](phases.md)** — what each phase produces,
what signals it is finished, and where the loop back to an earlier phase belongs.
*48 concepts, 51 sources.*

**[Laying out a project and deciding what it keeps](project-structure.md)** — scaffold the
repository, choose which documents the project owes, and know where data, models, experiments
and backlog items live. *45 concepts, 80 sources.*

**[Staffing a team and deciding who owns what](roles-and-collaboration.md)** — which roles the
project needs, who owns the business question, who facilitates, and where the team sits in the
organization. *101 concepts, 121 sources.*

**[Keeping a project honest](practices.md)** — what success means and who agrees it, the risk
and ethics questions to settle before modelling, and how to slice delivery so you find out
early. *54 concepts, 113 sources.*

**[Running AI and GenAI work](ai-assisted-delivery.md)** — which class of analytics you are
being asked for, what a GenAI project changes, what a deployed model obliges you to build and
watch, and where an AI assistant may be trusted. *51 concepts, 67 sources.*

**[Deciding who owns the data and what bar it must clear](data-governance.md)** — set the
quality bar, name who decides, write the few policies that bind, and meet the privacy
obligations you already have. *85 concepts, 116 sources.*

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
