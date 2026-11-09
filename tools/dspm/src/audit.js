/**
 * The rules `dspm check` enforces, and where each one comes from.
 *
 * Every rule cites the guide section that mandates it. That is not decoration: it is what
 * separates a tool that teaches from one that nags, it makes the rule list auditable by
 * someone who disagrees, and it means a rule cannot be added here without pointing at the
 * text that justifies it. If the guide stops saying it, the rule goes.
 *
 * Two levels. **error** is for things the guides call non-negotiable or that cannot be
 * undone — real data reaching a git history is the archetype. **warn** is for advice a
 * project may reasonably be behind on. Only errors fail the exit code, so `check` can sit
 * in CI without failing a build over a stub document.
 *
 * A project can override either level per rule via `.dspmrc.json` (see check-config.js) —
 * one disagreeable rule should not be a reason to turn the whole tool off. An override never
 * removes the finding: a disabled rule still runs and still appears in the report, carrying
 * the reason the project gave, because a rule turned off silently is indistinguishable from
 * one nobody understood. An id in that file that matches no rule here is reported as its own
 * finding rather than quietly doing nothing — a typo that disables nothing is worse than an
 * error, because nobody notices until the thing it should have caught gets through.
 */

import { readdir, stat, readFile, access } from "node:fs/promises";
import path from "node:path";
import { GUIDE_IDS } from "./guides.js";
import { START } from "./router.js";
import { loadCheckConfig, CONFIG_FILE } from "./check-config.js";

const exists = async (p) => { try { await access(p); return true; } catch { return false; } };
const read = async (p) => { try { return await readFile(p, "utf8"); } catch { return null; } };

/** Real entries, ignoring the placeholders dspm itself put there. */
async function entries(dir) {
  try {
    return (await readdir(dir)).filter((f) => f !== ".gitkeep" && f !== ".gitignore");
  } catch { return []; }
}

async function bytes(dir) {
  let total = 0;
  const walk = async (d) => {
    let items = [];
    try { items = await readdir(d, { withFileTypes: true }); } catch { return; }
    for (const it of items) {
      const full = path.join(d, it.name);
      if (it.isDirectory()) await walk(full);
      else { try { total += (await stat(full)).size; } catch { /* vanished */ } }
    }
  };
  await walk(dir);
  return total;
}

const MB = 1024 * 1024;
const SAMPLE_CAP = 5 * MB;

const ok = (id, level, message, cite) => ({ id, level, ok: true, message, cite });
const bad = (id, level, message, cite, fix) => ({ id, level, ok: false, message, cite, fix });

/**
 * Each rule returns a finding. They take the project root and the state dspm recorded, so a
 * rule can be phase-aware — "the success metric must be agreed" is advice before modelling
 * and a defect after it.
 */
