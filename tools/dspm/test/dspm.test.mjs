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
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { PassThrough } from "node:stream";
import path from "node:path";

import * as ask from "../src/ask.js";
import { withScript } from "./helpers.mjs";
import * as ui from "../src/ui.js";
import * as search from "../src/search.js";
import { audit } from "../src/audit.js";
import { DOCS, DOC_TYPES } from "../src/docs.js";
import docCmd from "../src/commands/doc.js";
import { optionLine } from "../src/ask.js";
import * as router from "../src/router.js";
import * as skill from "../src/skill.js";
import * as project from "../src/project.js";
import init from "../src/commands/init.js";
import phase from "../src/commands/phase.js";
import { parseTree, parseRouting, phasesFor, GUIDE_IDS } from "../src/guides.js";

const REPO = path.resolve(import.meta.dirname, "../../..");
const KNOWLEDGE = path.join(REPO, "knowledge");
const guide = (n) => readFile(path.join(KNOWLEDGE, n), "utf8");

const sandbox = async () => mkdtemp(path.join(tmpdir(), "dspm-test-"));

test("status goes to stderr and stdout stays clean for data", async () => {
  // The rule that makes `dspm <cmd> --json | jq` possible at all: a progress tick
  // interleaved with the JSON breaks the pipe no matter how careful the JSON writer is.
  const root = await sandbox();
  const wrote = { out: [], err: [] };
  const realOut = process.stdout.write.bind(process.stdout);
  const realErr = process.stderr.write.bind(process.stderr);
  process.stdout.write = (s) => { wrote.out.push(s); return true; };
  process.stderr.write = (s) => { wrote.err.push(s); return true; };

  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "S", model: "crisp-dm", framework: "none" });
  } finally {
    process.stdout.write = realOut;
    process.stderr.write = realErr;
    restore();
  }

  assert.equal(wrote.out.join(""), "",
    `init produces no data, so stdout must be empty. Got: ${wrote.out.join("").slice(0, 120)}`);
  assert.ok(wrote.err.join("").includes("guides installed"), "the status went somewhere else");
  await rm(root, { recursive: true, force: true });
});

test("colour is written only when something can render it", () => {
  const env = { ...process.env };
  const set = (vars) => {
    for (const k of ["NO_COLOR", "FORCE_COLOR", "TERM"]) delete process.env[k];
    Object.assign(process.env, vars);
  };
  try {
    // The case that matters: `dspm init > setup.log`, CI, or an agent capturing stdout.
    set({});
    assert.equal(ui.colorEnabled({ isTTY: false }), false, "a pipe must get clean bytes");
    assert.equal(ui.colorEnabled({ isTTY: true }), true);

    // no-color.org: present and non-empty disables, whatever the value.
    set({ NO_COLOR: "1" });
    assert.equal(ui.colorEnabled({ isTTY: true }), false);
    set({ NO_COLOR: "0" });
    assert.equal(ui.colorEnabled({ isTTY: true }), false, "NO_COLOR=0 still means no colour");
    set({ NO_COLOR: "" });
    assert.equal(ui.colorEnabled({ isTTY: true }), true, "an empty NO_COLOR is not set");

    // FORCE_COLOR is how CI asks for colour on a pipe.
    set({ FORCE_COLOR: "1" });
    assert.equal(ui.colorEnabled({ isTTY: false }), true);
    set({ FORCE_COLOR: "0" });
    assert.equal(ui.colorEnabled({ isTTY: true }), false);

    set({ TERM: "dumb" });
    assert.equal(ui.colorEnabled({ isTTY: true }), false);
  } finally {
    for (const k of ["NO_COLOR", "FORCE_COLOR", "TERM"]) delete process.env[k];
    Object.assign(process.env, env);
  }
});

test("every symbol has an ASCII twin, for consoles that cannot draw it", () => {
  // sym() picks by platform, so assert on the table rather than on this machine's answer:
  // a symbol added with no fallback would render as mojibake on a legacy Windows console
  // and nothing here would notice.
  for (const [name, variants] of Object.entries(ui.SYMBOLS)) {
    assert.equal(variants.length, 2, `${name} needs a unicode and an ascii form`);
    assert.ok(variants[1].length > 0, `${name} has an empty ascii form`);
    // eslint-disable-next-line no-control-regex
    assert.ok(/^[\x20-\x7e]+$/.test(variants[1]), `${name} fallback is not ASCII: ${variants[1]}`);
  }
  assert.ok(["✓", "√"].includes(ui.sym("tick")));
});

