/**
 * `dspm init` as a configurator: describe the situation, get a configuration back.
 *
 * The previous version was a form, and it was built outward from the guides' vocabulary. It
 * opened by asking you to choose between CRISP-DM, TDSP, Domino and CRISP-ML(Q) — names from
 * a project-management text rather than anything a practitioner wonders about. It never
 * asked how many people were involved, or where the data was, which are the first two things
 * anyone doing the work actually knows.
 *
 * Three parts now, deliberately separate, because mixing them is what produced that form:
 *
 * - **detect.js** reads what the directory already says. Every fact recovered there is a
 *   question not asked.
 * - **situation.js** asks what only a human knows: who, what data, what has to exist, what
 *   it replaces, how much time. All in the practitioner's words.
 * - **derive.js** turns that into the configuration, each choice carrying the sentence that
 *   justifies it.
 *
 * What is left here is the order of the conversation and the review screen — which is where
 * a configurator earns its name, by showing its reasoning and letting you overrule it.
 */

import * as ask from "./ask.js";
import { MODELS, FRAMEWORKS } from "./guides.js";
import { TEMPLATES } from "./templates.js";
import { STACKS } from "./stacks.js";
import { CHARTER, QUESTIONS } from "./situation.js";
import { derive, OVERRIDABLE } from "./derive.js";
import { detect } from "./detect.js";
import { PALETTE, bold, canvasWidth, dim, ink, sym, truncate, wrap } from "./ui.js";

/**
 * The framing for the questions that are asked here rather than in situation.js.
 *
 * Same contract as the briefs there: `objective` states what the answer decides and has to
 * stay checkable against the code that consumes it, `about` explains the question itself, and
 * the example is one concrete answer rather than a placeholder.
 */
const BRIEFS = {
  name: {
    objective: "Names the project in CLAUDE.md, in the charter and in project.md.",
    about: "Defaults to the folder name, which is usually right. Change it when the folder is "
      + "an abbreviation nobody outside the team would recognise.",
    example: "Churn Model 2026",
  },
  language: {
    objective: "Decides which dependency file gets written — requirements.txt, DESCRIPTION, "
      + "or neither.",
    about: "Asked only when the directory does not already answer it: a project with a "
      + "pyproject.toml in it has said this already, and detection wins over a question.",
    example: "Python, with the extraction in SQL",
  },
  stack: {
    objective: "Decides which packages that dependency file starts with, and nothing else.",
    about: "By role rather than by library. Nobody sits down needing scikit-learn; they sit "
      + "down doing analysis, or forecasting, or building a pipeline — and the libraries "
      + "follow from that.",
    example: "predicting which accounts churn, from one table",
  },
};

/** project-structure.md: "Python, R and SQL for analysis". */
export const LANGUAGES = [
  { value: "python", label: "Python", hint: "the usual choice; writes requirements.txt" },
  { value: "r", label: "R", hint: "statistics-led work, or an existing R team" },
  { value: "python-r", label: "Python and R", hint: "both, sharing one pipeline" },
  { value: "sql-bi", label: "SQL and BI tools", hint: "analytics and reporting, no model yet" },
];

/** Kept for the flag surface and for anyone reading state written by an older version. */
export const TARGETS = [
  { value: "report", label: "A notebook or a report", hint: "proof of concept; nothing served" },
  { value: "batch", label: "A batch pipeline", hint: "scheduled scoring into a table or file" },
  { value: "service", label: "An API service", hint: "online inference behind an interface" },
  { value: "dashboard", label: "A dashboard", hint: "the visualisation is the deliverable" },
];

export const usesPython = (language) => language === "python" || language === "python-r";

const OPTIONS = { model: MODELS, framework: FRAMEWORKS, template: TEMPLATES, target: TARGETS };
const labelOf = (list, value) => list.find((x) => x.value === value)?.label ?? value;

const SECTIONS = 2;
const section = (n, title, why) =>
  ask.title(`${ink(PALETTE.spring)(`${n}/${SECTIONS}`)}  ${title}`, why);

const chooseByFlag = (flags, id, options) => {
  const given = flags[id];
  if (given == null) return null;
  if (!options.some((o) => o.value === given)) {
    throw new Error(`Unknown --${id} ${given}. One of: ${options.map((o) => o.value).join(", ")}`);
  }
  return given;
};

/**
 * Run the interview.
 *
 * `flags` answers anything it can, so a headless run asks nothing at all. A flag for a
 * derived value is an override rather than an answer: passing `--model tdsp` means "I know
 * what you would have picked, and I want this instead".
 */
