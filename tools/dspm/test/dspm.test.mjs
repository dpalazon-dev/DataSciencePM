/**
 * Run with `node --test tools/dspm/test/`.
 *
 * These cover the parts that can actually be wrong: that the scaffold still matches the
 * guide it is parsed from, that re-running is safe, and that the guided interview maps
 * answers onto the right fields. Readline itself is not under test — the driver seam in
 * ask.js stands in for it, because faking a TTY on a pipe tests Node, not dspm.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import * as ask from "../src/ask.js";
import * as router from "../src/router.js";
import * as project from "../src/project.js";
import init from "../src/commands/init.js";
import phase from "../src/commands/phase.js";
import { parseTree, parseRouting, phasesFor, GUIDE_IDS } from "../src/guides.js";

const REPO = path.resolve(import.meta.dirname, "../../..");
const KNOWLEDGE = path.join(REPO, "knowledge");
const guide = (n) => readFile(path.join(KNOWLEDGE, n), "utf8");

const sandbox = async () => mkdtemp(path.join(tmpdir(), "dspm-test-"));

/** Feed the interview a fixed script of answers. */
function scripted(answers) {
  const queue = [...answers];
  return ask.setDriver({
    interactive: () => true,
    ask: async () => queue.shift() ?? "",
    close: () => {},
  });
}

test("the folder tree comes from project-structure.md, not from the tool", async () => {
  const dirs = parseTree(await guide("project-structure.md")).map((d) => d.path);
  // The two rules that guide marks non-negotiable must survive any edit to it.
  assert.ok(dirs.includes("Sample_Data"), "Sample_Data/ must be in the tree");
  assert.ok(dirs.includes("tests"), "tests/ must be a top-level folder");
  assert.equal(dirs.filter((d) => d === "tests").length, 1);
  assert.ok(dirs.includes("data/raw") && dirs.includes("data/processed"));
});

test("every guide has a routing row, and every row points at a real guide", async () => {
  const rows = parseRouting(await guide("README.md"));
  assert.equal(rows.length, GUIDE_IDS.length);
  for (const id of GUIDE_IDS) {
    assert.ok(rows.some((r) => r.file === `${id}.md`), `no routing row for ${id}.md`);
    }
  for (const r of rows) assert.ok(r.when.length > 10, `routing hint too thin: ${r.file}`);
});

test("CRISP-DM's phases are read from the guide's own table", async () => {
  const phases = phasesFor("crisp-dm", await guide("phases.md"));
  assert.deepEqual(phases, [
    "Business Understanding", "Data Understanding", "Data Preparation",
    "Modeling", "Evaluation", "Deployment",
  ]);
});

test("the guided interview records what it was told", async () => {
  const root = await sandbox();
  const restore = scripted([
    "Churn Model",                                  // name
    "A dashboard showing who will churn",           // request
    "To retain the at-risk accounts",               // need
    "Retention lead, support, the CFO",             // stakeholders
    "Accounts retained per quarter vs the heuristic", // value
    "3",                                            // model  -> tdsp
    "2",                                            // framework -> scrum
  ]);
  try {
    assert.equal(await init(root, {}), 0);
  } finally { restore(); }

  const state = await project.load(root);
  assert.equal(state.name, "Churn Model");
  assert.equal(state.model, "tdsp");
  assert.equal(state.framework, "scrum");
  assert.equal(state.phase, "Business Understanding");

  const charter = await readFile(path.join(root, "Docs/Project/Charter.md"), "utf8");
  assert.match(charter, /A dashboard showing who will churn/);
  assert.match(charter, /To retain the at-risk accounts/);
  assert.match(charter, /Retention lead, support, the CFO/);
  // The sections the interview covers carry answers; the ones it deliberately does not ask
  // about — technical criterion, kill criterion, risks, resources — stay marked TODO, which
  // is the honest state for a question nobody has answered yet.
  const answered = charter.slice(0, charter.indexOf("## Success criteria"));
  assert.doesNotMatch(answered, /TODO/, "an answered charter section still says TODO");
  assert.match(charter.slice(charter.indexOf("## Risks")), /TODO/,
    "an unasked charter section must stay visibly unfinished");

  await rm(root, { recursive: true, force: true });
});

test("a non-interactive run leaves the charter honestly marked TODO", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    assert.equal(await init(root, { name: "Head", model: "crisp-dm", framework: "none" }), 0);
  } finally { restore(); }

  const charter = await readFile(path.join(root, "Docs/Project/Charter.md"), "utf8");
  assert.match(charter, /TODO/, "an unanswered charter must say so rather than look complete");
  await rm(root, { recursive: true, force: true });
});

test("re-running replaces the router block instead of stacking copies", async () => {
  const root = await sandbox();
  const claude = path.join(root, "CLAUDE.md");
  await writeFile(claude, "# Mine\n\nA line the project owns.\n", "utf8");

  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "R", model: "crisp-dm", framework: "kanban" });
    await init(root, { name: "R", model: "crisp-dm", framework: "kanban" });
  } finally { restore(); }

  const text = await readFile(claude, "utf8");
  assert.equal(text.split(router.START).length - 1, 1, "router block duplicated");
  assert.equal(text.split(router.END).length - 1, 1);
  assert.match(text, /A line the project owns\./, "the project's own text was lost");
  await rm(root, { recursive: true, force: true });
});

test("half a marker is refused rather than guessed at", async () => {
  const root = await sandbox();
  await writeFile(path.join(root, "CLAUDE.md"), `# X\n${router.START}\nno end marker\n`, "utf8");
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await assert.rejects(
      init(root, { name: "X", model: "crisp-dm", framework: "none" }),
      /one dspm marker but not the other/,
    );
  } finally { restore(); }
  await rm(root, { recursive: true, force: true });
});

test("dspm phase moves the phase and keeps the team's own notes", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "P", model: "crisp-dm", framework: "none" });
    const file = project.projectFile(root);
    await writeFile(file, await readFile(file, "utf8") + "\nKept: see ticket DS-114.\n", "utf8");
    // loose match: someone marking a phase closed is mid-thought about the work
    assert.equal(await phase("data prep", root, {}), 0);
  } finally { restore(); }

  const state = await project.load(root);
  assert.equal(state.phase, "Data Preparation");
  assert.match(await readFile(project.projectFile(root), "utf8"), /Kept: see ticket DS-114\./);
  assert.match(await readFile(path.join(root, "CLAUDE.md"), "utf8"), /Current phase: \*\*Data Preparation\*\*/);
  await rm(root, { recursive: true, force: true });
});

test("guides are installed byte-for-byte", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "V", model: "crisp-dm", framework: "none" });
  } finally { restore(); }

  for (const id of GUIDE_IDS) {
    const installed = await readFile(path.join(root, ".claude/dspm", `${id}.md`), "utf8");
    const source = (await guide(`${id}.md`)).replace(/\r\n/g, "\n");
    assert.equal(installed, source, `${id}.md was not installed verbatim`);
  }
  await rm(root, { recursive: true, force: true });
});