test("a long path is shortened, keeping both ends", () => {
  const long = path.join("C:", "Users", "someone", "a".repeat(40), "b".repeat(40), "project");
  const out = ui.shortPath(long, 40);
  assert.ok(out.length <= 40, `still ${out.length} columns: ${out}`);
  assert.match(out, /project$/, "the end says what, and must survive");
  assert.ok(out.includes("..."), "an elided path should show that it was elided");
});

test("arrow keys move the selection instead of leaking into the answer", () => {
  const total = 4;
  assert.deepEqual(ask.keyAction({ name: "down" }, undefined, 0, total), { type: "move", index: 1 });
  assert.deepEqual(ask.keyAction({ name: "up" }, undefined, 0, total), { type: "move", index: 3 },
    "up from the first option wraps to the last");
  assert.deepEqual(ask.keyAction({ name: "down" }, undefined, 3, total), { type: "move", index: 0 });
  assert.deepEqual(ask.keyAction({ name: "home" }, undefined, 2, total), { type: "move", index: 0 });
  assert.deepEqual(ask.keyAction({ name: "end" }, undefined, 0, total), { type: "move", index: 3 });
  assert.equal(ask.keyAction({ name: "return" }, undefined, 2, total).type, "accept");
  assert.equal(ask.keyAction({ name: "c", ctrl: true }, undefined, 0, total).type, "abort");
});

test("typing a number selects it; out of range is ignored, never obeyed", () => {
  assert.deepEqual(ask.keyAction({ name: "3" }, "3", 0, 4), { type: "move", index: 2 });
  assert.equal(ask.keyAction({ name: "9" }, "9", 0, 4).type, "noop", "9 of 4 must not select");
  assert.equal(ask.keyAction({ name: "x" }, "x", 1, 4).type, "noop");
  // A bare escape must not abort: terminals send it as the head of sequences we do not parse.
  assert.equal(ask.keyAction({ name: "escape" }, "\x1b", 1, 4).type, "noop");
});

test("a bad number is re-asked, not silently turned into the default", async () => {
  const answers = ["banana", "99", "", "2"];
  const asked = [];
  const restore = ask.setDriver({
    interactive: () => true,
    raw: () => false,                       // force the numbered path
    ask: async (p) => { asked.push(p); return answers.shift() ?? ""; },
    close: () => {},
  });
  try {
    const choices = [{ value: "a", label: "A" }, { value: "b", label: "B" }];
    // "banana" and "99" are rejected; the third answer is empty, which takes the default.
    assert.equal(await ask.choose("Pick", choices), "a");
    assert.equal(asked.length, 3, "invalid input must be re-asked, not accepted");
  } finally { restore(); }
});

test("an option never wraps, whatever the terminal width", () => {
  const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");
  const choice = {
    value: "crisp-dm", label: "CRISP-DM",
    hint: "the default; start here unless you have a specific reason not to",
  };
  for (const width of [40, 60, 80, 120]) {
    const line = strip(optionLine(choice, 0, true, width));
    assert.ok(line.length < width, `width ${width}: line is ${line.length} columns and would wrap`);
    assert.match(line, /CRISP-DM/, "the label must survive; only the hint may be trimmed");
  }
  // Too narrow for a readable hint: drop it rather than emit a useless stub like "the …".
  const narrow = strip(optionLine(choice, 0, true, 24));
  assert.equal(narrow.includes("…"), false, `kept an unreadable hint fragment: ${narrow}`);
  assert.match(narrow, /CRISP-DM/);
});

