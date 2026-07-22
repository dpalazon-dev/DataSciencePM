/**
 * Run with `node --test tools/dspm/test/deep.test.mjs` — not the whole suite; other agents
 * have work in flight elsewhere in tools/dspm.
 *
 * `dspm deep` prepares a judgement it cannot make itself, so these tests cover the properties
 * that promise depends on: the brief carries the project's *actual* words rather than a
 * paraphrase of them, the guide text it pairs them with is extracted rather than invented and
 * its citations resolve, `--json` is valid JSON, and a charter with nothing usable in it yet —
 * missing, empty, or freshly scaffolded with TODOs — degrades to "nothing recorded" instead
 * of a crash.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import * as ask from "../src/ask.js";
import * as search from "../src/search.js";
import { buildBrief, successRubric, experimentRubric, successItem, experimentItem } from "../src/deep.js";
import init from "../src/commands/init.js";
import doc from "../src/commands/doc.js";
import deep from "../src/commands/deep.js";

const REPO = path.resolve(import.meta.dirname, "../../..");
const KNOWLEDGE = path.join(REPO, "knowledge");
const guide = (n) => readFile(path.join(KNOWLEDGE, n), "utf8");

const sandbox = async () => mkdtemp(path.join(tmpdir(), "dspm-deep-test-"));

/** A fresh, initialised project — charter written with every question left as a TODO, since
 *  the driver answers nothing. This is the ordinary state of a project the day it is created. */
async function freshProject() {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "Churn model", model: "crisp-dm", framework: "none" });
  } finally { restore(); }
  return root;
}

/** Runs `dspm deep` with stdout/stderr captured, the way the rest of this suite does. */
async function runDeep(root, flags = {}) {
  const wrote = { out: [], err: [] };
  const realOut = process.stdout.write.bind(process.stdout);
  const realErr = process.stderr.write.bind(process.stderr);
  process.stdout.write = (s) => { wrote.out.push(s); return true; };
  process.stderr.write = (s) => { wrote.err.push(s); return true; };
  let code;
  try {
    code = await deep(root, flags);
  } finally {
    process.stdout.write = realOut;
    process.stderr.write = realErr;
  }
  return { code, out: wrote.out.join(""), err: wrote.err.join("") };
}

// ---------------------------------------------------------------------------
// The rubric is extracted from the guides, not invented, and its citations resolve.
// ---------------------------------------------------------------------------

test("the success rubric is practices.md's own words, and its citation resolves", async () => {
  const practicesMd = await guide("practices.md");
  const rubric = successRubric(practicesMd);

  assert.match(rubric.text, /Time savings per user and session.*is a KPI/);
  assert.match(rubric.text, /improve retention.*is not/);
  assert.equal(rubric.cite, "practices.md#decide-what-success-means-before-you-model");

  // The exact contract check.js and docs.js already lean on: a citation this tool hands to an
  // agent must resolve through the same `read()` `dspm read` uses, or it is a dead pointer.
  assert.doesNotThrow(() => search.read({ "practices.md": practicesMd }, rubric.cite));
});

test("the experiment rubric is project-structure.md's own checklist, and its citation resolves", async () => {
  const psMd = await guide("project-structure.md");
  const rubric = experimentRubric(psMd);

  for (const term of ["testable hypothesis", "target variable", "control/test split", "validation set", "experimentation window"]) {
    assert.ok(rubric.text.toLowerCase().includes(term), `rubric text should mention "${term}"`);
  }
  assert.equal(rubric.cite, "project-structure.md#documentation");
  assert.doesNotThrow(() => search.read({ "project-structure.md": psMd }, rubric.cite));
});

// ---------------------------------------------------------------------------
// The brief carries the project's own text, not a paraphrase of it.
// ---------------------------------------------------------------------------

test("a filled-in charter answer reaches the brief verbatim, and a TODO is flagged as unanswered", () => {
  const rubric = { cite: "practices.md#decide-what-success-means-before-you-model", text: "rubric text" };
  const charterMd = `# Project charter — X

## Value, and how it is measured

Cut manual triage time from 20 minutes to 5 minutes per ticket, measured over a month.

Must be a measurable criterion agreed before modelling starts.

## Success criteria

- **Business:** Cut manual triage time from 20 minutes to 5 minutes per ticket.
- **Technical:** **TODO** — what success looks like in modelling terms.
- **Kill criterion:** **TODO** — what result would make you stop.
`;

  const item = successItem(charterMd, rubric);
  assert.equal(item.fields.value.text,
    "Cut manual triage time from 20 minutes to 5 minutes per ticket, measured over a month.");
  assert.equal(item.fields.value.present, true);
  assert.equal(item.fields.business.present, true);
  assert.equal(item.fields.technical.present, false, "a TODO placeholder must not read as answered");
  assert.equal(item.fields.kill_criterion.present, false);
  assert.equal(item.complete, false, "one unanswered field makes the whole item incomplete");
  assert.equal(item.criterion, rubric, "the criterion travels with the item unchanged");
});

