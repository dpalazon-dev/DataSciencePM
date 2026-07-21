---
id: methodology
title: Choosing and running a data science life cycle
summary: >
  Pick a process model, decide how much agile to wrap around it, and know when a
  lighter or heavier method is the right call.
applies_to: [any data science project]
concepts: 27
sources: 61
maturity: draft
---

## At a glance

<a id="crisp-dm"></a>
<a id="osemn"></a>
<a id="semma"></a>
<a id="waterfall"></a>
<a id="data-driven-scrum"></a>
<a id="kanban"></a>
<a id="scrum"></a>
<a id="data-science-life-cycle"></a>
<a id="coordination-framework"></a>

- **Default to CRISP-DM implemented loosely, plus one agile coordination framework.** A
  life cycle alone never says when to loop back or what to work on next; a framework alone
  never says which steps exist. Teams that combine both see the best results.
- **Write the business objective and its success criteria down before touching data.**
  SEMMA, KDD and OSEMN all skip this step, which is the main reason not to adopt them as a
  project's process model.
- **Slice vertically.** Deliver a thin end-to-end result early, then improve it. If the
  team is doing all the data engineering first and all the modeling second, it is running
  waterfall under a CRISP-DM name.
- **Pick the framework by constraint, not by fashion.** Data Driven Scrum when task
  estimates are unreliable (they usually are); Scrum when the organisation already runs it
  and you can shorten sprints and add spikes; Kanban when maturity is low and the priority
  is simply making work visible.
- **Match ambition to maturity.** Ad hoc is defensible only for a one-off by one person.
  TDSP and Domino only repay their overhead when there is a production goal.
- **Record the choice in the project's own docs**: which life cycle, which framework, who
  holds which role, and the rule for looping back to an earlier phase.

## Life cycle and coordination framework are two decisions

<a id="ai-life-cycle"></a>
<a id="machine-learning-life-cycle"></a>

A **data science life cycle** — also called a methodology or a workflow — is the ordered
set of steps taken to deliver a project. A **coordination framework** is how the team
coordinates those steps: principles, roles, meetings, artefacts, cadence, and rules of
engagement for things like prioritisation and version control. Most published models cover
only the first. That suffices for one person or an academic exercise, and does not suffice
for a team.

A life cycle is worth having even when it feels obvious. It standardises vocabulary, stops
steps being skipped — the recurring failure is finishing one model and starting another
without ever checking how the first performed — and lets stakeholders see how the work
decomposes and how far along it is. Published workflows differ mostly in whether they
include business context, deployment, and explicit looping back. Do not spend long choosing
between them; the decision that matters is using one at all.

