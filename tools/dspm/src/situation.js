/**
 * What the interview asks: your situation, in your words.
 *
 * The previous question set was built outward from the guides' vocabulary, and it showed —
 * it opened by asking you to pick between CRISP-DM, TDSP, Domino and CRISP-ML(Q). Those are
 * names from a project-management text, not something anyone sits down on a Monday and
 * wonders about. Nobody chooses TDSP; they choose it *because* there are four of them and it
 * is going to production.
 *
 * So these ask for the situation and nothing else. The configuration is derived from them in
 * derive.js, and shown back with its reasoning. Two consequences worth stating:
 *
 * - **Every question here is one only a human can answer.** Anything a directory can reveal
 *   moved to detect.js; anything the guides can conclude moved to derive.js. What is left is
 *   intent, constraint and context.
 * - **They adapt.** Asking a lone practitioner who else has to agree the work succeeded is
 *   the kind of question that teaches someone the tool was not written for them.
 */

/** Who is doing the work. The single most load-bearing answer: it decides coordination. */
export const TEAM = [
  { value: "solo", label: "Just me", hint: "one person, start to finish" },
  { value: "small", label: "Two or three of us", hint: "everyone does a bit of everything" },
  { value: "multi", label: "A team with distinct roles", hint: "engineers, analysts, someone who owns the product" },
];

/**
 * Where the data is. The question a data scientist actually opens with, and the one the old
 * interview never asked at all — despite the guides being clear that data availability
 * decides which use cases are implementable.
 */
export const DATA = [
  { value: "have", label: "I already have it", hint: "extracted, or someone handed it over" },
  { value: "extract", label: "It exists, in systems I must pull from", hint: "warehouse, APIs, production databases" },
  { value: "collect", label: "It has to be collected or bought", hint: "instrumentation, labelling, a vendor" },
  { value: "none", label: "It does not exist yet", hint: "the first job is finding out whether it can" },
];

/** What the data obliges you to do about it. Decides governance, not folders. */
export const SENSITIVITY = [
  { value: "none", label: "Nothing special", hint: "internal, non-personal" },
  { value: "personal", label: "Personal data", hint: "identifiable people are in it" },
  { value: "regulated", label: "A regulated domain", hint: "health, finance, credit, employment" },
];

/**
 * What has to exist at the end. Replaces "where does this end up?", which was the same
 * question asked in the tool's vocabulary rather than the deliverable's.
 */
export const DELIVERABLE = [
  { value: "finding", label: "An answer to a question", hint: "a memo, a chart, a decision — then it is done" },
  { value: "notebook", label: "A notebook someone re-runs", hint: "repeatable analysis, run by a human" },
  { value: "job", label: "A scheduled job", hint: "it runs without anyone starting it" },
  { value: "service", label: "Something another system calls", hint: "online inference behind an interface" },
  { value: "dashboard", label: "A dashboard people watch", hint: "the visualisation is the product" },
];

/**
 * What it replaces — the question that hands you a baseline for free.
 *
 * practices.md is explicit that a non-ML heuristic baseline must be set alongside the
 * success criteria, "both to communicate impact to stakeholders and to test whether the ML
 * problem is even formulated correctly". Nobody fills that in when asked abstractly. Asked
 * this way, most projects answer it without noticing they have.
 */
export const REPLACES = [
  { value: "manual", label: "A manual process", hint: "someone does this by hand today" },
  { value: "rules", label: "Rules or a heuristic", hint: "a threshold, a query, a spreadsheet" },
  { value: "model", label: "A model already in production", hint: "this is a replacement or a version 2" },
  { value: "nothing", label: "Nothing — this is new", hint: "no incumbent to beat" },
];

/** How much room there is. Decides how much process is proportionate. */
export const HORIZON = [
  { value: "fixed", label: "A fixed date", hint: "something external depends on it" },
  { value: "rough", label: "Roughly a quarter", hint: "a target, not a commitment" },
  { value: "open", label: "Open-ended", hint: "it takes what it takes" },
];

/**
 * The charter questions, each tagged with when it is worth asking.
 *
 * `when` keeps the interview from asking a lone practitioner who else has to sign off. The
 * charter still gets the section — it is marked TODO, which is the honest state — but the
 * interview does not spend a human's attention on a question their situation makes hollow.
 */
export const CHARTER = [
  {
    id: "request", ask: "What has been asked for?",
    hint: "In the words it was asked in. Often a solution rather than a problem.",
    when: (s) => s.team !== "solo",
  },
  {
    id: "need", ask: "What is actually needed?",
    hint: "If that is genuinely the same thing, say so — it usually is not.",
    when: () => true,
  },
  {
    id: "stakeholders", ask: "Who has to agree this worked?",
    hint: "Everyone affected, not just whoever asked. An ignored one can stop the project.",
    when: (s) => s.team !== "solo",
  },
  {
    id: "value", ask: "How will you know it worked?",
    hint: "A number you could check in three months. 'Hours saved per analyst per week', not 'better insight'.",
    when: () => true,
  },
];

/** The situational questions in order, with the flag that answers each headlessly. */
export const QUESTIONS = [
  { id: "team", ask: "Who is working on this?", options: TEAM, flag: "team" },
  { id: "data", ask: "Where is the data?", options: DATA, flag: "data" },
  { id: "sensitivity", ask: "Anything sensitive about it?", options: SENSITIVITY, flag: "sensitivity" },
  { id: "deliverable", ask: "What has to exist at the end?", options: DELIVERABLE, flag: "deliverable" },
  { id: "replaces", ask: "What does it replace?", options: REPLACES, flag: "replaces" },
  { id: "horizon", ask: "How much time is there?", options: HORIZON, flag: "horizon" },
];
