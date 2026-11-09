---
id: methodology
title: Choosing and running a data science life cycle
summary: >
  Pick a process model, decide how much agile to wrap around it, and know when a
  lighter or heavier method is the right call.
applies_to: [any data science project]
concepts: 33
sources: 77
maturity: draft
---

## At a glance

- **Default to CRISP-DM implemented loosely, plus one agile coordination framework.** A
  life cycle never says when to loop back or what to work on next; a framework never says
  which steps exist. Teams that combine both see the best results.
- **Write the business objective and its success criteria down before touching data.**
  SEMMA, KDD and OSEMN all skip this step, which is the main reason not to adopt them as a
  project's process model.
- **Slice vertically.** Deliver a thin end-to-end result early, then improve it. If the
  team is doing all the data engineering first and all the modeling second, it is running
  waterfall under a CRISP-DM name.
- **Pick the framework by constraint, not by fashion.** Data Driven Scrum when task
  estimates are unreliable; Scrum when the organisation already runs it and you can shorten
  sprints; Kanban when maturity is low and the priority is making work visible.
- **Match ambition to maturity.** Ad hoc is defensible only for a one-off by one person.
  TDSP and Domino only repay their overhead when there is a production goal.
- **Record the choice in the project's own docs**: which life cycle, which framework, who
  holds which role, and the rule for looping back.

## Life cycle and coordination framework are two decisions

<a id="ai-life-cycle"></a>
<a id="data-science-workflow"></a>
<a id="life-cycle-concepts"></a>
<a id="machine-learning-life-cycle"></a>
<a id="data-science-life-cycle"></a>
<a id="coordination-framework"></a>

A **data science life cycle** — also called a methodology, or a **data science workflow** —
is the ordered set of steps taken to deliver a project. A **coordination framework** is how the team
coordinates those steps: principles, roles, meetings, artefacts, cadence, and rules of
engagement for things like prioritisation and version control. Most published models cover
only the first. That suffices for one person or an academic exercise, and does not suffice
for a team.

A life cycle is worth having even when it feels obvious. It standardises vocabulary, stops
steps being skipped — the recurring failure is finishing one model and starting another
without checking how the first performed — and lets stakeholders see how far along the work
is. These are the **life cycle concepts** that matter; published models differ mostly in
whether they include business context, deployment and explicit looping back. Do not spend
long choosing between them.

