/**
 * The configurator: what it reads, what it concludes, and whether it can say why.
 *
 * These cover the two halves that replaced the old form. Detection is tested against real
 * directories rather than mocks, because the whole claim is that it reads what is actually
 * there. Derivation is tested as a table of situations, because the rules are the product
 * and a rule that fires on the wrong case is the failure that matters.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { detect } from "../src/detect.js";
import { derive, OVERRIDABLE } from "../src/derive.js";
import { QUESTIONS, CHARTER } from "../src/situation.js";
import { read } from "../src/search.js";
import { GUIDE_IDS } from "../src/guides.js";

const sandbox = async () => mkdtemp(path.join(tmpdir(), "dspm-cfg-"));
const REPO = path.resolve(import.meta.dirname, "../../..");
const guides = async () => Object.fromEntries(await Promise.all(
  [...GUIDE_IDS, "README"].map(async (id) =>
    [`${id}.md`, await readFile(path.join(REPO, "knowledge", `${id}.md`), "utf8")]),
));

/** A situation with every answer set, so a test can vary one thing and mean it. */
const situation = (over = {}) => ({
  team: "solo", data: "have", sensitivity: "none",
  deliverable: "answer", replaces: "nothing", delivery: "continuous", ...over,
});

test("it reads the language instead of asking for it", async () => {
  const root = await sandbox();
  await writeFile(path.join(root, "pyproject.toml"),
    '[project]\nname="x"\ndependencies=["scikit-learn","pandas"]\n', "utf8");

  const found = await detect(root);
  assert.equal(found.language.value, "python");
  assert.match(found.language.why, /pyproject/);
  assert.equal(found.stack.value, "sklearn", "the stack is declared right there too");
  await rm(root, { recursive: true, force: true });
});

test("a declared dependency outranks a stray file", async () => {
  const root = await sandbox();
  // A repository with a pyproject is a Python project even if the only source committed so
  // far is one exported notebook — and an R file lying around does not make it an R project.
  await writeFile(path.join(root, "pyproject.toml"), '[project]\nname="x"\n', "utf8");
  await writeFile(path.join(root, "scratch.R"), "# borrowed snippet\n", "utf8");

  const found = await detect(root);
  assert.equal(found.language.value, "python-r", "both are present and it says so rather than guessing");
  await rm(root, { recursive: true, force: true });
});

test("work already present is not an empty directory", async () => {
  const root = await sandbox();
  const empty = await detect(root);
  assert.equal(empty.repository.established, false);

  await mkdir(path.join(root, "notebooks"), { recursive: true });
  for (const f of ["pyproject.toml", "README.md", "notebooks/a.ipynb", "notebooks/b.ipynb"]) {
    await writeFile(path.join(root, f), "x", "utf8");
  }
  const used = await detect(root);
  // Keying this on git alone once called a directory with a pyproject, notebooks and a CI
  // pipeline "empty" — which is both false and exactly where a full tree does damage.
  assert.equal(used.repository.established, true, "files are here, committed or not");
  assert.equal(derive(situation(), used).scope.value, "additive");
  assert.equal(derive(situation(), empty).scope.value, "full");
  await rm(root, { recursive: true, force: true });
});

test("it notices tooling the project already has", async () => {
  const root = await sandbox();
  await mkdir(path.join(root, ".github", "workflows"), { recursive: true });
  await writeFile(path.join(root, ".github", "workflows", "ci.yml"), "on: push\n", "utf8");
  await writeFile(path.join(root, "requirements.txt"), "mlflow\ndvc\n", "utf8");

  const ids = (await detect(root)).tooling.map((t) => t.id);
  assert.deepEqual([...ids].sort(), ["ci", "dvc", "mlflow"]);
  await rm(root, { recursive: true, force: true });
});

test("one person gets no coordination framework, and never TDSP", () => {
  const d = derive(situation({ team: "solo" }));
  assert.equal(d.framework.value, "none");
  assert.match(d.framework.why, /nothing to coordinate/);
  // methodology.md: TDSP "is a poor fit for a lone data scientist or a project with no
  // production goal" — the tool used to offer it to exactly that person.
  assert.notEqual(d.model.value, "tdsp");
  assert.equal(d.template.value, "cookiecutter");
});

test("the situation, not the vocabulary, picks the process model", () => {
  const cases = [
    [{}, "crisp-dm", "nothing calls for heavier"],
    [{ sensitivity: "regulated" }, "crisp-ml-q", "a quality layer for regulatory exposure"],
    [{ team: "multi", deliverable: "api" }, "tdsp", "production-bound and multi-role"],
    [{ team: "multi", deliverable: "answer" }, "crisp-dm", "multi-role but nothing goes to production"],
    [{ team: "solo", deliverable: "api" }, "crisp-dm", "production-bound but one person"],
  ];
  for (const [over, expected, why] of cases) {
    assert.equal(derive(situation(over)).model.value, expected, why);
  }
});

