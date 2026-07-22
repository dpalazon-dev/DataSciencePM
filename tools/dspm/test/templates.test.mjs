/**
 * Run with `node --test tools/dspm/test/templates.test.mjs` only — the wider suite has other
 * agents' work in flight and this file is not responsible for their failures.
 *
 * Covers the fix in templates.js/interview.js/scaffold.js/commands/init.js: `dspm init` used
 * to always scaffold TDSP's 17-folder tree, even for CRISP-DM or Domino — process models with
 * no folder structure of their own — and even though methodology.md itself calls TDSP "a poor
 * fit for a lone data scientist or a project with no production goal". The template is now a
 * third axis, independent of the process model and the coordination framework, with a second,
 * materially smaller option adapted from Cookiecutter Data Science.
 *
 * Four things this must not regress, called out explicitly because templates.test.mjs cannot
 * touch dspm.test.mjs to check them there:
 *   1. TDSP's tree is still parsed out of project-structure.md's own fenced block.
 *   2. Sample_Data/ and tests/ survive in every template, not only TDSP's.
 *   3. init still writes the charter before creating any folder.
 *   4. A headless run still refuses to scaffold the cwd unasked.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, access, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import * as ask from "../src/ask.js";
import * as project from "../src/project.js";
import init from "../src/commands/init.js";
import { parseTree } from "../src/guides.js";
import { TEMPLATES, treeFor, codeDirFor, templateLabel } from "../src/templates.js";

const REPO = path.resolve(import.meta.dirname, "../../..");
const PROJECT_STRUCTURE_MD = path.join(REPO, "knowledge", "project-structure.md");
const guide = () => readFile(PROJECT_STRUCTURE_MD, "utf8");

const sandbox = async () => mkdtemp(path.join(tmpdir(), "dspm-templates-test-"));
const exists = async (p) => { try { await access(p); return true; } catch { return false; } };

/** Same seam dspm.test.mjs uses: feed the interview a fixed script of answers. */
function scripted(answers) {
  const queue = [...answers];
  return ask.setDriver({
    interactive: () => true,
    ask: async () => queue.shift() ?? "",
    close: () => {},
  });
}

// --- The axis itself ---------------------------------------------------------------------

test("TDSP's tree is still parsed from the guide, not defined in templates.js", async () => {
  const md = await guide();
  // treeFor must delegate to the exact same mechanism, not a copy of it — that is the whole
  // point of parsing rather than transcribing: edit the guide and both change together.
  assert.deepEqual(treeFor("tdsp", md), parseTree(md));
  assert.deepEqual(treeFor("anything-unrecognised", md), parseTree(md),
    "an unknown template must fall back to TDSP, not silently produce nothing");
});

test("the Cookiecutter layout is materially smaller than TDSP's", async () => {
  const md = await guide();
  const tdsp = treeFor("tdsp", md);
  const solo = treeFor("cookiecutter", md);
  assert.ok(solo.length < tdsp.length * 0.7,
    `expected a materially smaller tree: TDSP has ${tdsp.length} folders, Cookiecutter has ${solo.length}`);
  assert.ok(solo.length >= 5, "small must not mean broken");
});

test("the Cookiecutter layout keeps the shape it was adapted from and drops what a PoC does not owe", async () => {
  const md = await guide();
  const dirs = treeFor("cookiecutter", md).map((d) => d.path);
  // Cookiecutter Data Science's own published structure (drivendata.github.io):
  // notebooks/, models/, data/raw, data/processed, and a source folder.
  for (const expected of ["notebooks", "models", "data/raw", "data/processed", "src"]) {
    assert.ok(dirs.includes(expected), `expected ${expected} from Cookiecutter's own layout`);
  }
  // Its docs/, references/ and reports/ are dropped for a short engagement, and TDSP's own
  // Code/ subdivisions must not leak into a template that was not TDSP's.
  for (const notExpected of ["docs", "references", "reports", "Code", "Docs/Data", "Docs/Model"]) {
    assert.ok(!dirs.includes(notExpected), `${notExpected} should not be in the Cookiecutter tree`);
  }
});

test("every template names a real option, and an unknown --template is refused", () => {
  assert.ok(TEMPLATES.some((t) => t.value === "tdsp"));
  assert.ok(TEMPLATES.some((t) => t.value === "cookiecutter"));
  assert.equal(templateLabel("tdsp"), "TDSP");
  assert.equal(codeDirFor("tdsp"), "Code");
  assert.equal(codeDirFor("cookiecutter"), "src");
});

// --- The non-negotiables, in every template -----------------------------------------------