Two narrower terms recur. A **machine learning life cycle** is the model-building core —
feature engineering, training, evaluation, selection,
[model deployment](phases.md#model-deployment) — nested inside a data science life cycle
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
  control, CI/CD, cloud infrastructure — which predates none of it.

The known counter-evidence is worth holding onto: in a controlled experiment the CRISP-DM
teams were the last to start coding and did not understand the coding challenges ahead of
them. That is the trade to manage — run it loosely and get to code early.

## Alternatives to CRISP-DM

<a id="crisp-mlq"></a>
<a id="team-data-science-process-tdsp"></a>

**TDSP** (Team Data Science Process) is roughly CRISP-DM plus Scrum: five stages ending in
customer acceptance, six defined roles, a standardised project structure, and document
templates. Choose it when the work is production-bound and multi-role. It is a poor fit for
a lone data scientist or a project with no production goal, and its fixed-length sprints
carry Scrum's estimation problem. If you adopt it and the engagement is short, produce at
minimum the project Charter and the Exit Report.

**Domino's life cycle** — ideation, data acquisition and exploration, research and
development, validation, delivery, monitoring — is less prescriptive than CRISP-DM and much
shorter to read, is explicitly team-based, and unlike CRISP-DM ends in monitoring rather
than deployment. Treat it as à la carte best practice layered onto whatever you already
run.

**CRISP-ML(Q)** keeps six phases but adds a quality-assurance layer: for each phase, define
requirements and constraints, instantiate the tasks, name the risks (bias, overfitting,
lack of reproducibility), and name the mitigation. Worth the extra structure when
robustness, fairness or regulatory exposure is a real project risk.

**SEMMA, KDD, KDDS and OSEMN** are narrower. SEMMA (sample, explore, modify, model, assess)
is SAS's organisation of the Enterprise Miner toolset; KDD (selection, pre-processing,
transformation, data mining, interpretation and evaluation) predates it. Both drop business
understanding and deployment and both run sequentially, inheriting waterfall's weaknesses.
KDDS extends KDD and CRISP-DM for big data with four phases and five stages, but never saw
adoption outside its originator and does not explain how a team should iterate. OSEMN
([obtain](phases.md#obtain), [scrub](phases.md#scrub), [explore](phases.md#explore),
[model](phases.md#modeling), [interpret](phases.md#interpret)) is the best teaching device
of the group and the one most teams use implicitly; it misses business understanding,
deployment and teamwork, and is linear. Use any of these as shared vocabulary for the
technical middle of a project, not as the project's process model.

## Waterfall

Avoid it. Waterfall pays off when the technology is well understood, the market is stable
and requirements will not change; data science projects rarely satisfy any of the three.
The failure modes are predictable: false confidence in requirements, no room to explore the
problem space before committing, delayed value, low-quality feedback because users have
nothing working to react to, and errors that surface late and cost more.

The practical risk is not choosing waterfall but drifting into it. CRISP-DM is routinely
implemented as waterfall — detailed upfront plans for every phase, every report produced,
work delivered in horizontal layers. The test: if the first stakeholder-visible deliverable
lands at the end of the project, you are running waterfall. If a phased delivery is
genuinely unavoidable, break the project into a series of short waterfalls with feedback
between them, which is an incremental model and closer to agile than to the original.

## Agile frameworks

Agile here means three things: work on small incremental deliverables, share and evaluate
each increment with stakeholders, and re-prioritise from what the last increment taught
you. Adopt the principles first and a framework second — teams that install a framework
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

<a id="process-maturity"></a>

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

Because no single comprehensive data-science-specific approach is well established, teams
routinely combine two. Two combinations recur.

**Agile-Waterfall, or bimodal** — a waterfall wrapper around agile development. Waterfall
handles requirements gathering and validation, agile handles the build. In one regulated
pharmaceutical case, a few two-week development sprints are followed by months of
sign-off-driven testing to satisfy FDA requirements. Justified when validation demands
exceed what a sprint can prove; expensive otherwise.

**Research and development** — an unstructured research phase followed by a structured
development phase, on the reasoning that you cannot time-box an open problem but you can
scope time for research. It works at research-led organisations, at two costs: it defers
value the way waterfall does, and the research half decays into ad hoc without discipline.
Keep a project manager attached, or the team returns to research and drops delivery.

## Process maturity

Maturity changes which answer is right. Observed team processes fall into four categories:
ad hoc or proprietary with no life cycle and no agile concepts; life-cycle-focused but
phased and waterfall-like; proprietary with some agile concepts — a board, some ceremonies,
no real iteration; and proprietary with well-defined iterations, whether pre-planned or
capability-based. Teams routinely place themselves higher than they belong: "we are agile"
alongside a dated project plan and no stakeholder feedback describes the second or third
category, not the fourth.

**Ad hoc** is the honest name for winging it, and it is defensible only for a small one-off
by one person. Its costs are learning that does not compound, slow information sharing,
delivering the wrong thing, no reproducibility, scope creep, and forgotten steps.
Organisations that planned their big-data initiatives were roughly twice as likely to
succeed as those relying on ad hoc processes.

To assess or improve a team's process, answer five questions. Does the team have a life
cycle that all members *and* stakeholders use, and does it cover quality and operations?
Does the team deliver incrementally and get feedback each iteration? Are the life cycle and
the coordination framework integrated into one process, with a defined way of working with
other teams? Are project and business success metrics defined? Is there a running process
improvement effort with tracked actions? Note that general maturity models — Gartner's AI
levels, Domino's four-level DSMM — measure an organisation's ability to exploit data, not a
team's process, and should not be used to decide how to run a project.

## Sources

<a id="domino-data-science-life-cycle"></a>
<a id="data-science-workflow"></a>
<a id="agile-data-science"></a>
<a id="hybrid-approaches"></a>
<a id="ad-hoc-data-science"></a>

- [Data Science Methodologies and Frameworks Guide](https://www.datascience-pm.com/data-science-methodologies/)
- [What is CRISP-DM?](https://www.datascience-pm.com/crisp-dm-2/)
- [CRISP-DM is Still the Most Popular Framework](https://www.datascience-pm.com/crisp-dm-still-most-popular/)
- [CRISP-DM for Data Science Teams: 5 Actions to Consider](https://www.datascience-pm.com/crisp-dm-for-data-science-teams-5-actions-to-consider/)
- [Cross-industry standard process for data mining (Wikipedia)](https://en.wikipedia.org/wiki/Cross-industry_standard_process_for_data_mining)
- [What is a Data Science Life Cycle?](https://www.datascience-pm.com/data-science-life-cycle/)
- [What is the Data Science Process?](https://www.datascience-pm.com/data-science-process/)
- [What is a Data Science Workflow?](https://www.datascience-pm.com/data-science-workflow/)
- [What is a Machine Learning Life Cycle?](https://www.datascience-pm.com/what-is-a-machine-learning-life-cycle/)
- [The Machine Learning Process](https://www.datascience-pm.com/machine-learning-process/)
- [Managing Machine Learning Projects](https://www.datascience-pm.com/machine-learning-project-management/)
- [What is the AI Life Cycle?](https://www.datascience-pm.com/ai-lifecycle/)
- [What is TDSP?](https://www.datascience-pm.com/tdsp/)
- [Azure TDSP Project Template](https://github.com/Azure/Azure-TDSP-ProjectTemplate)
- [Domino Data Science Life Cycle](https://www.datascience-pm.com/domino-data-science-life-cycle/)
- [Lessons from 20 Data Science Teams](https://www.datascience-pm.com/lessons-from-20-data-science-teams/)
- [CRISP-ML(Q): The ML Lifecycle Process](https://ml-ops.org/content/crisp-ml)
- [MLOps: A Survey of the Machine Learning Life Cycle](https://www.ml4devs.com/en/articles/mlops-survey-of-machine-learning-life-cycle/)
- [What is SEMMA?](https://www.datascience-pm.com/semma/)
- [SEMMA (Wikipedia)](https://en.wikipedia.org/wiki/SEMMA)
- [KDD and Data Mining](https://www.datascience-pm.com/kdd-and-data-mining/)
- [OSEMN Data Science Life Cycle](https://www.datascience-pm.com/osemn/)
- [How to Work Through a Problem Like a Data Scientist](https://machinelearningmastery.com/how-to-work-through-a-problem-like-a-data-scientist/)
- [What is Waterfall?](https://www.datascience-pm.com/waterfall/)
- [Agile Data Science](https://www.datascience-pm.com/agile-data-science/)
- [Agile AI](https://www.datascience-pm.com/agile-ai/)
- [Scrum for Data Science](https://www.datascience-pm.com/scrum/)
- [Kanban for Data Science](https://www.datascience-pm.com/kanban/)
- [Data Driven Scrum](https://www.datascience-pm.com/data-driven-scrum/)
- [Data Driven Agile with Data Driven Scrum](https://www.datascience-pm.com/data-driven-agile/)
- [Data Driven Scrum: 5 Key Questions](https://www.datascience-pm.com/5-key-questions-when-using-dds/)
- [What is Agile Business Intelligence?](https://www.datascience-pm.com/agile-business-intelligence/)
- [Hybrid Approaches](https://www.datascience-pm.com/hybrid/)
- [Bimodal: Waterfall-Agile Mix](https://www.datascience-pm.com/bimodal/)
- [Research and Development](https://www.datascience-pm.com/research-and-development/)
- [Ad Hoc Data Science](https://www.datascience-pm.com/ad-hoc/)
- [Data Science Agility: A Benchmark](https://www.datascience-pm.com/data-science-agility-benchmark/)
- [The Data Science Maturity Model](https://www.datascience-pm.com/data-science-maturity-model/)
- [Data Science vs Software Engineering](https://www.datascience-pm.com/data-science-vs-software-engineering/)