test("driving the list with arrow keys resolves the option it lands on", async () => {
  const input = new PassThrough();
  input.setRawMode = () => {};
  input.isTTY = true;
  const written = [];
  const output = Object.assign(new PassThrough(), { columns: 100 });
  output.write = (s) => { written.push(s); return true; };

  const restore = ask.setDriver({
    interactive: () => true,
    raw: () => true,
    input: () => input,
    output: () => output,
    close: () => {},
  });
  try {
    const choices = [
      { value: "a", label: "A" }, { value: "b", label: "B" },
      { value: "c", label: "C" }, { value: "d", label: "D" },
    ];
    const pending = ask.choose("Pick", choices);
    // down, down, up  ->  index 1;  then enter
    await new Promise((r) => setImmediate(r));
    input.write("\x1b[B"); input.write("\x1b[B"); input.write("\x1b[A");
    input.write("\r");
    assert.equal(await pending, "b");
  } finally { restore(); }

  const final = written.at(-1);
  assert.match(final, /Pick: .*B/, "the collapsed line must name the chosen option");
});

test("an answered question collapses exactly the lines it drew, frame included", async () => {
  // The arithmetic that has been wrong before, and now has a variable to be wrong about: a
  // framed question writes seven lines above the options instead of one. Move up by too few
  // and the frame is left stranded above the answer; by too many and the erase eats the line
  // before it — the section heading, or the previous answer.
  const input = new PassThrough();
  input.setRawMode = () => {};
  input.isTTY = true;
  const written = [];
  const output = Object.assign(new PassThrough(), { columns: 100 });
  output.write = (s) => { written.push(s); return true; };

  const restore = ask.setDriver({
    interactive: () => true, raw: () => true,
    input: () => input, output: () => output, close: () => {},
  });
  try {
    const pending = ask.choose("Pick", [{ value: "a", label: "A" }, { value: "b", label: "B" }], {
      brief: {
        objective: "Decides nothing at all; this is a test.",
        about: "A description long enough to wrap onto a second line inside the right column.",
        example: "an example",
      },
    });
    await new Promise((r) => setImmediate(r));
    input.write("\r");
    await pending;
  } finally { restore(); }

  // Everything the widget wrote is a line; readline's cursor moves are the bare escapes.
  const up = written.map((s) => /^\x1b\[(\d+)A$/.exec(s)).filter(Boolean).at(-1);
  assert.ok(up, "confirming an answer has to erase the widget");
  const before = written.slice(0, written.findIndex((s) => s === up.input));
  const drawn = before.filter((s) => s.endsWith("\n")).length;
  assert.equal(Number(up[1]), drawn,
    `drew ${drawn} lines and moved up ${up[1]} — the frame and the options must both go`);
  assert.ok(drawn > 3, "the frame should have been drawn at all");
});

const allGuides = async () => Object.fromEntries(await Promise.all(
  [...GUIDE_IDS, "README"].map(async (id) => [`${id}.md`, await guide(`${id}.md`)]),
));

test("find returns the section that answers the question, not merely one that mentions it", async () => {
  const guides = await allGuides();
  const cases = [
    // The stemming case: "preparing" must reach the section headed "Data Preparation".
    ["when do I stop preparing data", "phases.md#data-preparation"],
    ["should we use scrum", "methodology.md#scrum"],
    ["how do I know the model is good enough to deploy",
      "ai-assisted-delivery.md#evaluating-a-model-and-deciding-to-deploy"],
    ["where do notebooks live", "project-structure.md#the-repository-layout"],
  ];
  for (const [question, expected] of cases) {
    const [top] = search.find(guides, question, { limit: 1 });
    assert.equal(top?.cite, expected, `"${question}" should land on ${expected}`);
  }
});

test("a snippet is prose, never a table row", async () => {
  const guides = await allGuides();
  // This section leads with a five-column table; "| Role | Owns the call on |" is not an answer.
  const [top] = search.find(guides, "which roles does a data science team need", { limit: 1 });
  assert.ok(top, "expected a result");
  assert.doesNotMatch(top.snippet, /^\s*\|/, `snippet is a table row: ${top.snippet}`);
  assert.ok(top.snippet.length > 40, "snippet too thin to be useful");
});

test("find says so when the guides do not cover something", async () => {
  const guides = await allGuides();
  assert.deepEqual(search.find(guides, "kubernetes ingress controller tuning"), [],
    "the corpus is one website plus five sources, not everything ever written");
});

test("read resolves the citation find just produced", async () => {
  const guides = await allGuides();
  const [top] = search.find(guides, "when do I stop preparing data", { limit: 1 });
  // A citation you cannot paste back into the tool is one that sends people to the file.
  const section = search.read(guides, top.cite);
  assert.equal(section.heading, "Data Preparation");
  assert.match(section.text, /Done when/);
  // The section, not the file: the whole guide is ~15x longer.
  assert.ok(section.text.length < guides["phases.md"].length / 5);

  for (const form of ["phases#data-preparation", "phases.md#data-preparation"]) {
    assert.equal(search.read(guides, form).heading, "Data Preparation", `${form} should work`);
  }
  assert.equal(search.read(guides, "phases").anchor, null, "no anchor means the whole guide");
});

test("read fails helpfully on a name or anchor that does not exist", async () => {
  const guides = await allGuides();
  assert.throws(() => search.read(guides, "nonsense"), /No guide called nonsense.*methodology/s);
  assert.throws(() => search.read(guides, "phases#nope"), /no section #nope.*dspm find/s);
});

test("--json is shorthand for --format json, and an unknown format is refused", () => {
  assert.equal(ui.resolveFormat({}), "text");
  assert.equal(ui.resolveFormat({ json: true }), "json");
  assert.equal(ui.resolveFormat({ format: "json" }), "json");
  // They cannot disagree: --json only ever means json, and an explicit --format wins.
  assert.equal(ui.resolveFormat({ format: "text", json: true }), "text");
  assert.throws(() => ui.resolveFormat({ format: "yaml" }), /Unknown --format yaml/);
});

test("checklist hands back the phase's own closing criterion", async () => {
  const phasesMd = await guide("phases.md");
  const brief = search.phaseBrief(phasesMd, "Data Preparation");
  assert.equal(brief.cite, "phases.md#data-preparation");
  assert.match(brief.doneWhen, /reproducible pipeline turns raw sources/);

  // Items wrap across lines in the guide; taking only the first line turns "a KPI such as
  // time saved per user per session" into "a KPI such as", which is a truncated thought.
  const bu = search.phaseBrief(phasesMd, "Business Understanding");
  assert.ok(bu.produces.length >= 4);
  for (const item of bu.produces) {
    assert.ok(/[.?"]$/.test(item.trim()), `item reads as truncated: ${item}`);
  }
});

test("checklist says so rather than approximating a phase the guides do not cover", () => {
  // TDSP ends in "Customer Acceptance" and Domino opens with "Ideation"; phases.md has
  // neither. Answering from the nearest section would assert something the corpus never said.
  const phasesMd = "## Modeling\n\n**Done when:** a model exists.\n";
  assert.equal(search.phaseBrief(phasesMd, "Customer Acceptance"), null);
  assert.ok(search.phaseBrief(phasesMd, "Modeling"));
});

test("a fresh project is unfinished, not broken", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "F", model: "crisp-dm", framework: "none" });
  } finally { restore(); }

  const result = await audit(root, await project.load(root));
  // Warnings are fine on day one — a team must be able to put check in CI immediately
  // without the build going red over a stub document.
  assert.equal(result.errors, 0, JSON.stringify(result.findings.filter((f) => !f.ok), null, 1));
  assert.ok(result.warnings > 0, "a fresh project has work outstanding and should say so");
  await rm(root, { recursive: true, force: true });
});

