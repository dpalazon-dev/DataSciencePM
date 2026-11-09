---
id: data-governance
title: Deciding who owns the data and what bar it must clear
summary: >
  Set the quality bar, name who decides, write the few policies that bind, and meet
  the privacy obligations you already have — before the data reaches a model.
applies_to: [projects using data the team does not own, regulated domains, shared or personal data]
concepts: 85
sources: 116
maturity: draft
---

## At a glance

- **Governance decides *about* data; it does not do the data work.** Keep the separation. The moment the governance body starts cleaning records, nobody is left holding the standard.
- **Define fitness for purpose before you measure quality.** Quality is not an absolute; it is the distance from what the consumers of this data actually need. Undefined, it is unmeasurable and every argument about it is opinion.
- **Pick the critical data first.** You cannot govern everything, and trying is the most common way governance stalls. Govern what carries risk or revenue.
- **Prevent, then correct.** Cleansing the same defect every month is a permanent cost that buys nothing. Find the root cause in the process that created it.
- **Name a person for each data domain, not a committee.** A committee approves; a person is accountable.
- **Privacy law already applies to you.** It is not a phase. If the project touches personal data, the obligations are live from the first extract.
- **Start where a business problem hurts.** Governance introduced as an end in itself is read as overhead and gets defunded.

## Decide what you are governing, and why

<a id="data-governance-strategy"></a>
<a id="data-strategy"></a>
<a id="readiness-assessment"></a>
<a id="regulatory-compliance"></a>
<a id="risk-assessment"></a>
<a id="data-lifecycle"></a>
<a id="data-as-an-asset"></a>
<a id="data-centric-organization"></a>
<a id="information-gap"></a>
<a id="operating-model"></a>
<a id="data-management"></a>
<a id="dama-dmbok-framework"></a>
<a id="knowledge-area"></a>

Data governance is the exercise of authority and control over data assets — planning, monitoring and enforcement. Every organisation already makes decisions about data; a governance programme makes them deliberately. The distinction that keeps it honest: **governance is "doing the right things", data management is "doing things right"**. Governance guides the other data management functions — each a **knowledge area** in the **DAMA-DMBOK framework** — and does not execute them, the same separation of duty an auditor has from an accountant. Treating **data as an asset** is the premise underneath: an asset that is not consumed by use, cannot be replaced if lost, and carries risk as well as value across its **data lifecycle**.

That means it is never a project. It is a programme with an operating cadence, and it fails predictably when treated as a deliverable with an end date.

Start by naming the driver. Regulatory compliance is the most common, especially in finance and healthcare; the growth of analytics is the second. Many teams arrive at governance sideways, through a master data or data quality problem that turned out to need decisions nobody was empowered to make. Whatever the driver, **align it to a business problem and say so out loud**. Governance framed as an organisational structure alienates the leadership whose budget it needs; governance framed as "this is how we stop paying the regulator" survives.

Then run a **readiness assessment** before designing anything. Four questions: how mature is data management today, can the organisation absorb the behavioural change, can these teams collaborate across functions at all, and how well does existing data use line up with strategy. Pair it with a **risk assessment** of what goes wrong if you do nothing. The answers set the scope. **Do not skip to designing the body** — an **operating model** that ignores how decisions actually get made in this organisation will not be followed.

Scope follows from a **data strategy**, and from the **data governance strategy** that supports it: what data the organisation needs, how it will obtain it, how it will keep it reliable, and how it will use it. Without that, governance has nothing to enforce. A **data-centric organisation** is the destination — one that treats data as a product of its processes rather than a by-product, and that can name the **information gap** between what it knows and what a decision requires.

## Set the quality bar and measure against it

