/**
 * What `dspm init` asks, and why each question is allowed to exist.
 *
 * One rule decides the question set: **a question must either fill a section of the charter
 * or change a file that gets written.** Anything else is making the user work to produce
 * something nobody reads. That rule removed as much as it added.
 *
 * The technology options are not invented here either. project-structure.md names the
 * tooling the layout has to accommodate — "Python, R and SQL for analysis; scikit-learn,
 * TensorFlow or PyTorch for modelling; ... Docker for the runtime" — and the roadmap section
 * gives the deliverable ladder that "where does this end up" is drawn from. Same discipline
 * as the folder tree: the guide decides, this file transcribes.
 */

import * as ask from "./ask.js";
import { MODELS, FRAMEWORKS } from "./guides.js";
import { TEMPLATES } from "./templates.js";
import { accent, bold, dim, sym } from "./ui.js";

/** project-structure.md: "Python, R and SQL for analysis". */
export const LANGUAGES = [
  { value: "python", label: "Python", hint: "the usual choice; writes requirements.txt" },
  { value: "r", label: "R", hint: "statistics-led work, or an existing R team" },
  { value: "python-r", label: "Python and R", hint: "both, sharing one pipeline" },
  { value: "sql-bi", label: "SQL and BI tools", hint: "analytics and reporting, no model yet" },
];

/** project-structure.md: "scikit-learn, TensorFlow or PyTorch for modelling". */
export const STACKS = [
  { value: "sklearn", label: "scikit-learn", hint: "classical ML — start here unless you need otherwise" },
  { value: "pytorch", label: "PyTorch", hint: "deep learning" },
  { value: "tensorflow", label: "TensorFlow", hint: "deep learning" },
  { value: "undecided", label: "Not decided yet", hint: "keeps the dependency file minimal" },
];

/**
 * Drawn from the deliverable ladder in project-structure.md — proof of concept, often just
 * a notebook, through to a productised MVP. What it selects is real: whether a Dockerfile
 * is scaffolded, and how much the guides' monitoring advice applies to this project.
 */
export const TARGETS = [
  { value: "report", label: "A notebook or a report", hint: "proof of concept; nothing served" },
  { value: "batch", label: "A batch pipeline", hint: "scheduled scoring into a table or file" },
  { value: "service", label: "An API service", hint: "online inference behind an interface" },
  { value: "dashboard", label: "A dashboard", hint: "the visualisation is the deliverable" },
];

const SECTIONS = 3;
const section = (n, title, why) => {
  ask.title(`${accent(`${n}/${SECTIONS}`)}  ${title}`);
  if (why) ask.note(`  ${why}`);
};

/**
 * The charter questions. Each one is a section of Docs/Project/Charter.md, and each may be
 * skipped with enter — the charter then says TODO there, which is the honest state for a
 * question nobody has answered and is visible in a way a silent blank is not.
 */
const CHARTER = [
  { id: "request", ask: "What has the business asked for?",
    hint: "Their words, not yours. Often a solution rather than a problem." },
  { id: "need", ask: "What does it actually need?",
    hint: "If that is genuinely the same thing, say so — it usually is not." },
  { id: "stakeholders", ask: "Who has to agree this worked?",
    hint: "Everyone affected, not just whoever asked. An ignored one can stop the project." },
  { id: "value", ask: "How will you know it worked?",
    hint: "A number you could check in three months. 'Hours saved per analyst per week', not 'better insight'." },
];

/** Run the interview. `flags` answers anything it can, so a non-TTY run asks nothing. */
export async function run({ flags, defaultName }) {
  const interactive = ask.isInteractive() && !flags.yes;
  const answers = { name: flags.name ?? defaultName };

  section(1, "What the project is",
    "Nothing is created until these are done — project-structure.md puts the charter first.");
  if (interactive) {
    answers.name = await ask.text("Project name", { fallback: answers.name });
    ask.note(`  ${sym("branch")} enter skips a question and leaves it as a TODO in the charter`);
    for (const q of CHARTER) answers[q.id] = await ask.text(q.ask, { hint: q.hint });
  }

  section(2, "How the work runs",
    "Sets the phase list, the router block, and which project layout gets scaffolded.");
  answers.model = flags.model ?? await ask.choose("Process model", MODELS);
  answers.framework = flags.framework ?? await ask.choose("Coordination framework", FRAMEWORKS);
  // project-structure.md: framework artefacts are "kept out of the repository", and the
  // process model has no folder opinion either — so the template is asked here as its own
  // decision, independent of both, rather than inferred from one of them.
  answers.template = flags.template ?? await ask.choose("Project layout", TEMPLATES);

  section(3, "What you build it with",
    "Decides the dependency file, the .gitignore, and whether a Dockerfile is scaffolded.");
  answers.language = flags.language ?? await ask.choose("Primary language", LANGUAGES);
  answers.stack = usesPython(answers.language)
    ? (flags.stack ?? await ask.choose("Modelling stack", STACKS))
    : "undecided";
  answers.target = flags.target ?? await ask.choose("Where does this end up?", TARGETS);
  // project-structure.md: "Keep notebooks in their own folder and decide early whether they
  // are versioned." Asked because the guide says to decide it, and it changes .gitignore.
  answers.versionNotebooks = interactive
    ? await ask.confirm("Commit notebooks to git?", { fallback: true })
    : true;

  return answers;
}

export const usesPython = (language) => language === "python" || language === "python-r";

const labelOf = (list, value) => list.find((x) => x.value === value)?.label ?? value;

/**
 * Everything that was decided, before anything is written.
 *
 * The guide's own instruction is to settle what the project is before scaffolding it, so
 * the last thing the interview does is show the answers back and ask. It is also the cheap
 * moment to notice a mistyped name — afterwards it is in the charter, project.md and
 * CLAUDE.md.
 */
export async function review(answers, root) {
  if (!ask.isInteractive()) return true;

  const rows = [
    ["Project", answers.name],
    ["Process model", labelOf(MODELS, answers.model)],
    ["Framework", labelOf(FRAMEWORKS, answers.framework)],
    ["Layout", labelOf(TEMPLATES, answers.template)],
    ["Language", labelOf(LANGUAGES, answers.language)],
    ...(usesPython(answers.language) ? [["Modelling", labelOf(STACKS, answers.stack)]] : []),
    ["Delivers", labelOf(TARGETS, answers.target)],
    ["Notebooks", answers.versionNotebooks ? "committed" : "git-ignored"],
  ];
  const width = Math.max(...rows.map(([k]) => k.length));

  ask.title("Ready to write");
  for (const [k, v] of rows) ask.say(`  ${dim(k.padEnd(width))}  ${bold(v)}`);

  const unanswered = CHARTER.filter((q) => !answers[q.id]?.trim()).length;
  if (unanswered) {
    ask.warn(`${unanswered} charter question${unanswered > 1 ? "s" : ""} left unanswered.`);
    ask.under("They will be TODO in Docs/Project/Charter.md.");
  }
  ask.say("");
  return ask.confirm(`Create this in ${root}?`, { fallback: true });
}
