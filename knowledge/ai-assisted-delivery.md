---
id: ai-assisted-delivery
title: Running AI and GenAI work, and working alongside an AI assistant
summary: >
  Decide what a GenAI project changes, what a deployed model obliges you to build
  and watch, and where an AI assistant may be trusted inside this project.
applies_to: [projects that train or fine-tune a model, projects that call an LLM, projects with a model already in production, any project where an AI assistant writes code or analysis]
concepts: 51
sources: 67
maturity: draft
---

## At a glance

- **Before deployment, name who is accountable for the model's decisions, and record what the model must not be used for.** Responsible AI is a governance framework, not an intention. A team that merely wants an ethical outcome produces none.
- **A GenAI project keeps the phases of a classical one and changes the work inside them.** The lever on output quality moves from features and algorithms to prompts, retrieval data and model choice. Evaluation moves from a metric to a judgement, so decide who judges before you build.
- **Fix the evaluation criterion before modelling starts and the monitoring plan before deployment.** Both are cheap to write early and unaffordable to argue about late.
- **Assume the model decays.** Monitor incoming data and served predictions as two separate things, set thresholds that fire alerts, and decide in advance whether an alert triggers retraining or a human.
- **An AI assistant is a pair, not an author.** Use it to write transformations, draft code, structure an evaluation and document decisions. Never let it be the thing that certifies a model as correct, fair, or fit to deploy.

## What changes when the project is GenAI

<a id="overfitting"></a>
<a id="generative-ai-techniques"></a>
<a id="large-language-model"></a>
<a id="prompt-engineering"></a>
<a id="vector-store-database"></a>
<a id="generative-ai-project-management"></a>
<a id="model-development"></a>

