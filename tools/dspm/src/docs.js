/**
 * The documents `dspm doc` can scaffold, transcribed from the guides that prescribe them.
 *
 * `project-structure.md` § Documentation lists what a project's documentation is made of and
 * what each part must record; § Data management enumerates, field by field, what to record
 * about a data set. Those lists are the templates. Nothing here is invented, for the same
 * reason the folder tree is parsed rather than written: a template the tool made up would
 * quietly compete with the guide it ships.
 *
 * Its own advice about templates applies to these too — "Then adapt: these are starting
 * points, and your project will deviate from all of them" — so each one says so.
 *
 * Every prompt is a `TODO`. A heading with nothing under it looks finished from a distance;
 * a TODO does not, and `dspm check` can count them.
 */

const ADAPT = "> These are starting points. project-structure.md: \"your project will deviate\n"
  + "> from all of them\" — cut what does not apply and add what does.";

const todo = (what) => `**TODO** — ${what}`;

export const DOCS = {
  "data-dictionary": {
    dir: "Docs/Data",
    label: "Data dictionary",
    summary: "what a data set is, where it came from, and whether you may use it",
    cite: "project-structure.md#data-management",
    render: (title) => `# Data dictionary — ${title}

> project-structure.md: record provenance beside the data, not in a wiki. A data dictionary
> is the home for the definitional part of it, and it encourages reuse.

${ADAPT}

## What this data is

- **Contents:** ${todo("what data is used")}
- **Why this one:** ${todo("why it was selected over the alternatives")}
- **How it was obtained:** ${todo("query, export, API, purchase — and by whom")}
- **Where it lives:** ${todo("path, bucket, table or connection")}
- **Refreshed:** ${todo("how often, and by what")}

## Fields

| Field | Type | Meaning | Nullable | Notes |
| --- | --- | --- | --- | --- |
| ${todo("name")} | | | | |

## Shape

Mean, median, mode, skewness and expected volume — the statistical properties of the data
*and of the process that generates it*, since those become the basis for quality assurance
once the system is operating.

${todo("the distribution of the fields that matter")}

## Known issues

Assume it is dirty until proven otherwise.

${todo("missing values, duplicates, encoding, drift, anything that surprised you")}

## What was done to it

${todo("transformations, imputations and cleaning applied, and where that code lives")}

## May we use it?

- **User agreements, privacy practice, regulation:** ${todo("compliant for *this* use case?")}
- **At rest:** ${todo("what protects it")}
- **In motion:** ${todo("what protects it")}

## Versioning

Three levels, increasing in rigour: a snapshot taken at training time; data and code
versioned together as one asset; a specialised data versioning system.

- **Level chosen:** ${todo("which, and why that one is enough")}
- **Tied to models how:** ${todo("how a prediction is traced back to the data behind it")}
`,
  },

  experiment: {
    dir: "Docs/Model",
    label: "Experiment design",
    summary: "the hypothesis and the test design, written before the run",
    cite: "project-structure.md#documentation",
    render: (title) => `# Experiment — ${title}

> project-structure.md: record the design **before running it**. Written afterwards, this
> document records what you found rather than what you set out to test, and the difference
> is the whole value of it.

${ADAPT}

## Before the run

- **Testable hypothesis:** ${todo("stated so that it can come out false")}
- **Assumptions:** ${todo("what has to hold for the result to mean anything")}
- **Target variable:** ${todo("what is predicted, in what units")}
- **Control and test split:** ${todo("how the population is divided, and why that is fair")}
- **Validation set:** ${todo("held back, and untouched until the end")}
- **Experimentation window:** ${todo("start, end, and why that long")}
- **What would make us stop:** ${todo("the result that ends this line of work")}

## Results — statistically

${todo("the numbers, with their uncertainty")}

## Results — in business terms

The same result in the stakeholder's own measure. An analysis nobody can act on has not
delivered anything.

${todo("what this is worth, to whom")}

## Decision

phases.md: every phase ends in a decision — proceed, iterate, or stop.

${todo("which, and who made it")}
`,
  },

  "model-card": {
    dir: "Docs/Model",
    label: "Model card",
    summary: "how a model was built, what it assumes, and who it behaves differently for",
    cite: "project-structure.md#documentation",
    render: (title) => `# Model card — ${title}

> project-structure.md: a model card documents how a model was developed, the assumptions
> made, and expected behaviour across cultural, demographic and phenotypic groups. Paired
> with a data sheet describing collection procedures, it is the core of model documentation
> in a regulated setting.

${ADAPT}

## What it is for

- **Intended use:** ${todo("the decision this model informs")}
- **Out of scope:** ${todo("what it must NOT be used for — write this before someone asks")}
- **Owner:** ${todo("the person accountable for its decisions, not a team name")}

## How it was built

- **Algorithm:** ${todo("what it is")}
- **Also tried, and rejected:** ${todo("and why — sometimes a legal requirement, always useful")}
- **Biggest drivers:** ${todo("the features that move the prediction most")}
- **Training / validation / test sets:** ${todo("which data, which snapshot")}
- **Hyperparameters:** ${todo("and how they were chosen")}
- **Runtime environment:** ${todo("versions and image, so the run can be reproduced")}
- **Code reference:** ${todo("commit or tag that produced this model")}

## Assumptions

${todo("what must be true of the world for this model to hold")}

## Performance

| Metric | Value | On which data |
| --- | --- | --- |
| ${todo("metric")} | | |

**Against the baseline:** ${todo("the non-ML heuristic it has to beat to earn its cost")}

## Behaviour across groups

Expected behaviour across cultural, demographic and phenotypic groups. An underrepresented
segment in training data becomes an underrepresented segment in predictions.

| Group | Performance | Notes |
| --- | --- | --- |
| ${todo("group")} | | |

## Limits and failure modes

- **Known failure modes:** ${todo("when it is wrong, and how wrong")}
- **Cost of a wrong prediction:** ${todo("to the business, and to the person predicted about")}
- **Explainability:** ${todo("how a decision is explained, and to whom")}
`,
  },

  runbook: {
    dir: "Docs/Project",
    label: "Runbook",
    summary: "who is paged, what they do, and who gets the escalation",
    cite: "project-structure.md#documentation",
    render: (title) => `# Runbook — ${title}

> project-structure.md, on corrective maintenance: a runbook names who is notified, how,
> what they should do, and who gets the escalation. It is written before the first incident,
> because that is the only time anyone is calm enough to write it.

${ADAPT}

## When this fires

- **Alert definition:** ${todo("the exact condition — threshold, window, data source")}
- **What it means:** ${todo("what has actually gone wrong when this fires")}
- **What it does not mean:** ${todo("the false positives, so nobody chases them")}

## Who

- **Notified:** ${todo("person or rota, and by what channel")}
- **Escalation:** ${todo("who is next, and after how long")}
- **SLA:** ${todo("what has been promised, to whom")}

## What to do

1. ${todo("first check")}
2. ${todo("second check")}
3. ${todo("how to mitigate — including how to turn the model off safely")}

**Fall-back:** ${todo("what serves users while the model is down — the pre-ML heuristic still counts")}

## Operating calendar

- **Retraining cadence:** ${todo("how often, triggered by what")}
- **Expiries:** ${todo("certificates, credentials, licences, contracts — with dates")}
- **Budget cycles:** ${todo("when compute spend is reviewed")}
- **Software versions:** ${todo("what is pinned, and what breaks if it moves")}
- **Scaling plan:** ${todo("what happens at 10x traffic")}
`,
  },
};

export const DOC_TYPES = Object.keys(DOCS);
