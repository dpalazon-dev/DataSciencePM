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
 *
 * Each carries a `brief`, which is what the question is framed with on screen. Two fields,
 * and the split is the point:
 *
 * - `objective` — **what this answer decides.** Every one of these is checkable against
 *   derive.js, and it has to stay that way: a question that claims to decide something it
 *   does not is worse than one that explains nothing, because it can be believed.
 * - `about` — **what the question means**, for the reader who is not sure their case fits it.
 *   Where the guides settle the matter this quotes them, for the same reason derive.js does.
 *
 * `example` is one concrete answer. Not the most likely answer — a plausible one, specific
 * enough to be worth reading, since an example that reads as a placeholder teaches nothing.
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
 * What has to exist at the end.
 *
 * Reviewed as an architect would, and the first pass was thin in three ways.
 *
 * It had no answer for **data as the deliverable** — a curated table, a feature set, a
 * cleaned extract that other people build on. That is a large share of real work and the
 * omission is exactly the sign that the question was written by someone thinking about
 * models rather than about a data team.
 *
 * It had no answer for **building something another team will run**, which the guides call
 * the deployment gap and name as "the largest cause of projects that were technically fine
 * and delivered nothing". Making it a first-class answer is what lets the tool say so.
 *
 * And "a finding" and "a notebook someone re-runs" derived to the same configuration, which
 * by this project's own rule means they were one question wearing two hats.
 */
export const DELIVERABLE = [
  { value: "answer", label: "A decision or an answer",
    hint: "a memo, a number, a recommendation — then the work is done" },
  { value: "analysis", label: "An analysis that gets re-run",
    hint: "a notebook or report someone regenerates when they need it" },
  { value: "dataset", label: "A dataset others build on",
    hint: "a curated table, a feature set — the data is the product" },
  { value: "dashboard", label: "A dashboard people watch",
    hint: "refreshed on its own; the visualisation is the deliverable" },
  { value: "pipeline", label: "A pipeline that runs on a schedule",
    hint: "scoring or transformation, unattended" },
  { value: "api", label: "Something other systems call",
    hint: "online inference behind an interface" },
  { value: "handover", label: "A model another team will run",
    hint: "you build it, somebody else operates it" },
];

/**
 * What it replaces — the question that hands you a baseline for free.
 *
 * practices.md requires a non-ML heuristic baseline "both to communicate impact to
 * stakeholders and to test whether the ML problem is even formulated correctly". Asked
 * abstractly, nobody fills it in. Asked this way, most projects answer it without noticing.
 *
 * The first pass offered "nothing — this is new", which is almost never true and lets a
 * project off the hook. If nobody does this today, somebody is still deciding, or the
 * decision is being skipped: both are baselines, and both are more useful than "nothing".
 * A bought tool is separated out because its baseline comes with a price attached, which
 * changes what beating it is worth.
 */
export const REPLACES = [
  { value: "manual", label: "A manual process", hint: "someone does this by hand today" },
  { value: "judgement", label: "Someone's judgement", hint: "decided case by case, with nothing written down" },
  { value: "rules", label: "Rules or a heuristic", hint: "a threshold, a query, a spreadsheet" },
  { value: "model", label: "A model already in production", hint: "this is a replacement or a version 2" },
  { value: "vendor", label: "A bought tool", hint: "bringing in-house what a vendor does now" },
  { value: "nothing", label: "Nothing — the decision is not made today", hint: "no incumbent at all" },
];

/**
 * How this gets delivered — which replaced "how much time is there?".
 *
 * That question was not understood, and it deserved not to be: it decided almost nothing,
 * and what little it decided was ungrounded. The guides never tie a coordination framework
 * to a deadline. They tie it to cadence, and say so directly: "Agility is not automatically
 * the right answer. The useful test is whether you are trying to deliver continuously or
 * very frequently. If not — a single academic output, a deliverable gated on regulatory
 * validation — take specific agile practices rather than a whole framework."
 *
 * So this asks the test the guides actually name, and the answer does real work.
 */
