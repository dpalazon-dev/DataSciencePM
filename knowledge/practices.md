---
id: practices
title: Keeping a data science project honest
summary: >
  Decide what success means and who has to agree it, settle the risk and ethics
  questions before modelling starts, and slice delivery so you find out early.
applies_to: [any data science project]
concepts: 35
sources: 51
maturity: draft
---

## At a glance

- **Agree the success metric before modelling starts, and write down what result would make you kill the project.** Re-measure at every stakeholder review; if the numbers are grim, cut losses early.
- **Model performance is one metric family out of ten.** A model with good precision that the business cannot act on has failed.
- **Identify every stakeholder, not just the requester.** The best-documented cause of failure is solving the wrong problem, confidently.
- **Slice vertically.** Ship a thin end-to-end deliverable, get feedback, ship another. Horizontal layers defer all value and all learning to the end.
- **Ask the ethics questions at kick-off and name who is accountable for each** — ownership, validity, bias, transparency, misinterpretation.
- **Nothing counts until it is deployed.** The deployment gap is where most projects die.

## Decide what success means before you model

<a id="dikw-pyramid"></a>

Define success criteria in the first phase and make them measurable — business, machine-learning and economic. "Time savings per user and session" is a KPI; "improve retention" is not. Set a non-ML heuristic baseline at the same time, both to communicate impact to stakeholders and to test whether the ML problem is even formulated correctly. You need enough to decide whether this project should start ahead of the others, not a precise ROI.

Then measure more than the model:

- **Model performance** — precision, recall, RMSE, MAPE, plus uptime, response time, compute cost. These drive strategy: sufficiently better than baseline means offer it to stakeholders and test it in a controlled experiment; flat-lined means close model development or change technique or data set.
- **Financial** — incremental revenue or profit, cost reduction, payback period, NPV, ROI.
- **Organisational goals** — measure impact with the same metric the stakeholder uses for their own work; it is usually the target variable anyway.
- **Delivery speed** — cycle time beats story-point velocity, but per-task cycle times are trivially gamed by re-defining task granularity. Prefer request-to-kick-off, kick-off-to-MVP, demo frequency.
- **Stakeholder satisfaction** — Net Promoter Score if you can get honest answers, otherwise proxies: actual use of the product, actions initiated because of it.
- **Artefacts, competencies and software quality** — data sets, pipelines and skills created and re-used; defect count, latency, test coverage.

Time/cost/scope variance against a baseline plan is largely wasted here, since these projects never follow one; track it only where a contract demands it.

Two framing devices earn their keep. The **DIKW pyramid** (data, information, knowledge, wisdom) tells you which layer a deliverable sits in, but does not represent value on its own: teams reach the top and still fail to change a decision. Attach a named decision to each layer or do not build it. Second, pick the cheapest **analysis technique** that answers the question — descriptive and diagnostic work answers "what happened" and "why", predictive and prescriptive "what will happen" and "how do we make it happen". If a summary statistic settles it, do not train a model.

## Manage every stakeholder, not just the requester

<a id="value-proposition"></a>

Separate what the business is *requesting* from what it *needs*, and never take the request at face value; whole teams have vanished into a six-week research hole and emerged having misunderstood the target variable. Enumerate all stakeholders, not only the sponsor: a churn project starts with retention but produces findings for product, strategy and marketing, and an ignored stakeholder can stop the project dead.

Write the value proposition down before anything is built: what problem, why it matters, who the end user is, what they will do with the output. Then set expectations: data science is not software delivery, and progress through experimentation will not be steady. Agree the touch-points — stand-ups, scheduled reviews, status reports — and keep a visible roadmap, but resist a detailed start-to-finish plan; it will change sooner than you expect. Budget extra time for explaining model assumptions, accuracy and bias, all harder to communicate than a descriptive chart.

## Name the risks and the documented failure modes

<a id="deployment-gap"></a>
<a id="model-bias"></a>

The base rates are bad: 85% of big data projects fail (Gartner, 2017), 87% of data science projects never reach production (VentureBeat, 2019). Four documented causes account for most of it.

1. **Not having the right data.** Before committing, answer: can we secure it, is it biased, can we use it legally and ethically for *this* use case, can we process it in time and budget, is it clean, does it drift? Assume data is dirty until proven otherwise, enforce usage through checklists and reviews, and build pipelines with proactive alerts.
2. **Not having the right talent** — and specifically the right *combination*. A full product spans incubation to operations, which no lone data scientist covers.
3. **Solving the wrong problem** — a fuzzy goal, or a crisp goal that is unrealistic or worthless.
4. **Not deploying value.** The **deployment gap** is technical, skills-based and motivational: the people who build models and the people who run them differ, and the model gets thrown over the wall. It is the largest cause of projects that were technically fine and delivered nothing.

Run risk identification as a real step. Brainstorm "what could go wrong" from technical, market, societal, legal and security angles, starting from the ethics questions below, and name the person accountable for each category. Assess resources, contingencies and cost-benefit during business understanding, not after data preparation. Know which risks are yours: analytics work fails on data quality, timeliness and reporting accuracy, data science work on model bias, overfitting and misinterpretation — and an analytics team knows up front it can deliver, where a data science team often will not until mid-project.

