---
id: roles-and-collaboration
title: Staffing a data science team and deciding who owns what
summary: >
  Decide which roles the project needs, who owns the business question, who owns the
  data, where the team sits, and how to make the new way of working stick.
applies_to: [any data science project with more than one contributor]
concepts: 101
sources: 121
maturity: draft
---

## At a glance

- **Name a product owner before you staff a second data scientist.** A team working to requirements nobody traced back to a business problem builds the wrong thing correctly.
- **A role is a set of decisions, not a headcount.** One person may hold several; put a name against each. CRISP-DM defines no roles, so define them yourself.
- **Fill the process seat.** Scrum Master and Process Expert are one job. Skip it and skip retrospectives, and you are running standups, not Scrum.
- **Somebody must own each data domain by name** — a person who can approve and be wrong, not a committee.
- **Do not manage data scientists as software engineers.** Working under uncertainty is the job, not a symptom of bad requirements.
- **Never go purely decentralised, and remember organisations do not change — people do.** Some central function pays for itself, and a structure announced is not a structure adopted.

## The roles a data science project needs

<a id="data-analyst"></a>
<a id="data-engineer"></a>
<a id="data-science-roles"></a>
<a id="data-scientist"></a>
<a id="machine-learning-engineer"></a>
<a id="data-architect"></a>

The lone-wolf data scientist is gone: a data science product spans idea, deployment and operations, and needs a spread of **data science roles** to cover it. A team of data scientists is not a data science team.

List the roles before staffing and put a name against each. Roles do not map one-to-one onto people. Decide explicitly whether you are staffing fixed specialists or rotating generalists; left implicit, work falls between people. Keep every member somewhat involved in all phases — it holds them to the objective rather than a sub-phase, and cuts hand-offs.

| Role | Owns the call on | Unfilled, and |
| --- | --- | --- |
| **Data Scientist** | which algorithm, how to apply it, how to measure it | nobody can prove what is uncertain |
| **Data Engineer** | pipelines, warehousing, whether data arrives | the project stalls on data access |
| **Data Analyst** | operational metrics, KPIs, current-state reporting | stakeholders get a model before trusted numbers |
| **Machine Learning Engineer** | how the model runs, is monitored and updated in production | models stay in notebooks |
| **Data Architect** | data models, storage and workflows behind the system | every engineer invents their own storage |

**Analyst or scientist?** Split by time horizon, not seniority. Analysts report what happened; scientists predict what will happen. Putting a data scientist on reporting spends the scarcer skill on the cheaper job and usually loses the person. A data scientist can work as an analyst; the reverse is much harder.

### The roles that govern the data

<a id="business-data-steward"></a>
<a id="chief-data-officer-cdo"></a>
<a id="chief-information-officer"></a>
<a id="coordinating-data-steward"></a>
<a id="data-owner"></a>
<a id="data-steward"></a>
<a id="domain-expert"></a>
<a id="executive-data-steward"></a>
<a id="technical-data-steward"></a>
<a id="analytic-design-lead"></a>
<a id="big-data-platform-architect"></a>
<a id="ingestion-architect"></a>
<a id="business-analyst"></a>
<a id="data-management-executive"></a>
<a id="data-modeler"></a>
<a id="data-quality-analyst"></a>
<a id="database-administrator"></a>
<a id="metadata-specialist"></a>

Larger organisations add a second set; a regulated project meets them whether or not it planned to. What they decide is in [data governance](data-governance.md); who they are is here.

| Role | Owns |
| --- | --- |
| **Chief Data Officer (CDO)** | the data strategy, and the argument for it at executive level |
| **Data Owner** | approval authority over one data domain — a named person, not a committee |
| **Data Steward** | definitions, quality rules and issue resolution in a subject area |
| **Data Quality Analyst** | whether data is fit for use, and the root cause when it is not |
| **Data Modeler** · **Database Administrator** | the logical model; the stores and their performance |
| **Metadata Specialist** | what the data means and where it came from |
| **Business Analyst** · **Domain Expert** | the business rule behind the field, and whether training data is representative |
| **Data Management Executive** | the data management function, where one exists |

A **business data steward** holds the meaning; a **technical data steward** the implementation; an **executive data steward** sits on the council and a **coordinating data steward** spans teams. In most places the good stewards already exist informally; recognise them rather than recruit. Above them sit the **governance bodies**: a **data governance council** approving policy, a **steering committee** funding it, a **data governance office** running it, and **data stewardship teams** per domain.

The **chief information officer** owns the technology, not the data. Keeping those separate is why the CDO role exists at all. Big data platforms add three more: a **big data platform architect**, an **ingestion architect** and an **analytic design lead**.

