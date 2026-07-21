---
id: ai-assisted-delivery
title: Running AI and GenAI work, and working alongside an AI assistant
summary: >
  Decide what a GenAI project changes, what a deployed model obliges you to build
  and watch, and where an AI assistant may be trusted inside this project.
applies_to: [projects that train or fine-tune a model, projects that call an LLM, projects with a model already in production, any project where an AI assistant writes code or analysis]
concepts: 20
sources: 32
maturity: draft
---

## At a glance

- **Before deployment, name who is accountable for the model's decisions, and record what the model must not be used for.** Responsible AI is a governance framework, not an intention. A team that merely wants an ethical outcome produces none.
- **A GenAI project keeps the phases of a classical one and changes the work inside them.** The lever on output quality moves from features and algorithms to prompts, retrieval data and model choice. Evaluation moves from a metric to a judgement, so decide who judges before you build.
- **Fix the evaluation criterion before modelling starts and the monitoring plan before deployment.** Both are cheap to write early and unaffordable to argue about late.
- **Assume the model decays.** Monitor incoming data and served predictions as two separate things, set thresholds that fire alerts, and decide in advance whether an alert triggers retraining or a human.
- **An AI assistant is a pair, not an author.** Use it to write transformations, draft code, structure an evaluation and document decisions. Never let it be the thing that certifies a model as correct, fair, or fit to deploy.

## What changes when the project is GenAI

<a id="generative-ai-techniques"></a>
<a id="large-language-model"></a>
<a id="prompt-engineering"></a>
<a id="vector-store-database"></a>