Accept the outcome distribution rather than hiding it. These are research projects that probabilistically will not all succeed, and that is normal. A "failed" deliverable that short-circuits a dead end has paid for itself.

## Ask the ethics questions at kick-off

<a id="data-ownership"></a>
<a id="data-validity"></a>

Access is not permission. Work through these, record the answers, assign an owner to each.

- **Data ownership.** Who owns the data, what rights and expectations do they have, and is it being used the way whoever contributed it intended?
- **Data validity.** Is the data accurate and fit for this purpose? Imputing missing values or dropping incomplete records can move downstream results substantially and amplify bias.
- **Model bias.** Models trained on biased data learn the bias; racial and gender bias have both been inherited this way. Separately, check **modeller bias**: which metric to optimise, which algorithm, which sources, whether one field may proxy for a missing fact — subjective choices with consequences for other people.
- **Transparency.** Decide how explainable the model must be and how you will achieve it. This matters most when output may disadvantage a subgroup, and under regulation or a right of challenge, such as lending.
- **Misinterpretation.** Predictive models are statistical and guarantee nothing. Ensure decisions taken reflect the scale, accuracy and precision of the data behind them.

Poor ethical outcomes rarely come from bad actors, but from well-intentioned people who did not plan for the impacts. This constrains the MVP too: a marketing team can accept one that wastes some ad spend, a bank cannot accept a loan-decisioning MVP that might discriminate against protected classes.

## Quality assurance and regulatory compliance

<a id="quality-assurance"></a>
<a id="regulatory-compliance"></a>

Treat QA as per-phase, not as a testing stage at the end. For each phase, state the requirements and constraints (performance, data quality, robustness), instantiate the tasks, name the risks that would undermine them — bias, overfitting, lack of reproducibility — and choose the method that mitigates each: cross-validation, unit tests on data, documenting process and results. Skipping coordinated cleaning and QA checks produces erroneous results.

In a regulated domain, establish the approval chain before choosing a delivery style, and involve compliance and security people in the first week rather than at deployment. Regulation is tiered by risk; high-risk systems carry obligations for robustness, accuracy, documentation and logging, training-data quality, non-discrimination, traceability, transparency, human oversight and conformity testing. One pharmaceutical team runs a few two-week sprints then months of waterfall-style testing with sign-offs, because sprints cannot prove results to the certainty their regulator demands. Governance is worth having unregulated too when business risk is high.

## Slice vertically and ship an MVP

<a id="horizontal-slicing"></a>
<a id="minimum-viable-product-mvp"></a>
<a id="vertical-slicing"></a>

