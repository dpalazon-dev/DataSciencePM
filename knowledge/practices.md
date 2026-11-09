---
id: practices
title: Keeping a data science project honest
summary: >
  Decide what success means and who has to agree it, settle the risk and ethics
  questions before modelling starts, and slice delivery so you find out early.
applies_to: [any data science project]
concepts: 54
sources: 113
maturity: draft
---

## At a glance

- **Agree the success metric before modelling starts, and write down what result would kill the project.** Re-measure at every review; if the numbers are grim, cut losses early.
- **Model performance is one metric family out of six.** A model with good precision that the business cannot act on has failed.
- **Identify every stakeholder, not just the requester.** The best-documented cause of failure is solving the wrong problem, confidently.
- **Slice vertically.** Ship a thin end-to-end deliverable, get feedback, ship another. Horizontal layers defer all value and learning to the end.
- **Prevent defects rather than correcting them,** and ask the ethics questions at kick-off — ownership, validity, bias, transparency, misinterpretation.
- **Nothing counts until it is deployed.** The deployment gap is where most projects die.

## Decide what success means before you model

<a id="data-science-metrics"></a>
<a id="key-performance-indicators-kpis"></a>
<a id="model-performance-metrics"></a>
<a id="return-on-investment"></a>
<a id="project-metrics"></a>
<a id="analysis-techniques"></a>
<a id="analytics-frameworks"></a>
<a id="dikw-pyramid"></a>

Define success criteria in the first phase and make them measurable. "Time savings per user and session" is a KPI; "improve retention" is not. Set a non-ML heuristic baseline at the same time, both to communicate impact and to test whether the ML problem is formulated correctly. You need enough to decide whether this project should start ahead of the others, not a precise **return on investment**.

Then measure more than the model. **Data science metrics** and **project metrics** fall into six families, and a project that tracks only the first is measuring its own homework:

- **Model performance metrics** — precision, recall, RMSE, plus uptime, response time, compute cost. Sufficiently better than baseline means test it in a controlled experiment; flat-lined means change technique, or stop.
- **Financial** — incremental revenue or profit, cost reduction, payback period.
- **Organisational goals** — measure impact with the metric the stakeholder already uses for their own work; it is usually the target variable anyway.
- **Delivery speed** — cycle time beats story-point velocity, but per-task cycle times are trivially gamed. Prefer request-to-kick-off, kick-off-to-MVP, demo frequency.
- **Stakeholder satisfaction** — Net Promoter Score if answers are honest, otherwise actual use and actions initiated.
- **Artefacts and competencies** — data sets, pipelines and skills created and re-used; defect count, test coverage.

Publish the handful that matter as **key performance indicators (KPIs)** and leave the rest as diagnostics. Time/cost/scope variance against a baseline plan is largely wasted here, since these projects never follow one.

Two **analytics frameworks** earn their keep. The **DIKW pyramid** tells you which layer a deliverable sits in but does not represent value on its own: teams reach the top and still change no decision. Attach a named decision to each layer or do not build it. Second, pick the cheapest of the **analysis techniques** that answers the question — descriptive and diagnostic answer "what happened" and "why", predictive and prescriptive "what will happen" and "how do we make it happen". If a summary statistic settles it, do not train a model.

## Manage every stakeholder, not just the requester

<a id="value-proposition"></a>

Separate what the business is *requesting* from what it *needs*, and never take the request at face value; whole teams have vanished into a six-week research hole and emerged having misunderstood the target variable. Enumerate all stakeholders, not only the sponsor: a churn project starts with retention but produces findings for product and marketing, and an ignored stakeholder can stop the project dead.

Write the value proposition down before anything is built: what problem, why it matters, who the end user is, what they will do with the output. Then set expectations — progress through experimentation will not be steady. Agree the touch-points and keep a visible roadmap, but resist a detailed start-to-finish plan. Budget extra time for explaining model assumptions, accuracy and bias, all harder to communicate than a descriptive chart.

## Name the risks and the documented failure modes

