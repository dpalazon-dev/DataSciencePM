---
id: project-structure
title: Laying out a data science project and deciding what it keeps
summary: >
  Scaffold the repository, choose which documents the project owes, and know where data,
  models, experiments and backlog items live so the work stays reproducible.
applies_to: [any data science project that will outlive a single notebook]
concepts: 25
sources: 35
maturity: draft
---

## At a glance

<a id="reproducibility"></a>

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
<a id="project-planning"></a>

<a id="machine-learning-canvas"></a>
<a id="data-quality"></a>

Answer these before writing a line of code, and put the answers in the charter: what the
business is requesting versus what it needs; who *all* the stakeholders are; what the simplest
solution that adds value looks like; what the project's value is and how it will be measured;
what the risks are — technical, market, societal, legal, security — and who on the team is
accountable for each; what people, data sources, compute and access requests are needed.

Run this as a checklist with three sections — a clear problem/opportunity statement, a defined
solution, a defined approach. Do not adopt a checklist as-is: some items are always required
("what are we trying to solve"), others are circumstantial (SLAs). And do not go to either
extreme. Fully specifying every detail before starting means never starting; winging it does
not scale.

Assess feasibility explicitly, as part of business understanding (see
[Business understanding](phases.md#business-understanding)). The most useful question is
**"how costly are wrong predictions?"** — the answer decides whether the ML project is viable
at all. Inventory your data assets and evaluate their quality before committing to a use case;
data quality determines which use cases are implementable.

The structured way to do this is a **Machine Learning Canvas**, filled in during
[business understanding](phases.md#business-understanding). Its ten blocks are Value Proposition, Data Sources, Prediction Task, Features,
Offline Evaluation, Decisions, Making Predictions, Collecting Data, Building Models, and Live
Evaluation and Monitoring. The completed canvas is the deliverable of this stage. Treat "do not
build this" as a legitimate outcome: if the problem does not tolerate wrong predictions, if ROI
is low, or if nobody will maintain the system, the canvas should say so.

## The repository layout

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

Two rules keep this honest. **`Sample_Data/` is not a data lake** — it holds small sample data
sets used to test the code, never large raw or processed data. And **tests are a first-class
folder**, with separate coverage for data engineering methods, model specification and the
end-to-end pipeline; ML systems break at the data layer far more often than at the code layer.

Keep notebooks in their own folder and decide early whether they are versioned. They are where
the manual, experimental stage of the work lives; they are not where the pipeline lives. When an
analysis stabilises, move it into `Code/` as a pipeline component.

The tooling the layout has to accommodate is unremarkable: Python, R and SQL for analysis;
scikit-learn, TensorFlow or PyTorch for modelling; Airflow, AWS Glue or Azure Data Factory for
pipelines; Docker for the runtime. Visualization tools — Tableau, Power BI, QlikView, matplotlib
— produce deliverables that also need a home, so give dashboards and reports a documented
location rather than letting them live in someone's Drive.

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

Process models tell the team how to execute; they do not tell stakeholders what they will
receive. That is the roadmap's job, and maintaining it is a named product-management
responsibility alongside product vision and backlog (see
[Product owner](roles-and-collaboration.md#product-owner)).

Build it as a flow diagram of the *likely* progression of deliverables. Deliberately do not name
"business understanding" or "data preparation" as roadmap items: understanding and preparing data
sets is of no direct value to stakeholders. Name the byproducts they do value. A workable shape
is Exploration → MVP → Future Phases, with an explicit stop-or-continue checkpoint at the end of
each. A deliverable ladder that maps onto it: Proof of Concept (beat the baseline on backtested
data, often just a notebook) → Prototype (peer-reviewed, business agrees it looks promising) →
MVP Pilot (minimal supporting systems, an A/B measurement on a subset) → Productize MVP (mature
pipeline, monitoring, alerting, fail-over) → Expand Product.

Slice those deliverables vertically rather than horizontally: each slice should cross the whole
life cycle and give a stakeholder something usable. The exception is an extensive base layer
such as bulk data collection or core architecture, which is often more efficient as one
horizontal slice in a "sprint 0" with vertical slices built on top.

Tell stakeholders explicitly that the roadmap is not static, that each iteration may spawn new
analyses, and that only a few checkpoints are drawn. Do not go overboard with a comprehensive
detailed plan from start to finish — it will need to change sooner than you expect.

## Artefacts the iteration produces

<a id="task-board"></a>
<a id="increment"></a>
<a id="sprint-backlog"></a>
<a id="product-backlog"></a>

Whatever agile framework you wrap around the life cycle, it contributes a small, fixed set of
artefacts. Decide where each one lives — a tracker such as Jira or Asana, or a board — and keep
it out of the repository.

**Scrum** defines three. The **product backlog** is the ordered set of deliverable ideas that
move the product toward its product goal; it is owned by the product owner and is the artefact
Scrum itself is built around (see [Scrum](methodology.md#scrum)). The **sprint backlog** holds
the sprint goal, the selected items and an implementation plan, and is produced at
[sprint planning](phases.md#sprint-planning). The **increment** is the set of items delivered in
the [sprint](phases.md#sprint) — potentially releasable and meeting the agreed definition of
done, which data science teams frequently need to relax for exploratory work.

**Backlog items** are best written as user stories: *as user X, I would like Y, so that I can do
Z*. The format forces the deliverable to be stated from the stakeholder's side and keeps items
short enough to prioritise. Add **spikes** — timeboxed research items — so that discovery work
has a legitimate place in the backlog. User stories reduce the documentation burden but do not
replace it: testers still need test cases, legal still needs compliance documentation, contracts
still carry SLAs.

**Data Driven Scrum** replaces these with four artefacts (see
[Data Driven Scrum](methodology.md#data-driven-scrum)). An **Item** is typically a question to
answer or a hypothesis to evaluate. The **Backlog** is the prioritised list of Items. The **Item
Breakdown Board** decomposes each Item into tasks, and every Item must yield at least one
*create*, one *observe* and one *analyze* task. The **Task Board** shows the Items currently in
progress, with columns for at minimum *to do*, *in progress* and *done*, work-in-progress limits
per column, and — a useful addition — a *confirmed done* column the product owner controls.

## Data management

<a id="data-drift"></a>

Record provenance beside the data. For each data set, document: what data is used and why it was
selected over alternatives; how it was obtained; known issues; its shape (mean, median, mode,
skewness, expected volume); what transformations, imputations and cleaning were applied; where it
is located; how frequently it is refreshed; whether its use complies with user agreements,
privacy practice and regulation; and what protections exist for data at rest and in motion. A
**data dictionary** is the right home for the definitional part of this and encourages reuse.

Never assume data is clean — assume it is dirty until proven otherwise. Document the statistical
properties of the data and of the data-generating process, and state data requirements
explicitly; those requirements become the basis for data quality assurance once the system is
operating. Data quality is the constraint both analytics and data science projects share:
garbage in, garbage out.

Version data. Three levels, in increasing rigour: a snapshot taken at training time; data and
code versioned together as one asset; a specialised data versioning system. Decide which level
you need — regulated domains may make it mandatory in order to explain the predictions of every
model version — and answer, per project: what sources are available (owned, public, earned,
paid), what the storage is, whether manual labelling is required, and how data is tied to each
trained model.

Assume **data drift**. Know whether your data drifts over time, monitor training-versus-serving
distributions, and build alerting into the data pipeline so something tells you when the input
stops looking like what the model was trained on.

## Reproducibility

Reproducibility means every phase — data processing, training, deployment — produces identical
results given the same input. It is largely won by four habits:

1. **Collecting data.** Back up data; snapshot the training set; design sources with timestamps
   so a view of the data at any point can be retrieved; version data sets.
2. **Feature engineering.** Put feature generation code under version control, and document and
   automate transformations such as normalization.
3. **Training.** Keep feature order stable; automate hyperparameter selection; capture the
   training metadata — algorithm, training/validation/test sets, hyperparameters, performance
   metrics, verifiable code reference, and runtime environment description. Validate mean
   performance across several random seeds rather than trusting one run.
4. **Deployment.** Match software versions and dependencies between development and production,
   ship in a container and document its image version, and prefer the same language for training
   and serving.

Track experiments deliberately — a branch per experiment, or a tracking tool — so that the model
promoted to production can be traced back to the run that produced it. Every model specification
should be versioned and code-reviewed; that is what makes training auditable.

## Documentation

<a id="model-card"></a>

Keep it in `Docs/`, structured by what it describes:

- **The plan.** Charter, roadmap, backlog. Optionally a design document covering objectives, the
  MVP, research and explorations, and milestones and results.
- **The data.** As above, plus the data dictionary.
- **The experiment.** Before running it, record the testable hypothesis, the assumptions, the
  target variable, the control/test split, the validation set and the experimentation window.
  Afterwards record results both statistically and in business terms.
- **The model.** The algorithms used *and the ones you tried and rejected*, plus the biggest
  drivers of the model — sometimes a legal requirement, always useful.
- **The code.** Comments for anything ambiguous, plus a README carrying project-level context.
  If you keep higher-level docs, update them with every sizeable change to the codebase.
- **The infrastructure.** Retraining cadence, calendar of expiries and budget cycles, software
  versions, scaling plan; and for corrective maintenance an SLA, an alerting definition and a
  runbook naming who is notified, how, what they should do, and who gets the escalation.
- **The user.** Help content for a UI; endpoint, parameter, format and response-time
  documentation for an API.

Start from existing templates rather than a blank page: the TDSP charter and exit report, a
CRISP-DM documentation template, a project checklist, and **model cards** for standardised,
transparent model reporting. A model card documents how a model was developed, the assumptions
made, and expected behaviour across cultural, demographic and phenotypic groups; paired with a
data sheet describing collection procedures, it is the core of model documentation in a regulated
setting. Then adapt: these are starting points, and your project will deviate from all of them.

## Sources

<a id="data-science-project-roadmap"></a>
<a id="data-science-documentation"></a>

- [Azure TDSP project template](https://github.com/Azure/Azure-TDSP-ProjectTemplate)
- [What is TDSP?](https://www.datascience-pm.com/tdsp/)
- [MLOps Principles](https://ml-ops.org/content/mlops-principles)
- [MLOps Stack Canvas](https://ml-ops.org/content/mlops-stack-canvas)
- [ML Model Governance](https://ml-ops.org/content/model-governance)
- [MLOps: Phase Zero](https://ml-ops.org/content/phase-zero)
- [CRISP-ML(Q): The ML Lifecycle Process](https://ml-ops.org/content/crisp-ml)
- [15 Data Science Documentation Best Practices](https://www.datascience-pm.com/documentation-best-practices/)
- [Data Science Project Roadmap Example](https://www.datascience-pm.com/example-roadmap/)
- [The Data Science Project Checklist](https://www.datascience-pm.com/data-science-project-checklist/)
- [10 Questions to Ask Before Starting a Data Science Project](https://www.datascience-pm.com/10-questions-to-ask-before-starting-a-data-science-project/)
- [What is a Data Science MVP?](https://www.datascience-pm.com/data-science-mvp/)
- [Vertical vs Horizontal Slicing Data Science Deliverables](https://www.datascience-pm.com/vertical-vs-horizontal-slicing-data-science-deliverables/)
- [Scrum for Data Science](https://www.datascience-pm.com/scrum/)
- [Data Driven Scrum](https://www.datascience-pm.com/data-driven-scrum/)
- [Data Driven Scrum: 5 Key Questions](https://www.datascience-pm.com/5-key-questions-when-using-dds/)
- [Data Driven Agile with Data Driven Scrum](https://www.datascience-pm.com/data-driven-agile/)
- [Agile Business Intelligence](https://www.datascience-pm.com/agile-business-intelligence/)
- [What is the Data Science Process?](https://www.datascience-pm.com/data-science-process/)
- [Why Data Science and Analytics Projects Fail](https://www.datascience-pm.com/project-failures/)
- [Data Science Roles](https://www.datascience-pm.com/data-science-roles/)
- [Data Product Manager](https://www.datascience-pm.com/data-product-manager/)
- [Analytics Product Manager](https://www.datascience-pm.com/analytics-product-manager/)
- [Data Analytics vs Data Science](https://www.datascience-pm.com/data-analytics-vs-data-science/)
- [Research and Development](https://www.datascience-pm.com/research-and-development/)
- [Plan for AI adoption](https://learn.microsoft.com/en-us/azure/architecture/data-science-process/lifecycle)