test("check escalates once the project moves on without doing the work", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "E", model: "crisp-dm", framework: "none" });
  } finally { restore(); }

  const state = await project.load(root);
  const before = await audit(root, state);
  const after = await audit(root, { ...state, phase: "Modeling" });

  assert.equal(before.errors, 0);
  assert.ok(after.errors > 0,
    "an unwritten charter is advice on day one and a defect once modelling has started");
  const metric = after.findings.find((f) => f.id === "success-metric");
  assert.equal(metric.level, "error");
  assert.match(metric.cite, /^practices\.md#/);
  await rm(root, { recursive: true, force: true });
});

test("every rule cites the guide that mandates it", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "C", model: "crisp-dm", framework: "none" });
  } finally { restore(); }

  const { findings } = await audit(root, await project.load(root));
  const guides = await allGuides();
  for (const f of findings) {
    if (!f.cite) continue;   // the two "run dspm sync" rules are about dspm, not the guides
    // A rule you cannot trace to the text that mandates it is one nobody can argue with,
    // which is worse than a wrong rule. So the citation has to actually resolve.
    assert.doesNotThrow(() => search.read(guides, f.cite), `${f.id} cites a dead anchor: ${f.cite}`);
  }
  await rm(root, { recursive: true, force: true });
});

test("every document lands in a folder the guide actually defines", async () => {
  const tree = new Set(parseTree(await guide("project-structure.md")).map((d) => d.path));
  for (const [type, spec] of Object.entries(DOCS)) {
    assert.ok(tree.has(spec.dir), `${type} would be written to ${spec.dir}, which is not in the tree`);
  }
});

