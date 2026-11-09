---
id: project-structure
title: Laying out a data science project and deciding what it keeps
summary: >
  Scaffold the repository, choose which documents the project owes, and know where data,
  models, experiments and backlog items live so the work stays reproducible.
applies_to: [any data science project that will outlive a single notebook]
concepts: 45
sources: 80
maturity: draft
---

## At a glance

- **Write the charter before creating any folder.** A project that cannot state its objective,
  its stakeholders, its value measure and its risks in one document is not ready to be scaffolded.
- **Adopt a standard directory structure and keep it.** TDSP's project template is the reference:
  `Docs/`, `Code/`, `Sample_Data/`, with `Docs/Project/Charter.md` and `Docs/Project/Exit Report.md`
  as the two documents you never skip, even on a two-week proof of concept.
- **`Sample_Data/` holds small samples only.** Real raw and processed data never enter the
  repository; they are versioned separately and referenced by snapshot.
- **Record data provenance beside the data, not in a wiki.** Where it came from, when it was
  pulled, what is wrong with it, and whether you are allowed to use it.
- **Publish a roadmap of deliverables, not of phases.** Stakeholders do not value "data
  preparation"; they value the byproducts of it.
- **Reproducibility is a folder-layout property first.** Version code, data and model as three
  separate first-class assets, and pin the environment that joined them.

## Decide what the project is before you scaffold it

<a id="feasibility-assessment"></a>
<a id="machine-learning-canvas"></a>

Answer these before writing code, and put the answers in the charter: what the business is
requesting versus what it needs; who *all* the stakeholders are; the simplest solution that adds
value; the project's value and how it will be measured; the risks — technical, market, societal,
legal, security — and who is accountable for each; what people, data, compute and access are
needed.

Run this as a checklist with three sections — a clear problem statement, a defined solution, a
defined approach — but do not adopt someone else's as-is: some items are always required, others
are circumstantial. Fully specifying every detail before starting means never starting; winging
it does not scale.