export async function run({ flags, defaultName, root }) {
  const interactive = ask.isInteractive() && !flags.yes;
  const detected = root ? await detect(root).catch(() => null) : null;

  // ---- 1 · what the project is -------------------------------------------------------
  section(1, "What this is",
    "Nothing is created until the end — project-structure.md puts the charter before the folders.");

  const answers = { name: flags.name ?? defaultName };
  const situation = {};

  if (interactive) {
    answers.name = await ask.text("Project name", { fallback: answers.name, brief: BRIEFS.name });
  }

  for (const q of QUESTIONS) {
    situation[q.id] = chooseByFlag(flags, q.flag, q.options)
      ?? (interactive ? await ask.choose(q.ask, q.options, { brief: q.brief }) : q.options[0].value);
  }

  // The charter questions come after the situation because the situation decides which of
  // them are worth asking: who else has to agree is a hollow question for one person.
  if (interactive) {
    for (const q of CHARTER) {
      if (q.when(situation)) answers[q.id] = await ask.text(q.ask, { hint: q.hint, brief: q.brief });
    }
  }

  // ---- 2 · what the directory says ---------------------------------------------------
  const derived = derive(situation, detected);

  // The header is drawn only when there is something under it. Both questions here are
  // answerable from the directory or from a flag, so on a project that already declares its
  // language and its libraries this section has nothing to ask — and a "2/2" over an empty
  // stretch of screen is worse than no numbering at all, which is what "1/2" alone was.
  const known = (id, options, detectedValue) => chooseByFlag(flags, id, options) ?? detectedValue;
  if (interactive && (known("language", LANGUAGES, detected?.language?.value) == null
    || known("stack", STACKS, detected?.stack?.value) == null)) {
    section(2, "How you work", "Asked only where the directory could not answer it.");
  }

  answers.language = chooseByFlag(flags, "language", LANGUAGES)
    ?? detected?.language?.value
    ?? (interactive ? await ask.choose("Primary language", LANGUAGES, { brief: BRIEFS.language }) : "python");
    // Asked by role rather than by library: nobody sits down needing scikit-learn, they sit
  // down doing analysis or building a pipeline. Detection still wins when the project has
  // already declared what it uses.
  answers.stack = chooseByFlag(flags, "stack", STACKS)
    ?? detected?.stack?.value
    ?? (interactive ? await ask.choose("What kind of work is this?", STACKS, { brief: BRIEFS.stack }) : "minimal");

  for (const key of OVERRIDABLE) {
    answers[key] = chooseByFlag(flags, key, OPTIONS[key]) ?? derived[key].value;
  }
  answers.versionNotebooks = derived.versionNotebooks.value;

  return { ...answers, situation, derived, detected };
}

/**
 * `key` marks a row the user may overrule. Rows without one are consequences rather than
 * choices — the baseline follows from what the work replaces, the scaffolding scope from
 * what is already in the directory — and numbering them implied an offer that the override
 * menu did not honour.
 */
const row = (label, value, why, key = null) => ({ label, value, why, key });

function detectedRows(detected) {
  if (!detected) return [];
  const rows = [];
  if (detected.language) rows.push(row("Language", detected.language.value, detected.language.why));
  if (detected.stack) rows.push(row("Modelling", detected.stack.value, detected.stack.why));
  const r = detected.repository;
  if (r?.isGit) {
    rows.push(row("Repository", r.established ? `existing, ${r.fileCount} files` : "git, nothing much in it",
      r.hasClaudeMd ? "already has a CLAUDE.md" : "no CLAUDE.md yet"));
  }
  if (detected.tooling?.length) {
    rows.push(row("Tooling", detected.tooling.map((t) => t.label).join(", "),
      detected.tooling.map((t) => t.why).join("; ")));
  }
  return rows;
}

export function derivedRows(answers) {
  const d = answers.derived;
  return [
    row("Process model", labelOf(MODELS, answers.model), d.model.why, "model"),
    row("Coordination", labelOf(FRAMEWORKS, answers.framework), d.framework.why, "framework"),
    row("Layout", labelOf(TEMPLATES, answers.template), d.template.why, "template"),
    row("Delivers", labelOf(TARGETS, answers.target), d.target.why, "target"),
    row("Baseline", d.baseline.value, d.baseline.why),
    row("Scaffolding", d.scope.value === "additive" ? "only what is missing" : "the whole layout", d.scope.why),
  ];
}