test("an experiment doc's hypothesis reaches the brief verbatim, and TODO fields are flagged", () => {
  const rubric = { cite: "project-structure.md#documentation", text: "rubric text" };
  const experimentMd = `# Experiment — churn-v2

## Before the run

- **Testable hypothesis:** Adding tenure as a feature improves recall by 5pp over the
  logistic-regression baseline.
- **Assumptions:** **TODO** — what has to hold for the result to mean anything.
- **Target variable:** Churned within 30 days (binary).
- **Control and test split:** **TODO** — how the population is divided, and why that is fair.
- **Validation set:** **TODO** — held back, and untouched until the end.
- **Experimentation window:** Four weeks, matching the billing cycle.
`;

  const item = experimentItem("Docs/Model/experiment-churn-v2.md", experimentMd, rubric);
  assert.equal(item.fields.hypothesis.text,
    "Adding tenure as a feature improves recall by 5pp over the logistic-regression baseline.");
  assert.equal(item.fields.hypothesis.present, true);
  assert.equal(item.fields.assumptions.present, false);
  assert.equal(item.fields.target_variable.text, "Churned within 30 days (binary).");
  assert.equal(item.fields.experimentation_window.text, "Four weeks, matching the billing cycle.");
  assert.equal(item.complete, false);
  assert.equal(item.source.file, "Docs/Model/experiment-churn-v2.md");
});

// ---------------------------------------------------------------------------
// Degrades sensibly when there is nothing usable to read yet.
// ---------------------------------------------------------------------------

test("no charter file at all does not throw, and is told apart from an empty one", () => {
  const rubric = { cite: "practices.md#x", text: "t" };
  const item = successItem(null, rubric);
  assert.equal(item.source.exists, false, "null means dspm init never ran here");
  for (const f of Object.values(item.fields)) {
    assert.equal(f.text, null);
    assert.equal(f.present, false);
  }
  assert.equal(item.complete, false);
});

test("an empty charter file does not throw, and is told apart from a missing one", () => {
  const rubric = { cite: "practices.md#x", text: "t" };
  const item = successItem("", rubric);
  assert.equal(item.source.exists, true, "the file is there — it just has nothing in it");
  for (const f of Object.values(item.fields)) assert.equal(f.present, false);
});

test("a freshly-scaffolded, all-TODO charter degrades to 'nothing recorded' rather than crashing", async () => {
  const practicesMd = await guide("practices.md");
  const psMd = await guide("project-structure.md");
  const root = await freshProject();
  try {
    const charterMd = await readFile(path.join(root, "Docs/Project/Charter.md"), "utf8");
    const brief = buildBrief({
      projectName: "Churn model",
      guides: { "practices.md": practicesMd, "project-structure.md": psMd },
      charterMd,
      experiments: [],
    });

    assert.equal(brief.items.length, 1, "no experiment docs yet, so only the charter item");
    const [charterItem] = brief.items;
    assert.equal(charterItem.source.exists, true, "the file exists — it is just unanswered");
    assert.equal(charterItem.complete, false);
    assert.ok(charterItem.fields.value.text.startsWith("TODO"),
      "the placeholder is still the project's actual text, not hidden behind a null");
  } finally { await rm(root, { recursive: true, force: true }); }
});

// ---------------------------------------------------------------------------
// The CLI command: --json is parseable, and the whole thing degrades sensibly end to end.
// ---------------------------------------------------------------------------

test("dspm deep --json on a fresh project is valid, parseable JSON with one incomplete item", async () => {
  const root = await freshProject();
  try {
    const result = await runDeep(root, { json: true });
    assert.equal(result.code, 0, "deep is advisory — it never fails a build");
    assert.equal(result.err, "", "status has nothing to add beyond the data itself");

    const brief = JSON.parse(result.out);
    assert.equal(brief.items.length, 1);
    assert.equal(brief.items[0].id, "success-criterion");
    assert.equal(brief.items[0].complete, false);
    assert.match(brief.disclaimer, /cannot judge/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("dspm deep picks up an experiment design once one is started, with its own text intact", async () => {
  const root = await freshProject();
  try {
    await doc("experiment", "churn-v2", root, {});
    const file = path.join(root, "Docs/Model/experiment-churn-v2.md");
    const original = await readFile(file, "utf8");
    // Only the hypothesis line is filled in; everything else in "Before the run" stays TODO.
    const edited = original.replace(
      /- \*\*Testable hypothesis:\*\*[^\n]*/,
      "- **Testable hypothesis:** Adding tenure as a feature improves recall by 5pp over baseline",
    );
    assert.notEqual(edited, original, "the fixture must actually have changed the hypothesis line");
    await writeFile(file, edited, "utf8");

    const result = await runDeep(root, { json: true });
    const brief = JSON.parse(result.out);

    assert.equal(brief.items.length, 2, "the charter item plus the one experiment design");
    const experiment = brief.items.find((i) => i.id.startsWith("experiment:"));
    assert.ok(experiment, "the experiment design should produce its own judging item");
    assert.equal(experiment.source.file, "Docs/Model/experiment-churn-v2.md");
    assert.equal(experiment.fields.hypothesis.present, true);
    assert.match(experiment.fields.hypothesis.text, /Adding tenure as a feature improves recall/);
    assert.equal(experiment.fields.assumptions.present, false, "everything else is still TODO");
    assert.equal(experiment.criterion.cite, "project-structure.md#documentation");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("dspm deep on a project with no charter and no dspm state at all still exits cleanly", async () => {
  const root = await sandbox();
  try {
    await mkdir(root, { recursive: true });   // a bare directory: no init, no Docs/, nothing
    const result = await runDeep(root, { json: true });
    assert.equal(result.code, 0);
    const brief = JSON.parse(result.out);
    assert.equal(brief.items.length, 1);
    assert.equal(brief.items[0].source.exists, false);
    assert.equal(brief.items[0].complete, false);
    assert.equal(brief.project, null, "no project.md to name it from, and that must not throw either");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("the text rendering says plainly that this asks a question rather than answering one", async () => {
  const root = await freshProject();
  try {
    const result = await runDeep(root, {});
    assert.match(result.out, /does not answer one/);
    assert.match(result.out, /practices\.md#decide-what-success-means-before-you-model/);
  } finally { await rm(root, { recursive: true, force: true }); }
});