test("the framework follows the team and the delivery cadence", () => {
  // methodology.md ties a framework to cadence, never to a deadline: "The useful test is
  // whether you are trying to deliver continuously or very frequently. If not ... take
  // specific agile practices rather than a whole framework."
  assert.equal(derive(situation({ team: "small" })).framework.value, "kanban");
  assert.equal(derive(situation({ team: "multi" })).framework.value, "data-driven-scrum");
  assert.equal(derive(situation({ team: "multi", delivery: "gated" })).framework.value, "kanban",
    "one gated output does not earn a whole framework");
});

test("asking what it replaces hands back the baseline practices.md requires", () => {
  // Asked abstractly, nobody fills this in. Asked as "what does it replace", most projects
  // answer it without noticing they have.
  assert.match(derive(situation({ replaces: "manual" })).baseline.value, /manual process/);
  assert.match(derive(situation({ replaces: "model" })).baseline.value, /in production/);
  const none = derive(situation({ replaces: "nothing" }));
  assert.match(none.baseline.value, /TODO/, "no incumbent means the baseline is still owed");
  assert.match(none.watchOut.value, /nothing to compare/);
});

test("the situation decides which documents are owed", () => {
  const types = (over) => derive(situation(over)).documents.map((d) => d.type);
  assert.deepEqual(types({}), []);
  assert.ok(types({ sensitivity: "regulated" }).includes("model-card"));
  assert.ok(types({ sensitivity: "personal" }).includes("data-dictionary"));
  assert.ok(types({ deliverable: "api" }).includes("runbook"));
  // The deployment gap made a first-class answer: what crosses it is documentation.
  assert.ok(types({ deliverable: "handover" }).includes("model-card"));
  assert.ok(types({ deliverable: "dataset" }).includes("data-dictionary"),
    "when the data is the deliverable its schema is the contract");
  // Reached by two routes — sensitive data and data that must be extracted — but one document.
  const both = types({ sensitivity: "personal", data: "extract" });
  assert.equal(both.filter((t) => t === "data-dictionary").length, 1);
});

test("every derivation can say why, and every citation resolves", async () => {
  const g = await guides();
  const situations = [
    situation(), situation({ team: "multi", deliverable: "api" }),
    situation({ sensitivity: "regulated" }), situation({ data: "none", replaces: "nothing" }),
    situation({ team: "small", delivery: "gated", deliverable: "pipeline" }),
    situation({ deliverable: "handover", replaces: "vendor" }),
  ];
  for (const s of situations) {
    const d = derive(s);
    for (const key of [...OVERRIDABLE, "baseline", "scope", "versionNotebooks"]) {
      assert.ok(d[key]?.why?.length > 10, `${key} decided without a reason for ${JSON.stringify(s)}`);
      // A configurator that cannot say why is indistinguishable from one that guessed, and
      // a reason pointing at a dead anchor is worse than none — it looks checkable.
      if (d[key].cite) assert.doesNotThrow(() => read(g, d[key].cite), `${key} cites ${d[key].cite}`);
    }
    for (const doc of d.documents) assert.doesNotThrow(() => read(g, doc.cite));
    if (d.watchOut?.cite) assert.doesNotThrow(() => read(g, d.watchOut.cite));
  }
});

test("no situational question asks for something the guides could conclude", () => {
  // The old form asked "Process model: CRISP-DM | TDSP | Domino | CRISP-ML(Q)" — the answer
  // rather than the question. Nothing here may name a methodology, a framework or a layout.
  const banned = /crisp|tdsp|domino|scrum|kanban|cookiecutter|methodolog|framework/i;
  for (const q of QUESTIONS) {
    assert.doesNotMatch(q.ask, banned, `"${q.ask}" asks in the tool's vocabulary`);
    for (const o of q.options) {
      assert.doesNotMatch(o.label, banned, `option "${o.label}" names a conclusion`);
    }
  }
});

test("questions a situation makes hollow are not asked", () => {
  const solo = situation({ team: "solo" });
  const team = situation({ team: "multi" });
  const asked = (s) => CHARTER.filter((q) => q.when(s)).map((q) => q.id);
  assert.ok(!asked(solo).includes("stakeholders"), "who else signs off is hollow on your own");
  assert.ok(asked(team).includes("stakeholders"));
  // What you will measure is worth asking whoever you are.
  for (const s of [solo, team]) assert.ok(asked(s).includes("value"));
});