function show(answers, root) {
  const det = detectedRows(answers.detected);
  if (det.length) {
    ask.title("What I found here");
    const w = Math.max(...det.map((r) => r.label.length));
    for (const r of det) {
      ask.say(`  ${dim(r.label.padEnd(w))}  ${bold(r.value)}  ${dim(truncate(r.why, canvasWidth() - w - 6 - r.value.length))}`);
    }
  }

  ask.title("Decisions I made for you");
  // Said outright, because the first version of this screen read as an announcement and a
  // reader came away thinking the tool never asked about methodology at all. It did decide
  // it — that is the point of a configurator — but a decision taken on your behalf has to
  // arrive labelled as one, or it is indistinguishable from a decision taken behind your back.
  ask.note("  Nothing was asked about method or layout; these follow from your answers.");
  ask.note("  Numbered rows are yours to change before anything is written.");
  ask.say("");

  const rows = derivedRows(answers);
  const w = Math.max(...rows.map((r) => r.label.length));
  // The reasoning is wrapped rather than left to the terminal, which would break it at the
  // physical edge and restart it at column zero — under the row number, where it reads as a
  // new row rather than as the second line of this one.
  const indent = `      ${" ".repeat(w)}  `;
  let n = 0;
  for (const r of rows) {
    const marker = r.key ? ink(PALETTE.spring)(String(++n).padStart(2)) : dim(` ${sym("bullet")}`);
    ask.say(`  ${marker}  ${dim(r.label.padEnd(w))}  ${bold(r.value)}`);
    for (const l of wrap(r.why, canvasWidth() - indent.length)) ask.say(`${indent}${dim(l)}`);
  }

  const docs = answers.derived.documents;
  if (docs.length) {
    ask.say("");
    ask.note(`  Documents your situation asks for: ${docs.map((d) => d.type).join(", ")}`);
    for (const d of docs) ask.under(`${d.type} — ${d.why}`);
  }

  const w2 = answers.derived.watchOut;
  if (w2) {
    ask.say("");
    ask.warn(`Where this usually goes wrong: ${w2.value}`);
    // Only the first line hangs off the branch marker; a marker repeated down the left of a
    // wrapped sentence reads as three separate notes rather than as one.
    const hang = " ".repeat(3 + sym("branch").length);
    const [head, ...rest] = wrap(w2.why, canvasWidth() - hang.length);
    if (head) ask.under(head);
    for (const l of rest) ask.say(`${hang}${dim(l)}`);
  }

  const unanswered = CHARTER.filter((q) => q.when(answers.situation) && !answers[q.id]?.trim()).length;
  if (unanswered) {
    ask.say("");
    ask.warn(`${unanswered} charter question${unanswered > 1 ? "s" : ""} left unanswered — TODO in Docs/Project/Charter.md.`);
  }
}

/**
 * Show the reasoning, then let it be overruled.
 *
 * A derivation you cannot argue with is just a decision taken behind your back. Declining
 * the summary opens the numbered rows rather than aborting, because "no" here almost always
 * means "one of these is wrong", not "forget the whole thing".
 */
export async function review(answers, root) {
  if (!ask.isInteractive()) return true;

  // Three explicit outcomes rather than a yes/no. Making "no" mean "open the override menu"
  // left someone who simply did not want this with no way to say so, and an exhausted script
  // looping forever — the same defect from two directions.
  for (;;) {
    show(answers, root);
    ask.say("");
    const next = await ask.choose(`Create this in ${root}?`, [
      { value: "create", label: "Yes, create it" },
      { value: "change", label: "Change one of these first", hint: "the numbered rows above" },
      { value: "cancel", label: "No — write nothing", hint: "leaves the directory untouched" },
    ]);
    if (next === "create") return true;
    if (next === "cancel") return false;

    // Driven off the rows themselves rather than off OVERRIDABLE's ordering, which only
    // worked while the changeable rows happened to be the first four.
    const changeable = derivedRows(answers).filter((r) => r.key);
    const pick = await ask.choose("Change which one?",
      changeable.map((r) => ({ value: r.key, label: r.label, hint: `now: ${r.value}` })));

    answers[pick] = await ask.choose(changeable.find((r) => r.key === pick).label, OPTIONS[pick]);
    // An overridden value is the user's, so the derivation's reasoning no longer applies.
    answers.derived[pick] = { value: answers[pick], why: "you chose this", cite: null };
  }
}