test("every document cites the guidance it was transcribed from", async () => {
  const guides = await allGuides();
  for (const [type, spec] of Object.entries(DOCS)) {
    // Same rule as the audit: a template nobody can trace back to the text prescribing it
    // is one that quietly competes with the guide the tool ships.
    assert.doesNotThrow(() => search.read(guides, spec.cite), `${type} cites a dead anchor`);
    const body = spec.render("X");
    assert.match(body, /TODO/, `${type} has no prompts — an empty heading looks finished`);
    assert.match(body, /project-structure\.md/, `${type} should say where it comes from`);
  }
});

test("doc writes each type once, and a named one alongside it", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "D", model: "crisp-dm", framework: "none" });
    for (const type of DOC_TYPES) assert.equal(await docCmd(type, null, root, {}), 0);
    assert.equal(await docCmd("data-dictionary", "customers", root, {}), 0);
    // A half-filled model card is worth more than a fresh empty one.
    assert.equal(await docCmd("data-dictionary", null, root, {}), 1, "must not overwrite");
  } finally { restore(); }

  for (const type of DOC_TYPES) {
    await readFile(path.join(root, DOCS[type].dir, `${type}.md`), "utf8");
  }
  await readFile(path.join(root, "Docs/Data/data-dictionary-customers.md"), "utf8");
  await rm(root, { recursive: true, force: true });
});

test("writing a document closes the gap check reported", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "G", model: "crisp-dm", framework: "none" });
    const before = await audit(root, await project.load(root));
    assert.ok(before.findings.find((f) => f.id === "provenance" && !f.ok),
      "a fresh project has no data provenance and should say so");

    await docCmd("data-dictionary", null, root, {});
    const after = await audit(root, await project.load(root));
    assert.ok(after.findings.find((f) => f.id === "provenance" && f.ok),
      "check should notice the document it told you to write");
  } finally { restore(); }
  await rm(root, { recursive: true, force: true });
});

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

test("the interview asks about the situation and derives the configuration", async () => {
  const root = await sandbox();
  // Nothing here names a process model or a framework: those are the answer, not the
  // question. A team with distinct roles shipping something another system calls is the
  // case TDSP was written for, so that is what it should land on without being told.
  await withScript({
    "Project name": "Churn Model",
    "Who is working on this?": "3",        // a team with distinct roles
    "Where is the data?": "2",             // must be extracted from systems
    "Anything sensitive about it?": "1",   // nothing special
    "What has to exist at the end?": "6",  // something another system calls
    "What does it replace?": "1",          // a manual process
    "How does this get delivered?": "1",   // in increments
    "What has been asked for?": "A dashboard showing who will churn",
    "What is actually needed?": "To retain the at-risk accounts",
    "Who has to agree this worked?": "Retention lead, support, the CFO",
    "How will you know it worked?": "Accounts retained per quarter vs the heuristic",
    "Primary language": "1",
    "What kind of work is this?": "1",
  }, async () => assert.equal(await init(root, {}), 0));

  const state = await project.load(root);
  assert.equal(state.name, "Churn Model");
  assert.equal(state.model, "tdsp", "multi-role and production-bound is TDSP's own case");
  assert.equal(state.framework, "data-driven-scrum");
  assert.equal(state.template, "tdsp");
  assert.equal(state.target, "service");
  assert.equal(state.phase, "Business Understanding");

  const charter = await readFile(path.join(root, "Docs/Project/Charter.md"), "utf8");
  assert.match(charter, /A dashboard showing who will churn/);
  assert.match(charter, /Retention lead, support, the CFO/);
  const answered = charter.slice(0, charter.indexOf("## Success criteria"));
  assert.doesNotMatch(answered, /TODO/, "an answered charter section still says TODO");
  await rm(root, { recursive: true, force: true });
});