**Horizontal slicing** builds one layer at a time — all the data collection, then all the modelling — and defers both value and learning to the end. **Vertical slicing** delivers a thin end-to-end piece: the stakeholder gets value sooner, their feedback can kill non-value-add work or reveal a new value stream, and the team can evaluate a basic model early enough to abandon a technical dead end. It is what makes [agile data science](methodology.md#agile-data-science) work in practice.

If a broad layer such as bulk data collection or infrastructure setup is genuinely more efficient done in full, build it as a horizontal base in a "sprint 0" and stack vertical slices on top. Optimise for sufficiency and speed — the best model can come later. Ask the stakeholder to break their request into small individually valuable deliverables and rank them, work them in that order, and ask for feedback on each. Slice as thin as you can, and staff the team with every skill needed to finish a whole slice. Vertical slicing is the wrong call for technical proofs of concept with no business stakeholder, academic research, and approval-gated regulated environments.

A **minimum viable product (MVP)** is the version that yields the most validated learning about real-world performance and impact for the least effort. Take what you currently think it is, halve it three times, and ship that. "Validated learning" means observing impact, ideally through an experiment such as an A/B test against the existing heuristic — not a head-nod at a demo. "Real-world" excludes backtests. "Effort" includes risk and the time of engineers, stakeholders and product people, not just data scientists. To de-scope, ask: what is the smallest subset of the problem that still teaches me something; would business rules do instead of a model; can this be batch, or even a one-off CSV; can I check results manually instead of building monitoring. Do not oversimplify past the point where you can learn, and never ship harm.

## Write the work down as stories

<a id="user-story"></a>
<a id="backlog-management"></a>

Use the **user story** form for anything user-facing: *As a \<user\>, I would like \<deliverable\>, so that I can \<outcome\>*. The outcome must be specific, measurable and tied to a strategic objective — what can the user now do that they could not before? Refine it with a data scientist present, in plain language: how good do the estimates have to be, what is the minimum useful volume, at what cadence. Then move the detail out of the sentence into **acceptance criteria** — file format, column types, generation time, destination, naming — the checklist the deliverable must satisfy.

For work internal to the team, use a hypothesis story: state the question, state what will be done with the answer, add the null and alternative hypotheses, and time-box it (say, 80 hours, complete when findings are presented and written up). **Backlog management** is then keeping that list prioritised and transparent, broken into bite-sized pieces of value, re-ordered whenever feedback arrives, and decomposed into tasks before the team pulls an item. Before the project starts, write down three things: the overall purpose, the first usable end-to-end deliverable as an MVP, and the stories that roll up to it.

## Run the board

<a id="kanban-board"></a>
<a id="work-in-progress-limit"></a>

Agile practice here means only this: work on small incremental deliverables, share and evaluate each with stakeholders, re-prioritise on what the last increment taught you. A [Kanban](methodology.md#kanban) board makes that visible. Start with To Do / Doing / Done and split further only where it earns its keep. Set a **work-in-progress limit** per column: uncompleted work is investment whose value has not been realised, so if the limit in Doing is three, a fourth item can only enter once something leaves. This raises throughput and is the main reason to use a board at all.

Plan around Kanban's known gaps. It prescribes no customer feedback loop, so schedule your own review cadence or stakeholders disengage. It sets no deadlines, so tasks drift without discipline. Column definitions for data science have no good answer — a generic board omits too much, an all-encompassing one is cumbersome because steps vary by problem. And it is not a complete project management approach; augment it.

## Own the product after the project ends

Product practice stops a delivered model decaying into nothing. Someone must own the **product life cycle** past project close: monitoring, re-training when behaviour deviates, deciding when to expand. Someone must balance competing stakeholder demands instead of treating the sponsor as the only customer, and must time the launch — too late stifles the feedback loop, too early damages the business. Someone must look across the organisation for re-use, since a churn model requested by retention usually also serves product, marketing and sales. In practice this is the [product manager or owner](roles-and-collaboration.md#product-management-roles), who also defines the MVP.

## Grade your own process

Ad hoc is the default and the bottom rung. Relying on it costs you predictably: learning is not retained, the wrong thing gets delivered, work is not reproducible, coordination fails, scope creeps, quality is compromised, steps get forgotten. Organisations that planned their initiatives were roughly twice as likely to succeed. Ad hoc is defensible only for small one-off work by one or two people.

Score your team against five questions. Is there a defined life cycle used by everyone including stakeholders, covering quality (validation, bias) and operations? Does the team deliver incrementally and get feedback each iteration, with stakeholders helping prioritise? Is that life cycle integrated with the coordination framework and with how you work with other teams? Are success metrics defined so everyone agrees what success is? Is there a regular process review with tracked action items? Anything answered "no" is your next improvement.

Match the process to the **project type**. Exploratory research resists estimation — you cannot schedule insights, so scope time for research rather than time-boxing the open problem, then bring in project management and engineering once it is well-defined and estimable. That split suits mature research teams, but it is itself a horizontal division that defers value. Analytics projects, where the team knows up front it can deliver, carry lighter process — but the boundary blurs, so pick a framework that survives the project becoming the other kind.

## Sources

- Risk and failure: [why projects fail](https://www.datascience-pm.com/project-failures/), [10 questions before starting](https://www.datascience-pm.com/10-questions-to-ask-before-starting-a-data-science-project/), [the deployment gap](https://ml-ops.org/content/motivation), [lessons from 20 teams](https://www.datascience-pm.com/lessons-from-20-data-science-teams/)
- Metrics: [10 project metrics](https://www.datascience-pm.com/10-data-science-metrics/), [phase zero and the ML canvas](https://ml-ops.org/content/phase-zero)
- Ethics: [10 ethics questions](https://www.datascience-pm.com/10-data-science-ethics-questions/), [ethics courses](https://www.datascience-pm.com/ethics-course/), [leading data science teams](https://www.datascience-pm.com/how-to-lead-data-science-teams/)
- Quality and compliance: [CRISP-ML(Q)](https://ml-ops.org/content/crisp-ml), [model governance](https://ml-ops.org/content/model-governance), [bimodal delivery](https://www.datascience-pm.com/bimodal/), [CRISP-DM](https://www.datascience-pm.com/crisp-dm-2/)
- Delivery: [vertical vs horizontal slicing](https://www.datascience-pm.com/vertical-vs-horizontal-slicing-data-science-deliverables/), [the data science MVP](https://www.datascience-pm.com/data-science-mvp/), [the user story](https://www.datascience-pm.com/user-story/), [Kanban](https://www.datascience-pm.com/kanban/)
- Product: [data science](https://www.datascience-pm.com/data-science-product-manager/), [analytics](https://www.datascience-pm.com/analytics-product-manager/) and [AI](https://www.datascience-pm.com/ai-product-manager/) product managers, [AI](https://www.datascience-pm.com/ai-product-owner/) and [data](https://www.datascience-pm.com/data-product-owner/) product owners
- Maturity and types: [maturity model](https://www.datascience-pm.com/data-science-maturity-model/), [ad hoc](https://www.datascience-pm.com/ad-hoc/), [agility benchmark](https://www.datascience-pm.com/data-science-agility-benchmark/), [R&D](https://www.datascience-pm.com/research-and-development/), [analytics vs data science](https://www.datascience-pm.com/data-analytics-vs-data-science/), [analytics projects](https://www.datascience-pm.com/managing-data-analytics-projects/)