export const DELIVERY = [
  { value: "continuous", label: "In increments, repeatedly", hint: "something usable lands more than once" },
  { value: "gated", label: "One output, gated", hint: "it has to pass a review, a validation or a sign-off to count" },
  { value: "unsettled", label: "Not settled yet", hint: "nobody has decided how this lands" },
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
    brief: {
      skip: "Enter leaves it as a TODO in the charter.",
      objective: "Opens the charter — the one document project-structure.md says never to skip.",
      about: "In the words it was asked in, not tidied up. What arrives is usually a solution "
        + "rather than the problem behind it, and the gap between the two is the most useful "
        + "thing on the page.",
      example: "\"build us a churn model\"",
    },
  },
  {
    id: "need", ask: "What is actually needed?",
    hint: "If that is genuinely the same thing, say so — it usually is not.",
    when: () => true,
    brief: {
      skip: "Enter leaves it as a TODO in the charter.",
      objective: "The problem behind the request, and what the exit report will be read against.",
      about: "If it is genuinely the same thing as what was asked for, say so — it usually is "
        + "not, and noticing that here is cheaper than noticing it after a model exists.",
      example: "to know which accounts to call this month",
    },
  },
  {
    id: "stakeholders", ask: "Who has to agree this worked?",
    hint: "Everyone affected, not just whoever asked. An ignored one can stop the project.",
    when: (s) => s.team !== "solo",
    brief: {
      skip: "Enter leaves it as a TODO in the charter.",
      objective: "Records who signs the work off, in the charter.",
      about: "Everyone affected, not only whoever asked. A stakeholder nobody consulted can "
        + "stop a project that is otherwise finished.",
      example: "the retention lead, and legal for the data use",
    },
  },
  {
    id: "value", ask: "How will you know it worked?",
    hint: "A number you could check in three months. 'Hours saved per analyst per week', not 'better insight'.",
    when: () => true,
    brief: {
      skip: "Enter leaves it as a TODO in the charter.",
      objective: "The success criterion. `dspm check` reports the project incomplete without "
        + "one, and `dspm deep` puts it in front of a judge.",
      about: "A number you could check in three months. practices.md: \"time savings per user "
        + "and session\" is a KPI; \"improve retention\" is not.",
      example: "4 hours saved per analyst per week",
    },
  },
];

/**
 * The situational questions in order, with the flag that answers each headlessly.
 *
 * Order is not arbitrary and the briefs depend on it: team comes first because it is the most
 * load-bearing answer of the six, and delivery comes last because its brief refers to a
 * framework the reader has by then been told twice they may not get.
 */
export const QUESTIONS = [
  {
    id: "team", ask: "Who is working on this?", options: TEAM, flag: "team",
    brief: {
      objective: "Decides the coordination framework, and rules the TDSP process model out "
        + "for one person.",
      about: "A framework coordinates people, so alone you get none. methodology.md is blunt "
        + "about the other half: TDSP \"is a poor fit for a lone data scientist or a project "
        + "with no production goal\".",
      example: "two analysts and an engineer, none of them full-time",
    },
  },
  {
    id: "data", ask: "Where is the data?", options: DATA, flag: "data",
    brief: {
      objective: "Decides whether a data dictionary is owed, and what the first phase is "
        + "really spent on.",
      about: "Availability decides which use cases are implementable at all. Data you have to "
        + "go and get needs its provenance recorded as you get it — and pulling from "
        + "production usually waits on permissions rather than on code.",
      example: "a warehouse table I can query but not export",
    },
  },
  {
    id: "sensitivity", ask: "Anything sensitive about it?", options: SENSITIVITY, flag: "sensitivity",
    brief: {
      objective: "Decides the process model — a regulated domain gets CRISP-ML(Q) — and which "
        + "documents the project owes.",
      about: "Governance, not folders. Personal data obliges a data dictionary; a regulated "
        + "domain also obliges a model card, because behaviour across groups has to be "
        + "written down rather than discovered.",
      example: "customer records with names and postcodes",
    },
  },
  {
    id: "deliverable", ask: "What has to exist at the end?", options: DELIVERABLE, flag: "deliverable",
    brief: {
      objective: "Decides what gets scaffolded for deployment, and — with the team size — "
        + "whether the layout is TDSP's.",
      about: "Anything still running after you stop looking at it is production-bound: a "
        + "pipeline, an interface, a dataset whose schema others depend on, a model another "
        + "team operates. Those get a runbook and a pinned runtime; an answer does not.",
      example: "a nightly table the finance dashboard reads",
    },
  },
  {
    id: "replaces", ask: "What does it replace?", options: REPLACES, flag: "replaces",
    brief: {
      objective: "Hands you the baseline, which practices.md requires and which almost nobody "
        + "fills in when asked for it directly.",
      about: "A non-ML baseline both communicates impact and tests whether the problem is even "
        + "formulated correctly. \"Nothing\" is rarely true: if no process exists, somebody is "
        + "still deciding, and that judgement is the thing to beat.",
      example: "an analyst filtering a spreadsheet every Monday",
    },
  },
  {
    id: "delivery", ask: "How does this get delivered?", options: DELIVERY, flag: "delivery",
    brief: {
      objective: "Decides the coordination framework, by the test the guides actually name.",
      about: "methodology.md: agility is not automatically the right answer. The test is "
        + "whether you deliver continuously or very frequently — if not, take specific agile "
        + "practices rather than a whole framework.",
      example: "one report, signed off by compliance before it counts",
    },
  },
];
