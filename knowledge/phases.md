---
id: phases
title: What to do, and what to produce, in each phase of the work
summary: >
  Know what each phase of a data science project produces, what signals that it is
  finished, and where the loop back to an earlier phase belongs.
applies_to: [any data science project, machine learning projects, generative AI projects]
concepts: 48
sources: 51
maturity: draft
---

## At a glance

- **Do not start data work until three things are written down: the business objective, a
  measurable business success criterion, and the technical goal that maps to it.** If you
  cannot write all three, the project is not ready. Say so — that is a finding, not a delay.
- **The phase order is a default, not a contract.** CRISP-DM's own guide says the sequence
  of phases "is not rigid". Loop back deliberately and record which phase you re-entered
  and why; unrecorded loops are how projects drift.
- **Push one narrow question through every phase — including a crude deployment — before
  deepening any phase.** The first slice is allowed to be poor. Working horizontally defers
  all value and all feedback to the end.
- **Data preparation is where projects overrun, and its errors propagate.** Stop when the
  data is good enough to test the current hypothesis, not when it is clean.
- **A model that reaches no user produces nothing.** Deployment is a phase with its own
  tasks and its own plan, not a hand-off at the end of modeling.
- **Every phase ends in a decision — proceed, iterate, or stop — not just an artefact.**
  Naming the decision is what makes a phase finishable.

## Process model phases

<a id="acquire-and-ingest-data"></a>
<a id="choose-data-sources"></a>
<a id="configure-and-build"></a>
<a id="data-engineering"></a>
<a id="define-big-data-strategy"></a>
<a id="deploy"></a>
<a id="deploy-and-monitor"></a>
<a id="develop-data-science-hypotheses"></a>
<a id="exploration-and-validation"></a>
<a id="explore"></a>
<a id="explore-data-using-models"></a>
<a id="integrate-and-align-data"></a>
<a id="interpret"></a>
<a id="model-engineering"></a>
<a id="model-operationalization"></a>
<a id="obtain"></a>
<a id="operate-and-optimize"></a>
<a id="scrub"></a>

Most life cycles describe the same work with different names. The vocabulary matters less
than having one: a shared phase list stops the team skipping a step and lets stakeholders
see how far along the work is.