const RULES = [
  async function guidesInstalled(root) {
    const missing = [];
    for (const id of GUIDE_IDS) {
      if (!(await exists(path.join(root, ".claude/dspm", `${id}.md`)))) missing.push(`${id}.md`);
    }
    return missing.length
      ? bad("guides", "error", `${missing.length} of ${GUIDE_IDS.length} guides are missing from .claude/dspm/`,
        null, "Run `dspm sync`.")
      : ok("guides", "error", "All seven guides are installed");
  },

  async function routerBlock(root) {
    const claude = await read(path.join(root, "CLAUDE.md"));
    if (claude == null) {
      return bad("router", "error", "No CLAUDE.md, so nothing points an agent at the guides",
        null, "Run `dspm sync`.");
    }
    return claude.includes(START)
      ? ok("router", "error", "CLAUDE.md carries the dspm block")
      : bad("router", "error", "CLAUDE.md has no dspm block", null, "Run `dspm sync`.");
  },

  // project-structure.md: the charter and the exit report are "the two documents you never
  // skip, even on a two-week proof of concept".
  async function charter(root, state) {
    const text = await read(path.join(root, "Docs/Project/Charter.md"));
    const cite = "project-structure.md#the-two-documents-you-never-skip";
    if (text == null) return bad("charter", "error", "No Docs/Project/Charter.md", cite, "Run `dspm init` here.");

    const todos = (text.match(/\*\*TODO\*\*/g) ?? []).length;
    if (!todos) return ok("charter", "error", "Charter is written", cite);

    // Unanswered is fine on day one and a defect once work has moved on: the charter is
    // what the rest of the project is measured against.
    const started = state && state.phases?.indexOf(state.phase) > 0;
    return bad("charter", started ? "error" : "warn",
      `Charter has ${todos} unanswered question${todos > 1 ? "s" : ""}`
        + (started ? `, and the project has already moved to ${state.phase}` : ""),
      cite, "Fill Docs/Project/Charter.md.");
  },

  async function exitReport(root) {
    const cite = "project-structure.md#the-two-documents-you-never-skip";
    return (await exists(path.join(root, "Docs/Project/Exit Report.md")))
      ? ok("exit-report", "warn", "Exit report has a home", cite)
      : bad("exit-report", "warn", "No Docs/Project/Exit Report.md", cite,
        "It is written at the end, but the slot should exist now.");
  },

  // project-structure.md: "Sample_Data/ is not a data lake — it holds small sample data
  // sets used to test the code, never large raw or processed data."
  async function sampleData(root) {
    const dir = path.join(root, "Sample_Data");
    const cite = "project-structure.md#the-repository-layout";
    if (!(await exists(dir))) return ok("sample-data", "error", "No Sample_Data/ to misuse", cite);
    const size = await bytes(dir);
    return size > SAMPLE_CAP
      ? bad("sample-data", "error",
        `Sample_Data/ holds ${(size / MB).toFixed(1)} MB — it is meant for small samples, not a data lake`,
        cite, "Move real data out of the repository and reference it by snapshot.")
      : ok("sample-data", "error", `Sample_Data/ is ${(size / MB).toFixed(1)} MB`, cite);
  },

  // project-structure.md: "Real raw and processed data never enter the repository."
  async function realData(root) {
    const cite = "project-structure.md#the-repository-layout";
    const unguarded = [];
    for (const rel of ["data/raw", "data/processed"]) {
      const dir = path.join(root, rel);
      if (!(await exists(dir))) continue;
      const guard = await read(path.join(dir, ".gitignore"));
      const hasFiles = (await entries(dir)).length > 0;
      if (hasFiles && !(guard && guard.includes("*"))) unguarded.push(rel);
    }
    return unguarded.length
      ? bad("real-data", "error",
        `${unguarded.join(" and ")} hold${unguarded.length === 1 ? "s" : ""} data with no .gitignore — it can reach the history`,
        cite, "Add a .gitignore with `*`, or run `dspm init` here again.")
      : ok("real-data", "error", "Raw and processed data are kept out of the repository", cite);
  },

  // project-structure.md: "tests are a first-class folder, with separate coverage for data
  // engineering methods, model specification and the end-to-end pipeline".
  async function tests(root) {
    const cite = "project-structure.md#the-repository-layout";
    if (!(await exists(path.join(root, "tests")))) {
      return bad("tests", "error", "No tests/ folder", cite, "It is a first-class folder in this layout.");
    }
    const found = await entries(path.join(root, "tests"));
    return found.length
      ? ok("tests", "warn", `tests/ holds ${found.length} item${found.length > 1 ? "s" : ""}`, cite)
      : bad("tests", "warn", "tests/ is empty", cite,
        "ML systems break at the data layer more often than the code layer — start there.");
  },

  // project-structure.md: "Record provenance beside the data, not in a wiki."
  async function provenance(root) {
    const cite = "project-structure.md#data-management";
    const found = await entries(path.join(root, "Docs/Data"));
    return found.length
      ? ok("provenance", "warn", `Docs/Data holds ${found.length} document${found.length > 1 ? "s" : ""}`, cite)
      : bad("provenance", "warn", "Docs/Data is empty — no data provenance recorded", cite,
        "Where it came from, when, what is wrong with it, and whether you may use it.");
  },

  // practices.md: "Agree the success metric before modelling starts." A defect only once
  // modelling has actually started, which is why this rule reads the phase.
  async function successMetric(root, state) {
    const cite = "practices.md#decide-what-success-means-before-you-model";
    const modellingStarted = state
      && state.phases?.indexOf(state.phase) >= state.phases?.findIndex((p) => /model/i.test(p))
      && state.phases?.some((p) => /model/i.test(p));
    const text = await read(path.join(root, "Docs/Project/Charter.md"));
    const measured = text && !/## Value, and how it is measured\s*\n+\*\*TODO\*\*/.test(text);

    if (measured) return ok("success-metric", "error", "The charter states how value is measured", cite);
    return bad("success-metric", modellingStarted ? "error" : "warn",
      modellingStarted
        ? `Modelling has started and the charter does not say how value is measured`
        : "The charter does not yet say how value is measured",
      cite, "A number you could check in three months, agreed before modelling.");
  },
];

/**
 * Applies one `.dspmrc.json` override to the finding its rule produced.
 *
 * "off" always forces `ok: true` so the rule can never fail the build, whatever it found —
 * but it keeps the original level, message, fix and cite, and adds `overridden`/`reason`, so
 * the report can still say what the rule would have said. "warn" only touches an `error`
 * finding; a rule already at `warn` is left alone beyond carrying the reason, since there is
 * nothing left to downgrade.
 */
function applyOverride(finding, override) {
  if (!override) return finding;
  if (override.status === "off") {
    return { ...finding, ok: true, overridden: "off", reason: override.reason };
  }
  return {
    ...finding,
    level: finding.level === "error" ? "warn" : finding.level,
    overridden: "warn",
    reason: override.reason,
  };
}

export async function audit(root, state) {
  const { overrides, problems } = await loadCheckConfig(root);

  const rawFindings = [];
  for (const rule of RULES) rawFindings.push(await rule(root, state));
  // The set of ids this run actually produced is the one place that knows every valid rule
  // id, so an override that names anything else is unknown by construction — no separate
  // list to keep in sync, and no way for the two to drift apart.
  const knownIds = new Set(rawFindings.map((f) => f.id));

  const findings = rawFindings.map((f) => applyOverride(f, overrides[f.id]));

  for (const id of Object.keys(overrides)) {
    if (!knownIds.has(id)) {
      findings.push(bad(`config:${id}`, "error",
        `${CONFIG_FILE} configures unknown rule "${id}" — not one of check's rule ids`, null));
    }
  }
  for (const p of problems) {
    findings.push(bad(p.ruleId ? `config:${p.ruleId}` : "config", "error",
      `${CONFIG_FILE} ${p.message}`, null));
  }

  return {
    findings,
    errors: findings.filter((f) => !f.ok && f.level === "error").length,
    warnings: findings.filter((f) => !f.ok && f.level === "warn").length,
    // A disabled rule is neither: it was not checked on the project's behalf, so counting it
    // as passing would claim a verification that config just switched off.
    passed: findings.filter((f) => f.ok && f.overridden !== "off").length,
    disabled: findings.filter((f) => f.overridden === "off").length,
  };
}