Run an explicit **feasibility assessment** as part of
[business understanding](phases.md#business-understanding). The most useful question is
**"how costly are wrong predictions?"** — the answer decides whether the ML project is viable at
all. Inventory your data assets and evaluate their quality first; data quality determines which
use cases are implementable.

The structured way to do this is a **Machine Learning Canvas**. Its ten blocks are Value
Proposition, Data Sources, Prediction Task, Features, Offline Evaluation, Decisions, Making
Predictions, Collecting Data, Building Models, and Live Evaluation and Monitoring. The completed
canvas is this stage's deliverable. Treat "do not build this" as a legitimate outcome: if the
problem does not tolerate wrong predictions, if ROI is low, or if nobody will maintain the
system, the canvas should say so.

## The repository layout

<a id="data-lake"></a>
<a id="r"></a>

Adopt a standard project structure. Modularity in an ML system is achieved mainly by structuring
the project, and a shared layout is what lets a new team member — or an AI agent — find things
without asking. Use a published template rather than inventing one: the
[TDSP project template](https://github.com/Azure/Azure-TDSP-ProjectTemplate),
[Cookiecutter Data Science](https://drivendata.github.io/cookiecutter-data-science/),
the [Data Science Lifecycle Process template](https://github.com/dslp/dslp-repo-template),
or [PyScaffold](https://github.com/pyscaffold/pyscaffold).

TDSP's template gives you a directory structure plus document templates. Around it, the folders
an ML project needs are:

```
Docs/
  Project/            Charter.md, Exit Report.md
  Data/               data dictionary, data reports, provenance
  Model/              model documentation, experiment design, model cards
Code/
  data-engineering/   the data pipeline
  feature-engineering/
  model-engineering/   training and evaluation
  deployment/          Dockerfiles and deployment manifests
  scripts/             bash/shell entry points
notebooks/
models/                trained model artefacts (or a pointer to the registry)
data/
  raw/
  processed/
tests/                 including tests for the data engineering methods
Sample_Data/           small samples only, for testing the code
```

Two rules keep this honest. **`Sample_Data/` is not a data lake** — small samples for testing
code, never raw or processed data. And **tests are a first-class folder**, with separate coverage
for data engineering methods, model specification and the end-to-end pipeline; ML systems break
at the data layer far more often than at the code layer.

Keep notebooks in their own folder and decide early whether they are versioned. They are where
the experimental stage lives, not where the pipeline lives. When an analysis stabilises, move it
into `Code/` as a pipeline component.

The tooling the layout accommodates is unremarkable: Python, R and SQL; scikit-learn, TensorFlow
or PyTorch; Airflow or Azure Data Factory for pipelines; Docker for the runtime. Visualization
outputs need a home too — give dashboards and reports a documented location rather than letting
them live in someone's Drive.

## The two documents you never skip

<a id="project-charter"></a>

**Keep a project charter at the repository root's `Docs/Project/`.** It defines the project at
the start of an engagement: scope, objectives, stakeholders, success criteria, resources. TDSP
generates one as a standard artefact (see [TDSP](methodology.md#team-data-science-process-tdsp)), and the charter is worth
writing even if you use none of the rest of TDSP.

**Close with an exit report.** It is the final report to the customer or client and the record
of what was actually delivered against what was chartered.

On short proof-of-principle or proof-of-value engagements, producing the full set of recommended
documents is disproportionate. In that case produce *at least* the charter and the exit report
and deliver both. Organizations may modify sections of these documents, but keep the content:
that is where the information about the project and its deliverables lives.

Between those two bookends sit the project's **deliverables**. Define, refine and prioritise
both the end-product and the interim deliverables with stakeholders up front, then understand
the dependencies between them.

## Publish a roadmap of deliverables

<a id="data-science-project-roadmap"></a>
<a id="gap-analysis"></a>
<a id="pilot"></a>
<a id="project-planning"></a>
<a id="prototype"></a>
<a id="target-state"></a>
<a id="project-deliverables"></a>
<a id="product-roadmap"></a>

Process models tell the team how to execute; they do not tell stakeholders what they will
receive. That is the job of the **product roadmap** — the
**data science project roadmap** — and maintaining it is a named product-management
responsibility (see [Product owner](roles-and-collaboration.md#product-owner)). It is also
the whole of **project planning** worth committing to writing: a **target state**, the
**project deliverables** that reach it, and a **gap analysis** between that state and today.
Anything more detailed will be wrong before the second iteration.

Build it as a flow diagram of the *likely* progression of deliverables. Do not name "business
understanding" or "data preparation" as roadmap items — preparing data is of no direct value to
stakeholders. Name the byproducts they do value. A workable shape is Exploration → MVP → Future
Phases, with a stop-or-continue checkpoint at the end of each. The deliverable ladder that maps
onto it: Proof of Concept (beat the baseline on backtested data) → Prototype (peer-reviewed) →
MVP Pilot (an A/B measurement on a subset) → Productize MVP (mature pipeline, monitoring,
alerting) → Expand Product.

Slice those deliverables vertically: each slice should cross the whole life cycle and give a
stakeholder something usable. The exception is an extensive base layer such as bulk data
collection, often more efficient as one horizontal slice in a "sprint 0".

Tell stakeholders explicitly that the roadmap is not static and that only a few checkpoints are
drawn. Do not go overboard with a detailed plan from start to finish — it will change sooner
than you expect.

## Artefacts the iteration produces

<a id="agile-artifacts"></a>
<a id="product-backlog"></a>
<a id="backlog-item"></a>
<a id="data-driven-scrum-artifacts"></a>
<a id="task-board"></a>
<a id="increment"></a>
<a id="scrum-artifacts"></a>
<a id="sprint-backlog"></a>
<a id="product-management-artifacts"></a>

**Scrum artifacts**, **agile artifacts**, **Data Driven Scrum artifacts** and
**product management artifacts** are four names for one short list.

Decide where each artefact lives — a tracker such as Jira, or a board — and keep it out of the
repository.

**Scrum** defines three. The **product backlog** is the ordered set of deliverable ideas moving
the product toward its goal, owned by the product owner (see [Scrum](methodology.md#scrum)). The
**sprint backlog** holds the sprint goal, the selected items and an implementation plan, produced
at [sprint planning](phases.md#sprint-planning). The **increment** is the set of items delivered
in the [sprint](phases.md#sprint) — potentially releasable and meeting the definition of done,
which data science teams frequently need to relax for exploratory work.

**Backlog items** are best written as user stories: *as user X, I would like Y, so that I can do
Z*. The format states the deliverable from the stakeholder's side and keeps items short enough
to prioritise. Add **spikes** — timeboxed research items — so discovery has a legitimate place
in the backlog. User stories reduce the documentation burden but do not replace it: testers
still need test cases, legal still needs compliance documentation.

**Data Driven Scrum** replaces these with four (see
[Data Driven Scrum](methodology.md#data-driven-scrum)). An **Item** is a question to answer or a
hypothesis to evaluate. The **Backlog** is the prioritised list of Items. The **Item Breakdown
Board** decomposes each Item into tasks, and every Item must yield at least one *create*, one
*observe* and one *analyze* task. The **Task Board** shows Items in progress, with at minimum
*to do*, *in progress* and *done*, work-in-progress limits per column, and a *confirmed done*
column the product owner controls.

## Data management

Record provenance beside the data. Per data set, document: what data is used and why it beat the
alternatives; how it was obtained; known issues; its shape and expected volume; what
transformations, imputations and cleaning were applied; where it lives; how often it refreshes;
whether its use complies with user agreements, privacy practice and regulation; and what protects
it at rest and in motion. A **data dictionary** is the right home for the definitional part.

Never assume data is clean. Document the statistical properties of the data and of the
data-generating process, and state data requirements explicitly; those requirements become the
basis for data quality assurance once the system is operating. Data quality is the constraint
both analytics and data science share: garbage in, garbage out.

Version data. Three levels, in increasing rigour: a snapshot at training time; data and code
versioned together as one asset; a specialised data versioning system. Regulated domains may
make the third mandatory in order to explain every model version's predictions. Answer per
project: what sources are available, what the storage is, whether manual labelling is required,
and how data is tied to each trained model.

Assume **data drift**. Know whether your data drifts over time, monitor training-versus-serving
distributions, and build alerting into the data pipeline so something tells you when the input
stops looking like what the model was trained on.

### Where the data actually sits

<a id="data-architecture"></a>
<a id="data-modeling"></a>
<a id="data-swamp"></a>
<a id="data-warehouse"></a>
<a id="elt"></a>
<a id="etl"></a>
<a id="enterprise-architecture"></a>
<a id="internet-of-things"></a>
<a id="big-data-cloud-solutions"></a>
<a id="hadoop"></a>
<a id="in-database-algorithms"></a>
<a id="mapreduce"></a>
<a id="massively-parallel-processing"></a>

The **data architecture** you inherit decides more about the project than the folder layout you
choose. A **data warehouse** integrates on the way in — **ETL** — so the schema is known before
you query it; a **data lake** loads first and transforms later — **ELT** — so ingestion is cheap
and meaning is deferred to whoever reads it. Neither is better; they fail differently. The
warehouse is rigid and slow to extend; the lake becomes a **data swamp** the moment metadata
stops being captured at ingest, and an undocumented lake is indistinguishable from a backup.

Find out which you have before promising a delivery date, and if it is a lake, check what
metadata exists before assuming the data is usable. **Data modeling** is worth doing even for
big data, where the excuse that query performance no longer requires it is true and beside the
point: the model is what lets a person understand the content. Where an
**enterprise architecture** group exists, its blueprints constrain you. **Internet of things**
sources and **big data cloud solutions** push the same way — more volume, less schema control,
more need for the metadata discipline in [data governance](data-governance.md). At scale the
storage layer is **massively parallel processing** or a distributed file system (**Hadoop**,
**MapReduce**), with **in-database algorithms** moving computation to the data.

## Tools

<a id="benchmarking"></a>
<a id="capability-roadmap"></a>
<a id="strategy-alignment"></a>
<a id="data-science-tools"></a>
<a id="data-visualization-tools"></a>

**Data science tools** are a project-level choice, not a personal one: notebooks, an IDE, a
scheduler, version control, an experiment tracker. Pick them once and record the choice — half a
team on one stack is worse than either stack. Run **benchmarking** against what other teams
already use, and check **strategy alignment**: a tool nobody else runs is one you maintain alone.
Where work spans several projects, keep a **capability roadmap** of what the platform must
support next. **Data visualization tools** need one extra rule — align the tool to the audience.
A sophisticated interactive tool given to occasional readers produces charts nobody trusts.
Coordinate across the portfolio, since changing a data provider silently breaks every visual
built on it.

## Reproducibility

Reproducibility means every phase — data processing, training, deployment — produces identical
results given the same input. It is largely won by four habits:

1. **Collecting data.** Back up data; snapshot the training set; timestamp sources so a view at
   any point can be retrieved; version data sets.
2. **Feature engineering.** Put feature generation under version control; document and automate
   transformations such as normalization.
3. **Training.** Keep feature order stable; automate hyperparameter selection; capture the
   training metadata — algorithm, data splits, hyperparameters, metrics, code reference, runtime
   environment. Validate mean performance across several seeds, not one run.
4. **Deployment.** Match versions and dependencies between development and production, ship in a
   container with its image version documented, and prefer one language for training and
   serving.

Track experiments deliberately — a branch each, or a tracking tool — so the model promoted to
production traces back to the run that produced it. Every model specification should be versioned
and code-reviewed; that is what makes training auditable.

## Documentation

<a id="data-science-documentation"></a>
<a id="documentation-templates"></a>
<a id="model-card"></a>

**Data science documentation** and its **documentation templates** are a deliverable like any
other: decided once, owned, reviewed.

Keep it in `Docs/`, structured by what it describes:

- **The plan.** Charter, roadmap, backlog. Optionally a design document covering objectives, the
  MVP, research and explorations, and milestones and results.
- **The data.** As above, plus the data dictionary.
- **The experiment.** Beforehand: the testable hypothesis, assumptions, target variable,
  control/test split, validation set and experimentation window. Afterwards: results both
  statistically and in business terms.
- **The model.** The algorithms used *and the ones you tried and rejected*, plus the biggest
  drivers of the model — sometimes a legal requirement, always useful.
- **The code.** Comments for anything ambiguous, plus a README carrying project-level context,
  updated with every sizeable change.
- **The infrastructure.** Retraining cadence, expiry and budget calendar, software versions,
  scaling plan; and for corrective maintenance an SLA, an alerting definition and a runbook
  naming who is notified and what they do.
- **The user.** Help content for a UI; endpoint, parameter, format and response-time
  documentation for an API.

Start from existing templates rather than a blank page: the TDSP charter and exit report, a
CRISP-DM template, a project checklist, and **model cards** for standardised model reporting. A
model card documents how a model was developed, its assumptions, and expected behaviour across
demographic groups; paired with a data sheet describing collection procedures, it is the core of
model documentation in a regulated setting. Then adapt — your project will deviate from all of
them.

## Sources

- Scaffold: [Azure TDSP template](https://github.com/Azure/Azure-TDSP-ProjectTemplate), [TDSP](https://www.datascience-pm.com/tdsp/), [project checklist](https://www.datascience-pm.com/data-science-project-checklist/)
- MLOps and reproducibility: [principles](https://ml-ops.org/content/mlops-principles), [stack canvas](https://ml-ops.org/content/mlops-stack-canvas), [model governance](https://ml-ops.org/content/model-governance), [phase zero](https://ml-ops.org/content/phase-zero), [CRISP-ML(Q)](https://ml-ops.org/content/crisp-ml), [three levels of ML software](https://ml-ops.org/content/three-levels-of-ml-software)
- Documentation and roadmap: [15 documentation practices](https://www.datascience-pm.com/documentation-best-practices/), [roadmap example](https://www.datascience-pm.com/example-roadmap/), [charter](https://www.datascience-pm.com/data-science-project-charter/), [user story](https://www.datascience-pm.com/user-story/)
- Agile artefacts: [Scrum](https://www.datascience-pm.com/scrum/), [Data Driven Scrum](https://www.datascience-pm.com/data-driven-scrum/), [Kanban](https://www.datascience-pm.com/kanban/)
- Data architecture and platform: DAMA-DMBOK 2nd ed., ch. 14 Big Data and Data Science, §1.3, §3; ch. 1 Data Management, §2.5