| [CRISP-DM](methodology.md#crisp-dm) | [OSEMN](methodology.md#osemn) | [SEMMA](methodology.md#semma) | ML workflow (ml-ops.org) | [CPMAI](methodology.md#cpmai) |
| --- | --- | --- | --- | --- |
| Business Understanding | — | — | Phase Zero | Business Understanding |
| Data Understanding | Obtain, Explore | Sample, Explore | Data Engineering: ingestion, exploration and validation | Data Understanding |
| Data Preparation | Scrub | Modify | Data Engineering: wrangling, splitting | Data Preparation |
| Modeling | Model | Model | Model Engineering: training, testing, packaging | Model Development |
| Evaluation | iNterpret | Assess | Model Evaluation | Model Evaluation |
| Deployment | — | — | Model Deployment: serving, monitoring | Model Operationalization |

Read the gaps. OSEMN and SEMMA have no business phase and no deployment phase — they
describe the technical core of a
[machine learning life cycle](methodology.md#machine-learning-life-cycle) and assume a
one-off output. Use them as a task checklist, not a project plan. CRISP-DM covers the ends
but stops at deployment; the ml-ops.org workflow and CPMAI's **model operationalization**
carry on into operations, which is the difference that matters most in practice.

Two life cycles cut the same work differently. [ASUM-DM](methodology.md#asum-dm) uses
Analyze, Design, **Configure and Build**, Deploy and **Operate and Optimize**, folding
infrastructure and operations into the sequence rather than leaving them implicit. The
DMBOK's **data science process** is written from the data side and is the better checklist
when the data is the hard part: **define big data strategy**, **choose data sources**,
**acquire and ingest data**, **develop data science hypotheses**,
**integrate and align data**, **explore data using models**, **deploy and monitor**. It puts
source selection before hypotheses — the reverse of CRISP-DM, and the right order when you
do not yet know what data exists.

### Where the loops actually are

<a id="problem-definition"></a>

The phases are not a waterfall. Four loops are load-bearing:

- **Modeling back to data preparation, repeatedly.** Expect to re-enter exploration and
  feature work several times before leaving the modeling phase at all.
- **Evaluation back to anywhere.** Evaluation's third task is literally to determine next
  steps: deploy, iterate, or start a different project. "Loop back" is the expected answer.
- **Data understanding back to problem definition.** Early descriptive statistics shown to
  stakeholders routinely reframe the problem — and this is the cheapest place for that to
  happen.
- **Monitoring back to training.** Once live, degrading performance triggers retraining, and
  the lessons learned trigger new, more focused business questions.

If you follow the phases strictly, plan each one in detail up front, and produce every
report, you are running a waterfall with data-science labels. Iterate instead, and document
enough but not more.

## Business Understanding

Also called Problem Definition or Ideation. Start with why. Produce, in writing:

1. **The business objective and the business success criterion.** Measurable. A KPI such as
   time saved per user per session, not "improve retention".
2. **A situation assessment** — resources, requirements, risks and contingencies, a
   cost-benefit view, and the ethical exposure.
3. **The technical goal.** What success looks like in modeling terms, and how it maps to the
   business criterion.
4. **A project plan** — flexible and high-level, with tools and technologies chosen.

Two further tasks most teams skip. First, **ask whether machine learning is the right
instrument at all**; the useful framing is how costly a wrong prediction is, and a non-ML
heuristic makes a good benchmark and a good baseline. Second, **get buy-in and identify the
stakeholders by name**, because everything downstream depends on their feedback. A
[Machine Learning Canvas](project-structure.md#machine-learning-canvas)
is a structured way to run this phase and doubles as the
[feasibility assessment](project-structure.md#feasibility-assessment); filling it in
sometimes ends with a decision not to build the thing, which is a successful outcome.

**Done when:** stakeholders and team agree on the objective, the success criterion, and the
first thing to try. Teams hurry this phase; it is the foundation, and both
[TDSP](methodology.md#team-data-science-process-tdsp) and CRISP-DM open with it.

## Data Understanding

Identify what data is needed, then get it: access what exists internally, start capturing
what is collectable, decide whether to buy the rest.

**Obtain** is an engineering task: pointing and clicking does not scale, so automate
collection through APIs, SQL, scripts, or scraping. Then **describe** the data (format,
record counts, field meanings), **explore** it, and **verify quality** — document every
issue you find rather than silently fixing it.

**Explore** here means exploratory data analysis, with no hypothesis under test: histograms
per attribute, pairwise plots for relationships and outliers, dimensionality reduction,
clustering. Its output is intuition and a set of candidate transforms and models. In the
ml-ops.org pipeline this is **exploration and validation**: profile the data into metadata
(min, max, mean) and run user-defined error-detection checks over it.

**Present initial findings to stakeholders before you model.** Descriptive statistics, a
few insights, a dashboard. This is the cheapest moment to discover the problem was framed
wrong. Do not overrun: time spent here is spent on a project with no proven value yet.

**Done when:** you can state which data you will use, what is wrong with it, and whether it
can plausibly answer the question.

## Data Preparation

<a id="data-ingestion"></a>
<a id="data-splitting"></a>
<a id="data-wrangling"></a>

Often called data munging or **scrub**; the rule of thumb is that it is 80% of the project,
and it may be quick or may consume three quarters of the effort — which you often cannot
tell until the project has started. Its five tasks: **select** data (and document why
things were excluded), **clean** it (correct, impute, or remove bad values), **construct**
derived attributes, **integrate** sources, and **format** for the tools downstream.

The **data engineering** pipeline names the same work as stages you can automate and re-run:

- **Data ingestion** — collect from databases, warehouses, files, or streams; document the
  provenance of every source. Sample a test set now and never look at it, or model
  selection will be optimistic.
- **Exploration and validation** — profiling and error detection, as above.
- **Data wrangling (cleaning)** — reformat and restructure attributes, impute or drop
  missing values, drop uninformative fields. Write these as scripts or functions, not
  notebook cells, so they run again on future data.
- **Data splitting** — training, validation, and test sets, produced by the pipeline rather
  than by hand.

Preparation errors propagate: bad data here becomes wrong insight later. Add unit tests for
data. Note that generative AI projects do not escape this phase — unstructured knowledge
still has to be cleaned, chunked, and embedded before retrieval augmentation works.

**Done when:** a reproducible pipeline turns raw sources into the modeling datasets.

## Modeling

<a id="design"></a>
<a id="model-packaging"></a>

Frequently the shortest phase, and the one people expect to be longest. Four tasks: select
techniques, generate the test design, build, and assess.

**Model engineering** breaks the build down: **model training** (fit the algorithm, plus
feature engineering and hyperparameter tuning), [model
evaluation](ai-assisted-delivery.md#model-evaluation) against the codified objectives,
**model testing** (the final acceptance test on the held-back set, estimating
generalization error), and **model packaging** (export to a format such as PMML, PFA or
ONNX that the consuming application can load). Version the model specification code and
record what makes a run reproducible: algorithm, datasets, hyperparameters, runtime
environment. Reproducibility is a known ML failure point, cheap here and expensive later.

Aim for a **minimal viable model** — narrowly scoped, not the best possible model, but good
enough to make a measurable impact on a subset of the problem and to test a hypothesis. The
guidance to iterate until you believe you have the best model is a trap; iterate to "good
enough", carry it through the rest of the life cycle, and improve it in the next pass.
Model selection weighs more than accuracy: robustness, fairness, interpretability, cost,
inference time.

**Done when:** one or more candidate models beat the baseline on the pre-agreed criteria,
under a test design you decided before training.

## Evaluation

Modeling's assess task is technical. **Evaluation is the business question**: does this meet
the success criterion written in Business Understanding, and which model should be approved?
Three tasks: evaluate results, review the process for anything overlooked or mis-executed,
and determine next steps.

**Interpret** is the complementary skill. Predictive power and interpretive power conflict:
a complex model may predict well while making it near-impossible to say why. Choose the
representation, the features, and the hypothesis space with that trade-off in view, and
judge a model partly by which experiment it suggests next. Then communicate the result to a
non-technical audience — an analysis nobody can act on has not delivered anything.

Offline accuracy is not enough. Validate in the wild: design the experiment, define test and
holdout groups, run it, evaluate technical and business metrics together, and only then
decide. Expect the first pass to fall short.

**Done when:** an explicit decision exists — deploy, iterate, or stop. Stopping is a valid,
cheap outcome here.

## Deployment

<a id="model-serving"></a>

A model is not useful until its results reach someone. Complexity ranges from generating a
report or a dashboard to a repeatable enterprise process serving millions. Four tasks: plan
the deployment, plan monitoring and maintenance, produce the final report, and review the
project.

**Model deployment** in engineering terms means **model serving** — putting the artefact
into a production environment behind an interface, whether as a service, a dependency,
precomputed predictions, or on-demand inference — plus
[performance monitoring](ai-assisted-delivery.md#model-performance-monitoring-and-degradation) and logging
of inference requests. Match software versions and dependencies to the training environment
or the model will behave differently in production. Specify the deployment approach back in
the first phase, and plan for gradual rollout, a fall-back for outages, and user acceptance
testing.

Upgrade the shortcuts taken for the minimal viable model to production grade. Expect
engineering-focused members to lead it: data, cloud and ML engineers, application
developers, QA. Run change management alongside — people whose work the model touches need
to be told what it does and does not do.

CRISP-DM stops here and says nothing about operations — its most consequential gap.
If the model goes to production, someone must own monitoring, retraining, and governance
after the project closes.

**Done when:** the output is reachable by its users, monitored, and owned.

## Research phase and development phase

<a id="development-phase"></a>
<a id="research-phase"></a>

Some teams split the work differently: an unstructured **research phase**, then a
**development phase** run with standard software engineering practice. You cannot schedule
insight, so scope time for research rather than time-boxing it; once the problem is well
defined and solvable, bring in the project manager and engineers, because the work can now
be estimated. The cost is real — it defers value to the late phases, exactly like waterfall,
and the loose research half can decay into an ad hoc process. Reserve it for mature,
research-heavy teams.

## Iteration-level events

<a id="analyze"></a>
<a id="daily-scrum"></a>
<a id="scrum-events"></a>
<a id="sprint"></a>
<a id="sprint-planning"></a>
<a id="sprint-retrospective"></a>
<a id="sprint-review"></a>
<a id="capability-based-iteration"></a>
<a id="create-observe-analyze-cycle"></a>
<a id="data-driven-scrum-activities"></a>
<a id="product-increment"></a>
<a id="data-driven-scrum-events"></a>
<a id="iteration"></a>
<a id="iteration-practices"></a>

Phases describe the project; something smaller has to describe the week. Pick a cadence and
hold to it — teams whose only structure is the phase list run waterfall in practice. The
**iteration practices** are the same three whichever framework you pick: fix what an
iteration ends on, review it with someone outside the team, record what changed.

**Scrum events.** The **Sprint** is a fixed-length mini-project, up to a month, containing
the other four. **Sprint Planning** opens it: the product owner explains the top backlog
items, the team forecasts what it can deliver and records the plan in the
[Sprint Backlog](project-structure.md#sprint-backlog). The **Daily Scrum** is a short daily
planning meeting. **Sprint Review** ends the sprint, demoing the
[Increment](project-structure.md#increment) to stakeholders. **Sprint Retrospective** closes
it: how the team can work better next time. Reviews and retrospectives are the two
ceremonies data science teams most often drop, and dropping them removes the feedback that
justified the cadence. If sprints chafe: shorter sprints, smaller items, backlog spikes for
time-boxed research, least-understood work first, and a relaxed definition of done for
exploratory work only. See [Scrum](methodology.md#scrum).

**Data Driven Scrum events and activities.** A **capability-based iteration** replaces the
sprint: it ends when the question is answered, not on a date. Iterations may be as short as a
day, should not exceed a month, and may overlap. Time-boxed iterations present false
certainty, so teams pad estimates. Meetings stay on a calendar cadence, decoupled from
iteration boundaries. The **Data Driven Scrum activities** of every iteration run the
**create-observe-analyze cycle**: create an artefact carrying a hypothesis, observe
measurable outcomes of its use, analyze those observations and plan the next iteration. Most
life cycles have no explicit analyze step, which is why teams build a second model without
learning how the first performed. A **Product Increment** is a higher-level goal over a fixed
period delivered by multiple iterations. See
[Data Driven Scrum](methodology.md#data-driven-scrum).

**How the two levels compose.** Run phases sequentially and create-observe-analyze becomes a
cycle *inside* each phase. More usefully, run the whole life cycle inside one iteration:
create spans business understanding through modeling, observe may need a deployment or a
back-test, analyze lands in evaluation. Going back to an earlier phase is not a failure of
the process — it is the process.

## Sources

- Life cycles and phases: [life cycle](https://www.datascience-pm.com/data-science-life-cycle/), [process](https://www.datascience-pm.com/data-science-process/), [workflow](https://www.datascience-pm.com/data-science-workflow/), [CRISP-DM](https://www.datascience-pm.com/crisp-dm-2/), [OSEMN](https://www.datascience-pm.com/osemn/), [SEMMA](https://www.datascience-pm.com/semma/), [KDD](https://www.datascience-pm.com/kdd-and-data-mining/), [TDSP](https://www.datascience-pm.com/tdsp/), [Domino](https://www.datascience-pm.com/domino-data-science-life-cycle/)
- ML and AI phases: [ML life cycle](https://www.datascience-pm.com/what-is-a-machine-learning-life-cycle/), [ML process](https://www.datascience-pm.com/machine-learning-process/), [AI life cycle](https://www.datascience-pm.com/ai-lifecycle/), [GenAI life cycle](https://www.datascience-pm.com/the-genai-life-cycle/), [end-to-end ML workflow](https://ml-ops.org/content/end-to-end-ml-workflow), [CRISP-ML(Q)](https://ml-ops.org/content/crisp-ml), [phase zero](https://ml-ops.org/content/phase-zero)
- ASUM-DM, CPMAI and the DMBOK data science process: [IBM ASUM](https://public.dhe.ibm.com/software/data/sw-library/services/ASUM.pdf), [CPMAI six phases](https://www.icertglobal.com/blog/cpmai-methodology-6-phases-explained); DAMA-DMBOK 2nd ed., ch. 14 Big Data and Data Science, §1.3, §2
- Iteration: [Scrum](https://www.datascience-pm.com/scrum/), [Data Driven Scrum](https://www.datascience-pm.com/data-driven-scrum/), [data-driven agile](https://www.datascience-pm.com/data-driven-agile/), [5 questions on DDS](https://www.datascience-pm.com/5-key-questions-when-using-dds/), [Kanban](https://www.datascience-pm.com/kanban/), [R&D](https://www.datascience-pm.com/research-and-development/)
- Deployment and operations: [deployment gap](https://ml-ops.org/content/motivation), [three levels of ML software](https://ml-ops.org/content/three-levels-of-ml-software), [MLOps principles](https://ml-ops.org/content/mlops-principles)