test("working alone derives no coordination framework, and is not asked who signs off", async () => {
  const root = await sandbox();
  // A framework coordinates a team. Offering one to a lone practitioner — and asking them
  // who else has to agree — is how the old form announced it was not written for them.
  // Nothing below scripts "Who has to agree this worked?", and the helper would fail this
  // test if that question were asked, since an unused key is an error.
  await withScript({
    "Project name": "Solo",
    "Who is working on this?": "1",        // just me
    "What has to exist at the end?": "1",  // a decision or an answer
    "What does it replace?": "1",          // a manual process
    "Primary language": "1",
    "What kind of work is this?": "1",
  }, async () => init(root, {}));

  const state = await project.load(root);
  assert.equal(state.framework, "none", "one person has nothing to coordinate");
  assert.equal(state.template, "cookiecutter", "and does not get the tree built for four roles");
  assert.notEqual(state.model, "tdsp", "methodology.md calls TDSP a poor fit for a lone data scientist");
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

test("every technology answer changes a file — otherwise it is a survey", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, {
      name: "T", model: "crisp-dm", framework: "none", template: "tdsp",
      language: "python", stack: "deep-learning", target: "service",
    });
  } finally { restore(); }

  const deps = await readFile(path.join(root, "requirements.txt"), "utf8");
  assert.match(deps, /^torch$/m, "the chosen stack must reach the dependency file");
  // Stacks are role-shaped, so they overlap on the basics — scikit-learn belongs to the
  // deep-learning set too. What must not appear is a package from a role nobody picked.
  assert.doesNotMatch(deps, /tensorflow|transformers|duckdb/, "no other role's packages");
  // tests/ is a first-class folder in this layout, so the runner is not optional.
  assert.match(deps, /^pytest$/m);

  const ignore = await readFile(path.join(root, ".gitignore"), "utf8");
  assert.match(ignore, /__pycache__\//, "the language must shape the ignore file");
  assert.doesNotMatch(ignore, /\.Rhistory/);

  const docker = await readFile(path.join(root, "Code/deployment/Dockerfile"), "utf8");
  assert.match(docker, /FROM python:3\.12-slim/, "a served model needs a pinned base image");
  await rm(root, { recursive: true, force: true });
});

test("R gets R's files, and a notebook-only project gets no Dockerfile", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, {
      name: "R", model: "crisp-dm", framework: "none", template: "tdsp",
      language: "r", target: "report",
    });
  } finally { restore(); }

  assert.match(await readFile(path.join(root, "Code/install.R"), "utf8"), /install\.packages/);
  assert.match(await readFile(path.join(root, ".gitignore"), "utf8"), /\.Rhistory/);
  await assert.rejects(readFile(path.join(root, "requirements.txt"), "utf8"),
    "an R project must not get a Python dependency file");
  await assert.rejects(readFile(path.join(root, "Code/deployment/Dockerfile"), "utf8"),
    "nothing is served, so nothing needs a container");
  await rm(root, { recursive: true, force: true });
});

test("a headless run refuses to scaffold the current directory unasked", async () => {
  // How this got written: a script called init() with an undefined path and scaffolded the
  // repository it was being developed in. Interactively the review step catches that — it
  // prints the resolved path and waits — but with nobody to ask, nothing did.
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await assert.rejects(
      init(undefined, { name: "X", model: "crisp-dm", framework: "none" }),
      /Refusing to scaffold the current directory/,
    );
    // Naming the target, or saying --yes, is still fine.
    const root = await sandbox();
    assert.equal(await init(root, { name: "X", model: "crisp-dm", framework: "none" }), 0);
    await rm(root, { recursive: true, force: true });
  } finally { restore(); }
});