The GenAI life cycle runs Problem Definition, Data Investigation, Data Preparation, Development, Evaluation, Deployment, and Monitoring and Improvement. Phase for phase that is [CRISP-DM](methodology.md#crisp-dm) with one addition: monitoring is promoted from a footnote of deployment to a named phase. Do not treat GenAI as a different process — it is the same iterative life cycle with different work inside four phases.

**Do not accept the claim that generative work needs no data preparation.** A generative application answering from proprietary knowledge needs that knowledge cleaned, organised and stripped of irrelevance first. In Data Investigation, decide what corpus will feed retrieval-augmented generation and assess its availability, relevance and quality — narrower than a classical project's data survey, and not optional. In Data Preparation the deliverable is usually data embedded into a **vector store database**. Budget that work explicitly: embedding a large corpus is slow, and the phase overruns even though feature engineering has largely disappeared.

**Model development** replaces modelling, and the generative AI techniques **generative AI project management** draws on are not statistical ones. A **large language model** will normally be pre-trained and used as it is, so the work is prompt engineering, wiring retrieval, formatting output, sometimes chaining several agents, and only where necessary fine-tuning. **Prompt engineering is your first accuracy lever, the retrieval corpus is the second, and a different model is the third.** Reach for fine-tuning last: it is a full data-collection and training exercise with the usual risks of overfitting and repeated iteration, and it removes the main economic advantage of using a pre-trained model.

Evaluation is where GenAI projects fail quietly. A classical model has accuracy, precision and recall; a generated email or image has no such number, so define a protocol instead. **Write down, before development, what "good enough" means, which examples you will judge against, and who does the judging.** Expect human evaluators, and expect user-facing criteria — correctness, readability, reliability in interaction — not only statistical ones. Include an explicit check that outputs are not biased or harmful.

Two risks carry over with a changed shape. Model-accuracy uncertainty becomes uncertainty about whether contextually correct answers can be generated at all, and sometimes the answer is no even after prompts, retrieval and model have all been improved. Deployment cost rises, because inference is heavier. Say so in planning; do not discover it at rollout.

## Know which kind of analytics you are being asked for

<a id="analytics-types"></a>
<a id="business-intelligence"></a>
<a id="descriptive-analytics"></a>
<a id="predictive-analytics"></a>
<a id="prescriptive-analytics"></a>
<a id="big-data"></a>
<a id="analytics-techniques"></a>
<a id="clustering"></a>
<a id="data-mashups"></a>
<a id="sentiment-analysis"></a>
<a id="supervised-learning"></a>
<a id="big-data-characteristics"></a>
<a id="variety"></a>
<a id="velocity"></a>
<a id="volume"></a>

The most expensive misunderstanding here is agreeing to build the wrong class of thing. The four **analytics types** form a ladder of cost and of claim:

- **Descriptive analytics** — what happened. **Business intelligence** territory: reports, dashboards, drill-down. Cheapest, most trusted, and often enough.
- Diagnostic — why it happened. Still mostly query work.
- **Predictive analytics** — what is likely to happen, from a model fitted on history. Where **supervised learning** begins, and where the project acquires an obligation to keep the model alive.
- **Prescriptive analytics** — what to do about it. Predictive plus a decision rule, and the point at which the system starts acting rather than informing.

Do not climb the ladder without being asked. A stakeholder who says "predict churn" often needs the descriptive answer first, and a dashboard shipping next week beats a model shipping next quarter.

Name the **analytics techniques** underneath so the conversation stays honest. **Clustering** groups records by shared characteristics — customer segmentation is the common case — and is unsupervised: it always returns groups, including from noise. Data mining, text mining and sentiment analysis are the same family. **Big data** changes the engineering, not the statistics: its **big data characteristics** — volume, velocity, variety — push you toward the distributed storage in [project structure](project-structure.md#where-the-data-actually-sits), while veracity is answered in [data governance](data-governance.md). **Data mashups** combining sources for a single view are cheap to build and the usual place where two definitions of "customer" collide.

## Evaluating a model and deciding to deploy

<a id="ab-testing"></a>
<a id="cross-validation"></a>
<a id="model-evaluation"></a>
<a id="model-testing"></a>
<a id="model-training"></a>
<a id="model-validation"></a>

Model evaluation is two activities teams routinely conflate. Before either, be clear about the three sets **model training** consumes: a training set to fit on, a validation set to select against, and a test set touched once. **Cross-validation** across k folds gives a more honest estimate than a single split, and is the cheapest guard against overfitting.

**Offline evaluation** — **model validation** and **model testing** before deployment. Specify the metrics and the test data before any training code is written: the technical metric, the domain metric that justifies deployment at all, and what a false positive and a false negative actually cost. Use a test set disjoint from training and validation, reserved for the final judgement. Compare against a simple baseline — a linear model, or a non-ML heuristic — so a sophisticated model has to earn its cost. Check robustness against noisy input. Verify the loss metric correlates with the business metric it stands for; if it does not, you are optimising the wrong thing.

**Online evaluation** happens in production, and its main instrument is **A/B testing**. Hold out a control group and compare the candidate against the incumbent on business metrics, not only model metrics. Roll out gradually — canary or blue/green — with a fall-back plan for outages written before the first rollout. A shadow deployment, where the candidate scores live traffic without acting on it, compares without exposing users. Keep A/B testing running after launch: it is how you detect a model has drifted below the value of doing nothing.

Make the deployment decision explicit: automatic against pre-agreed criteria, or a manual call by domain and ML experts. Document which, and the outcome. See [Evaluation](phases.md#evaluation) and [Modeling](phases.md#modeling).

## Operating a model in production

<a id="continuous-training"></a>
<a id="machine-learning-operations-mlops"></a>
<a id="data-science"></a>
<a id="model-operations"></a>
<a id="machine-learning"></a>

Machine learning operations is the extension of DevOps to treat data and models as first-class assets alongside code. It sits at the intersection of development, IT operations and machine learning, and it exists because ML systems have three levels of change — data, model, code — where software has one. A change in any of them can invalidate the others.

**Plan operations at the start of the project, not at handoff.** The classic failure is the hard handoff: the data science team throws a model over the wall to whoever must run it. Deployment gaps of this kind are among the most cited reasons AI projects never deliver. Get the people who will operate the model into the design conversation, and scale incrementally from a proof of concept rather than deploying at full scale on first release.

Automation maturity has three levels, and it is legitimate to stop at the first. Level one is manual: every step run by hand from notebooks. Level two automates the training pipeline, which is where **continuous training** becomes possible — new data, or a monitoring signal, triggers retraining without a human starting it. Level three adds CI/CD so that pipeline components themselves are built, tested and deployed automatically. **Choose the level from the number of models you run and how often data changes, not from what the tooling can do.** A single model retrained quarterly does not need level three.

**Model operations** is what the running system needs beyond ordinary software maintenance — environments, access control, alerting, test scripts on every deploy, SLAs and patching still apply, but they are not sufficient.

### Data monitoring

Validate that incoming data matches the schema and ranges established at training time, and alert when it does not. Watch for distribution shift between training data and serving data, and check that training and serving features compute the same value — they are often produced by different code paths in different places, and a silent divergence there is an engineering bug that looks like a modelling failure. Tune alert thresholds so alerts stay useful.

### Model performance monitoring and degradation

<a id="model-performance-degradation"></a>
<a id="model-performance-monitoring"></a>
<a id="data-drift"></a>
<a id="model-monitoring"></a>
<a id="model-retraining"></a>

Software works or does not; a model is probabilistic, so you cannot ask whether it "is working". **Model monitoring runs continuously against thresholds instead.** Track prediction quality on served data, watching for both sudden drops and slow leaks. Track the age of the model: **model performance degradation** as the world moves away from the training data is the ordinary condition of a deployed model, not a defect. Track numerical stability and compute cost; the latter is also your cloud bill.

Decide in advance what an alert does. In a fully automated setup, a detected performance loss or **data drift** triggers **model retraining**; otherwise it pages a human. Either way, monitoring is what tells you to retrain — see [Deployment](phases.md#deployment) for what the phase must hand over, and [Modeling](phases.md#modeling) for the retraining loop it feeds.

### Model governance

<a id="model-deployment"></a>
<a id="model-versioning"></a>

Governance makes a model accountable: controlling access, putting legal requirements into practice, tracking interactions, and documenting its foundation — stakeholders, business context, training data, feature selection, parameters, evaluation results. **Model deployment** without it is a liability nobody has priced.

**Scale governance to your risk, not to your ambition.** Regulated domains, and systems deciding access to credit, education or employment, need governance woven into every step. A low-risk internal model can treat it as quality assurance: **model versioning** for every model and dataset so a prediction traces back to what produced it, model and data documentation, logged metrics. Datasheets and model cards are the standard shape. Even outside regulation, being able to explain a decision is worth having before someone asks. The obligations on the *data* behind all this are in [data governance](data-governance.md).

## Responsible AI, explainability and ethics

<a id="ai-governance-framework"></a>
<a id="algorithmic-transparency"></a>
<a id="explainable-ai"></a>
<a id="model-bias"></a>
<a id="responsible-ai"></a>
<a id="unsupervised-learning"></a>
<a id="ai-ethics"></a>
<a id="black-box-model"></a>
<a id="model-types"></a>

Responsible AI means models that are fair and, where appropriate, transparent — and an **AI governance framework** is what raises the right question at the right time. Adopt one: good intentions have repeatedly failed at organisations with no shortage of expertise. **AI ethics** is not separate from it; the framework is how the ethics gets asked.

Accountability is a person, not a committee. The project manager is accountable on a project; the leader of the data science function across projects.

Four things to do, in order of how often they are skipped:

- **Evaluate the data for bias explicitly, during exploration, with a domain expert in the room.** An underrepresented segment in training data becomes **model bias** in predictions. Data diversity is a requirement, not a volume problem.
- **Consider the people affected by the model, not just the organisation buying it, at every phase.** Ask what a wrong prediction does to them.
- **Ask the ethics questions on the record.** Which laws apply. Whether the data is ethically available for this use. Whether privacy survives your aggregation and linking. What modeller bias entered through the choice of metric, algorithm or proxy variable. What misinterpretations are likely, and what prevents them. [practices.md](practices.md) carries the fuller treatment.
- **Decide the transparency requirement before choosing the model.** Many accurate models are **black box models**: they predict well and cannot say why, which is exactly what **algorithmic transparency** demands of them. Explainable AI addresses this, often by interpreting predictions rather than the mechanism. Where output may disadvantage a subgroup, or where a decision can be challenged, a slightly less accurate but explainable model is the correct choice. Note that **model types** shape this: supervised, **unsupervised learning** and reinforcement models differ in what can be explained, and a model retrained online is harder to pin to a decision than one trained offline in batch.

## Roles the AI work adds

An AI product owner or AI product manager sits at the intersection of business, technology and data rather than business, technology and UX — because many AI products have little user-facing surface but all of them have data. They own the vision and backlog, define the model and business metrics that will measure success, monitor product performance after launch, and carry responsibility for compliance and responsible AI practice. On a Scrum or Data Driven Scrum team the product owner is the named role; see [roles-and-collaboration.md](roles-and-collaboration.md) for how these sit against the rest of the team.

## Working alongside an AI assistant

This guide is installed in a project where an AI assistant does some of the work, so be explicit about the division.

**Where the assistant helps.** Writing data transformation and modelling code; merging and reshaping datasets; suggesting feature engineering; summarising what a dataset contains and where its quality problems are; drafting documentation and stakeholder-facing explanations; structuring an evaluation — what to test, what bias to look for, how to report it; and as a process aid, capturing action items and drafting retrospective notes. The gain is largest for less experienced practitioners, who get a competent default where they would otherwise stall.

**Where it is a liability.** These assistants generate incorrect code that looks correct, so a human in the loop is not a transitional courtesy. Do not let the assistant *perform* an evaluation and pronounce a model good; it can frame the evaluation, it cannot be the evidence. Do not let it stand in for the domain expert reviewing training data for bias, or for the users the human-centred check exists to capture. Do not let it make the deployment decision — accountability cannot be delegated to a tool.

**A note on dating.** This material comes from the first years of widely available chat models. Treat specific claims about capability as provisional and re-check them against the assistant in the room; the division of labour above is the durable part.

## Sources

- GenAI and AI projects: [GenAI life cycle](https://www.datascience-pm.com/the-genai-life-cycle/), [managing GenAI](https://www.datascience-pm.com/managing-generative-ai-projects/), [6 concepts](https://www.datascience-pm.com/manage-ai-projects/), [AI life cycle](https://www.datascience-pm.com/ai-lifecycle/), [ChatGPT and DS projects](https://www.datascience-pm.com/chatgpt-and-data-science-projects/)
- Responsible AI: [achieving it](https://www.datascience-pm.com/achieving-responsible-ai/), [10 ethics questions](https://www.datascience-pm.com/10-data-science-ethics-questions/), [ethics courses](https://www.datascience-pm.com/ethics-course/), [model governance](https://ml-ops.org/content/model-governance)
- MLOps: [what it is](https://www.datascience-pm.com/what-is-machine-learning-operations/), [principles](https://ml-ops.org/content/mlops-principles), [motivation](https://ml-ops.org/content/motivation), [CRISP-ML(Q)](https://ml-ops.org/content/crisp-ml), [three levels](https://ml-ops.org/content/three-levels-of-ml-software), [end-to-end workflow](https://ml-ops.org/content/end-to-end-ml-workflow), [stack canvas](https://ml-ops.org/content/mlops-stack-canvas), [phase zero](https://ml-ops.org/content/phase-zero), [MLOps survey](https://www.ml4devs.com/en/articles/mlops-survey-of-machine-learning-life-cycle/)
- Analytics types, big data and model work: DAMA-DMBOK 2nd ed., ch. 14 Big Data and Data Science, §1.3, §2.6, §4, §6
- Roles and process: [AI product owner](https://www.datascience-pm.com/ai-product-owner/), [AI product manager](https://www.datascience-pm.com/ai-product-manager/), [ML process](https://www.datascience-pm.com/machine-learning-process/), [failures](https://www.datascience-pm.com/project-failures/), [TDSP lifecycle](https://learn.microsoft.com/en-us/azure/architecture/data-science-process/lifecycle)
