/**
 * Run with `node --test tools/dspm/test/phase-version.test.mjs` only — the wider suite has
 * other agents' work in flight and this file is not responsible for their failures.
 *
 * Covers the two fixes in phase.js/project.js/sync.js/version.js:
 *
 * 1. `dspm phase` used to print "record why it closed" and leave the recording to a human.
 *    Now it records the move itself — when, from, to, why, and proceed/iterate — as a row in
 *    project.md's own history, which must survive both a later save and a hand-written note.
 * 2. A project could not say which content of the guides it had installed. `guidesVersion`
 *    gives it a stable, content-derived fingerprint, and `dspm sync` is where it is refreshed.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import * as ask from "../src/ask.js";
import * as project from "../src/project.js";
import init from "../src/commands/init.js";
import phase from "../src/commands/phase.js";
import sync from "../src/commands/sync.js";
import { GUIDE_IDS } from "../src/guides.js";
import { guidesVersion } from "../src/version.js";

const sandbox = async () => mkdtemp(path.join(tmpdir(), "dspm-phase-version-"));

/** Feed the interview (or `dspm phase`'s reason prompt) a fixed script of answers. */
function scripted(answers) {
  const queue = [...answers];
  return ask.setDriver({
    interactive: () => true,
    ask: async () => queue.shift() ?? "",
    close: () => {},
  });
}

async function freshProject(name) {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name, model: "crisp-dm", framework: "none" });
  } finally {
    restore();
  }
  return root;
}

// --- dspm phase: history capture -------------------------------------------------------

test("a phase move records the reason and the direction in project.md's history", async () => {
  const root = await freshProject("H1");
  const restore = ask.setDriver({ interactive: () => false });
  try {
    assert.equal(
      await phase("Data Preparation", root, { reason: "Business understanding is agreed" }),
      0,
    );
  } finally {
    restore();
  }

  const state = await project.load(root);
  assert.equal(state.history.length, 1);
  const [entry] = state.history;
  assert.equal(entry.from, "Business Understanding");
  assert.equal(entry.to, "Data Preparation");
  assert.equal(entry.decision, "proceed", "moving to a later phase is the guide's 'proceed'");
  assert.equal(entry.reason, "Business understanding is agreed");
  assert.match(entry.when, /^\d{4}-\d{2}-\d{2}$/, "the date belongs in the record too");

  await rm(root, { recursive: true, force: true });
});

test("no --reason and no terminal is marked unrecorded, never silently blank", async () => {
  const root = await freshProject("H2");
  const restore = ask.setDriver({ interactive: () => false });
  try {
    assert.equal(await phase("Data Preparation", root, {}), 0);
  } finally {
    restore();
  }

  const state = await project.load(root);
  assert.equal(state.history.length, 1);
  assert.equal(state.history[0].reason, "unrecorded",
    "a blank reason is exactly the drift phases.md warns about; it must say so, not disappear");

  await rm(root, { recursive: true, force: true });
});

test("interactively, dspm phase asks for the reason with ask.text", async () => {
  const root = await freshProject("H3");

  const restore = scripted(["Prepared enough data to test the first hypothesis"]);
  try {
    assert.equal(await phase("Data Preparation", root, {}), 0);
  } finally {
    restore();
  }

  const state = await project.load(root);
  assert.equal(state.history[0].reason, "Prepared enough data to test the first hypothesis");

  await rm(root, { recursive: true, force: true });
});

test("looping back to an earlier phase is recorded as iterate, not proceed", async () => {
  const root = await freshProject("H4");
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await phase("Data Preparation", root, { reason: "moving on" });
    await phase("Modeling", root, { reason: "trying a first model" });
    await phase("Data Preparation", root, { reason: "found a data quality issue" });
  } finally {
    restore();
  }

  const state = await project.load(root);
  assert.equal(state.history.length, 3, "each move appends, none of them overwrite");
  assert.equal(state.history[0].decision, "proceed");
  assert.equal(state.history[1].decision, "proceed");
  assert.equal(state.history[2].decision, "iterate",
    "re-entering an earlier phase is the case phases.md warns about, distinguishable here");
  assert.equal(state.history[2].from, "Modeling");
  assert.equal(state.history[2].to, "Data Preparation");

  await rm(root, { recursive: true, force: true });
});