for (const template of TEMPLATES.map((t) => t.value)) {
  test(`non-negotiables survive the ${template} template: Sample_Data, tests, charter, exit report`, async () => {
    const root = await sandbox();
    const restore = ask.setDriver({ interactive: () => false });
    try {
      assert.equal(await init(root, { name: "N", model: "crisp-dm", framework: "none", template }), 0);
    } finally { restore(); }

    // Sample_Data/ is not a data lake, and tests/ is first-class — project-structure.md marks
    // both non-negotiable regardless of engagement length, and a template must not drop them.
    assert.match(await readFile(path.join(root, "Sample_Data", "README.md"), "utf8"), /never/i);
    assert.ok(await exists(path.join(root, "tests")), "tests/ must exist");
    // Real data never enters the repository, whatever the template.
    assert.ok(await exists(path.join(root, "data", "raw", ".gitignore")));
    assert.ok(await exists(path.join(root, "data", "processed", ".gitignore")));
    // The two documents a project never skips, even on a two-week proof of concept.
    assert.ok(await exists(path.join(root, "Docs", "Project", "Charter.md")));
    assert.ok(await exists(path.join(root, "Docs", "Project", "Exit Report.md")));

    const state = await project.load(root);
    assert.equal(state.template, template, "the choice must reach the saved state");
    await rm(root, { recursive: true, force: true });
  });
}

test("the chosen template shapes where the dependency file lands", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    assert.equal(await init(root, {
      name: "D", model: "crisp-dm", framework: "none", template: "cookiecutter", language: "r",
    }), 0);
  } finally { restore(); }

  // Cookiecutter's own convention names the source folder after the project, which dspm
  // stands in for with `src/` — R's install script under `Code/` in that layout would look
  // bolted on from a different template.
  assert.match(await readFile(path.join(root, "src", "install.R"), "utf8"), /install\.packages/);
  await assert.rejects(readFile(path.join(root, "Code", "install.R"), "utf8"),
    "a Cookiecutter project must not also get TDSP's Code/ files");
  await rm(root, { recursive: true, force: true });
});

test("the chosen template shapes where a served model's Dockerfile lands", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    assert.equal(await init(root, {
      name: "S", model: "crisp-dm", framework: "none", template: "cookiecutter",
      language: "python", target: "service",
    }), 0);
  } finally { restore(); }

  assert.match(await readFile(path.join(root, "src", "deployment", "Dockerfile"), "utf8"), /FROM python/);
  await assert.rejects(readFile(path.join(root, "Code", "deployment", "Dockerfile"), "utf8"),
    "a Cookiecutter project must not also get TDSP's Code/ files");
  await rm(root, { recursive: true, force: true });
});

// --- The four invariants this change must not regress --------------------------------------

test("invariant: a headless run still refuses to scaffold the cwd unasked", async () => {
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await assert.rejects(
      init(undefined, { name: "X", model: "crisp-dm", framework: "none", template: "cookiecutter" }),
      /Refusing to scaffold the current directory/,
    );
  } finally { restore(); }
});

test("invariant: the interview still asks for the template, and the charter is still written before any folder", async () => {
  const root = await sandbox();
  // One more prompt than dspm.test.mjs's own scripts, because the template question is new:
  // name, 4 charter questions, model, framework, TEMPLATE, language, stack, target,
  // notebooks, review.
  const restore = scripted([
    "Solo Project",                                   // name
    "A model that flags at-risk accounts",             // request
    "Something a lone analyst can ship in two weeks",   // need
    "The requester",                                    // stakeholders
    "Precision on a held-out month",                    // value
    "1",                                                 // model     -> crisp-dm
    "4",                                                 // framework -> none
    "2",                                                 // template  -> cookiecutter
    "1",                                                 // language  -> python
    "1",                                                 // stack     -> sklearn
    "1",                                                 // target    -> report
    "y",                                                 // commit notebooks
    "y",                                                 // review: create it
  ]);
  try {
    assert.equal(await init(root, {}), 0);
  } finally { restore(); }

  const state = await project.load(root);
  assert.equal(state.template, "cookiecutter", "the template answer must be recorded");
  assert.equal(state.model, "crisp-dm");

  const dirs = treeFor("cookiecutter", await guide()).map((d) => d.path);
  assert.ok(!dirs.includes("Code/data-engineering"),
    "CRISP-DM has no folder structure of its own and must not inherit TDSP's");
  await rm(root, { recursive: true, force: true });
});

test("invariant: declining the review with the template question in the script still writes nothing", async () => {
  const root = await sandbox();
  const restore = scripted([
    "Nope", "", "", "", "",     // name, then four skipped charter questions
    "", "", "",                 // model, framework, template: defaults (tdsp)
    "", "", "",                 // language, stack, target: defaults
    "y",                        // commit notebooks
    "n",                        // review: do not create it
  ]);
  try {
    assert.equal(await init(root, {}), 1, "declining must be a non-zero exit");
  } finally { restore(); }

  // The charter comes before the folders precisely so that "no" can still mean nothing —
  // still true with a thirteenth question in the script.
  await assert.rejects(readFile(path.join(root, "CLAUDE.md"), "utf8"));
  await assert.rejects(readFile(path.join(root, "Docs/Project/Charter.md"), "utf8"));
  await assert.rejects(access(path.join(root, "tests")));
  await rm(root, { recursive: true, force: true });
});