<a id="business-case"></a>
<a id="executive-briefing"></a>
<a id="project-governance"></a>
<a id="project-management-office"></a>
<a id="project-management-stream"></a>
<a id="risk-management"></a>
<a id="stakeholder-management"></a>
<a id="deployment-gap"></a>
<a id="project-risk"></a>
<a id="data-science-project-failure"></a>
<a id="project-outcomes"></a>
<a id="project-risk-management"></a>

The base rates are bad: 85% of big data projects fail (Gartner, 2017), 87% of data science projects never reach production (VentureBeat, 2019). Four documented causes account for most **data science project failure**.

1. **Not having the right data.** Before committing: can we secure it, is it biased, can we use it legally and ethically for *this* use case, can we process it in time and budget, is it clean, does it drift? Assume data is dirty until proven otherwise.
2. **Not having the right talent** — specifically the right *combination*. A full product spans incubation to operations, which no lone data scientist covers.
3. **Solving the wrong problem** — a fuzzy goal, or a crisp goal that is unrealistic or worthless.
4. **Not deploying value.** The **deployment gap** is technical, skills-based and motivational: the people who build models and the people who run them differ, and the model gets thrown over the wall. It is the largest cause of projects that were technically fine and delivered nothing.

These four are the standing agenda for **project risk management**; the **project outcomes** worth tracking are how often each was caught early rather than late.

Run **risk management** as a real step, not a register nobody opens. Brainstorm "what could go wrong" from technical, market, societal, legal and security angles, and name the person accountable for each category. Assess resources, contingencies and cost-benefit during business understanding, not after data preparation. Know which **project risk** is yours: analytics work fails on data quality and reporting accuracy, data science work on model bias, overfitting and misinterpretation.

Accept the outcome distribution rather than hiding it. These are research projects that probabilistically will not all succeed. A "failed" deliverable that short-circuits a dead end has paid for itself.

**Project governance** keeps this visible. Write a **business case** stating the expected **return on investment** and revisit it when priorities shift — an unrevised business case is how a project outlives its reason. Where a **project management office** exists, route data work through it rather than around it. Larger engagements run a **project management stream** alongside the analytical work, and close each phase with an **executive briefing** short enough that a sponsor reads it. **Stakeholder management** belongs here: who cares, what they need, how often they hear from you.

## Ask the ethics questions at kick-off

<a id="data-ownership"></a>
<a id="data-science-ethics"></a>
<a id="data-validity"></a>

Access is not permission. **Data science ethics** is a per-project checklist, not a policy someone else holds; the obligations on the data itself are in [data governance](data-governance.md). Work through these and assign an owner to each.

- **Data ownership.** Who owns the data, what rights do they have, and is it being used the way whoever contributed it intended?
- **Data validity.** Is the data accurate and fit for this purpose? Imputing missing values or dropping incomplete records can move downstream results substantially and amplify bias.
- **Model bias.** Models trained on biased data learn the bias; racial and gender bias have both been inherited this way. Separately check **modeller bias**: which metric to optimise, which algorithm, whether one field proxies for a missing fact.
- **Transparency.** Decide how explainable the model must be. This matters most when output may disadvantage a subgroup, and under a right of challenge, such as lending.
- **Misinterpretation.** Predictive models guarantee nothing. Ensure decisions reflect the scale, accuracy and precision of the data behind them.

Poor ethical outcomes rarely come from bad actors, but from well-intentioned people who did not plan for the impacts. This constrains the MVP: a marketing team can accept one that wastes ad spend, a bank cannot accept a loan-decisioning MVP that might discriminate.

## Quality assurance and regulatory compliance

<a id="control-chart"></a>
<a id="corrective-actions"></a>
<a id="preventive-actions"></a>
<a id="quality-techniques"></a>
<a id="root-cause-analysis"></a>
<a id="statistical-process-control"></a>
<a id="quality-assurance"></a>

Treat QA as per-phase, not a testing stage at the end. For each phase, state the requirements and constraints, instantiate the tasks, name the risks that would undermine them — bias, overfitting, lack of reproducibility — and choose the method that mitigates each: cross-validation, unit tests on data, documenting process and results.

Four **quality techniques** carry most of the load, and the order between the first two is the point. **Preventive actions** stop a defect being created — controls at entry, validation in the pipeline, a schema that refuses bad input. **Corrective actions** fix what exists. Prevention is cheaper every time, and a correction that runs forever is a defect nobody diagnosed. **Root cause analysis** turns the second into the first. **Statistical process control** with a **control chart** distinguishes a real move from noise, which most quality dashboards do not.