test("declining the review writes nothing at all", async () => {
  const root = await sandbox();
  // Only the review answer matters here; everything else takes its default. Stating just
  // that is the point of keying on the question — this test used to enumerate thirteen
  // positions to say one thing, and broke when a fourteenth appeared.
  // "no" used to open the override menu, which left someone who simply did not want this
  // with no way to say so. The three options are explicit now; 3 is "write nothing".
  await withScript({ "Project name": "Nope", "Create this in": "3" }, async () =>
    assert.equal(await init(root, {}), 1, "declining must be a non-zero exit"));

  // The charter comes before the folders precisely so that "no" can still mean nothing.
  await assert.rejects(readFile(path.join(root, "CLAUDE.md"), "utf8"));
  await assert.rejects(readFile(path.join(root, "Docs/Project/Charter.md"), "utf8"));
  await rm(root, { recursive: true, force: true });
});

test("nothing dspm writes triggers a CLAUDE.md import", async () => {
  // @path loads a file into context at launch, so importing the six guides would cost the
  // ~30k tokens the whole design exists to avoid. The import parser skips backticks, so
  // paths stay backticked and no bare @ may appear outside a comment — in either file.
  const routing = parseRouting(await guide("README.md"));
  const block = router.renderBlock({
    model_label: "CRISP-DM", framework_label: "Kanban",
    phase: "Modeling", guideDir: ".claude/dspm",
  });
  const skillMd = skill.renderSkill({
    routing, guideDir: ".claude/dspm", model_label: "CRISP-DM", phase: "Modeling",
  });

  for (const [what, text] of [["router block", block], ["SKILL.md", skillMd]]) {
    const prose = text.replace(/<!--[\s\S]*?-->/g, "").replace(/^---\n[\s\S]*?\n---\n/, "");
    assert.doesNotMatch(prose, /(^|[^`\w])@/, `a bare @ in the ${what} would be an import`);
  }

  // The routing lives in the skill now, so that is where the guide paths must be.
  for (const id of GUIDE_IDS) {
    assert.ok(skillMd.includes(`\`.claude/dspm/${id}.md\``), `${id}.md must be a backticked path`);
    assert.ok(!block.includes(`${id}.md`),
      `${id}.md is in the always-loaded block; routing belongs in the skill`);
  }

  // The block loads every session, so size is a feature. The docs put the ceiling at 200
  // lines per file; this block is one part of someone else's and must leave room.
  const loaded = block.replace(/<!--[\s\S]*?-->/g, "").split("\n").filter((l) => l.trim());
  assert.ok(loaded.length <= 15, `block loads ${loaded.length} lines; it should stay small`);
});

test("the skill is discoverable and states what it will not do", async () => {
  const skillMd = skill.renderSkill({
    routing: parseRouting(await guide("README.md")),
    guideDir: ".claude/dspm", model_label: "CRISP-DM", phase: "Modeling",
  });
  const front = /^---\n([\s\S]*?)\n---\n/.exec(skillMd);
  assert.ok(front, "a skill needs frontmatter or it is not a skill");
  assert.match(front[1], /^name: data-science-pm$/m);
  // The description is the entire discoverability mechanism: it is what a prompt is matched
  // against. A vague one means the skill never fires and the guides are never found.
  const description = /description: (.+)/.exec(front[1])[1];
  assert.ok(description.length > 120, "too thin to match a prompt against");
  for (const word of ["life cycle", "phase", "roles", "risk", "GenAI"]) {
    assert.ok(description.includes(word), `description should mention ${word}`);
  }
});

test("a project name containing @ does not become an import", async () => {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "@acme/churn", model: "crisp-dm", framework: "none" });
  } finally { restore(); }

  const text = await readFile(path.join(root, "CLAUDE.md"), "utf8");
  assert.match(text, /^# `@acme\/churn`$/m,
    "a scoped name must be backticked, or Claude Code tries to import it");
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
  // Both the block and the skill state the phase, so both have to move with it.
  assert.match(await readFile(path.join(root, "CLAUDE.md"), "utf8"),
    /currently in \*\*Data Preparation\*\*/);
  assert.match(await readFile(path.join(root, skill.SKILL_DIR, "SKILL.md"), "utf8"),
    /\*\*Data Preparation\*\*/, "the skill would otherwise report a stale phase");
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