## Appoint a product owner

<a id="executive-sponsor"></a>
<a id="product-owner"></a>

The highest-leverage staffing decision in this corpus, and the one most often skipped. A documented failure: a fully staffed team built exactly the forecast file and dashboard it was asked for, nobody researched the underlying business problem, and the result was unusable. The replacement succeeded because one person understood the problem with the stakeholder first and proposed features against stated *and* implied needs.

Appoint a product owner when any of these holds, and one usually does: the customer cannot articulate what it needs, or names a solution — usually a dashboard — that does not match its problem; the customer expects machine learning where simpler analytics would do; the data scientists do not understand the business need; nobody balances competing demands, and the **executive sponsor** is treated as the only stakeholder; nobody calls launch timing, or owns the model afterwards when it drifts.

The role owns the product vision, which features get built and in what order, and the final say on whether work in the done column is done. It represents all stakeholders, not the loudest, and produces the [product backlog](project-structure.md#product-backlog).

### Which product role you need

<a id="ai-product-owner"></a>
<a id="analytics-product-manager"></a>
<a id="data-product-manager"></a>
<a id="data-product-owner"></a>
<a id="data-science-product-manager"></a>
<a id="product-management-roles"></a>
<a id="ai-product-manager"></a>
<a id="ai-roles"></a>
<a id="management-roles"></a>

Sort the product management roles by which layer the product sits at, then by strategic versus tactical.

| Variant | The product is | Appoint when |
| --- | --- | --- |
| **Data Product Manager / Data Product Owner** | data assets: warehouses, pipelines, curated datasets | data is not accurate, governed or accessible |
| **Analytics Product Manager** | business intelligence: dashboards, reports | stakeholders need to see what happened, and act |
| **Data Science Product Manager** | insight and models derived from data | the risk is insight nobody acts on |
| **AI Product Manager / AI Product Owner** | AI systems in operation, monitoring included | the model must change behaviour and keep working |

These stack: data product owners supply the analytics and data science product owners, who supply the AI roles. Climbing the stack is not delivering value — hold whoever you appoint to an outcome metric, not to a layer. **Manager or owner?** *Manager* is strategic; *owner* is tactical, embedded with the team. Where only one exists, say which half you expect; the tactical half is what silently drops. AI product managers additionally own the [minimum viable product](practices.md#minimum-viable-product-mvp).

## Fill the process seat

<a id="data-science-project-manager"></a>
<a id="project-manager"></a>
<a id="development-team"></a>
<a id="scrum-master"></a>
<a id="scrum-roles"></a>
<a id="project-management-roles"></a>
<a id="data-driven-scrum-roles"></a>
<a id="process-expert"></a>
<a id="prince2"></a>
<a id="project-management-certifications"></a>
<a id="project-management-professional-pmp"></a>
<a id="project-roles"></a>

[Scrum](methodology.md#scrum) defines three Scrum roles and needs all three: a **product owner**, a **Scrum Master**, and a **development team** of up to ten who collectively hold every skill needed to deliver. The [Data Driven Scrum](methodology.md#data-driven-scrum) roles are the same three under different names: product owner, **process expert**, and three to nine team members.

Scrum Master and process expert are one job under two names: coach the framework, facilitate ceremonies, remove impediments, keep the backlog refined. It is the seat most often left empty on data science teams, and it cannot be left empty quietly — a team that reports using Scrum, has no Scrum Master and skips retrospectives is not using Scrum. Share a facilitator across two teams, not five.

**Project management roles** are the most tactical: run the plan, coordinate tasks, manage stakeholder requests. On research-heavy teams the data science project manager stays out of the daily research and spends much of the time procuring data — without them, researchers drop project responsibilities and return to the research. Project roles end with the project; product roles continue through operations. Of the project management certifications, [Project Management Professional (PMP)](https://www.pmi.org/certifications/project-management-pmp) leads in the USA and [PRINCE2](https://www.axelos.com/certifications/propath/prince2-project-management) in Europe; hiring signals only, since none teaches the data science life cycle.

## Separate people management from the work

<a id="data-science-manager"></a>
<a id="people-management"></a>

The data science manager is a functional role, not a project role: they supervise the scientists, analysts and engineers, while process expert and product owner report through a separate structure. Keep that separation — it lets the product owner prioritise against the business rather than against their own line manager. This role is accountable for **people management**: hiring, retention, growth, knowing what motivates each person.

Two failure modes: promoting your strongest data scientist by default, when technical excellence does not predict management ability; and insisting the manager be a former data scientist, which is not required. What is required is knowing the phases and what goes wrong in each.

## Choose an operating model, and write it down

<a id="center-of-excellence"></a>
<a id="centralized-data-science-consultants"></a>
<a id="centralized-data-science-team"></a>
<a id="decentralized-data-science-team"></a>
<a id="global-organization"></a>
<a id="team-structure"></a>
<a id="data-science-team"></a>
<a id="centralized-operating-model"></a>
<a id="decentralized-operating-model"></a>
<a id="federated-operating-model"></a>
<a id="hybrid-operating-model"></a>
<a id="network-operating-model"></a>
<a id="operating-models"></a>

An **operating model** articulates roles, responsibilities and decision rights — how people and functions collaborate. It is not an org chart. The same five **operating models** describe both a **team structure** for data science and a governance structure:

- **Decentralized operating model** — ownership sits in each business unit, collaboration is committee-based, no single owner. Responsive and easy to start; hard to sustain, and ownership is hard to pin down. The **decentralized data science team** is this shape. **Do not adopt it in pure form.**
- **Network operating model** — the same, made accountable with a **RACI matrix** rather than a reorganisation. Cheap; needs the RACI maintained.
- **Centralized operating model** — one organisation owns it all under one leader. Clearest accountability, best sharing of practice. Costs a real reorganisation and drifts from the business it serves. The **centralised data science team**, or **center of excellence**, is this shape.
- **Hybrid operating model** — a central centre of excellence plus business-unit teams under a steering committee. Direction from the top, context from the units; needs extra headcount, and unit priorities will conflict with enterprise ones.
- **Federated operating model** — hybrid with more layers, for a **global organisation**. Centralised strategy, decentralised execution. The only one that works at real scale; the cost is complexity.

**Centralised data science consultants** sit inside this — scientists reporting through business units while a small central team moves practice between them — the practical alternative to going purely decentralised.

Most organisations start decentralised, formalise into a network with a RACI, then consolidate. **Do not skip to the end state.** Assess the current shape and pick the simplest thing that fits the culture; a model that ignores how decisions get made will not be followed.

## Do not run data science as software engineering

<a id="professional-fields"></a>
<a id="software-engineering"></a>
<a id="software-engineer"></a>

The two professional fields overlap and are converging, but the difference is a management problem. Data scientists are driven by discovery, treat ambiguity as the job, and are strongest in maths and statistics; **software engineers** implement a defined solution, treat ambiguity as a blocker, and are strongest at production systems. So: do not demand complete requirements before exploration, do not commit to a solution before feasibility is established, and do not shoehorn discovery into a software plan. **Software engineering** stays the right frame for the parts that are genuinely engineering, and the machine learning engineer is the bridge.

## Expect to manage the change, not just the org chart

<a id="change-agent"></a>
<a id="change-resistance"></a>
<a id="organizational-change"></a>
<a id="organizational-change-management"></a>
<a id="organizational-culture"></a>
<a id="stakeholder-analysis"></a>
<a id="anchoring-change"></a>
<a id="change-communication"></a>
<a id="change-vision"></a>
<a id="complacency"></a>
<a id="dissatisfaction-with-status-quo"></a>
<a id="guiding-coalition"></a>
<a id="sense-of-urgency"></a>
<a id="short-term-wins"></a>
<a id="data-management-organization"></a>
<a id="diffusion-of-innovations"></a>
<a id="kotter-eight-errors"></a>
<a id="kotter-eight-stage-process"></a>
<a id="critical-success-factors"></a>
<a id="evolution-not-revolution"></a>
<a id="executive-sponsorship"></a>
<a id="leadership-alignment"></a>
<a id="orientation-and-training"></a>
<a id="stakeholder-engagement"></a>
<a id="adoption"></a>
<a id="early-adopters"></a>
<a id="early-majority"></a>
<a id="observability"></a>
<a id="relative-advantage"></a>
<a id="tipping-point"></a>

Standing up a **data management organization** is a behaviour change, and this is where most of them fail. **Organisations do not change; people change.** People do not resist change so much as resist *being* changed, and things are the way they are because someone once had a good reason.

Change is a transition with three phases, and the first is the one teams skip. **The ending** — acknowledging what is being given up, including status and working relationships. **The neutral zone** — the confusing middle where the old way has stopped and the new has not started. **The new beginning**, which cannot be forced early. Skipping the ending is the single biggest reason change efforts fail.

The **Kotter eight errors** name the rest: too much **complacency**, no **guiding coalition**, underestimating the **change vision**, under-communicating it by a factor of ten, letting obstacles block it, failing to create **short-term wins**, declaring victory too soon, and neglecting **anchoring change** in the culture. The **Kotter eight stage process** inverts them: establish a **sense of urgency**, build the coalition, develop the vision, communicate it relentlessly, **empower broad-based action**, produce short-term wins, consolidate, anchor. There is no shortcut; teams that jump to the middle have no foundation and slide back.

The **formula for change** is a sanity check: **dissatisfaction with status quo**, times a vision, times concrete first steps, must exceed the **change resistance**. Any of the three at zero and nothing moves — but drive dissatisfaction carelessly and you raise resistance instead.

Adoption spreads unevenly, and the **diffusion of innovations** describes how. **Innovators** and **early adopters** go first, the **early majority** follows once a **tipping point** is reached, and **laggards** may never convert. What moves them is **relative advantage**, compatibility with how they already work, low complexity, **trialability** and **observability** — prototypes and pilots buy the last two cheaply.

The **critical success factors** are consistent: **executive sponsorship** from someone who believes it, a **clear vision**, proactive **organizational change management**, **leadership alignment** so people are not receiving mixed messages, **change communication** early and repeated, **stakeholder engagement** informed by a real **stakeholder analysis**, **orientation and training** pitched per audience, and **evolution not revolution**. Appoint **change agents** who listen to people rather than systems. **Organizational culture** is what all this is trying to move, and what will quietly undo it if ignored.

## Team coordination and team practices

<a id="team-coordination"></a>
<a id="team-practices"></a>

An agile coordination framework keeps the team aligned internally and with IT and stakeholders. Three properties matter more than its name: start simple and iterate quickly, collaborate rather than hand off, keep plans flexible enough to change on evidence.

Write the team process down: how the team communicates, how it prioritises, how it loops back to an earlier phase. If you drop CRISP-DM's documentation load, replace it or you have removed the coordination without replacing it. Settle explicitly, as team practices: how iterations are defined and evaluated, where bias and model transparency get discussed, what accuracy is good enough, and how often a deployed model is retrained.

Coordination does not end at deployment, and most published life cycles do not say so. Identify stakeholders at the start, align them, then keep educating them: the model is not magic, and risks need naming with their mitigations.

## Sources

- Roles: [data science roles](https://www.datascience-pm.com/data-science-roles/), [8 key team roles](https://www.datascience-pm.com/team-roles/), [analyst vs scientist](https://www.datascience-pm.com/data-analyst-vs-data-scientist/), [DS vs software engineering](https://www.datascience-pm.com/data-science-vs-software-engineering/)
- Product roles: [data science](https://www.datascience-pm.com/data-science-product-manager/), [data](https://www.datascience-pm.com/data-product-manager/), [analytics](https://www.datascience-pm.com/analytics-product-manager/), [AI](https://www.datascience-pm.com/ai-product-manager/) product managers; [data](https://www.datascience-pm.com/data-product-owner/), [AI](https://www.datascience-pm.com/ai-product-owner/) product owners; [AI program manager](https://www.datascience-pm.com/ai-program-manager/)
- Management: [project manager](https://www.datascience-pm.com/data-science-project-manager/), [management](https://www.datascience-pm.com/data-science-management/), [better manager](https://www.datascience-pm.com/be-a-better-data-science-manager/), [managing a team](https://www.datascience-pm.com/managing-a-data-science-team/), [leading teams](https://www.datascience-pm.com/how-to-lead-data-science-teams/)
- Structure: [centralised vs decentralised](https://www.datascience-pm.com/centralized-vs-decentralized-data-science-teams/), [strategic plan](https://www.datascience-pm.com/data-science-strategic-plan/); DAMA-DMBOK 2nd ed., ch. 16, §2–§7
- Change and adoption: DAMA-DMBOK 2nd ed., ch. 17 Organizational Change Management, §1–§9
- Governance roles: DAMA-DMBOK 2nd ed., ch. 3 Data Governance, §1.3; ch. 16, §6
- Coordination: [Scrum](https://www.datascience-pm.com/scrum/), [Data Driven Scrum](https://www.datascience-pm.com/data-driven-scrum/), [agile BI](https://www.datascience-pm.com/agile-business-intelligence/), [CRISP-DM for teams](https://www.datascience-pm.com/crisp-dm-for-data-science-teams-5-actions-to-consider/), [20 teams](https://www.datascience-pm.com/lessons-from-20-data-science-teams/), [failures](https://www.datascience-pm.com/project-failures/), [R&D](https://www.datascience-pm.com/research-and-development/), [responsible AI](https://www.datascience-pm.com/achieving-responsible-ai/)
