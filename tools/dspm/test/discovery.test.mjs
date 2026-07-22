/**
 * Run with `node --test tools/dspm/test/discovery.test.mjs`.
 *
 * The failure under test: an agent working in a scaffolded project never learns `dspm find`,
 * `dspm read` or `dspm check` exist, because neither generated artefact mentioned them. It
 * would read whole 2,500-word guides forever instead of a 200-token section. These tests
 * assert the mention survives in both generated files, that it is backticked rather than
 * prose an agent has to translate into a command, that the router block's addition still fits
 * its per-session line budget, and that the one concrete example shipped in the skill still
 * resolves against the real guides — a stale example would be exactly the kind of dead
 * citation the rest of this repository refuses to ship.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

import * as router from "../src/router.js";
import * as skill from "../src/skill.js";
import * as search from "../src/search.js";
import { parseRouting, GUIDE_IDS } from "../src/guides.js";

const REPO = path.resolve(import.meta.dirname, "../../..");
const KNOWLEDGE = path.join(REPO, "knowledge");
const guide = (n) => readFile(path.join(KNOWLEDGE, n), "utf8");

const BLOCK_ARGS = { model_label: "CRISP-DM", framework_label: "Kanban", phase: "Modeling", guideDir: ".claude/dspm" };
const SKILL_ARGS = { guideDir: ".claude/dspm", model_label: "CRISP-DM", phase: "Modeling" };

/** A command counts as "discoverable" only if it appears backticked, not as loose prose. */
const backticked = (text, cmd) => new RegExp(`\`${cmd}[\` ]`).test(text);

test("the CLAUDE.md block names the CLI, so an agent that never opens the skill still knows to look", async () => {
  const block = router.renderBlock(BLOCK_ARGS);
  for (const cmd of ["dspm find", "dspm read", "dspm check"]) {
    assert.ok(backticked(block, cmd), `${cmd} must be named, backticked, in the router block`);
  }
});

test("the router block's CLI pointer still fits the per-session line budget", async () => {
  const block = router.renderBlock(BLOCK_ARGS);
  // Mirrors the ceiling dspm.test.mjs enforces on the same block: every line here is paid
  // for every session, so naming the CLI must not be what pushes it over.
  const loaded = block.replace(/<!--[\s\S]*?-->/g, "").split("\n").filter((l) => l.trim());
  assert.ok(loaded.length <= 15, `block loads ${loaded.length} lines; it should stay small`);
});

test("the router block still does not carry the routing table itself", async () => {
  const block = router.renderBlock(BLOCK_ARGS);
  // Naming the CLI is cheap; teaching it is not. The routing table (which guide, for what)
  // stays in the skill — the block must not grow a guide filename just because it now also
  // mentions the commands that read them.
  for (const id of GUIDE_IDS) {
    assert.ok(!block.includes(`${id}.md`), `${id}.md leaking into the block defeats the split`);
  }
});

test("the skill teaches the CLI as runnable examples, not a description of it", async () => {
  const routing = parseRouting(await guide("README.md"));
  const skillMd = skill.renderSkill({ routing, ...SKILL_ARGS });

  // An agent copies what it sees, so the commands must appear as `$ dspm …` inside a fenced
  // block — not "you can search the guides using the find command", which nobody pastes.
  for (const cmd of ["$ dspm find ", "$ dspm read ", "$ dspm check", "$ dspm checklist"]) {
    assert.ok(skillMd.includes(cmd), `expected a runnable "${cmd}" example in the skill`);
  }
  const fenced = [...skillMd.matchAll(/```\n([\s\S]*?)```/g)].map((m) => m[1]);
  assert.ok(fenced.some((b) => b.includes("$ dspm find")), "find must be shown inside a code fence");
  assert.ok(fenced.some((b) => b.includes("$ dspm read")), "read must be shown inside a code fence");
});

test("the skill's own find/read example is not a stale citation", async () => {
  // The example is copied into skill.js by hand, so nothing forces it to track the guides.
  // Prove it resolves against the real corpus the way `dspm find`/`dspm read` would.
  const names = [...GUIDE_IDS, "README"];
  const guides = Object.fromEntries(
    await Promise.all(names.map(async (id) => [`${id}.md`, await guide(`${id}.md`)])),
  );

  const results = search.find(guides, "when do I stop preparing data");
  assert.ok(results.length, "the query used as the worked example must still return a hit");
  assert.equal(results[0].cite, "phases.md#data-preparation",
    "the skill's example cites this exact result; if the corpus moved on, the text must follow");

  const section = search.read(guides, "phases.md#data-preparation");
  assert.equal(section.heading, "Data Preparation");

  const routing = parseRouting(guides["README.md"]);
  const skillMd = skill.renderSkill({ routing, ...SKILL_ARGS });
  assert.ok(skillMd.includes("phases.md#data-preparation"),
    "the example citation printed in the skill must match what find/read actually resolve");
});

test("nothing added here reaches CLAUDE.md as a bare @-import", async () => {
  // The command names contain no @, but this guards the discoverability line specifically —
  // a future edit that turns "dspm find" prose into e.g. "@dspm/find" would silently become
  // an import the moment someone drops the backticks.
  const block = router.renderBlock(BLOCK_ARGS);
  const prose = block.replace(/<!--[\s\S]*?-->/g, "");
  assert.doesNotMatch(prose, /(^|[^`\w])@/, "a bare @ in the router block would be an import");
});
