/**
 * Run with `node --test tools/dspm/test/audit-config.test.mjs` — not the whole suite; other
 * agents have work in flight in the files this one shares (audit.js, check.js).
 *
 * Covers the failure the config feature exists to prevent: one rule that does not fit a
 * project's setup (DVC instead of Sample_Data/, say) forcing the team to turn `dspm check`
 * off entirely rather than silence the one rule that does not apply. Four properties matter:
 * a disabled rule stops failing the build and stays visible; disabling without a reason is
 * refused; an unknown rule id is reported rather than silently doing nothing; and the exit
 * code still reflects whatever real errors remain.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import * as ask from "../src/ask.js";
import { audit } from "../src/audit.js";
import { loadCheckConfig, CONFIG_FILE } from "../src/check-config.js";
import * as project from "../src/project.js";
import init from "../src/commands/init.js";
import check from "../src/commands/check.js";

const sandbox = async () => mkdtemp(path.join(tmpdir(), "dspm-config-test-"));

/** A fresh, initialised project with nothing configured yet. */
async function freshProject() {
  const root = await sandbox();
  const restore = ask.setDriver({ interactive: () => false });
  try {
    await init(root, { name: "C", model: "crisp-dm", framework: "none" });
  } finally { restore(); }
  return root;
}

/** Makes the sample-data rule actually fail: a file bigger than its 5 MB cap. */
async function overflowSampleData(root) {
  const dir = path.join(root, "Sample_Data");
  await writeFile(path.join(dir, "big.bin"), Buffer.alloc(6 * 1024 * 1024));
}

const writeConfig = (root, body) => writeFile(path.join(root, CONFIG_FILE), JSON.stringify(body), "utf8");

/** Runs the check command with stdout captured, the way dspm.test.mjs does. */
async function runCheck(root, flags = {}) {
  const wrote = { out: [], err: [] };
  const realOut = process.stdout.write.bind(process.stdout);
  const realErr = process.stderr.write.bind(process.stderr);
  process.stdout.write = (s) => { wrote.out.push(s); return true; };
  process.stderr.write = (s) => { wrote.err.push(s); return true; };
  let code;
  try {
    code = await check(root, flags);
  } finally {
    process.stdout.write = realOut;
    process.stderr.write = realErr;
  }
  return { code, out: wrote.out.join(""), err: wrote.err.join("") };
}

