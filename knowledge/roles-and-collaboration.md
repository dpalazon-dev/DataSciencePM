---
id: roles-and-collaboration
title: Staffing a data science team and deciding who owns what
summary: >
  Decide which roles the project needs, who owns the business question, who
  facilitates the process, and where the team sits in the organisation.
applies_to: [any data science project with more than one contributor]
concepts: 40
sources: 41
maturity: draft
---

## At a glance

- **Name a product owner before you staff a second data scientist.** A team working to requirements nobody traced back to a business problem builds the wrong thing correctly.
- **A role is a set of decisions, not a headcount.** One person may hold several; put a name against each. CRISP-DM defines no roles and no team, so define them yourself.
- **Fill the process seat.** Scrum's Scrum Master and Data Driven Scrum's Process Expert are one job. Skip it and skip retrospectives, and you are running standups, not Scrum.
- **Do not manage data scientists as software engineers.** Working under uncertainty is the job, not a symptom of bad requirements.
- **Never go purely decentralised.** Some central function — strategy, standards, or consultants — pays for itself.

## The roles a data science project needs

<a id="data-analyst"></a>
<a id="data-architect"></a>
<a id="data-engineer"></a>
<a id="data-science-roles"></a>
<a id="data-scientist"></a>
<a id="machine-learning-engineer"></a>

The lone-wolf data scientist is gone: a data science product spans idea, deployment and operations, and needs a range of data science roles to cover it. A team of data scientists is not a data science team.

List the roles before staffing and put a name against each. Roles do not map one-to-one onto people — the same person often holds several, and different ones on different projects. Decide explicitly whether you are staffing fixed specialists or rotating generalists; left implicit, work falls between people. Keep every member somewhat involved in all phases: it holds them to the objective rather than a sub-phase, reduces bottlenecks when someone leaves, and cuts hand-offs. Nobody will be strongest everywhere.

| Role | Owns the call on | Strongest in | Unfilled, and |
| --- | --- | --- | --- |
| **Data Scientist** | which algorithm, how to apply it, how to measure it; experiment and hypothesis design | statistics, math, ML, Python or R | nobody can prove what is uncertain |
| **Data Engineer** | pipelines, warehousing, whether data is there when needed | SQL, ETL/ELT, distributed compute | the project stalls on data access and nobody owns quality |
| **Data Analyst** | operational metrics, KPIs, reporting on the current state | SQL, visualisation tools, spreadsheets | stakeholders get a model before numbers they trust |
| **Machine Learning Engineer** | how the model runs in production, and how it is monitored and updated | production code, cloud, distributed systems | models stay in notebooks |
| **Data Architect** | data models, storage and workflows behind the predictive system | data modeling, storage design | every engineer invents their own storage |

**Analyst or scientist?** Split by time horizon, not seniority. Analysts report what happened; scientists predict what will happen and how to influence it. For an analyst the dashboard is the deliverable; for a scientist the same exploratory analysis is a step toward a model. Staff an analyst when the question is "what happened" — putting a data scientist on reporting spends the scarcer skill on the cheaper job and usually loses the person. A data scientist can work as an analyst; the reverse is much harder. Embed analysts in the business function they serve. Data engineers and ML engineers often sit on a separate engineering team — fine, if their availability is agreed rather than assumed.

## Appoint a product owner

<a id="product-owner"></a>

The highest-leverage staffing decision in this corpus, and the one most often skipped.

A documented failure: two data scientists, a data engineer, a Tableau developer, two subject matter experts and a project manager, working to clearly defined requirements for a forecast file and a dashboard. Nobody researched the underlying business problem; they missed an unstated requirement and shipped something unusable. The replacement succeeded because one person understood the problem with the stakeholder first, proposed features against stated *and* implied needs, and owned the roadmap.

Appoint a product owner when any of these holds, and one usually does:

- the customer cannot articulate what it needs, or names a solution — usually a dashboard — that does not match its problem;
- the customer expects machine learning where it is not feasible, or where simpler analytics would do;
- the data scientists do not understand the business need behind the work;
- nobody balances competing demands, and the executive sponsor is treated as the only stakeholder;
- nobody calls launch timing — data scientists keep improving the model, stakeholders insist on a date that is too early — or owns the model afterwards, when it drifts.

The role owns the product vision, which features get built and in what order, that each item is defined in business terms, and the final say on whether work in the done column is actually done. It represents all stakeholders, not the loudest, and produces the [product backlog](project-structure.md#product-backlog). Do not leave this to the data scientists — teams where they play developer and product manager at once are running an arrangement the field is moving away from.

### Which product role you need

<a id="ai-product-owner"></a>
<a id="analytics-product-manager"></a>
<a id="data-product-manager"></a>
<a id="data-product-owner"></a>
<a id="data-science-product-manager"></a>
<a id="product-management-roles"></a>
<a id="ai-product-manager"></a>
<a id="ai-roles"></a>

Sort the product management roles by which layer the product sits at, then by strategic versus tactical.

| Variant | The product is | Appoint when |
| --- | --- | --- |
| **Data Product Manager / Data Product Owner** | data assets: warehouses, pipelines, APIs, catalogs, curated datasets | data is not accurate, governed or accessible to those who need it |
| **Analytics Product Manager** | business intelligence: dashboards, querying systems, reports | stakeholders need to see what happened, and act on it |
| **Data Science Product Manager** | insight and models derived from data | the work is discovery, and the risk is insight nobody acts on |
| **AI Product Manager / AI Product Owner** | AI systems in operation, monitoring and monetisation included | the model must change behavior and keep working after launch |

These stack: data product owners supply the analytics and data science product owners, who supply the AI roles. Climbing the stack is not delivering value — teams reach the top and still influence no decision. Hold whoever you appoint to an outcome metric, not to a layer.

**Manager or owner?** Where both exist, *manager* is strategic — vision, market, commercialisation, operations — and *owner* is tactical, embedded with the team, turning strategy into prioritised items and verifying each cycle's deliverables. Where only one exists, say which half you expect; the tactical half is what silently drops. AI product managers additionally own the [minimum viable product](practices.md#minimum-viable-product-mvp) and its feedback loop.

## Fill the process seat

<a id="development-team"></a>
<a id="scrum-master"></a>
<a id="scrum-roles"></a>
<a id="data-driven-scrum-roles"></a>
<a id="process-expert"></a>
<a id="software-engineer"></a>

[Scrum](methodology.md#scrum) defines three Scrum roles and needs all three: a **product owner**, a **Scrum Master**, and a **development team** of up to ten who collectively hold every skill needed to deliver — for data science, data scientists, data engineers, data analysts, systems analysts and software engineers on one team. The [Data Driven Scrum](methodology.md#data-driven-scrum) roles are the same three under different names: product owner, **process expert**, and three to nine team members, with the first two belonging to the team and contributing to its create–observe–analyze work.

Scrum Master and process expert are one job under two names, also sold as agile coach: coach the framework, facilitate ceremonies, remove impediments, keep the backlog refined with the product owner, escalate risks. It is the seat most often left empty on data science teams, and it cannot be left empty quietly — a team that reports using Scrum, has no Scrum Master and skips sprint reviews and retrospectives is not using Scrum. If you must share a facilitator, share them across two teams, not five.

### Project management roles

<a id="data-science-project-manager"></a>
<a id="project-manager"></a>
<a id="management-roles"></a>
<a id="prince2"></a>
<a id="project-management-certifications"></a>
<a id="project-management-professional-pmp"></a>
<a id="project-roles"></a>

The project manager is the most tactical of the coordination roles: run the plan, coordinate day-to-day tasks, manage stakeholder requests and expectations, document scope in a ticketing system, manage vendors, source the data sets. On research-heavy teams the data science project manager stays out of the daily research, works outward toward stakeholders, and spends much of the time procuring data — without them, researchers drop project responsibilities and return to the research.

- **Project versus product.** Project roles are tactical and end with the project; product roles own the what and why and continue through operations.
- **Project versus program.** A program manager wraps several related projects, managing dependencies *between* them, and can continue indefinitely.
- **Project manager versus process expert.** They overlap heavily and one person often does both — a reasonable economy, but name it rather than assume it.
- **Lead data scientist as project manager.** Workable for one project; not permanently, without checking they want it.

Master the generic disciplines — resource, schedule, scope, risk, stakeholder, budget and vendor management — but do not run a data science project as a software project. Of the project management certifications, [Project Management Professional (PMP)](https://www.pmi.org/certifications/project-management-pmp) dominates in the USA and the process-based [PRINCE2](https://www.axelos.com/certifications/propath/prince2-project-management) weighs heavier in Europe; Scrum certifications signal agile literacy even where the team does not run Scrum. Treat them as hiring signals — none teaches the data science life cycle.

## Separate people management from the work

<a id="data-science-manager"></a>
<a id="people-management"></a>

The data science manager is a functional role, not a project role. They supervise the data scientists, analysts and engineers, while process expert and product owner often report through a separate structure such as a PMO or product team. Keep that separation: it lets the product owner prioritise against the business rather than against their own line manager. Of the management roles around a data science team, this is the one accountable for people management — hiring, retention, growth, knowing what motivates each person — alongside setting goals and their metrics, engaging stakeholders, and defining the process *with* the team rather than for it.

Two failure modes: promoting your strongest data scientist by default, when technical excellence does not predict management ability and many will under-invest in managing to protect their technical edge; and insisting the manager be a former data scientist, which is not required. What is required is knowing the phases and what goes wrong in each — that data preparation may take 5% of the effort or 75%, and you cannot tell until the project starts.

## Choose a team structure, and write it down

<a id="centralized-data-science-consultants"></a>
<a id="centralized-data-science-team"></a>
<a id="decentralized-data-science-team"></a>
<a id="team-structure"></a>
<a id="data-science-team"></a>

Irrelevant for a single team. For an organisation running several, four structures are in play.

- **Centralised data science team**, or center of excellence — nearly all the organisation's data scientists in one structure. Best resource management, easiest sharing of practice. Choose it when the organisation cannot support multiple teams, or business units cannot hire data scientists themselves. Responsiveness to domain-specific needs decays as the organisation grows.
- **Decentralised data science team** — owned by the business unit. More responsive, better business context, deeper domain knowledge. **Do not adopt this in pure form.** The incremental cost of some centralisation pays for itself.
- **Strong centralised hybrid** — central leadership owns strategy and functional management; data scientists are assigned to, and may sit with, business units, rotating between sub-teams for breadth. Costs communication overhead, and pulls people two ways when data science and business management disagree.
- **Centralised data science consultants** — the mirror image, and the practical alternative to a purely decentralised team: data scientists report up through business units while a central leader or small team consults on practice and moves knowledge across departments. That team or a PMO can carry the life cycle through productisation, with IT operations maintaining what is deployed. Unempowered and without staff of its own, it can set strategy but not implement it.

Record the answer in the strategic plan, alongside who is accountable for the data science vision and its execution — a chief data officer, a data science team manager, or a CIO in a smaller organisation.

## Do not run data science as software engineering

<a id="professional-fields"></a>
<a id="software-engineering"></a>

The two professional fields overlap and are converging as models get deployed into larger systems, but the difference is a management problem, not a semantic one.

| | Data scientists | Software engineers |
| --- | --- | --- |
| Drive | discovery and exploration | implementing a solution |
| Ambiguity | expected; sorting through noise is the job | a blocker; clear requirements come first |
| Core skill | math, statistics, some coding | building production systems |

So: do not demand complete requirements before exploration, do not commit to a solution before feasibility is established, and do not shoehorn discovery into a software plan — it produces unproductive planning and leaves data scientists feeling misunderstood. Software engineering stays the right frame for the parts that are genuinely engineering. The machine learning engineer is the bridge, weaker in math and statistics than the data scientist and stronger at production code, and often sits on a software or data engineering team.

## Team coordination and team practices

<a id="team-coordination"></a>
<a id="team-practices"></a>

Whatever you pick, an agile coordination framework is the mechanism that keeps the team aligned internally and with IT and stakeholders. Three properties matter more than its name: start simple and iterate quickly, collaborate rather than hand off, keep plans flexible enough to change on evidence.

Write the team process down. It must say how the team communicates, how it prioritises, and how it loops back to an earlier phase. If you drop CRISP-DM's documentation load — many teams do — replace it with another mechanism for communicating and prioritising, or you have removed the coordination without replacing it. Settle explicitly, as team practices: how iterations are defined and evaluated, where bias and model transparency get discussed, how missing data is handled, what accuracy is good enough for the business problem, and how often a deployed model is retrained.

Team coordination does not end at deployment, and most published life cycles do not say so. Identify the key stakeholders at the start and align them with the team, then keep educating them: the model is not magic, benefits should be stated realistically, end users need training, risks need naming with their mitigations. One project role worth naming even on a small team is the domain expert who reviews training data during exploratory analysis — they see biases the team has overlooked.

## Sources

- [Data Science Roles](https://www.datascience-pm.com/data-science-roles/)
- [8 Key Data Science Team Roles](https://www.datascience-pm.com/team-roles/)
- [Data Analyst vs Data Scientist](https://www.datascience-pm.com/data-analyst-vs-data-scientist/)
- [Data Science vs Software Engineering](https://www.datascience-pm.com/data-science-vs-software-engineering/)
- [Data Science Product Manager](https://www.datascience-pm.com/data-science-product-manager/)
- [Data Product Manager](https://www.datascience-pm.com/data-product-manager/)
- [Data Product Owner](https://www.datascience-pm.com/data-product-owner/)
- [Analytics Product Manager](https://www.datascience-pm.com/analytics-product-manager/)
- [AI Product Manager](https://www.datascience-pm.com/ai-product-manager/)
- [AI Product Owner](https://www.datascience-pm.com/ai-product-owner/)
- [AI Program Manager](https://www.datascience-pm.com/ai-program-manager/)
- [The Project Manager in Data Science](https://www.datascience-pm.com/data-science-project-manager/)
- [Data Science Management](https://www.datascience-pm.com/data-science-management/)
- [Be a Better Data Science Manager](https://www.datascience-pm.com/be-a-better-data-science-manager/)
- [Managing a Data Science Team](https://www.datascience-pm.com/managing-a-data-science-team/)
- [How to Lead Data Science Teams](https://www.datascience-pm.com/how-to-lead-data-science-teams/)
- [Centralised vs Decentralised Teams](https://www.datascience-pm.com/centralized-vs-decentralized-data-science-teams/)
- [Data Science Strategic Plan](https://www.datascience-pm.com/data-science-strategic-plan/)
- [Scrum for Data Science](https://www.datascience-pm.com/scrum/)
- [Data Driven Scrum](https://www.datascience-pm.com/data-driven-scrum/)
- [Agile Business Intelligence](https://www.datascience-pm.com/agile-business-intelligence/)
- [CRISP-DM for Data Science Teams](https://www.datascience-pm.com/crisp-dm-for-data-science-teams-5-actions-to-consider/)
- [The Data Science Life Cycle](https://www.datascience-pm.com/data-science-life-cycle/)
- [Lessons from 20 Data Science Teams](https://www.datascience-pm.com/lessons-from-20-data-science-teams/)
- [Project Failures](https://www.datascience-pm.com/project-failures/)
- [Research and Development](https://www.datascience-pm.com/research-and-development/)
- [Achieving Responsible AI](https://www.datascience-pm.com/achieving-responsible-ai/)
- [Project Management for Data Analytics](https://www.datascience-pm.com/managing-data-analytics-projects/)
- [Data Science Workflow](https://www.datascience-pm.com/data-science-workflow/)