test("re-selecting the current phase is a no-op and leaves history untouched", async () => {
  const root = await freshProject("H5");
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await phase("Data Preparation", root, { reason: "first move" });
    assert.equal(await phase("Data Preparation", root, { reason: "should not matter" }), 0);
  } finally {
    restore();
  }

  const state = await project.load(root);
  assert.equal(state.history.length, 1, "already being in the phase must not add a second row");

  await rm(root, { recursive: true, force: true });
});

// --- Survival across re-renders ---------------------------------------------------------

test("history survives a later save that is not itself a phase move", async () => {
  const root = await freshProject("H6");
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await phase("Data Preparation", root, { reason: "first move" });
  } finally {
    restore();
  }

  const before = await project.load(root);
  assert.equal(before.history.length, 1);

  // Anything that calls project.save() later — dspm sync refreshing guides_version is the
  // real example — must not quietly erase what dspm phase already recorded.
  await project.save(root, before);

  const after = await project.load(root);
  assert.deepEqual(after.history, before.history,
    "a later save must not erase history recorded earlier");

  await rm(root, { recursive: true, force: true });
});

test("a hand-written note under ## Notes still survives phase moves", async () => {
  const root = await freshProject("H7");
  const file = project.projectFile(root);
  await writeFile(file, `${await readFile(file, "utf8")}\nKept: see ticket DS-200.\n`, "utf8");

  const restore = ask.setDriver({ interactive: () => false });
  try {
    await phase("Data Preparation", root, { reason: "one" });
    await phase("Modeling", root, { reason: "two" });
  } finally {
    restore();
  }

  const text = await readFile(file, "utf8");
  assert.match(text, /Kept: see ticket DS-200\./, "the team's own note must not be eaten");
  assert.match(text, /## History/, "the history table is generated above the notes");
  assert.ok(text.indexOf("## History") < text.indexOf("Kept: see ticket DS-200."),
    "history is regenerated content; the note stays below ## Notes where dspm never writes");

  await rm(root, { recursive: true, force: true });
});

test("a template field set elsewhere round-trips through save() once listed in FIELDS", async () => {
  // Another agent adds init's own "template" writer; this only guards that project.js's
  // FIELDS array does not silently drop that value the moment anything else calls save().
  const root = await freshProject("H8");
  const state = await project.load(root);
  await project.save(root, { ...state, template: "churn-model" });

  const after = await project.load(root);
  assert.equal(after.template, "churn-model",
    "template must be in FIELDS or render() drops it on the very next save");

  await rm(root, { recursive: true, force: true });
});

// --- dspm sync: content-derived guides version ------------------------------------------

test("dspm sync records the guides version, stable across repeated syncs", async () => {
  const root = await freshProject("H9");

  const restore1 = ask.setDriver({ interactive: () => false });
  try {
    assert.equal(await sync(root, {}), 0);
  } finally {
    restore1();
  }
  const state1 = await project.load(root);
  assert.match(state1.guides_version, /^[0-9a-f]{12}$/, "a short, stable hash, not a free string");

  const restore2 = ask.setDriver({ interactive: () => false });
  try {
    assert.equal(await sync(root, {}), 0);
  } finally {
    restore2();
  }
  const state2 = await project.load(root);
  assert.equal(state2.guides_version, state1.guides_version,
    "unchanged guide content must produce the same version, run to run");

  await rm(root, { recursive: true, force: true });
});

// --- version.js: the hash itself ---------------------------------------------------------

test("the guides version changes when a guide's content changes and is stable when it does not",
  () => {
    const base = Object.fromEntries(GUIDE_IDS.map((id) => [`${id}.md`, `${id} content, v1`]));
    const same = Object.fromEntries(GUIDE_IDS.map((id) => [`${id}.md`, `${id} content, v1`]));
    const changed = { ...base, [`${GUIDE_IDS[0]}.md`]: `${GUIDE_IDS[0]} content, v2` };

    const v1 = guidesVersion(base);
    const v2 = guidesVersion(same);
    const v3 = guidesVersion(changed);

    assert.match(v1, /^[0-9a-f]+$/, "a hash, not something guessable or free-typed");
    assert.equal(v1, v2, "identical content must hash identically");
    assert.notEqual(v1, v3, "changing even one guide's content must change the version");
  });

test("guidesVersion refuses to hash an incomplete guide set rather than hash a partial fingerprint",
  () => {
    const incomplete = Object.fromEntries(
      GUIDE_IDS.slice(1).map((id) => [`${id}.md`, "x"]),
    );
    assert.throws(() => guidesVersion(incomplete), /missing/);
  });