test("a disabled rule stops failing the build and stays visible", async () => {
  const root = await freshProject();
  try {
    await overflowSampleData(root);

    const before = await audit(root, await project.load(root));
    const brokenBefore = before.findings.find((f) => f.id === "sample-data");
    assert.equal(brokenBefore.ok, false, "the oversized Sample_Data/ should fail this rule");
    assert.ok(before.errors > 0, "and it should be the kind of failure that fails the build");

    await writeConfig(root, {
      rules: { "sample-data": { status: "off", reason: "We version data with DVC; Sample_Data/ does not apply." } },
    });

    const after = await audit(root, await project.load(root));
    const disabled = after.findings.find((f) => f.id === "sample-data");
    assert.equal(disabled.ok, true, "an off rule must never fail the build");
    assert.equal(disabled.overridden, "off");
    assert.equal(disabled.reason, "We version data with DVC; Sample_Data/ does not apply.");
    assert.equal(after.errors, 0, "the disabled rule must not count toward errors");
    assert.equal(after.disabled, 1);

    // Visible through the actual command, not only through the audit() internals: a disabled
    // rule must show up in the default report (no --all needed), reason and all.
    const result = await runCheck(root, {});
    assert.equal(result.code, 0, "the build must pass once the one rule that does not fit is off");
    assert.match(result.out, /sample-data/);
    assert.match(result.out, /We version data with DVC/, "the reason is the point of the feature");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("disabling without a reason is refused", async () => {
  const root = await freshProject();
  try {
    await overflowSampleData(root);
    await writeConfig(root, { rules: { "sample-data": { status: "off" } } });

    const { overrides, problems } = await loadCheckConfig(root);
    assert.equal(overrides["sample-data"], undefined, "a reasonless override must not be applied");
    assert.ok(problems.some((p) => p.ruleId === "sample-data" && /reason/.test(p.message)));

    // And the rule stays fully enforced: refusing the override means the safe direction, not
    // a silent shrug.
    const result = await audit(root, await project.load(root));
    const finding = result.findings.find((f) => f.id === "sample-data");
    assert.equal(finding.ok, false, "an unexplained override must not silence the rule");
    assert.equal(finding.overridden, undefined);
    assert.ok(result.errors > 0, "the real problem must still fail the build");

    // The refusal itself must be reported, not merely swallowed.
    const configProblem = result.findings.find((f) => f.id === "config:sample-data");
    assert.ok(configProblem, "the missing-reason problem should appear as its own finding");
    assert.equal(configProblem.level, "error");

    // An empty-string reason is the same failure in disguise.
    await writeConfig(root, { rules: { "sample-data": { status: "off", reason: "   " } } });
    const empty = await loadCheckConfig(root);
    assert.equal(empty.overrides["sample-data"], undefined, "whitespace is not a reason");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("an unknown rule id is reported, not silently ignored", async () => {
  const root = await freshProject();
  try {
    // A plausible typo: one letter off from the real "sample-data" id.
    await writeConfig(root, {
      rules: { "smaple-data": { status: "off", reason: "meant to disable sample-data" } },
    });

    const result = await audit(root, await project.load(root));
    const reported = result.findings.find((f) => f.id === "config:smaple-data");
    assert.ok(reported, "an unrecognised rule id must produce its own finding");
    assert.equal(reported.level, "error");
    assert.match(reported.message, /smaple-data/);

    // The typo disables nothing: the real rule, correctly spelled, is untouched.
    const real = result.findings.find((f) => f.id === "sample-data");
    assert.equal(real.overridden, undefined, "the correctly-spelled rule must not be affected by a typo elsewhere");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("downgrading error to warn keeps the rule visible without failing the build", async () => {
  const root = await freshProject();
  try {
    await overflowSampleData(root);
    await writeConfig(root, {
      rules: { "sample-data": { status: "warn", reason: "Known issue, ticket DS-9, fixing next sprint." } },
    });

    const result = await audit(root, await project.load(root));
    const finding = result.findings.find((f) => f.id === "sample-data");
    assert.equal(finding.ok, false, "warn still reports the underlying problem");
    assert.equal(finding.level, "warn", "but no longer at error severity");
    assert.equal(finding.overridden, "warn");
    assert.equal(result.errors, 0);
    // A fresh project already carries its own warnings (exit report, tests, provenance,
    // success metric); the point here is that this one joined them instead of failing.
    assert.ok(result.warnings > 0);

    const cmd = await runCheck(root, {});
    assert.equal(cmd.code, 0, "a warning must never fail the build");
    assert.match(cmd.out, /downgraded from error by config/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("the exit code still reflects real errors alongside an unrelated override", async () => {
  const root = await freshProject();
  try {
    // Disable a rule that is not even failing, to prove it does not mask something else.
    await writeConfig(root, {
      rules: { "sample-data": { status: "off", reason: "Not applicable to this project." } },
    });
    // Introduce a genuine, unrelated error: raw data with the guard `init` wrote defeated,
    // and a file for it to actually guard.
    const rawDir = path.join(root, "data", "raw");
    await writeFile(path.join(rawDir, ".gitignore"), "not-a-wildcard\n", "utf8");
    await writeFile(path.join(rawDir, "customers.csv"), "id,name\n1,a\n");

    const result = await audit(root, await project.load(root));
    const sampleData = result.findings.find((f) => f.id === "sample-data");
    assert.equal(sampleData.ok, true, "the overridden rule stays off");

    const realData = result.findings.find((f) => f.id === "real-data");
    assert.equal(realData.ok, false, "an unguarded data/raw is a real, unconfigured problem");
    assert.ok(result.errors > 0, "the exit code must still see the real error");

    const cmd = await runCheck(root, {});
    assert.equal(cmd.code, 1, "one disabled rule must not launder an unrelated real failure");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("a malformed config file is reported and leaves rules fully enforced", async () => {
  const root = await freshProject();
  try {
    await overflowSampleData(root);
    await writeFile(path.join(root, CONFIG_FILE), "{ not valid json", "utf8");

    const { overrides, problems } = await loadCheckConfig(root);
    assert.deepEqual(overrides, {});
    assert.ok(problems.length, "invalid JSON must be reported");

    const result = await audit(root, await project.load(root));
    assert.ok(result.errors > 0, "a broken config must not accidentally disable enforcement");
    const configProblem = result.findings.find((f) => f.id === "config");
    assert.ok(configProblem, "the parse failure should appear as a finding of its own");
  } finally { await rm(root, { recursive: true, force: true }); }
});