The GenAI life cycle runs Problem Definition, Data Investigation, Data Preparation, Development, Evaluation, Deployment, and Monitoring and Improvement. Phase for phase that is [CRISP-DM](methodology.md#crisp-dm) with one addition: monitoring is promoted from a footnote of deployment to a named phase. Do not treat the difference between GenAI and classical work as a difference of process. Manage it as the same iterative life cycle with different work inside four phases.

**Do not accept the claim that generative work needs no data preparation.** A generative application that must answer from proprietary knowledge needs that knowledge cleaned, organised and stripped of irrelevance before it is usable. In Data Investigation, decide what corpus will feed retrieval-augmented generation and assess its availability, relevance and quality — this is narrower than the general data survey of a classical project, and it is not optional. In Data Preparation, the deliverable is usually data processed and embedded into a **vector store database**. Budget that embedding work explicitly: high-dimensional embedding of a large corpus is slow, and the risk of the phase overrunning is real even though feature engineering has largely disappeared.

Development replaces modelling, and the generative AI techniques it draws on are not statistical ones. A **large language model** will normally be pre-trained and used as it is, so the work is prompt engineering, wiring retrieval, formatting output, sometimes chaining several agents, and only where necessary fine-tuning. **Prompt engineering is your first accuracy lever, the retrieval corpus is the second, and a different model is the third.** Reach for fine-tuning last: it is a full data-collection and training exercise with the usual risks of overfitting and repeated iteration, and it removes the main economic advantage of using a pre-trained model.

Evaluation is where GenAI projects fail quietly. A classical model has accuracy, precision and recall; a generated email or image has no such number, so define a protocol instead. **Write down, before development, what "good enough" means, which examples you will judge against, and who does the judging.** Expect that to include human evaluators, and expect the criteria to be user-facing — correctness, readability, reliability in interaction — not only statistical. Include an explicit check that outputs are not biased or harmful; for a generative system, that is an evaluation criterion, not an afterthought.

Two risks carry over from classical projects with a changed shape. Model-accuracy uncertainty becomes uncertainty about whether contextually correct answers can be generated at all, and sometimes the answer is no even after prompts, retrieval and model have all been improved. Deployment cost rises, because inference is computationally heavier. Say so in planning; do not discover it at rollout.

## Evaluating a model and deciding to deploy

<a id="ab-testing"></a>
<a id="model-evaluation"></a>

Model evaluation is two activities with different purposes, and teams routinely conflate them.

**Offline evaluation** happens before deployment. Specify the metrics and the test data before any training code is written: the technical metric, the domain metric that justifies deployment at all, and what a false positive and a false negative actually cost. Use a test set disjoint from training and validation, reserved for the final judgement. Compare against a simple baseline — a linear model, or a non-ML heuristic — so that a sophisticated model has to earn its cost. Check robustness against noisy or wrong input. Verify that the loss metric correlates with the business metric it is meant to stand for; if it does not, you are optimising the wrong thing.

**Online evaluation** happens in production, and its main instrument is **A/B testing**. Hold out a portion of the population as a control and compare the candidate against the incumbent on business metrics, not only on model metrics. Roll out gradually — canary or blue/green — and have a fall-back plan for model outages written before the first rollout. A shadow deployment, where the candidate scores live traffic without acting on it, lets you compare without exposing users. Keep A/B testing running after launch, not just at release: it is how you detect that a model has drifted below the value of doing nothing.

Make the deployment decision explicit. Either it is automatic against pre-agreed success criteria, or it is a manual call by domain and ML experts. Document which, and document the outcome. See [Evaluation](phases.md#evaluation) and [Modeling](phases.md#modeling) for what each phase produces.

## Operating a model in production

<a id="continuous-training"></a>
<a id="machine-learning-operations-mlops"></a>
<a id="model-operations"></a>

Machine learning operations is the extension of DevOps to treat data and models as first-class assets alongside code. It sits at the intersection of development, IT operations and machine learning, and it exists because ML systems have three levels of change — data, model, code — where software has one. A change in any of them can invalidate the others.

**Plan operations at the start of the project, not at handoff.** The classic failure is the hard handoff: the data science team throws a model over the wall to whoever must run it. Deployment gaps of this kind are among the most cited reasons AI projects never deliver. Get the people who will operate the model into the design conversation, and scale incrementally from a proof of concept rather than deploying at full scale on first release.

Automation maturity has three levels, and it is legitimate to stop at the first. Level one is manual: every step run by hand from notebooks. Level two automates the training pipeline, which is where **continuous training** becomes possible — new data, or a monitoring signal, triggers retraining without a human starting it. Level three adds CI/CD so that pipeline components themselves are built, tested and deployed automatically. **Choose the level from the number of models you run and how often data changes, not from what the tooling can do.** A single model retrained quarterly does not need level three.

**Model operations** is what the running system needs beyond ordinary software maintenance — environments, access control, alerting, test scripts on every deploy, SLAs and patching still apply, but they are not sufficient.

### Data monitoring

Validate that incoming data matches the schema and ranges established at training time, and alert when it does not. Watch for distribution shift between training data and serving data, and check that training and serving features compute the same value — they are often produced by different code paths in different places, and a silent divergence there is an engineering bug that looks like a modelling failure. Tune alert thresholds so alerts stay useful.

### Model performance monitoring and degradation

<a id="model-performance-monitoring"></a>

Software works or does not; a model is probabilistic, so you cannot ask whether it "is working". **Monitor performance continuously against thresholds instead.** Track the prediction quality on served data, watching for both sudden drops and slow leaks. Track the age of the model: performance degrades as the world moves away from the training data, which is the ordinary condition of a deployed model rather than a defect. Track numerical stability and computational cost as well; the latter is also your cloud bill.

Decide in advance what an alert does. In a fully automated setup, a detected performance loss or distribution shift triggers the training pipeline; otherwise it pages a human. Either way, monitoring is what tells you to retrain — see [Deployment](phases.md#deployment) for what the phase must hand over, and [Modeling](phases.md#modeling) for the retraining loop it feeds.

### Model governance

Governance is the part of operations that makes a model accountable: controlling who can access it, putting legal requirements into practice, tracking interactions with the model and its results, and documenting its foundation — stakeholders, business context, training data, feature selection, parameters, evaluation and validation results.

**Scale governance to your risk, not to your ambition.** Regulated domains such as health and finance, and systems that decide access to credit, education or employment, need governance woven into every step of the life cycle. A low-risk internal model in an unregulated domain can treat governance as quality assurance: version every model and dataset so a prediction can be traced back to the exact model that produced it, keep model and data documentation, and log metrics. Datasheets and model cards are the standard shape for that documentation. Even outside regulation, being able to explain why a model made a decision is worth having before someone asks.

## Responsible AI, explainability and ethics

<a id="explainable-ai"></a>
<a id="responsible-ai"></a>
<a id="black-box-model"></a>

Responsible AI means models that are fair and, where appropriate, transparent — and, more usefully, it is the framework that raises the right question at the right time. Adopt one, because good intentions have repeatedly failed at organisations with no shortage of expertise.

Accountability is a person, not a committee. The project manager is accountable for responsible AI on a project; the leader of the data science function is accountable across projects. The whole team contributes.

Four things to do, in order of how often they are skipped:

- **Evaluate the data for bias explicitly, during exploration, with a domain expert in the room.** An underrepresented segment in training data becomes an underrepresented segment in predictions. Data diversity is a requirement, not a volume problem.
- **Consider the people affected by the model, not just the organisation buying it, at every phase.** Ask what a wrong prediction does to them.
- **Ask the ethics questions on the record.** Which laws apply. Whether the data is ethically available for this use and valid for it. Whether privacy survives your aggregation and linking. What modeller bias entered through the choice of metric, algorithm or proxy variable. What misinterpretations of the output are likely, and what prevents them. Record the answers; [practices.md](practices.md) carries the fuller treatment of ethics as a project practice.
- **Decide the transparency requirement before choosing the model.** Many accurate models are **black box models**: they predict well and cannot say why. Explainable AI addresses this, often by interpreting predictions rather than the mechanism that produced them. Where output may disadvantage a subgroup, or where a decision can be challenged, a slightly less accurate but explainable model is the correct choice. Make the trade-off deliberately and write down which way you went and why. Note that **model type** shapes this: supervised, unsupervised and reinforcement models differ in what can be explained, and a model retrained online is harder to pin to a decision than one trained offline in batch.

## Roles the AI work adds

An AI product owner or AI product manager sits at the intersection of business, technology and data rather than business, technology and UX — because many AI products have little user-facing surface but all of them have data. They own the vision and backlog, define the model and business metrics that will measure success, monitor product performance after launch, and carry responsibility for compliance and responsible AI practice. On a Scrum or Data Driven Scrum team the product owner is the named role; see [roles-and-collaboration.md](roles-and-collaboration.md) for how these sit against the rest of the team.

## Working alongside an AI assistant

This guide is installed in a project where an AI assistant does some of the work, so be explicit about the division.

**Where the assistant helps.** Writing and accelerating data transformation and modelling code; merging datasets and reshaping data for modelling; suggesting feature engineering ideas; summarising what a dataset contains and where its quality problems are; drafting documentation and stakeholder-facing explanations; structuring an evaluation — what to test, what bias to look for, how to report it; and acting as a process aid, keeping meetings on track, capturing action items and drafting retrospective notes. The productivity gain is largest for less experienced practitioners, who get a competent default where they would otherwise get stuck.

**Where it is a liability.** These assistants generate incorrect code that looks correct, so a human in the loop is not a transitional courtesy. Do not let the assistant be the party that *performs* an evaluation and pronounces a model good; it can frame the evaluation, it cannot be the evidence. Do not let it stand in for the domain expert reviewing training data for bias, or for the diverse users whose perspective the human-centred check exists to capture. Do not let it make the deployment decision. Accountability for a model's decisions cannot be delegated to a tool.

**A note on dating.** The material behind this section comes from the first years of widely available chat models. Treat any specific claim about what such a model can or cannot do as provisional and re-check it against the assistant actually in the room; treat the division of labour above as the durable part.

## Sources

- [The GenAI Life Cycle](https://www.datascience-pm.com/the-genai-life-cycle/)
- [Managing Generative AI Projects](https://www.datascience-pm.com/managing-generative-ai-projects/)
- [Managing AI Projects: 6 Concepts](https://www.datascience-pm.com/manage-ai-projects/)
- [What is the AI Life Cycle?](https://www.datascience-pm.com/ai-lifecycle/)
- [ChatGPT and Data Science Projects](https://www.datascience-pm.com/chatgpt-and-data-science-projects/)
- [Achieving Responsible AI](https://www.datascience-pm.com/achieving-responsible-ai/)
- [10 Data Science Ethics Questions](https://www.datascience-pm.com/10-data-science-ethics-questions/)
- [8 Free Data Science Ethics Courses](https://www.datascience-pm.com/ethics-course/)
- [What is Machine Learning Operations?](https://www.datascience-pm.com/what-is-machine-learning-operations/)
- [Data Science Life Cycle](https://www.datascience-pm.com/data-science-life-cycle/)
- [Data Science Process](https://www.datascience-pm.com/data-science-process/)
- [Machine Learning Process](https://www.datascience-pm.com/machine-learning-process/)
- [Why Data Science Projects Fail](https://www.datascience-pm.com/project-failures/)
- [Data Science Project Roadmap Example](https://www.datascience-pm.com/example-roadmap/)
- [AI Product Owner](https://www.datascience-pm.com/ai-product-owner/)
- [What is an AI Product Manager?](https://www.datascience-pm.com/ai-product-manager/)
- [Data Science Product Manager](https://www.datascience-pm.com/data-science-product-manager/)
- [MLOps Principles](https://ml-ops.org/content/mlops-principles)
- [MLOps Motivation](https://ml-ops.org/content/motivation)
- [ML Model Governance](https://ml-ops.org/content/model-governance)
- [CRISP-ML(Q): The ML Lifecycle Process](https://ml-ops.org/content/crisp-ml)
- [Three Levels of ML Software](https://ml-ops.org/content/three-levels-of-ml-software)
- [End-to-end Machine Learning Workflow](https://ml-ops.org/content/end-to-end-ml-workflow)
- [MLOps Stack Canvas](https://ml-ops.org/content/mlops-stack-canvas)
- [Phase Zero: Designing an ML-powered application](https://ml-ops.org/content/phase-zero)
- [MLOps: A Survey of the Machine Learning Life Cycle](https://www.ml4devs.com/en/articles/mlops-survey-of-machine-learning-life-cycle/)
- [How to Work Through a Problem Like a Data Scientist](https://machinelearningmastery.com/how-to-work-through-a-problem-like-a-data-scientist/)
- [Team Data Science Process lifecycle](https://learn.microsoft.com/en-us/azure/architecture/data-science-process/lifecycle)