Two narrower terms recur. A **machine learning life cycle** is the model-building core —
feature engineering, training, evaluation, selection,
[model deployment](ai-assisted-delivery.md#model-deployment) — nested inside a data science life cycle
that also covers problem definition and operations. An **AI life cycle** has the same
shape, ending in ML operations. For AI and generative projects specifically, see
[ai-assisted-delivery.md](ai-assisted-delivery.md).

## CRISP-DM

Six phases: [business understanding](phases.md#business-understanding),
[data understanding](phases.md#data-understanding),
[data preparation](phases.md#data-preparation), [modeling](phases.md#modeling),
[evaluation](phases.md#evaluation), [deployment](phases.md#deployment). It has led every
methodology poll from 2002 through 2020, and students given no process direction converge
on something CRISP-like unprompted. Start here unless you have a specific reason not to.

How to run it:

- **Do not enter data work until business objectives, business success criteria and
  technical success criteria are written down.** The initial business-understanding focus
  is CRISP-DM's main contribution and the thing teams skip first.
- **Iterate.** The guide itself states the sequence of phases is not rigid and that moving
  back and forth is always required. Stop modeling at "good enough" and improve in a later
  cycle rather than iterating to the best possible model.
- **Document enough, not everything.** CRISP-DM attaches a documentation step to nearly
  every task and calls for twelve reports before data collection. Cut that down, but then
  supply another mechanism for the team to communicate and prioritise.
- **Deliver [vertical slices](practices.md#vertical-slicing).** Stakeholders get value
  sooner, feedback becomes meaningful, and model performance is measured earlier.
- **Add what it lacks.** CRISP-DM defines no roles and no team, says nothing about when to
  loop back or how to prioritise, has no stakeholder communication strategy, and ends at
  deployment with no operations phase. Combine it with a coordination framework, name the
  roles, set expectations explicitly, and add modern engineering practice — version
  control, CI/CD, cloud infrastructure — none of which existed when it was written.

The known counter-evidence is worth holding onto: in a controlled experiment the CRISP-DM
teams were the last to start coding and did not understand the challenges ahead of them.
Run it loosely and get to code early.

## Alternatives to CRISP-DM

<a id="asum-dm"></a>
<a id="cpmai"></a>
<a id="crisp-mlq"></a>
<a id="data-science-process"></a>
<a id="domino-data-science-life-cycle"></a>
<a id="knowledge-discovery-in-data-science-kdds"></a>
<a id="knowledge-discovery-in-databases-kdd"></a>
<a id="osemn"></a>
<a id="process-models"></a>
<a id="semma"></a>
<a id="team-data-science-process-tdsp"></a>

**TDSP** (Team Data Science Process) is roughly CRISP-DM plus Scrum: five stages ending in
customer acceptance, six defined roles, a standardised project structure and document
templates. Choose it when the work is production-bound and multi-role. It is a poor fit for
a lone data scientist or a project with no production goal, and its fixed-length sprints
carry Scrum's estimation problem. If the engagement is short, produce at minimum the project
Charter and the Exit Report.

The **Domino Data Science Life Cycle** — ideation, data acquisition and exploration,
research and development, validation, delivery, monitoring — is less prescriptive than
CRISP-DM, explicitly team-based, and ends in monitoring rather than deployment. Treat it as
à la carte best practice layered onto whatever you already run.

**CRISP-ML(Q)** keeps six phases but adds a quality-assurance layer: per phase, define
requirements and constraints, instantiate the tasks, name the risks (bias, overfitting, lack
of reproducibility) and the mitigation. Worth the structure when robustness, fairness or
regulatory exposure is a real project risk.

**ASUM-DM** is IBM's 2015 refinement of CRISP-DM, for projects that must land in an operated
environment. It keeps CRISP-DM's analytical work but adds infrastructure, operations and
deployment tasks with templates for each, reorganised into five phases: Analyze, Design,
Configure and Build, Deploy, Operate and Optimize. Two things distinguish it. A **project
management stream** runs continuously alongside all five, aligned to PMI and PRINCE2 — the
coordination CRISP-DM leaves undefined. And the phases are explicitly non-chronological, a
hybrid of agile and traditional rather than a sequence. Choose it when deployment and
operation are in scope from the start; heavier than a small team needs.

**CPMAI** (Cognitive Project Management for AI) is the modern successor, built on CRISP-DM
and now carried by the PMI. Six phases: business understanding, data understanding, data
preparation, model development, model evaluation and **model operationalization** — the last
replacing deployment and covering versioning, monitoring, drift and retraining rather than a
one-time handover. It is data-first and highly iterative, adds Go/No-Go gates at each phase
boundary, and is designed to sit alongside agile: keep sprints for the application, use
CPMAI's phases for the data-driven part. Choose it for AI work where the model must keep
earning its place after launch.

**SEMMA, KDD, KDDS and OSEMN** are narrower **process models**. SEMMA (sample, explore,
modify, model, assess) is SAS's organisation of the Enterprise Miner toolset;
**Knowledge Discovery in Databases (KDD)** predates it — selection, pre-processing,
transformation, data mining, interpretation. Both drop business understanding and deployment
and run sequentially, inheriting waterfall's weaknesses.
**Knowledge Discovery in Data Science (KDDS)** extends both for big data but never saw
adoption outside its originator. OSEMN
([obtain](phases.md#obtain), [scrub](phases.md#scrub), [explore](phases.md#explore),
[model](phases.md#modeling), [interpret](phases.md#interpret)) is the best teaching device
of the group and the one most teams use implicitly; it misses business understanding,
deployment and teamwork, and is linear. Use any of these as shared vocabulary for the
technical middle of a project, not as the project's process model.

## Waterfall

<a id="delivery-lifecycle"></a>
<a id="sdlc"></a>

Avoid it. Waterfall pays off when the technology is well understood, the market is stable
and requirements will not change; data science projects rarely satisfy any of the three.
The failure modes are predictable: false confidence in requirements, no room to explore the
problem space before committing, delayed value, low-quality feedback because users have
nothing working to react to, and errors that surface late and cost more.

The practical risk is not choosing waterfall but drifting into it. CRISP-DM is routinely
implemented as waterfall — detailed upfront plans for every phase, work delivered in
horizontal layers. The test: if the first stakeholder-visible deliverable lands at the end
of the project, you are running waterfall. If a phased delivery is genuinely unavoidable,
break the project into a series of short waterfalls with feedback between them.

Waterfall's home is the **SDLC**, the software **delivery lifecycle** of analysis, design,
build, test and deploy. Data science borrows from it — ASUM-DM's V-model testing, CPMAI's
gates — but a data science life cycle is not an SDLC and should not be planned as one. Where
they meet is real: the model eventually becomes software someone else runs, and the SDLC is
where governance gates and quality controls are enforced.

## Agile frameworks

<a id="agile-data-science"></a>
<a id="agile"></a>

**Agile data science** means three things: work on small incremental deliverables, share and
evaluate each increment with stakeholders, and re-prioritise from what the last increment
taught you. Adopt the principles first and a framework second — teams that install a framework
without a reason are the same teams that apply a software process to a data science
problem, and data science is not software engineering. Estimation, feasibility, progress
tracking and "knowing it works" all behave differently.

Agility is not automatically the right answer. The useful test is whether you are trying to
deliver continuously or very frequently. If not — a single academic output, a deliverable
gated on regulatory validation — take specific agile practices rather than a whole
framework.

### Scrum

Fixed-length [sprints](phases.md#sprint) up to a month, a
[Product Owner](roles-and-collaboration.md#product-owner), a
[Scrum Master](roles-and-collaboration.md#scrum-master), a
[development team](roles-and-collaboration.md#development-team), and a
[product backlog](project-structure.md#product-backlog). It is the second most used process
in data science, and detractors outnumber promoters. Take it when the surrounding
organisation already runs it.

Its frictions are well documented: time-boxing against work whose duration is unknowable;
a definition of done most teams cannot meet and that exploratory work does not need; about
four hours a week of ceremonies; and genuine difficulty — student teams using Scrum
performed worst of any approach, mostly through inability to set up clear sprints. If you
use it anyway: create spikes for research time, split work until it is estimable, shorten
sprints to force more frequent inspection, relax the definition of done for exploratory
items only, renegotiate sprint scope when reality demands it, do the least-understood work
first, consider dedicating early sprints to architectural groundwork, and actually appoint
a Scrum Master.

### Kanban

Two principles: visualise the workflow on a [board](practices.md#kanban-board), and
minimise work in progress with [WIP limits](practices.md#work-in-progress-limit). It
prescribes no roles, no time boxes and no meetings, so it can be adopted without a culture
fight or a management handover of authority. Choose it when process maturity is low, when
sprints are consistently not completing, or when Scrum's cadence reads as pure overhead.

Its gaps are real. Kanban defines no customer interaction, so add a feedback loop
deliberately. Without deadlines, tasks slide, so it demands more discipline. And there is
no good answer to what the columns should be: a generic board carries too little
information, a board covering every data science step is unwieldy because the steps vary by
problem. Kanban is a base to build on, not a complete project management approach.

### Data Driven Scrum

Built for data science, and the framework the corpus most often pairs with CRISP-DM. It
keeps Scrum's shape — a [Product Owner](roles-and-collaboration.md#product-owner), a
[Process Expert](roles-and-collaboration.md#process-expert) in place of the Scrum Master,
cross-functional members, a prioritised backlog and a
[task board](project-structure.md#task-board) with WIP limits — and changes three things:

- **[Iterations](phases.md#iteration) are
  [capability-based](phases.md#capability-based-iteration), not time-boxed.** An iteration
  ends when the question is answered, can run from one day to a month, and can overlap with
  another when an observation takes time to gather.
- **Meetings are decoupled from iterations** and run on a calendar cadence.
- **Estimation stays high-level** — T-shirt sizes or relative value, effort and probability
  of success — and is used to prioritise, never to commit scope.

Every iteration must **create** an artefact, **observe** it, and **analyse** the
observations; the analysis reprioritises the backlog. Budget 5–10% of team capacity for
backlog refinement, and keep milestones alive as Product Increments (for example, a release
three months out). The argument for it over Scrum is honesty: fixed-time iterations present
a certainty that does not exist, and teams respond by padding estimates.

Mapping it onto CRISP-DM within one vertical slice: *create* covers business understanding
through modeling, *observe* covers deployment or back-testing, *analyse* sits in
evaluation.

## Hybrids

<a id="agile-waterfall-hybrid"></a>
<a id="hybrid-approaches"></a>

Because no single comprehensive data-science-specific approach is well established, teams
routinely combine two. Two **hybrid approaches** recur.

The **Agile-Waterfall hybrid**, or bimodal — a waterfall wrapper around agile development.
Waterfall handles requirements gathering and validation, agile handles the build. In one
regulated pharmaceutical case, a few two-week sprints are followed by months of
sign-off-driven testing to satisfy FDA requirements. Justified when validation demands
exceed what a sprint can prove; expensive otherwise.

**Research and development** — an unstructured research phase followed by a structured
development phase, on the reasoning that you cannot time-box an open problem but you can
scope time for research. It works at research-led organisations, at two costs: it defers
value the way waterfall does, and the research half decays into ad hoc without discipline.
Keep a project manager attached, or the team returns to research and drops delivery.

## Process maturity

<a id="ad-hoc-process"></a>
<a id="ad-hoc-data-science"></a>
<a id="team-process-categories"></a>

Maturity changes which answer is right. Observed **team process categories** are four: ad
hoc with no life cycle and no agile concepts; life-cycle-focused but phased and
waterfall-like; some agile concepts — a board, some ceremonies, no real iteration; and
well-defined iterations, pre-planned or capability-based. Teams routinely place themselves
higher than they belong: "we are agile" alongside a dated project plan and no stakeholder
feedback describes the second or third category, not the fourth.

**Ad hoc data science** — the **ad hoc process** — is the honest name for winging it,
defensible only for a small one-off by one person. Its costs are learning that does not compound, delivering the wrong
thing, no reproducibility, scope creep and forgotten steps. Organisations that planned their
big-data initiatives were roughly twice as likely to succeed.

To assess a team's process, answer five questions. Does the team have a life cycle that all
members *and* stakeholders use, covering quality and operations? Does it deliver
incrementally and get feedback each iteration? Are life cycle and coordination framework
integrated into one process? Are success metrics defined? Is there a running improvement
effort with tracked actions? General maturity models — Gartner's AI levels, Domino's DSMM,
the [data management maturity assessment](practices.md#grade-your-own-process) — measure an
organisation's ability to exploit data, not a team's process, and should not be used to
decide how to run a project.

## Sources

- Frameworks overview: [methodologies guide](https://www.datascience-pm.com/data-science-methodologies/), [life cycle](https://www.datascience-pm.com/data-science-life-cycle/), [process](https://www.datascience-pm.com/data-science-process/), [workflow](https://www.datascience-pm.com/data-science-workflow/), [ML life cycle](https://www.datascience-pm.com/what-is-a-machine-learning-life-cycle/), [ML process](https://www.datascience-pm.com/machine-learning-process/), [managing ML](https://www.datascience-pm.com/machine-learning-project-management/), [AI life cycle](https://www.datascience-pm.com/ai-lifecycle/)
- CRISP-DM: [what it is](https://www.datascience-pm.com/crisp-dm-2/), [still most popular](https://www.datascience-pm.com/crisp-dm-still-most-popular/), [5 actions for teams](https://www.datascience-pm.com/crisp-dm-for-data-science-teams-5-actions-to-consider/), [Wikipedia](https://en.wikipedia.org/wiki/Cross-industry_standard_process_for_data_mining)
- Alternatives: [TDSP](https://www.datascience-pm.com/tdsp/), [Azure template](https://github.com/Azure/Azure-TDSP-ProjectTemplate), [Domino](https://www.datascience-pm.com/domino-data-science-life-cycle/), [CRISP-ML(Q)](https://ml-ops.org/content/crisp-ml), [MLOps survey](https://www.ml4devs.com/en/articles/mlops-survey-of-machine-learning-life-cycle/), [SEMMA](https://www.datascience-pm.com/semma/), [KDD](https://www.datascience-pm.com/kdd-and-data-mining/), [OSEMN](https://www.datascience-pm.com/osemn/), [like a data scientist](https://machinelearningmastery.com/how-to-work-through-a-problem-like-a-data-scientist/)
- ASUM-DM and CPMAI: [IBM ASUM datasheet](https://public.dhe.ibm.com/software/data/sw-library/services/ASUM.pdf), [Model Development Process](https://arxiv.org/abs/1907.04461), [CPMAI six phases](https://www.icertglobal.com/blog/cpmai-methodology-6-phases-explained), [agile, CRISP-DM and CPMAI](https://www.scrabbl.com/agile-crisp-dm-and-cpmai-methodologies-in-ai-and-ml-projects)
- Agile: [waterfall](https://www.datascience-pm.com/waterfall/), [agile data science](https://www.datascience-pm.com/agile-data-science/), [agile AI](https://www.datascience-pm.com/agile-ai/), [Scrum](https://www.datascience-pm.com/scrum/), [Kanban](https://www.datascience-pm.com/kanban/), [DDS](https://www.datascience-pm.com/data-driven-scrum/), [data-driven agile](https://www.datascience-pm.com/data-driven-agile/), [5 questions on DDS](https://www.datascience-pm.com/5-key-questions-when-using-dds/), [agile BI](https://www.datascience-pm.com/agile-business-intelligence/)
- Hybrids and maturity: [hybrids](https://www.datascience-pm.com/hybrid/), [bimodal](https://www.datascience-pm.com/bimodal/), [R&D](https://www.datascience-pm.com/research-and-development/), [ad hoc](https://www.datascience-pm.com/ad-hoc/), [agility benchmark](https://www.datascience-pm.com/data-science-agility-benchmark/), [maturity model](https://www.datascience-pm.com/data-science-maturity-model/), [20 teams](https://www.datascience-pm.com/lessons-from-20-data-science-teams/)