<a id="data-cleansing"></a>
<a id="data-profiling"></a>
<a id="accuracy"></a>
<a id="completeness"></a>
<a id="consistency"></a>
<a id="critical-data"></a>
<a id="data-quality"></a>
<a id="data-quality-assessment"></a>
<a id="data-quality-business-rules"></a>
<a id="data-quality-dimensions"></a>
<a id="data-quality-improvement"></a>
<a id="data-quality-management"></a>
<a id="data-quality-metrics"></a>
<a id="data-quality-monitoring"></a>
<a id="data-quality-reporting"></a>
<a id="data-quality-sla"></a>
<a id="data-quality-strategy"></a>
<a id="fitness-for-purpose"></a>
<a id="integrity"></a>
<a id="reasonability"></a>
<a id="redman-dimensions"></a>
<a id="timeliness"></a>
<a id="uniqueness"></a>
<a id="validity"></a>
<a id="frameworks"></a>

This is the part a project feels first, and the part most worth doing even if you do nothing else here.

**Data quality is fitness for purpose** — fitness for consumption by the people who use it. It is measured against what those people need, not against an abstract ideal, so the first move is to get those requirements written down as **data quality business rules** — assertions that can be evaluated. "State codes must be valid two-character abbreviations" is a rule. "The data should be good" is not. A **data quality strategy** is little more than the decision about which rules matter and who enforces them.

Rules are expressed along **data quality dimensions**, each a measurable characteristic:

- **Accuracy** — does the value match the real-world fact it represents
- **Completeness** — are the values that must be present, present
- **Consistency** — do related values agree, within and across systems
- **Timeliness** and **currency** — is it available when needed, and does it reflect the current state
- **Validity** — does it conform to its format, domain and range
- **Uniqueness** — is each real-world entity represented once
- **Integrity** — do the relationships between records hold
- **Reasonability** — is the value plausible given what else is known

Published frameworks go further — the **Redman dimensions** split quality across the data model, the values and the representation — but a project rarely needs more than the eight above. Pick the three or four that carry risk for your use case and ignore the rest; measuring everything is how measurement gets abandoned.

Apply them to **critical data** only. Prioritise by what breaks if the data is wrong.

**Data quality management** runs a plan-do-check-act loop, and each turn owes something concrete. Run a **data quality assessment** of the current state with **data profiling** — what is populated, what patterns exist, what relationships hold. **Analyse the root cause** rather than the symptom; most defects originate in a business process or a system design, not in the data itself. **Fix the cause, then the records** — that is **data quality improvement** as opposed to repair. **Data quality monitoring** runs continuously against thresholds, using statistical process control where the volume justifies it. **Data quality reporting** puts the levels in front of the people who own the data, and **data quality metrics** make the trend visible rather than anecdotal.

The order matters more than it looks. **Preventive actions beat corrective ones on cost every time**: getting data right at entry is cheaper than **data cleansing** downstream, and a cleansing job that runs forever is a defect that was never diagnosed. Retrofit quality into an existing pipeline and you pay for it repeatedly.

Where the data crosses a team boundary, write the expectation into a **data quality SLA** so that "the data was bad" becomes a breach rather than a complaint.

## Write the few policies that bind

<a id="policy-enforcement"></a>
<a id="data-classification"></a>
<a id="data-standards"></a>
<a id="guiding-principles"></a>
<a id="data-policy"></a>

**A data policy says what to do and what not to do; data standards say how.** Both should be few, short and directly worded — a long policy set is an unenforced one. Underneath both sit **guiding principles**: the handful of statements the organisation will not trade away, from which policy is derived and against which an argument can be settled.

Policies are drafted by data management professionals, refined by the stewards who will live with them, and adopted by the governing body. Standards are more specific: naming conventions, valid values, formats, retention periods, access rules, **data classification** by sensitivity. Adopting a standard means making a decision once instead of re-litigating it per project, which is most of the value.

None of this works without **policy enforcement**. A standard that is not audited is advice. Decide at the outset how conformance will be checked — as a gate in the delivery lifecycle, on a review schedule, or both — and who is entitled to block on it.