In a regulated domain, establish the approval chain before choosing a delivery style, and involve compliance and security in the first week rather than at deployment. Regulation is tiered by risk; high-risk systems carry obligations for robustness, logging, training-data quality, non-discrimination, traceability and human oversight. One pharmaceutical team runs a few two-week sprints then months of waterfall-style testing with sign-offs, because sprints cannot prove results to the certainty their regulator demands.

## Slice vertically and ship an MVP

<a id="horizontal-slicing"></a>
<a id="minimum-viable-product-mvp"></a>
<a id="vertical-slicing"></a>
<a id="delivery-strategies"></a>

Of the two **delivery strategies**, **horizontal slicing** builds one layer at a time — all the data collection, then all the modelling — and defers both value and learning to the end. **Vertical slicing** delivers a thin end-to-end piece: value sooner, feedback that can kill non-value-add work, and a basic model evaluated early enough to abandon a dead end. It is what makes [agile data science](methodology.md#agile-data-science) work in practice.

If a broad layer such as bulk data collection is genuinely more efficient done in full, build it as a horizontal base in a "sprint 0" and stack vertical slices on top. Ask the stakeholder to break their request into small individually valuable deliverables and rank them. Staff the team with every skill needed to finish a whole slice. Vertical slicing is the wrong call for technical proofs of concept with no business stakeholder, academic research, and approval-gated regulated environments.

A **minimum viable product (MVP)** yields the most validated learning about real-world impact for the least effort. Take what you think it is, halve it three times, ship that. "Validated learning" means observing impact, ideally through an A/B test against the existing heuristic — not a head-nod at a demo. "Real-world" excludes backtests. "Effort" includes risk and the time of engineers and stakeholders. To de-scope: what is the smallest subset that still teaches me something; would business rules do instead of a model; can this be batch, or a one-off CSV. Never ship harm.

## Write the work down as stories

<a id="user-story"></a>
<a id="backlog-management"></a>

Use the **user story** form for anything user-facing: *As a \<user\>, I would like \<deliverable\>, so that I can \<outcome\>*. The outcome must be specific, measurable and tied to a strategic objective — what can the user now do that they could not before? Refine it with a data scientist present: how good do the estimates have to be, what is the minimum useful volume, at what cadence. Then move the detail into **acceptance criteria** — format, column types, generation time, destination — the checklist the deliverable must satisfy.

For work internal to the team, use a hypothesis story: state the question, state what will be done with the answer, add the null and alternative hypotheses, and time-box it. **Backlog management** is then keeping that list prioritised and transparent, re-ordered whenever feedback arrives, and decomposed into tasks before the team pulls an item. Before the project starts, write down three things: the overall purpose, the first usable end-to-end deliverable as an MVP, and the stories that roll up to it.

## Run the board

<a id="agile-practices"></a>
<a id="project-management-practices"></a>
<a id="kanban-board"></a>
<a id="kanban-practices"></a>
<a id="work-in-progress-limit"></a>

**Agile practices** here mean only this: work on small incremental deliverables, evaluate each with stakeholders, re-prioritise on what the last one taught you. A [Kanban](methodology.md#kanban) board makes that visible. Start with To Do / Doing / Done and split further only where it earns its keep. **Kanban practices** add a **work-in-progress limit** per column: if the limit in Doing is three, a fourth item enters only once something leaves. This raises throughput and is the main reason to use a board.

Plan around Kanban's known gaps: no customer feedback loop, so schedule your own review cadence; no deadlines, so tasks drift; no good column definitions for data science, because steps vary by problem. It is not a complete set of **project management practices**; augment it.

## Own the product after the project ends

<a id="product-life-cycle-management"></a>
<a id="product-management-practices"></a>

**Product management practices** stop a delivered model decaying into nothing. **Product life cycle management** past project close means monitoring, re-training when behaviour deviates, and deciding when to expand. Someone must balance competing stakeholder demands instead of treating the sponsor as the only customer, and must time the launch — too late stifles the feedback loop, too early damages the business. Someone must look across the organisation for re-use. In practice this is the [product manager or owner](roles-and-collaboration.md#product-management-roles), who also defines the MVP.

## Grade your own process

<a id="continuous-improvement"></a>
<a id="capability-maturity-model"></a>
<a id="data-management-maturity-assessment"></a>
<a id="maturity"></a>
<a id="maturity-baseline"></a>
<a id="maturity-framework"></a>
<a id="maturity-level"></a>
<a id="re-assessment"></a>
<a id="success-metrics"></a>
<a id="project-types"></a>

Ad hoc is the default and the bottom rung. It costs you predictably: learning is not retained, work is not reproducible, coordination fails, scope creeps, steps get forgotten. Organisations that planned their initiatives were roughly twice as likely to succeed. Ad hoc is defensible only for small one-off work by one or two people.

Score your team against five questions. Is there a defined life cycle used by everyone including stakeholders, covering quality and operations? Does the team deliver incrementally and get feedback each iteration? Is that life cycle integrated with the coordination framework and with other teams? Are success metrics defined so everyone agrees what success is? Is there a regular process review with tracked action items? Anything answered "no" is your next improvement.

For an organisation rather than a team, use a **capability maturity model**: a **maturity level** scale from absent, through ad hoc, repeatable, defined and managed, to optimised. A **data management maturity assessment** places you on it, and its value is not the number — it is the gap between where you are and where the business needs you to be, which is what a roadmap is built from. Several **maturity frameworks** exist; pick one that is vendor-neutral and non-prescriptive, and keep it intact rather than editing it into flattery. Set a **maturity baseline**, then run a **re-assessment** on a schedule so **continuous improvement** has evidence behind it. Levels are not skippable, and executives will want to skip them.

Match the process to the **project types** you run. Exploratory research resists estimation — you cannot schedule insights, so scope time for research rather than time-boxing the open problem, then bring in project management once it is estimable. That split suits mature research teams, but is itself a horizontal division that defers value. Analytics projects carry lighter process — but the boundary blurs, so pick a framework that survives the project becoming the other kind.

## Sources

- Risk and failure: [failures](https://www.datascience-pm.com/project-failures/), [10 questions](https://www.datascience-pm.com/10-questions-to-ask-before-starting-a-data-science-project/), [deployment gap](https://ml-ops.org/content/motivation), [20 teams](https://www.datascience-pm.com/lessons-from-20-data-science-teams/)
- Metrics: [10 metrics](https://www.datascience-pm.com/10-data-science-metrics/), [phase zero](https://ml-ops.org/content/phase-zero)
- Ethics: [10 ethics questions](https://www.datascience-pm.com/10-data-science-ethics-questions/), [ethics courses](https://www.datascience-pm.com/ethics-course/), [leading teams](https://www.datascience-pm.com/how-to-lead-data-science-teams/)
- Quality: [CRISP-ML(Q)](https://ml-ops.org/content/crisp-ml), [model governance](https://ml-ops.org/content/model-governance), [bimodal](https://www.datascience-pm.com/bimodal/), [CRISP-DM](https://www.datascience-pm.com/crisp-dm-2/); DAMA-DMBOK 2nd ed., ch. 13, §4
- Delivery: [slicing](https://www.datascience-pm.com/vertical-vs-horizontal-slicing-data-science-deliverables/), [MVP](https://www.datascience-pm.com/data-science-mvp/), [user story](https://www.datascience-pm.com/user-story/), [Kanban](https://www.datascience-pm.com/kanban/)
- Product: [data science](https://www.datascience-pm.com/data-science-product-manager/), [analytics](https://www.datascience-pm.com/analytics-product-manager/), [AI](https://www.datascience-pm.com/ai-product-manager/) product managers
- Maturity: [maturity model](https://www.datascience-pm.com/data-science-maturity-model/), [ad hoc](https://www.datascience-pm.com/ad-hoc/), [agility benchmark](https://www.datascience-pm.com/data-science-agility-benchmark/), [R&D](https://www.datascience-pm.com/research-and-development/), [analytics projects](https://www.datascience-pm.com/managing-data-analytics-projects/); DAMA-DMBOK 2nd ed., ch. 15, §1–§6
