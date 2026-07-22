/**
 * The judging brief `dspm deep` hands to an agent, and how it is built.
 *
 * `check` can tell a charter apart from a stub — a TODO is a TODO, mechanically — but it
 * cannot tell "reduce manual triage time by 30% within a quarter" apart from "improve
 * retention", and it must not pretend it can. Judging whether a stated success criterion is
 * measurable, or whether a hypothesis could be observed to come out false, is a language
 * task, not a regex — practices.md itself warns "teams routinely place themselves higher
 * than they belong", and a green `check` that never reads the words would be doing exactly
 * that. dspm stays zero-dependency on purpose (see the repository CLAUDE.md): no API, no
 * key, no network call from inside this tool. So it cannot do the judging itself. What it
 * can do is *prepare* the judgement — pair the project's own words with the guides' own
 * rubric for what those words should look like, cited so whoever judges can go read the
 * argument behind the rule instead of taking dspm's word for it.
 *
 * This module is pure: every function takes markdown already read from disk and returns
 * data, no filesystem access. The fs work — finding Charter.md, scanning Docs/Model for
 * experiment designs, loading the guides — lives in commands/deep.js, the same split
 * search.js keeps between reading a guide's text and searching it.
 */

import { sections } from "./search.js";

const TODO = /^TODO\b/;

/** Answered means present *and* not still the placeholder `doc`/`init` left behind. */
const isAnswered = (text) => Boolean(text) && !TODO.test(text.trim());

/** The section whose heading contains `needle`, case-insensitively — good enough here
 *  because within one document (a guide or a project's own charter) headings don't collide. */
function findSection(md, docId, needle) {
  const wanted = needle.toLowerCase();
  return sections(md, docId).find((s) => s.heading.toLowerCase().includes(wanted)) ?? null;
}

/** The paragraph before the first blank line — the part of a section that states the rule,
 *  before it moves on to a list of examples or a second thought. */
function firstParagraph(text) {
  return (text ?? "").split(/\n\s*\n/)[0]?.replace(/\s+/g, " ").trim() || null;
}

/**
 * The value half of one bulleted line, keyed by its leading label — "- **The experiment.**
 * …" or "- **Business:** …" once markdown syntax is stripped. Wrapped continuation lines
 * (indented, no leading "- ") are folded back in, the same rule search.js's phaseBrief() uses
 * for phases.md's own wrapped bullets, and extraction stops at the next bullet or the next
 * blank line, whichever comes first. The label itself is dropped from the returned value —
 * the caller already knows what it asked for.
 */
function bulletValue(text, label) {
  const lines = (text ?? "").split("\n");
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const starts = new RegExp(`^-\\s+${escaped}\\s*`);
  let collected = null;
  for (const line of lines) {
    const m = starts.exec(line);
    if (m) { collected = [line.slice(m[0].length)]; continue; }
    if (collected == null) continue;
    if (/^-\s+/.test(line) || !line.trim()) break;
    collected.push(line.trim());
  }
  return collected ? collected.join(" ").replace(/\s+/g, " ").trim() || null : null;
}

/**
 * The rubric for a measurable success criterion, extracted from practices.md rather than
 * invented. Its own contrast pair — a KPI against a sentence that only sounds like one — is
 * the litmus test, so it has to survive extraction intact rather than being paraphrased.
 */
export function successRubric(practicesMd) {
  const cite = "practices.md#decide-what-success-means-before-you-model";
  const sec = findSection(practicesMd, "practices", "decide what success means");
  if (!sec) throw new Error(`practices.md has no "decide what success means" section — ${cite} would not resolve`);
  const text = firstParagraph(sec.text);
  if (!text) throw new Error(`${cite} resolved but its opening paragraph is empty`);
  return { cite, text };
}

/**
 * The rubric for an experiment design, extracted from project-structure.md's own list of
 * what "the experiment" documentation must contain.
 */
export function experimentRubric(projectStructureMd) {
  const cite = "project-structure.md#documentation";
  const sec = findSection(projectStructureMd, "project-structure", "documentation");
  if (!sec) throw new Error(`project-structure.md has no Documentation section — ${cite} would not resolve`);
  const text = bulletValue(sec.text, "The experiment.");
  if (!text) throw new Error(`project-structure.md's Documentation section no longer names "The experiment" — ${cite}'s text would not extract`);
  return { cite, text };
}

const SUCCESS_JUDGE = "Is this a number you could check on a calendar, or a direction with no "
  + "way to know whether it was reached? Judge the charter's actual words, not whether the "
  + "section is merely non-empty — that part `dspm check` already does.";
