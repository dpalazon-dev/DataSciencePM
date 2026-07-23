/**
 * Adding a stack's packages to dependency files that already exist.
 *
 * The behaviour under test is not "does it write a file" — the old version did that fine by
 * refusing whenever one was present. It is whether it can *add to* somebody's declarations
 * without touching them, which is the case that actually comes up.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { applyStack, packageName, missingFrom } from "../src/deps.js";
import { STACKS, packagesFor } from "../src/stacks.js";

const sandbox = async () => mkdtemp(path.join(tmpdir(), "dspm-deps-"));

test("a package is recognised however it was spelled", () => {
  // All of these are pandas. Missing any one of them appends a duplicate that pip then
  // resolves twice, which is the failure this normalisation exists to prevent.
  for (const form of [
    "pandas", "PANDAS", "pandas==2.1.4", "pandas>=2,<3", "pandas[performance]",
    "pandas ; python_version>'3.10'", "  pandas  # pinned deliberately",
  ]) {
    assert.equal(packageName(form), "pandas", form);
  }
  assert.equal(packageName("scikit_learn>=1.3"), "scikit-learn", "underscores and hyphens are the same name");
  assert.equal(packageName("# just a comment"), null);
  assert.equal(packageName("-r other.txt"), null, "a flag declares nothing");
  assert.equal(packageName(""), null);
});

test("only what is missing is proposed, in stack order", () => {
  const declared = ["pandas==2.1.4", "scikit_learn>=1.3", "# a comment", "numpy"];
  const wanted = ["pandas", "numpy", "matplotlib", "scikit-learn", "joblib"];
  assert.deepEqual(missingFrom(declared, wanted), ["matplotlib", "joblib"]);
});

test("requirements.txt is extended, never rewritten", async () => {
  const root = await sandbox();
  const original = "# our pins, do not touch\npandas==2.1.4\nscikit_learn>=1.3    # underscore on purpose\nnumpy\n";
  await writeFile(path.join(root, "requirements.txt"), original, "utf8");

  const result = await applyStack(root, { language: "python", packages: packagesFor("classical-ml", "python") });
  assert.equal(result.action, "extended");
  assert.ok(!result.added.includes("pandas"), "already declared");
  assert.ok(!result.added.includes("scikit-learn"), "declared with an underscore and a pin");

  const after = await readFile(path.join(root, "requirements.txt"), "utf8");
  // Pins, ordering, comments and spelling are all somebody's decisions; a scaffolder is the
  // last thing that should be re-flowing them.
  assert.ok(after.startsWith(original.trimEnd()), "the original block survives byte for byte");
  assert.match(after, /^matplotlib$/m);
  await rm(root, { recursive: true, force: true });
});

test("a project that already has everything is left alone", async () => {
  const root = await sandbox();
  const packages = packagesFor("minimal", "python");
  await writeFile(path.join(root, "requirements.txt"), `${packages.join("\n")}\n`, "utf8");

  const result = await applyStack(root, { language: "python", packages });
  assert.equal(result.action, "unchanged");
  assert.deepEqual(result.added, []);
  await rm(root, { recursive: true, force: true });
});

test("pyproject wins over requirements, so there is one source of truth", async () => {
  const root = await sandbox();
  await writeFile(path.join(root, "pyproject.toml"),
    '[project]\nname = "x"\ndependencies = [\n  "pandas>=2.0",\n]\n\n[tool.ruff]\nline-length = 100\n', "utf8");

  const result = await applyStack(root, { language: "python", packages: packagesFor("data-engineering", "python") });
  assert.equal(result.file, "pyproject.toml");
  assert.equal(result.action, "extended");

  const after = await readFile(path.join(root, "pyproject.toml"), "utf8");
  assert.match(after, /"pandas>=2\.0",/, "the existing pin survives");
  assert.match(after, /"duckdb",/);
  assert.match(after, /\[tool\.ruff\]\nline-length = 100/, "the rest of the file is untouched");
  await assert.rejects(readFile(path.join(root, "requirements.txt"), "utf8"),
    "a second dependency file would be a second source of truth");
  await rm(root, { recursive: true, force: true });
});

test("a pyproject it cannot read confidently is reported, never edited", async () => {
  const root = await sandbox();
  // Dependencies supplied dynamically by the build backend: there is no array to extend, and
  // half-editing a build file costs more than asking someone to paste seven names.
  const original = '[project]\nname = "x"\ndynamic = ["dependencies"]\n';
  await writeFile(path.join(root, "pyproject.toml"), original, "utf8");

  const result = await applyStack(root, { language: "python", packages: packagesFor("analysis", "python") });
  assert.equal(result.action, "manual");
  assert.ok(result.added.length > 3, "it still says what is needed");
  assert.equal(await readFile(path.join(root, "pyproject.toml"), "utf8"), original, "byte for byte");
  await rm(root, { recursive: true, force: true });
});

test("every stack is a role, and every one of them can run the tests", () => {
  // tests/ is a first-class folder in every layout dspm installs, so the runner is part of
  // the scaffold rather than part of anyone's preference.
  for (const stack of STACKS) {
    assert.ok(stack.label && stack.hint, `${stack.value} needs a label and a hint`);
    assert.ok(packagesFor(stack.value, "python").includes("pytest"), `${stack.value} has no test runner`);
    assert.ok(packagesFor(stack.value, "python").includes("pandas"), `${stack.value} should carry the basics`);
    // A stack named after a library would be the thing this replaced.
    assert.doesNotMatch(stack.label, /scikit|pytorch|tensorflow|pandas/i,
      `"${stack.label}" names a library, not a role`);
  }
  // Nine: the eight roles plus MLOps, which is a different job from shipping your own model
  // rather than a bigger version of it — orchestration and drift for models you did not build.
  assert.ok(STACKS.length >= 5 && STACKS.length <= 9, "enough to be a real choice, few enough to read");
  const ids = STACKS.map((s) => s.value);
  assert.ok(ids.includes("mlops"));
  const mlops = packagesFor("mlops", "python");
  for (const p of ["mlflow", "evidently", "prefect"]) {
    assert.ok(mlops.includes(p), `running models in production needs ${p}`);
  }
  assert.ok(!packagesFor("serving", "python").includes("prefect"),
    "shipping one model does not need an orchestrator");
});

test("R gets R packages, and a set with no R equivalent says so by falling back", () => {
  assert.ok(packagesFor("analysis", "r").includes("tidyverse"));
  assert.ok(!packagesFor("analysis", "r").includes("pytest"), "pytest is not an R package");
  // There is no R `transformers` worth asserting, so the minimal set is used rather than
  // inventing an equivalence that does not exist.
  assert.deepEqual(packagesFor("nlp-llm", "r"), packagesFor("minimal", "r"));
});