## Give the data a named owner

<a id="business-glossary"></a>
<a id="data-stewardship"></a>
<a id="data-governance-council"></a>
<a id="data-governance-office"></a>
<a id="data-governance-steering-committee"></a>
<a id="data-stewardship-team"></a>
<a id="governance-bodies"></a>

Governance without named people is a document. The roles that carry it:

- A **data owner** — a business person with approval authority over a data domain. One per domain, not a committee.
- **Data stewardship** — accountability for definitions, quality rules and issue resolution in a subject area, held by named stewards. Business stewards hold the meaning; technical stewards hold the implementation. In most organisations the good ones are already doing this informally, and the useful act is to recognise it rather than to recruit. Group them into a **data stewardship team** per domain.
- **Governance bodies** — a **data governance council** that approves policy and standards, a **data governance steering committee** that funds and unblocks it, and where the programme is large enough, a **data governance office** that runs the day-to-day.

How these are arranged — centralised, federated, hybrid — is a team-structure decision covered in [roles and collaboration](roles-and-collaboration.md#operating-models), and it should follow the organisation's existing shape rather than fight it.

Give stewards a **business glossary**. Shared definitions are not bureaucracy: two teams reporting different numbers for the same KPI because they used different rules is the ordinary consequence of not having one, and it is expensive to discover late.

## Meet the obligations you already have

<a id="data-anonymization"></a>
<a id="data-privacy"></a>
<a id="data-security"></a>
<a id="gdpr"></a>
<a id="informed-consent"></a>
<a id="pipeda"></a>
<a id="personally-identifiable-information"></a>
<a id="privacy-by-design"></a>

**Data privacy law is live from the first extract**, not a pre-launch checklist item. The principles are consistent across jurisdictions even where the statutes differ: collect for a specified purpose and no other, collect the minimum needed, keep it accurate, keep it no longer than the purpose requires, secure it, be transparent about it, and be able to demonstrate all of the above. **GDPR** makes **privacy by design** an obligation rather than a practice; **PIPEDA** and the US fair information principles land in the same place by a different route.

Practically, for a project touching **personally identifiable information**:

- Establish the lawful basis before extraction, not before launch.
- Where consent is the basis, **informed consent** means a freely given, specific, unambiguous affirmative act. A pre-ticked box is not consent.
- Apply **data anonymization**, masking or aggregation to the extent the analysis allows — and know that this is weaker than it looks. Large data sets can re-identify individuals by combination even when every input was anonymised, so treat obfuscation as one control among several rather than as the answer.
- **Data security** controls need a classification to act on, so classify before you grant access.

**Regulatory compliance obligations** vary by sector and geography, and cross-border movement is often restricted even inside one company. Find out which apply before designing the pipeline; retrofitting a lawful basis is not possible.

## Handle data ethically, not only legally

<a id="data-visualization"></a>
<a id="beneficence"></a>
<a id="code-of-ethics"></a>
<a id="data-ethics"></a>
<a id="data-handling-ethics"></a>
<a id="ethical-data-culture"></a>
<a id="ethics-training"></a>
<a id="justice"></a>
<a id="respect-for-persons"></a>
<a id="social-responsibility"></a>

Law lags the data environment, so legal compliance is a floor. **Data ethics** — or **data handling ethics**, covering how data is procured, stored, used and disposed of — rests on three principles: **respect for persons** (data represents people, and unethical use directly affects their employment, credit and treatment), **beneficence** (do no harm; maximise benefit and minimise risk), and **justice** (equitable treatment, and vigilance about outcomes that disproportionately harm groups already subject to prejudice). Together they make this a matter of **social responsibility** beyond the organisation's own interest.

The concrete failure modes are worth naming because they are easy to commit accidentally: misleading **data visualization**, invalid comparisons between differently-defined populations, and **bias introduced at any point in the lifecycle** — in collection, in selection for analysis, in method, in presentation. Bias in training data compounds into model bias, which is covered in [AI-assisted delivery](ai-assisted-delivery.md#responsible-ai).

Make it real with a **code of ethics** people have signed, **ethics training** that is repeated rather than one-off, and a route to raise a concern without retaliation. An **ethical data culture** is the goal; the code is only its evidence.

## Know what your data is and where it came from

<a id="data-integration"></a>
<a id="data-lineage"></a>
<a id="master-data-management"></a>
<a id="metadata-management"></a>
<a id="reference-data"></a>

**Metadata management is how data becomes usable.** It records what the data represents, where it came from, how it has changed, who may use it, and whether it is any good. Organisations that manage data badly generally do not manage metadata at all, which is why it is often the cheapest first improvement available.

Two specific obligations for a project:

- **Data lineage** — document the path from origin to point of use, including transformations. Without it you cannot prove the data means what you claim, and you cannot diagnose a defect that entered three systems ago.
- **Master data management** and **reference data** — reconcile the core shared entities (customer, product, location) so that "customer" means one thing. **Data integration** across systems is where meaning quietly diverges.

Record all of this as data is ingested, not afterwards. A store that accumulates without metadata becomes unusable at exactly the rate it becomes large.

## Roll it out incrementally, and prove it works

<a id="data-asset-valuation"></a>
<a id="data-governance-metrics"></a>
<a id="issue-management"></a>
<a id="data-monetization"></a>
<a id="data-valuation"></a>
<a id="communications-plan"></a>
<a id="data-governance-scorecard"></a>
<a id="implementation-roadmap"></a>

Governance is deployed in waves — one region, one domain, or one high-value problem — never enterprise-wide as a first step. Build an **implementation roadmap** with sequenced activities, and expect to adjust it.

The rollout needs a **communications plan** and, past that, permanent communication: the value has to be re-argued each budget cycle. Track **data governance metrics** across three axes — value delivered against business objectives, effectiveness against goals, and sustainability of the policies and processes themselves — and publish them on a **data governance scorecard**. Metrics are what convert governance from an assertion into a claim someone can check.

Run **issue management** as a real process: identify, log, quantify, prioritise, resolve, escalate. Most issues resolve locally in the stewardship teams; the ones that do not need a defined escalation path. Handling issues well is also what earns the programme its credibility — it is the visible proof that data problems are someone's job.

Two related assessments sit next to this: [maturity assessment](practices.md#grade-your-own-process) tells you where you are on the capability scale, and **data valuation** — **data asset valuation**, estimating what the data is worth or what its absence costs — is what makes the business case for the next wave. Where data is sold or packaged as a product, **data monetization** turns that estimate into revenue and raises the governance bar rather than lowering it.

## Sources

- Governance and stewardship: DAMA-DMBOK 2nd ed., ch. 3 Data Governance, §1–§5
- Data quality: DAMA-DMBOK 2nd ed., ch. 13 Data Quality, §1–§6; [CRISP-ML(Q)](https://ml-ops.org/content/crisp-ml)
- Data handling ethics and privacy: DAMA-DMBOK 2nd ed., ch. 2 Data Handling Ethics, §1–§3.6; [10 ethics questions](https://www.datascience-pm.com/10-data-science-ethics-questions/), [achieving responsible AI](https://www.datascience-pm.com/achieving-responsible-ai/)
- Data management framing, lifecycle and valuation: DAMA-DMBOK 2nd ed., ch. 1 Data Management, §1–§4
- Governance of big data and analytics: DAMA-DMBOK 2nd ed., ch. 14 Big Data and Data Science, §6; [model governance](https://ml-ops.org/content/model-governance)
- Maturity and readiness: DAMA-DMBOK 2nd ed., ch. 15 Data Management Maturity Assessment, §1–§6
- Organisational placement: DAMA-DMBOK 2nd ed., ch. 16 Data Management Organization and Role Expectations, §6