const SUCCESS_FAILING_EXAMPLE = "The rubric's own failing shape: \"improve retention\" names a "
  + "direction with no way to check it, the same shape as any charter answer that reads like a "
  + "goal rather than a measurement.";

/** The success-criterion judging item, built from the charter — or from its absence. */
export function successItem(charterMd, rubric) {
  // `charterMd == null` is "no file" (dspm init never ran here); an empty string is a real,
  // present-but-blank file. sections("") is safe and simply finds nothing, so the two only
  // need to be told apart for the `exists` flag an agent would otherwise misread.
  const present = charterMd != null;
  const valueSec = present ? findSection(charterMd, "charter", "value, and how it is measured") : null;
  const criteriaSec = present ? findSection(charterMd, "charter", "success criteria") : null;

  const field = (label, text) => ({ label, text: text ?? null, present: isAnswered(text) });
  const fields = {
    value: field("Value, and how it is measured", valueSec && firstParagraph(valueSec.text)),
    business: field("Success criteria — Business", criteriaSec && bulletValue(criteriaSec.text, "Business:")),
    technical: field("Success criteria — Technical", criteriaSec && bulletValue(criteriaSec.text, "Technical:")),
    kill_criterion: field("Success criteria — Kill criterion", criteriaSec && bulletValue(criteriaSec.text, "Kill criterion:")),
  };

  return {
    id: "success-criterion",
    subject: "How the project defines and measures success",
    source: { file: "Docs/Project/Charter.md", exists: present },
    fields,
    complete: Object.values(fields).every((f) => f.present),
    criterion: rubric,
    judge: SUCCESS_JUDGE,
    failing_example: SUCCESS_FAILING_EXAMPLE,
  };
}

const EXPERIMENT_JUDGE = "Check the hypothesis, the assumptions, the target variable, the "
  + "control/test split, the validation set and the experimentation window against the "
  + "rubric's list, then ask the one question a checklist cannot answer: could this "
  + "hypothesis be observed to come out false, or is it worded so that any result confirms it?";
const EXPERIMENT_FAILING_EXAMPLE = "A hypothesis such as \"the model will help\" cannot come out "
  + "false whatever the data shows, and a design missing the control/test split cannot be "
  + "evaluated even when the hypothesis itself is fine.";

/** One experiment-design judging item, read from `experimentMd`'s "Before the run" section. */
export function experimentItem(relPath, experimentMd, rubric) {
  const sec = findSection(experimentMd, "experiment", "before the run");
  const get = (label) => (sec ? bulletValue(sec.text, label) : null);

  const field = (label, text) => ({ label, text: text ?? null, present: isAnswered(text) });
  const fields = {
    hypothesis: field("Testable hypothesis", get("Testable hypothesis:")),
    assumptions: field("Assumptions", get("Assumptions:")),
    target_variable: field("Target variable", get("Target variable:")),
    control_test_split: field("Control and test split", get("Control and test split:")),
    validation_set: field("Validation set", get("Validation set:")),
    experimentation_window: field("Experimentation window", get("Experimentation window:")),
  };

  return {
    id: `experiment:${relPath}`,
    subject: `Experiment design — ${relPath}`,
    source: { file: relPath, exists: true },
    fields,
    complete: Object.values(fields).every((f) => f.present),
    criterion: rubric,
    judge: EXPERIMENT_JUDGE,
    failing_example: EXPERIMENT_FAILING_EXAMPLE,
  };
}

const DISCLAIMER = "dspm cannot judge these; it can only prepare them. Evaluate each item "
  + "against its cited criterion and report what you find — that is the point of this command.";

/**
 * Assemble the whole brief. `guides` is the map loadGuides() returns; `experiments` is
 * `[{ path, text }]`, one entry per experiment*.md found in Docs/Model — empty when there is
 * none yet, which is a normal state for a project that has not run an experiment.
 */
export function buildBrief({ projectName, guides, charterMd, experiments = [] }) {
  const sRubric = successRubric(guides["practices.md"]);
  const eRubric = experimentRubric(guides["project-structure.md"]);

  const items = [
    successItem(charterMd, sRubric),
    ...experiments.map((e) => experimentItem(e.path, e.text, eRubric)),
  ];

  return {
    version: 1,
    generated: new Date().toISOString(),
    project: projectName ?? null,
    disclaimer: DISCLAIMER,
    items,
  };
}
